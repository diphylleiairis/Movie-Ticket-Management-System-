# Lab01 black-box execution mapping

The source of expected behavior is `docs/reports/Lab/Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls`. Lab04 stores the checked export and execution scripts in `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/`. The export contains 99 unique IDs, including the original `TC-02-*` profile IDs. A workbook SHA mismatch warns both runners. The JSON export remains the execution baseline. See [Lab01 runner instructions](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/README.md) for prerequisites and evidence levels.

`lab01-automation.json` maps browser and isolated SQL checks. `lab01-backend.json` maps Maven methods. `lab01-live.json` adds 46 real-backend browser/API procedures while retaining their supporting Maven checks. Two dedicated G6 methods cover the exact history boundary. A passing supporting check alone retains Lab01 status `Not Run`; live cases require both layers to pass. The table counts mapped IDs by execution level, including shared methods, and does not claim execution success.

| Workbook group | Cases | Application area | UI mock / SQL / backend integration / real-backend browser/API |
| --- | ---: | --- | --- |
| 3.1 Tài khoản | 22 | Identity | 1 / 0 / 10 / 11 |
| 3.2 Hồ sơ | 11 | Identity, Tickets | 4 / 0 / 2 / 5 |
| 3.3 Phim | 6 | Catalog | 1 / 0 / 1 / 4 |
| 3.4 Rạp và ghế | 4 | Venue | 0 / 0 / 3 / 1 |
| 3.5 Suất chiếu | 5 | Scheduling | 0 / 1 / 3 / 1 |
| 3.6 Chọn và giữ ghế | 8 | Booking, Venue | 3 / 0 / 0 / 5 |
| 3.7 Thanh toán | 9 | Booking, Payment, Tickets | 1 / 0 / 4 / 4 |
| 3.8 Vé và lịch sử | 5 | Tickets | 0 / 0 / 2 / 3 |
| 3.9 Check-in | 9 | Tickets, Ticket Validation | 0 / 7 / 1 / 1 |
| 3.10 Tại quầy | 5 | Identity, Booking, Payment, Tickets | 0 / 0 / 2 / 3 |
| 3.11 Hoàn tiền | 7 | Booking, Payment, Tickets | 0 / 3 / 1 / 3 |
| 3.12 Thông số | 4 | Booking, Scheduling | 3 / 0 / 0 / 1 |
| 3.13 Báo cáo | 4 | Booking, Payment | 0 / 0 / 0 / 4 |

Totals: 13 mock-API UI + 11 isolated SQL + 29 backend integration + 46 real-backend browser/API = 99 IDs. The 46 live cases are defined in [lab01-live.test.js](../e2e/testcafe/lab01-live.test.js), use [guarded fixture data](../test-data/lab01-live-fixture.cjs), and run through [run-live.mjs](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-live.mjs). History methods are `G6IntegrationTests#lab01HistoryIncludesExactThirtyDayBoundary` and `#lab01HistoryHidesAfterBoundaryWithoutDeletingPurchase`.

Use the Lab04 `npm run test:lab01` entrypoint or its `lab01-system-tests/run-lab01.mjs` runner to create a per-ID automation report, and `run-lab01-manual.mjs` to record a human-observed run with evidence. The local, untracked run on 2026-12-21 in `docs/reports/Lab/Lab04-PerformTestAndReport/evidence/lab01/20261221T035534207Z/` recorded one mock-API UI Pass and 98 Not Run. The 2026-12-28 pre-extension run `20261228T023601367Z` recorded 51 Pass and 48 Not Run. These are historical results, not results of the new procedures. New runs write evidence under `artifacts/lab04/evidence/lab01/`. The Lab04 system workbook remains unmodified until each case's procedure and expected result are reviewed.

Provider interactions remain local fixtures; history boundary tests control only the repository clock. Reporting fixtures contain synthetic financial evidence. Existing isolated check-in SQL cases use their own Cinema offsets (600/60); they do not establish the exact 30/15-minute Lab01 fixture by themselves. Read the evidence level before using any result as acceptance evidence.

Verified extension run: `npm.cmd run test:lab01` on 2026-12-28, run ID `20261228T032938507Z`: **99 Pass, 0 Fail, 0 Blocked, 0 Not Run** under the mapped levels above. All 48 formerly supporting-only IDs passed their added procedures: 46 real-backend browser/API cases and 2 history-boundary methods. Evidence: [run.json](../../artifacts/lab04/evidence/lab01/20261228T032938507Z/run.json), [results.csv](../../artifacts/lab04/evidence/lab01/20261228T032938507Z/results.csv). The workbook SHA warning remains (`workbookInSync=false`); the run used the JSON export. Workbooks were not updated. See the [Lab04 resolution report](../../docs/reports/Lab/Lab04-PerformTestAndReport/BAO_CAO_CAC_CA_LAB01_NOT_RUN.md#8-phần-kiểm-thử-đã-bổ-sung-ngày-28122026) for scope, verification and limits.
