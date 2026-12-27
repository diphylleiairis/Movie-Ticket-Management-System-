# Lab01 black-box execution mapping

The source of expected behavior is `docs/reports/Lab/Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls`. Lab04 stores the checked export and execution scripts in `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/`. The export contains 99 unique IDs, including the original `TC-02-*` profile IDs. A workbook SHA mismatch warns both runners. The JSON export remains the execution baseline. See [Lab01 runner instructions](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/README.md) for prerequisites and evidence levels.

`lab01-automation.json` maps browser and isolated SQL checks. `lab01-backend.json` maps Maven methods. A passing supporting check retains Lab01 status `Not Run`. The table counts mapped IDs by level, including shared methods.

| Workbook group | Cases | Application area | UI mock / SQL / backend integration / supporting only |
| --- | ---: | --- | --- |
| 3.1 Tài khoản | 22 | Identity | 1 / 0 / 10 / 11 |
| 3.2 Hồ sơ | 11 | Identity, Tickets | 4 / 0 / 2 / 5 |
| 3.3 Phim | 6 | Catalog | 1 / 0 / 1 / 4 |
| 3.4 Rạp và ghế | 4 | Venue | 0 / 0 / 3 / 1 |
| 3.5 Suất chiếu | 5 | Scheduling | 0 / 1 / 3 / 1 |
| 3.6 Chọn và giữ ghế | 8 | Booking, Venue | 3 / 0 / 0 / 5 |
| 3.7 Thanh toán | 9 | Booking, Payment, Tickets | 1 / 0 / 4 / 4 |
| 3.8 Vé và lịch sử | 5 | Tickets | 0 / 0 / 0 / 5 |
| 3.9 Check-in | 9 | Tickets, Ticket Validation | 0 / 7 / 1 / 1 |
| 3.10 Tại quầy | 5 | Identity, Booking, Payment, Tickets | 0 / 0 / 2 / 3 |
| 3.11 Hoàn tiền | 7 | Booking, Payment, Tickets | 0 / 3 / 1 / 3 |
| 3.12 Thông số | 4 | Booking, Scheduling | 3 / 0 / 0 / 1 |
| 3.13 Báo cáo | 4 | Booking, Payment | 0 / 0 / 0 / 4 |

Use the Lab04 `npm run test:lab01` entrypoint or its `lab01-system-tests/run-lab01.mjs` runner to create a per-ID automation report, and `run-lab01-manual.mjs` to record a human-observed run with evidence. The local, untracked run on 2026-12-21 in `docs/reports/Lab/Lab04-PerformTestAndReport/evidence/lab01/20261221T035534207Z/` recorded one mock-API UI Pass and 98 Not Run. New runs write evidence under `artifacts/lab04/evidence/lab01/`. The Lab04 system workbook remains unmodified until each case's full procedure and expected result are checked.
