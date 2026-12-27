param(
    [ValidateSet('All', 'Unit', 'Browser', 'Pages', 'G1', 'Lab01')]
    [string]$Only = 'All',
    [switch]$Reports,
    [switch]$Combined
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../../../..')).Path
$lab03 = Join-Path $repo 'docs/reports/Lab/Lab03-AutomationTest'
$maven = Join-Path $repo 'backend/mvnw.cmd'
$runId = (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssfffZ')
$evidenceRoot = if ($Combined) { 'artifacts/test-reports' } else { 'artifacts/lab04/evidence' }
$evidence = Join-Path $repo "$evidenceRoot/$runId"
if ($Combined) {
    $Only = 'All'
    $Reports = $true
}
$allureResults = Join-Path $evidence 'allure-results'
$allureReport = Join-Path $evidence 'allure-report'
$pitReport = Join-Path $evidence 'pit-reports'
$runUnit = $Only -in @('All', 'Unit')
$runLab01 = $Only -in @('All', 'Lab01')
New-Item -ItemType Directory -Path $evidence -Force | Out-Null

$head = (& git -C $repo rev-parse HEAD).Trim()
$dirty = [bool](& git -C $repo status --porcelain)
$phases = [System.Collections.Generic.List[object]]::new()
$started = (Get-Date).ToUniversalTime()

function Invoke-LabPhase {
    param([string]$Name, [string]$WorkingDirectory, [string]$Executable, [string[]]$Arguments)
    $phaseStart = (Get-Date).ToUniversalTime()
    Push-Location $WorkingDirectory
    $previousErrorAction = $ErrorActionPreference
    try {
        # Windows PowerShell turns native stderr into ErrorRecord under Stop.
        # The process exit code below determines whether the phase failed.
        $ErrorActionPreference = 'Continue'
        $lines = @(& $Executable @Arguments 2>&1 | ForEach-Object { "$_" })
        $exitCode = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previousErrorAction
        Pop-Location
    }
    $log = Join-Path $evidence "$Name.log"
    Set-Content -LiteralPath $log -Value ($lines -join [Environment]::NewLine) -Encoding utf8
    $lines | ForEach-Object { Write-Host $_ }
    $result = [pscustomobject]@{
        name = $Name
        startedUtc = $phaseStart.ToString('o')
        exitCode = $exitCode
        log = "$Name.log"
    }
    $phases.Add($result)
    if ($exitCode -ne 0) { throw "$Name failed with exit code $exitCode; see $log" }
    return $phaseStart
}

function Invoke-BrowserPhase {
    param([string]$Name, [string]$Script)
    $previousReport = $env:LAB04_TESTCAFE_REPORT
    try {
        if ($Reports) { $env:LAB04_TESTCAFE_REPORT = Join-Path $evidence "$Name.json" }
        Invoke-LabPhase $Name $repo 'node' @($Script)
    } finally {
        $env:LAB04_TESTCAFE_REPORT = $previousReport
    }
}

$problem = $null
try {
    if ($Combined) {
        Invoke-LabPhase 'backend-tests' $repo 'node' @('scripts/test-backend.mjs', 'combined', $allureResults) | Out-Null
        Invoke-LabPhase 'frontend-tests' $repo 'npm.cmd' @(
            'run', 'test', '--workspace', 'frontend', '--', '--reporter=default', '--reporter=json',
            "--outputFile=$(Join-Path $evidence 'frontend-tests.json')"
        ) | Out-Null
    }

    if ($runUnit) {
        $unitArguments = @('-q', 'test')
        if ($Reports) { $unitArguments += @('-Ptest-reports', "-Dallure.results.directory=$allureResults") }
        $unitStart = Invoke-LabPhase 'unit' $lab03 $maven $unitArguments
        $reportDir = Join-Path $repo 'artifacts/lab03-maven/surefire-reports'
        $surefireReports = @(Get-ChildItem -LiteralPath $reportDir -Filter 'TEST-*Lab03*Tests.xml')
        if ($surefireReports.Count -ne 6) { throw "Expected six Lab03 Surefire reports; found $($surefireReports.Count)" }
        $cases = foreach ($report in $surefireReports) {
            if ($report.LastWriteTimeUtc -lt $unitStart.AddSeconds(-2)) { throw "Stale Surefire report: $($report.Name)" }
            [xml]$xml = Get-Content -LiteralPath $report.FullName -Raw
            foreach ($case in $xml.testsuite.testcase) {
                $status = if ($case.failure -or $case.error) { 'Fail' } elseif ($case.skipped) { 'Skipped' } else { 'Pass' }
                [pscustomobject]@{ suite = $report.BaseName; test = $case.name; status = $status; durationSeconds = $case.time }
            }
        }
        $cases | Export-Csv -LiteralPath (Join-Path $evidence 'unit-results.csv') -NoTypeInformation -Encoding utf8
        if ($cases.Count -ne 58 -or @($cases | Where-Object status -ne 'Pass').Count -ne 0) {
            throw "Unit result differs from Lab02 baseline: $($cases.Count) tests, $(@($cases | Where-Object status -ne 'Pass').Count) non-pass"
        }
    }

    if ($Only -in @('All', 'Browser')) {
        Invoke-BrowserPhase 'browser-smoke' 'tests/test-data/check-testcafe-browser.mjs' | Out-Null
    }

    if ($Only -in @('All', 'Pages')) {
        $oldSuites = $env:PAGE_TEST_SUITES
        $oldReport = $env:PAGE_TEST_REPORT
        try {
            $env:PAGE_TEST_SUITES = 'page-recovery,booking-layout'
            $env:PAGE_TEST_REPORT = Join-Path $evidence 'pages-testcafe.json'
            Invoke-LabPhase 'pages-mock-api' $repo 'node' @('tests/test-data/run-page-recovery-e2e.mjs') | Out-Null
            if (-not (Test-Path -LiteralPath $env:PAGE_TEST_REPORT)) { throw 'TestCafe did not write the pages JSON report' }
            $pages = Get-Content -LiteralPath $env:PAGE_TEST_REPORT -Raw | ConvertFrom-Json
            if ($pages.total -lt 1 -or $pages.passed -ne $pages.total -or $pages.skipped -ne 0) {
                throw "Pages report is incomplete: $($pages.passed)/$($pages.total) passed, $($pages.skipped) skipped"
            }
        } finally {
            $env:PAGE_TEST_SUITES = $oldSuites
            $env:PAGE_TEST_REPORT = $oldReport
        }
    }

    if ($Only -in @('All', 'G1')) {
        Invoke-LabPhase 'backend-package' (Join-Path $repo 'backend') $maven @('-q', '-DskipTests', 'package') | Out-Null
        $g1Start = Invoke-BrowserPhase 'g1-real-backend' 'tests/test-data/run-g1-settings-e2e.mjs'
        $screenshot = Join-Path $repo 'artifacts/g1-settings-e2e/admin-settings-real-backend.png'
        if (-not (Test-Path -LiteralPath $screenshot) -or (Get-Item -LiteralPath $screenshot).LastWriteTimeUtc -lt $g1Start.AddSeconds(-2)) {
            throw 'G1 passed without a fresh expected screenshot'
        }
        Copy-Item -LiteralPath $screenshot -Destination (Join-Path $evidence 'g1-real-backend.png')
    }

    if ($runLab01) {
        $lab01Arguments = @('docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs')
        if ($Reports) { $lab01Arguments += @('--allure-results', $allureResults) }
        Invoke-LabPhase 'lab01-system' $repo 'node' $lab01Arguments | Out-Null
    }

    if ($Reports -and $runUnit) {
        Invoke-LabPhase 'pit-mutation' $lab03 $maven @(
            '-Pmutation-tests', "-Dlab.pit.report.directory=$pitReport", 'test-compile', 'pitest:mutationCoverage'
        ) | Out-Null
    }
} catch {
    $problem = $_.Exception.Message
    Write-Error $problem -ErrorAction Continue
} finally {
    if ($Reports) {
        try {
            $browserReports = [ordered]@{
                'browser-smoke.json' = 'Lab04 Browser smoke'
                'pages-testcafe.json' = 'Lab04 Pages (mock API)'
                'g1-real-backend.json' = 'Lab04 G1 (isolated PostgreSQL)'
            }
            foreach ($file in $browserReports.Keys) {
                $source = Join-Path $evidence $file
                if (Test-Path -LiteralPath $source) {
                    Invoke-LabPhase "export-$([IO.Path]::GetFileNameWithoutExtension($file))" $repo 'node' @(
                        'tests/test-data/export-allure-results.mjs', 'testcafe', $source,
                        $allureResults, $browserReports[$file]
                    ) | Out-Null
                }
            }
            $frontendReport = Join-Path $evidence 'frontend-tests.json'
            if (Test-Path -LiteralPath $frontendReport) {
                Invoke-LabPhase 'export-frontend' $repo 'node' @(
                    'tests/test-data/export-allure-results.mjs', 'vitest', $frontendReport,
                    $allureResults, 'Frontend Vitest'
                ) | Out-Null
            }
            if (Test-Path -LiteralPath $allureResults) {
                Invoke-LabPhase 'allure-report' $lab03 $maven @(
                    '-Ptest-reports', "-Dallure.results.directory=$allureResults",
                    "-Dlab.allure.report.directory=$allureReport", 'allure:report'
                ) | Out-Null
            }
        } catch {
            $problem = (@($problem, $_.Exception.Message) | Where-Object { $_ }) -join ' | '
            Write-Error $_.Exception.Message -ErrorAction Continue
        }
    }
    $manifest = [ordered]@{
        runId = $runId
        startedUtc = $started.ToString('o')
        finishedUtc = (Get-Date).ToUniversalTime().ToString('o')
        gitCommit = $head
        worktreeDirty = $dirty
        selected = $Only
        combined = [bool]$Combined
        reportsRequested = [bool]$Reports
        phases = @($phases)
        error = $problem
        scope = 'Lab03 isolated unit tests; TestCafe browser smoke; selected mock-API pages; G1 settings with real Spring backend and isolated PostgreSQL; Lab01 per-case report. Unmapped Lab01 cases remain Not Run.'
    }
    $manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $evidence 'run.json') -Encoding utf8
    Write-Host "Evidence: $evidence"
}
if ($problem) { exit 1 }
