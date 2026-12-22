param(
    [ValidateSet('All', 'Unit', 'Browser', 'Pages', 'G1', 'Lab01')]
    [string]$Only = 'All'
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../../../..')).Path
$lab03 = Join-Path $repo 'docs/reports/Lab/Lab03-AutomationTest'
$maven = Join-Path $repo 'backend/mvnw.cmd'
$runId = (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssfffZ')
$evidence = Join-Path $repo "artifacts/lab04/evidence/$runId"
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

$problem = $null
try {
    if ($Only -in @('All', 'Unit')) {
        $unitStart = Invoke-LabPhase 'unit' $lab03 $maven @('-q', 'test')
        $reportDir = Join-Path $repo 'artifacts/lab03-maven/surefire-reports'
        $reports = @(Get-ChildItem -LiteralPath $reportDir -Filter 'TEST-*Lab03*Tests.xml')
        if ($reports.Count -ne 6) { throw "Expected six Lab03 Surefire reports; found $($reports.Count)" }
        $cases = foreach ($report in $reports) {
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
        Invoke-LabPhase 'browser-smoke' $repo 'node' @('tests/test-data/check-testcafe-browser.mjs') | Out-Null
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
        $g1Start = Invoke-LabPhase 'g1-real-backend' $repo 'node' @('tests/test-data/run-g1-settings-e2e.mjs')
        $screenshot = Join-Path $repo 'artifacts/g1-settings-e2e/admin-settings-real-backend.png'
        if (-not (Test-Path -LiteralPath $screenshot) -or (Get-Item -LiteralPath $screenshot).LastWriteTimeUtc -lt $g1Start.AddSeconds(-2)) {
            throw 'G1 passed without a fresh expected screenshot'
        }
        Copy-Item -LiteralPath $screenshot -Destination (Join-Path $evidence 'g1-real-backend.png')
    }

    if ($Only -in @('All', 'Lab01')) {
        Invoke-LabPhase 'lab01-system' $repo 'node' @('docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs') | Out-Null
    }
} catch {
    $problem = $_.Exception.Message
    Write-Error $problem -ErrorAction Continue
} finally {
    $manifest = [ordered]@{
        runId = $runId
        startedUtc = $started.ToString('o')
        finishedUtc = (Get-Date).ToUniversalTime().ToString('o')
        gitCommit = $head
        worktreeDirty = $dirty
        selected = $Only
        phases = @($phases)
        error = $problem
        scope = 'Lab03 isolated unit tests; TestCafe browser smoke; selected mock-API pages; G1 settings with real Spring backend and isolated PostgreSQL; Lab01 per-case report. Unmapped Lab01 cases remain Not Run.'
    }
    $manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $evidence 'run.json') -Encoding utf8
    Write-Host "Evidence: $evidence"
}
if ($problem) { exit 1 }
