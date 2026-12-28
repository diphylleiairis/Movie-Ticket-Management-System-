# Tổng kết công việc bổ sung kiểm thử phục vụ Lab04

Ngày ghi nhận: 28/12/2026.

## 1. Mục tiêu và phạm vi

Xử lý 48 mã test case Lab01 trước đó có trạng thái `Not Run` do mới có kiểm tra backend hỗ trợ, chưa đủ kiểm chứng các bước và kết quả mong đợi. Các test case Lab01 được dùng làm nguồn tình huống; script điều phối, mapping và báo cáo phục vụ thực thi Lab04.

Đã tái sử dụng các kiểm tra hiện có, bổ sung thủ tục còn thiếu và chạy lại toàn bộ 99 mã. Không đổi expected để tăng số ca Pass.

## 2. Các công việc đã thực hiện

| Công việc | Nội dung đã làm |
|---|---|
| Bổ sung 46 thủ tục TestCafe | Thực hiện thao tác UI hoặc kiểm tra API theo tình huống, dùng backend thật, phiên đăng nhập/CSRF thật và đối chiếu PostgreSQL riêng |
| Bổ sung 2 kiểm tra biên lịch sử vé | Kiểm tra tại đúng Showtime + 30 ngày và sau đó 1 ns; xác nhận giao dịch vẫn được lưu khi vé bị ẩn khỏi lịch sử |
| Tạo fixture riêng | Dùng database cục bộ `lab01_live_tests`, tạo dữ liệu trước mỗi ca và reset dữ liệu giữa các ca; kiểm tra tên database trước khi thao tác |
| Chuẩn bị dịch vụ bên ngoài | Tái sử dụng fixture email/Google OIDC/thanh toán; bổ sung khả năng trả chứng cứ thanh toán sai số tiền và kết quả hoàn tiền chưa xác định |
| Cập nhật runner | Chạy kiểm tra backend, đóng gói backend hiện tại, khởi động môi trường live, chạy TestCafe và tổng hợp kết quả từng mã |
| Siết điều kiện Pass | Với 46 mã bổ sung live, yêu cầu cả kiểm tra backend hỗ trợ và thủ tục live đều đạt; thiếu/skip/trùng kết quả thì Blocked, assertion sai thì Fail |
| Quản lý tiến trình | Kiểm tra cổng trước khi khởi động và dọn các tiến trình do runner tạo; xử lý tiến trình backend của lượt thử cũ còn chiếm cổng |
| Cập nhật tài liệu | Bổ sung hướng dẫn chạy, mapping hiện tại, ghi chú phân biệt kết quả lịch sử và báo cáo xử lý 48 ca |

Phân bố 48 mã được bổ sung:

| Nhóm | Số mã | Phần kiểm chứng bổ sung chính |
|---|---:|---|
| 3.1 Tài khoản | 11 | Đăng ký, xác minh, đăng nhập, Google, khôi phục và phân quyền |
| 3.2 Hồ sơ | 5 | Cập nhật thông tin, mật khẩu, email và bảo toàn sở hữu giao dịch |
| 3.3 Phim | 4 | Tạo phim, dữ liệu không hợp lệ, danh sách và chi tiết |
| 3.4 Rạp và ghế | 1 | Tạo Cinema/Hall và đối chiếu ghế theo layout |
| 3.5 Suất chiếu | 1 | Tạo suất chiếu qua UI và đối chiếu dữ liệu lưu |
| 3.6 Chọn và giữ ghế | 5 | Đổi Location, ghế BOOKED/HELD, tranh chấp, rollback và hết hạn hold |
| 3.7 Thanh toán | 4 | Xác thực callback, đối chiếu số tiền, xử lý lặp và SUCCESS đến muộn |
| 3.8 Vé và lịch sử | 5 | Khôi phục vé, quyền sở hữu, bảo toàn lịch sử và hai biên 30 ngày |
| 3.9 Check-in | 1 | Xem trước QR, giới hạn số người và chưa ghi nhận admission khi chỉ xem trước |
| 3.10 Tại quầy | 3 | Phạm vi Cinema của Staff, thu tiền mặt và in lại khi lỗi |
| 3.11 Hoàn tiền | 3 | Gửi yêu cầu, chặn truy cập chéo và từ chối yêu cầu |
| 3.12 Thông số | 1 | Bảo toàn snapshot Booking/Showtime khi đổi cài đặt |
| 3.13 Báo cáo | 4 | Lọc nguồn tiền, sửa chi phí, khóa tháng và điều chỉnh kỳ sau |
| Tổng | 48 | 46 thủ tục TestCafe và 2 phương thức biên lịch sử |

## 3. Các file chính đã tạo hoặc sửa

Các đường dẫn dưới đây tính từ thư mục gốc repository.

