# Lab01 black-box execution mapping

The source of expected behavior is `docs/reports/Lab/Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls`. Lab04 stores the checked export and execution scripts in `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/`. The export contains 99 unique IDs, including the original `TC-02-*` profile IDs. `lab01-automation.json` records only tests that were checked against every relevant step and expected result. Existing G1–G10 suites are supporting evidence, not automatic Lab01 Pass results.

| Workbook group | Cases | Application area | Current dedicated automation |
| --- | ---: | --- | --- |
| 3.1 Tài khoản | 22 | Identity | None |
| 3.2 Hồ sơ | 11 | Identity, Tickets | None |
| 3.3 Phim | 6 | Catalog | TC-3.3-05 browser UI with mock API |
| 3.4 Rạp và ghế | 4 | Venue | None |
| 3.5 Suất chiếu | 5 | Scheduling | None |
| 3.6 Chọn và giữ ghế | 8 | Booking, Venue | None |
| 3.7 Thanh toán | 9 | Booking, Payment, Tickets | None |
| 3.8 Vé và lịch sử | 5 | Tickets | None |
| 3.9 Check-in | 9 | Tickets, Ticket Validation | None |
| 3.10 Tại quầy | 5 | Identity, Booking, Payment, Tickets | None |
| 3.11 Hoàn tiền | 7 | Booking, Payment, Tickets | None |
| 3.12 Thông số | 4 | Booking, Scheduling | None |
| 3.13 Báo cáo | 4 | Booking, Payment | None |

Use the Lab04 `run-lab04.ps1 -Only Lab01` entrypoint or its `lab01-system-tests/run-lab01.mjs` runner to create a per-ID automation report, and `run-lab01-manual.mjs` to record a human-observed run with evidence. The local, untracked run on 2026-12-21 in `docs/reports/Lab/Lab04-PerformTestAndReport/evidence/lab01/20261221T035534207Z/` recorded one mock-API UI Pass and 98 Not Run. New runs write evidence under `artifacts/lab04/evidence/lab01/`. The Lab04 system workbook remains unmodified until each case's full procedure and expected result are checked.
