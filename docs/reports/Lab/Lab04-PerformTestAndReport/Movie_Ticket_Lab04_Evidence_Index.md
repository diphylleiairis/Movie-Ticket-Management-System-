# Lab04 — Movie Ticket: nguồn và kết quả thực thi

## Kết quả cập nhật ngày 24/12/2026

| Workbook | Pass | Fail | Untested | Tổng |
| --- | ---: | ---: | ---: | ---: |
| Lab02 v1.2 và Lab04 Unit, mỗi bản | 58 | 0 | 0 | 58 |
| Lab01, bản sao Lab01 trong Lab04 và Lab04 System, mỗi bản | 51 | 0 | 48 | 99 |

Kết quả unit lấy từ `artifacts/test-reports/20261224T022824321Z/unit-results.csv`, đối chiếu theo mã function và UTC. Kết quả system lấy từ cột `Status` trong `artifacts/lab04/evidence/lab01/20261224T023204714Z/results.csv`. Đã đối chiếu mã, tên, các bước, điều kiện và kết quả mong đợi của 99 ca với bản trích JSON dù SHA-256 khác nhau.

Trong 51 ca Pass có 27 ca tích hợp backend, 13 ca giao diện dùng API giả và 11 ca SQL cô lập. Cột Note ghi phạm vi kiểm tra. Với 48 ca chỉ có kiểm tra hỗ trợ, cột Result và Test date để trống theo mẫu để tính Untested. Không có ca Fail để ghi thêm vào defect log.

## Lịch sử ngày 21/12/2026

Các đường dẫn `evidence/` bên dưới ghi lại lần chạy cục bộ ngày 21/12/2026; file sinh ra không được đưa vào Git. Các lần chạy mới lưu trong `artifacts/lab04/evidence/` theo quy định dự án.

Ngày ghi nhận: **21/12/2026**. Bốn workbook `Movie_Ticket_Lab04_*.xls` trong thư mục này là bản bàn giao Lab04. Các file mẫu và Lab01/Lab02/Lab03 gốc được giữ nguyên.

## Nguồn để trả lời “lấy ở đâu?”

| Nội dung | Nguồn |
| --- | --- |
| Nhiệm vụ Lab04, bốn loại biểu mẫu | `Lab4-PerformTestAndReport.docx`; các mẫu `.xls` cùng thư mục |
| 99 ca kiểm thử hộp đen, thao tác và expected | `../Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls` |
| 12 function và 58 UTC, điều kiện và expected | `../Lab02-WritingUnitTestCase/Movie_Ticket_Lab02_Unit_Test_Cases_v1.2.xls` |
| Mã tự động kiểm thử 58 UTC | `../Lab03-AutomationTest/src/test/java/` và `../Lab03-AutomationTest/README.md` |
| Yêu cầu nghiệp vụ và tiêu chí đối chiếu | `../../Software_Requirements_Specification.docx`, `../../../requirements/business-rules.md`, `../../../test/test-plan.md`, `../../../../tests/test-cases/`, `../../../../tests/traceability/` |
| Kết quả thực thi unit | Sáu file `TEST-*Lab03*Tests.xml` trong `artifacts/lab03-maven/surefire-reports/`; bản chụp của lần chạy Lab04 ở `artifacts/lab04/unit/` |
| Cấu hình test độc lập | `../../../setup/running-tests.md`, container PostgreSQL `movie-ticket-g1-tests`, database `g1_browser_tests` |

Expected trong workbook lấy từ Lab01/Lab02 và tài liệu yêu cầu. Mã nguồn giúp xác định điểm thực thi, không thay thế expected. Một kết quả TestCafe chỉ được gán cho ca Lab01 nếu đã kiểm tra toàn bộ thao tác, dữ liệu đầu vào và expected của ca đó.

## Kết quả đã ghi

| Bản Lab04 | Pass | Fail | Untested | Tổng | Căn cứ |
| --- | ---: | ---: | ---: | ---: | --- |
| `Movie_Ticket_Lab04_Unit_Test_Cases.xls` | 58 | 0 | 0 | 58 | Chạy Lab03 bằng `backend/mvnw.cmd -q test` từ thư mục Lab03; sáu Surefire XML: 58 tests, 0 failures, 0 errors, 0 skipped. Tên `fXXUtcYY_*` được đối chiếu một-một với F01–F12/UTC trong Lab02. |
| `Movie_Ticket_Lab04_System_Test_Cases.xls` | 0 | 0 | 99 | 99 | Chưa có ca Lab01 nào chạy trọn quy trình và được xác nhận đủ expected. |

`Movie_Ticket_Lab04_Unit_Defect_Log.xls` trống vì lần chạy 58 UTC không phát hiện failure. `Movie_Ticket_Lab04_System_Defect_Log.xls` trống vì chưa có ca hệ thống nào được thực thi xong; dòng `SYS-001` của DATE TIME CHECKER trong mẫu đã được bỏ khỏi bản Movie Ticket. **Trống không có nghĩa là hệ thống không có lỗi.**

## Việc đã thử với system test

Đã tạo môi trường PostgreSQL test riêng bằng lệnh trong `docs/setup/running-tests.md`, đóng gói backend và chạy `node tests/test-data/run-g1-settings-e2e.mjs`. Backend test khởi động và kết nối `g1_browser_tests`; TestCafe dừng trước khi thực thi test vì `BrowserConnectionError: Cannot establish ... chrome:headless`. Bài kiểm tra trình duyệt độc lập `node tests/test-data/check-testcafe-browser.mjs` cũng không kết nối được Chrome; thử `edge:headless`, Chrome với `--no-sandbox --disable-gpu` và Node 22.23.2 cho cùng kết quả. Log khởi động và tóm tắt lần thử ở `artifacts/lab04/system-attempt/`. Các lần dừng này là **vướng môi trường chạy**, không phải ca Lab01 Fail và không tạo defect sản phẩm.