| File | Thay đổi |
|---|---|
| `tests/e2e/testcafe/lab01-live.test.js` | Tạo 46 thủ tục kiểm thử bổ sung |
| `tests/test-data/lab01-live-fixture.cjs` | Tạo dữ liệu, phiên HTTP độc lập và truy vấn đối chiếu cho database test riêng |
| `tests/test-data/fake-payment-provider.mjs` | Bổ sung điều khiển chứng cứ sai số tiền và kết quả refund UNKNOWN trong fixture |
| `backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java` | Thêm hai phương thức kiểm tra biên lịch sử; điều khiển clock của repository trong test |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-live.mjs` | Tạo runner khởi động dịch vụ và chạy 46 thủ tục mới |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-live.json` | Tạo mapping 46 mã tới thủ tục live |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-live-results.mjs` | Tạo quy tắc kết hợp kết quả backend và live |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-backend.json` | Ánh xạ hai ca lịch sử tới hai phương thức mới |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-backend.mjs` | Đóng gói backend sau kiểm tra và ghi kết quả build |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs` | Tích hợp thực thi live, phân loại trạng thái và xuất bằng chứng |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/runner.test.mjs` | Bổ sung kiểm tra để không Pass chỉ dựa trên backend hoặc kết quả live thiếu |
| `docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/README.md` | Cập nhật cách chuẩn bị, chạy từng ca/nhóm và đọc kết quả |
| `tests/traceability/lab01.md` | Cập nhật mức bằng chứng và kết quả chạy mới |
| `tests/traceability/lab-test-matrix.md` | Ghi rõ bảng cũ là kết quả lịch sử, dẫn tới mapping hiện tại |
| `docs/reports/Lab/Lab04-PerformTestAndReport/BAO_CAO_CAC_CA_LAB01_NOT_RUN.md` | Giữ phân tích ban đầu và bổ sung kết quả xử lý tại mục 8 |

## 4. Kết quả đã thực thi

Lệnh chạy tổng hợp từ gốc repository:

```powershell
npm run test:lab01
```

| Phạm vi xác minh | Kết quả |
|---|---|
| Tổng hợp 99 mã Lab01 theo mapping hiện tại | 99 Pass, 0 Fail, 0 Blocked, 0 Not Run |
| 48 mã trước đó Not Run | Cả 48 đạt phần kiểm thử bổ sung |
| TestCafe mới dùng backend thật | 46/46 đạt, 0 skipped; khoảng 8 phút 17 giây |
| TestCafe UI mock có sẵn | 13/13 đạt; khoảng 43 giây |
| Maven được chọn trong lượt tổng hợp | 58 lượt test đạt; có phương thức hoặc dữ liệu tham số hóa hỗ trợ nhiều mã Lab01 |
| Hồi quy riêng toàn lớp G6 | 30/30 đạt |
| Kiểm tra runner | 4/4 đạt |

Run ID tổng hợp: `20261228T032938507Z`. Commit nền: `ebb5e2986684ac43bce6c0424a00cfec86115574`; working tree có thay đổi chưa commit tại thời điểm chạy.

Mức bằng chứng của 99 mã gồm 46 browser/API dùng backend thật, 29 backend integration, 13 UI mock API và 11 SQL cô lập. Số mã Lab01 không đồng nghĩa số phương thức JUnit độc lập.

Bằng chứng cục bộ:

| File | Nội dung |
|---|---|
| [run.json](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/run.json) | Manifest, trạng thái và mức bằng chứng từng mã |
| [results.csv](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/results.csv) | Bảng kết quả tổng hợp |
| [live-testcafe.json](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/live-testcafe.json) | Kết quả 46 thủ tục mới |
| [testcafe.json](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/testcafe.json) | Kết quả 13 ca UI mock có sẵn |

Artifact nằm trong `artifacts/` được Git bỏ qua. Có thể chủ động chạy lại để tạo bằng chứng mới; liên kết trên chỉ mở được khi máy có artifact tương ứng. Việc tạo tài liệu tổng kết này không chạy lại test; kết quả được đối chiếu với manifest đã lưu.

## 5. Cách chạy chủ động

Thực hiện tại thư mục gốc, sau khi chuẩn bị môi trường theo [hướng dẫn runner](lab01-system-tests/README.md).

| Nhu cầu | Lệnh |
|---|---|
| Chạy cả 99 mã | `npm run test:lab01` |
| Xem nội dung một ca | `node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01` |
| Chạy một ca | `node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.1-01` |
| Chạy nhóm chọn và giữ ghế | `node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --group 3.6` |

Mỗi lượt tạo thư mục bằng chứng mới dưới `artifacts/lab04/evidence/lab01/`. Không chạy đồng thời các suite dùng chung database hoặc cổng test.

## 6. Giới hạn và những phần chưa thực hiện

Email, Google OIDC và thanh toán dùng dịch vụ giả lập cục bộ. Nhóm báo cáo dùng chứng từ tài chính tổng hợp trong database test; không phát sinh giao dịch tiền thật. Kết quả này chưa xác nhận tích hợp nhà cung cấp LIVE.

Hai ca biên lịch sử điều khiển clock của repository; ca hết hạn hold dịch chuyển thời điểm fixture để worker thật xử lý. Không thay đổi đồng hồ hệ điều hành. Ca in mô phỏng lỗi `window.print`, chưa kiểm tra máy in vật lý.

Các ca SQL check-in có sẵn dùng offsets 600/60; riêng chúng chưa chứng minh đúng fixture 30/15 của Lab01. Các ca UI mock chỉ chứng minh hành vi giao diện trong phạm vi API giả. Vì vậy, 99 Pass theo mapping không đồng nghĩa toàn bộ Test Plan đã hoàn tất.

Runner ghi `workbookInSync=false` vì SHA-256 workbook khác bản JSON đã trích. Lượt chạy sử dụng `lab01-cases.json`; chưa tự đồng bộ baseline, sửa expected hay ghi kết quả vào workbook Lab01/Lab04.

Tại thời điểm lập bản tổng kết ban đầu, các thay đổi trong đợt bổ sung chưa được commit hoặc push. Giữ nguyên cấu trúc thư mục dự án; thao tác lập tổng kết chỉ tạo thêm file Markdown này trong thư mục Lab04 có sẵn.
