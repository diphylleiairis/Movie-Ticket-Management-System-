# TestSmellDetector project scan

Run date: 2026-12-18

## Scope and preparation

- 37 Java test source files were present under `backend/src/test/java`.
- 25 files were analyzed. 12 files containing Java text blocks (`"""`) were excluded because this JAR's JavaParser cannot parse them.
- Analysis used copies under `sources/`; the original project tests were not changed.
- On copies only, 120 test methods were made `public` and 36 `@ParameterizedTest` annotations were changed to `@Test` so the detector's method filter would include them. The copied files were not compiled or executed.
- TestCafe JavaScript was outside this JAR's input scope.

## Detector output

| Smell | Reported count | Classes with reports | Review |
|---|---:|---:|---|
| Assertion Roulette | 75 | 21 | Candidate findings; detector rule requires multiple assertions and at least one assertion without a message. Review each test's scenario before refactoring. |
| Conditional Test Logic | 11 | 7 | Candidate findings; test methods contain branches or loops. Several are deliberate boundary or multi-input checks. |
| Duplicate Assert | 1 | 1 | Manually reviewed hit in `MyTicketsTests.historyUsesInclusiveShowtimeCutoff`; identical assertions observe different mocked instants (future ticket, inclusive 30-day boundary, then +1 ns), so this is a semantic false positive. |
| Magic Number Test | 120 | 25 | Invalid metric with this JAR configuration: it also flagged the known-negative control in the smoke run. Do not interpret this as 120 genuine magic-number smells. |

## Limits

This is static analysis of transformed copies, not a JUnit execution. Results do not cover the 12 excluded files or frontend TestCafe tests. The `manual-candidates.csv` file gives test-method locations for Assertion Roulette and Conditional Test Logic review; it is a candidate index, not independent proof that each warning should be refactored.