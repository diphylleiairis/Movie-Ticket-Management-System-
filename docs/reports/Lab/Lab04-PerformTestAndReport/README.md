# Chạy và lưu bằng chứng Lab04

Chạy các lệnh Node.js từ thư mục gốc dự án. Có thể dùng npm hoặc gọi trực tiếp `node docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.mjs --only Lab01`.

```sh
npm run test:lab04
```

| Phạm vi | Lệnh |
| --- | --- |
| Lab01 | `npm run test:lab01` |
| 58 ca Lab02 qua Lab03 | `npm run test:lab02` hoặc `npm run test:lab03` |
| Trình duyệt | `npm run test:lab04:browser` |
| Giao diện với API giả | `npm run test:lab04:pages` |
| G1 | `npm run test:lab04:g1` |
| Lab01 kèm Allure | `npm run test:lab01 -- --reports` |
| Lab03 kèm Allure và PIT | `npm run test:lab03 -- --reports` |

Mặc định script chạy Lab03 unit (58 UTC), TestCafe browser smoke, hai suite giao diện dùng API giả (`page-recovery`, `booking-layout`), build backend và chạy TestCafe G1 với Spring Boot/PostgreSQL test riêng, rồi tạo báo cáo theo từng ca Lab01. Có thể chỉ chạy một phần bằng `--only Unit`, `Browser`, `Pages`, `G1` hoặc `Lab01`. G1 cần container `movie-ticket-g1-tests` theo `docs/setup/running-tests.md` và chỉ dùng database `g1_browser_tests`.

Mỗi lần chạy tạo một thư mục `artifacts/lab04/evidence/<thời-gian-UTC>/` gồm `run.json` (commit, trạng thái worktree, lệnh và exit code), log theo bước, `unit-results.csv` (từng UTC), JSON TestCafe của hai suite mock và ảnh G1 từ backend thật. Không sửa các workbook khi chạy script. So sánh từng test với điều kiện, thao tác và expected của Lab01 trước khi điền kết quả system; browser smoke và suite mock không tự động chứng minh 99 ca Lab01 đã Pass.

Phần Lab01 chạy TestCafe, Maven và PGlite theo [hướng dẫn thiết lập và đọc kết quả](lab01-system-tests/README.md). SHA-256 lệch chỉ tạo cảnh báo. Bằng chứng nằm trong `artifacts/lab04/evidence/lab01/`. Các ca chỉ có kiểm tra hỗ trợ vẫn được ghi `Not Run` trong báo cáo hệ thống.

Nguồn test nằm tại `../Lab03-AutomationTest/src/test/java/`, `../../../../tests/e2e/testcafe/` và `../../../../tests/e2e/browser-startup/`. Đọc thêm `Movie_Ticket_Lab04_Evidence_Index.md` để biết trạng thái bàn giao hiện tại.

## Báo cáo Allure và PIT

Chạy từ gốc repository với JDK 21.

```sh
npm run test:lab04 -- --reports
```

- `--only All --reports` xuất một báo cáo Allure gồm nhóm unit Lab02/Lab03, nhóm hộp đen Lab01 và các ca Browser, Pages, G1. PIT chạy trên bộ unit Java.
- `--only Unit --reports` xuất Allure và PIT riêng cho bộ 58 ca unit Lab02/Lab03.
- `--only Lab01 --reports` xuất Allure cho 99 ca hộp đen. Ca `Not Run` hiển thị là `Skipped` với lý do, còn ca vướng môi trường hiển thị là `Broken`.

Mỗi lần chạy ghi báo cáo vào thư mục bằng chứng có mã thời gian riêng. Mở `allure-report/index.html` và `pit-reports/index.html` qua máy chủ tệp cục bộ để xem báo cáo. Workbook và CSV vẫn lưu trạng thái gốc của từng ca.

Để gộp thêm bộ test backend và frontend vào cùng báo cáo, chạy `npm run test:reports` từ gốc repository. Bằng chứng của lần chạy chung nằm trong `artifacts/test-reports/`.