Lab03 dùng JUnit 5 và Mockito để kiểm tra unit cô lập. 58 Pass chỉ chứng minh các UTC của Lab02 đã chạy thành công trong phạm vi mock/fixture; không chứng minh giao dịch database, nhà cung cấp thanh toán, giao diện hay 99 ca system.

## Cách hoàn tất phần system khi trình duyệt hoạt động

1. Từ gốc repository, chạy `node tests/test-data/check-testcafe-browser.mjs` cho đến khi bài smoke test kết nối được trình duyệt.
2. Chạy các suite thích hợp theo `docs/setup/running-tests.md` trên database test riêng; kiểm tra chứng cứ TestCafe, API, database và ảnh/log trong `artifacts/` theo từng TC của Lab01.
3. Với mỗi TC khớp đủ điều kiện, thao tác và expected, ghi `Pass` hoặc `Fail`, ngày chạy và đường dẫn chứng cứ vào bản system Lab04. Chỉ thêm defect vào system log khi có sai lệch được tái hiện; liên kết Defect ID với TC. Các ca còn lại giữ Untested.
4. Tính lại Test Report và mở lại `.xls` bằng Excel để xác minh công thức và hiển thị.

Không dùng database phát triển hoặc kết quả unit để suy ra Pass cho system test. Bằng chứng sinh tự động được giữ trong `artifacts/` (thư mục này bị Git bỏ qua); nếu bàn giao ngoài Git, đính kèm sáu Surefire XML và chứng cứ system sau khi chạy.

## Lần chạy lại bằng script Lab04 — 21/12/2026

Script Lab04 tại thời điểm đó chạy lại các bài test và ghi kết quả vào `evidence/20261221T033511Z/`. `run.json` ghi commit `1edbe9bb4b1f9cc1c2945b79851163cf93323ffc`, worktree đang có thay đổi chưa commit, thời gian UTC và exit code từng bước.

| Lớp kiểm thử | Kết quả lần chạy lại | Bằng chứng trong `evidence/20261221T033511Z/` | Giới hạn |
| --- | --- | --- | --- |
| Lab03 JUnit/Mockito | 58/58 Pass | `unit-results.csv`, `unit.log` | Unit cô lập, không có giao dịch DB/provider |
| TestCafe browser smoke | 1/1 Pass | `browser-smoke.log` | Chỉ xác nhận Chrome kết nối với TestCafe |
| TestCafe page recovery và booking layout | 11/11 Pass | `pages-testcafe.json`, `pages-mock-api.log` | Các suite giao diện dùng API giả |
| TestCafe G1 Admin settings | 1/1 Pass | `g1-real-backend.log`, `g1-real-backend.png` | Spring Boot và PostgreSQL test riêng; một workflow cấu hình |

Build backend trước G1 có exit code 0 trong `run.json`; `backend-package.log` rỗng vì Maven `-q` không phát thông báo. Các kết quả TestCafe này chưa được đối chiếu đầy đủ với thao tác và expected của từng ca Lab01. Vì thế workbook system vẫn là **0 Pass, 0 Fail, 99 Untested** và system defect log chưa có lỗi sản phẩm đã tái hiện. Xem `README.md` để chạy lại hoặc chọn từng phần.

## Script riêng cho 99 ca Lab01

`lab01-system-tests/lab01-cases.json` giữ đúng 99 mã, điều kiện, bước và expected trích từ workbook Lab01; `lab01-system-tests/run-lab01.mjs` kiểm tra SHA-256 của workbook trước khi chạy. `run-lab01-manual.mjs` hướng dẫn thực thi từng ca và buộc ghi quan sát/actual/chứng cứ nếu người chạy đánh dấu Pass hoặc Fail. Các test TestCafe đã đối chiếu được ánh xạ riêng trong `lab01-automation.json`, thay vì suy Pass từ tên suite gần giống. Toàn bộ script điều khiển này thuộc Lab04; workbook Lab01 được giữ làm nguồn ca.

Lần chạy `evidence/lab01/20261221T035045082Z/` ghi **1 Pass ở lớp browser UI với API Catalog giả (`TC-3.3-05`) và 98 Not Run**, không có Fail/Blocked. `results.csv`, `run.json`, TestCafe JSON và log ở cùng thư mục. Kết quả này chưa chứng minh tích hợp Catalog thật hoặc thực thi đủ 99 ca hệ thống, nên **chưa chuyển kết quả vào workbook Lab04**. Các ca còn lại có thủ tục chạy thủ công qua `--show`/`run-lab01-manual.mjs` nhưng chưa có quan sát thực tế.

Sau khi chuyển script vào đúng Lab04, lần chạy riêng Lab01 đã thành công. Manifest chung ở `evidence/20261221T035534033Z/run.json`, kết quả 99 ca ở `evidence/lab01/20261221T035534207Z/`. Kết quả vẫn là 1 UI-mock Pass và 98 Not Run, không thay đổi workbook system.

Các lần chạy mới dùng `npm run test:lab01` từ gốc dự án. Xem [hướng dẫn Node.js](README.md) để chọn từng phần và xuất báo cáo.
