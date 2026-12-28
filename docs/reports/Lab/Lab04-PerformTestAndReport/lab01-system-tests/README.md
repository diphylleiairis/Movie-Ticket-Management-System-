# Script thực thi ca Lab01 trong Lab04

Cả hai runner chỉ cảnh báo khi SHA-256 của Excel khác bản trích. Các bước vẫn lấy từ `lab01-cases.json`. Bằng chứng ghi cả hai SHA và cờ `workbookInSync`. Để cập nhật 99 ca, chạy `sync-lab01-cases.py` với Excel và pywin32 rồi rà lại ánh xạ.

Từ gốc repository:

```sh
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --list
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.3-05
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --group 3.3
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --strict
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01-manual.mjs TC-3.1-01
```

## Chạy đầy đủ

Dùng Node.js, JDK 21, Chrome, các dependency npm và hai container test đã thiết lập theo `docs/setup/running-tests.md`. Maven tạo lại dữ liệu test và đóng gói backend hiện tại trước khi chạy trình duyệt. Tránh chạy đồng thời với suite dùng chung database hoặc cổng. G5 dùng riêng `lab01_g5_tests`; các ca mới dùng `lab01_live_tests`, tự tạo lần đầu trong container G1. Dữ liệu trong hai database test này có thể được xóa và tạo lại.

```sh
docker start movie-ticket-identity-tests movie-ticket-g1-tests
# Chỉ cài nếu chưa có PGlite
npm install --prefix artifacts/schema-validation --no-audit --no-fund --ignore-scripts @electric-sql/pglite
npm run test:lab01
```

Mặc định runner chạy cả 99 mã. `lab01-automation.json` khai báo 13 ca TestCafe với API giả và 11 ca SQL trên PGlite. SQL dùng đồng hồ cố định trong hai hàm của database tạm để kiểm tra biên. `lab01-backend.json` ánh xạ 75 mã tới phương thức Maven. Một phương thức có thể kiểm tra nhiều mã.

Trong 75 mã backend, 46 mã được bổ sung thủ tục TestCafe trong `tests/e2e/testcafe/lab01-live.test.js`, ánh xạ ở `lab01-live.json`. Các ca này gọi backend thật, dùng phiên đăng nhập/CSRF thật và đối chiếu PostgreSQL riêng; bao gồm cả thao tác UI và kiểm tra API. Hai mã `TC-3.8-04/05` dùng hai phương thức riêng trong `G6IntegrationTests`, kiểm tra API lịch sử và dữ liệu lưu tại đúng 30 ngày và sau đó 1 ns; chỉ nguồn thời gian của truy vấn lịch sử được điều khiển trong test.

`run-live.mjs` tự khởi động backend, Vite và dịch vụ giả lập email/Google OIDC/thanh toán trên các cổng `18080`, `15173`, `19090`, `19025`, `18089`, rồi dừng các tiến trình này. Fixture chỉ cho phép thao tác database `lab01_live_tests`; dữ liệu được tạo lại trước mỗi ca. Không chạy song song các lượt live. Email/Google và thanh toán dùng dịch vụ giả lập cục bộ; kết quả không chứng minh tích hợp nhà cung cấp thật. Nhóm báo cáo dùng chứng từ tài chính tổng hợp trong database test để phân biệt nguồn LIVE/TEST/chưa xác minh, không phát sinh giao dịch thật. Ca hết hạn hold dịch chuyển thời điểm dữ liệu fixture để worker thật xử lý; không chờ hết 10 phút và không đổi đồng hồ hệ điều hành. Ca in mô phỏng lỗi `window.print`, không kiểm tra máy in vật lý.

Cột `CheckStatus` ghi kết quả kiểm tra backend/SQL hỗ trợ. Cột `Status` dùng cho báo cáo Lab01 và Allure. Với mức `browser-real-backend`, chỉ Pass khi cả kiểm tra hỗ trợ và thủ tục live tương ứng đều đạt. Thiếu báo cáo, thiếu/skip/trùng test hoặc backend không đóng gói thành công sẽ Blocked; lỗi assertion sẽ Fail. Quy tắc `backend-support` vẫn giữ `Not Run` nếu chưa có thủ tục bổ sung. Đọc kết quả cùng cột `Level`; 13 UI mock chỉ chứng minh hành vi giao diện. `--strict` trả lỗi nếu còn `Not Run`. Fail và Blocked luôn trả lỗi.

Ví dụ chạy chủ động từng ca hoặc một nhóm (từ gốc repository):

```sh
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.1-01
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --group 3.6
```

Ca live có `live-testcafe.json`, `live.log`, `live-backend.log`, `live-frontend.log`; ảnh lỗi ở `live-screenshots/`. `backend-build.json` ghi kết quả đóng gói. Xem `results.csv` để truy về từng mã. Log chỉ hỗ trợ chẩn đoán; số Pass không thay thế việc đọc phạm vi bằng chứng.

Mỗi lần chạy lưu `run.json`, `results.csv`, JSON TestCafe và log vào `artifacts/lab04/evidence/lab01/<run-id>/` từ gốc repository. Runner không sửa workbook Lab01/Lab04. Chỉ cập nhật kết quả trong Lab04 sau khi kiểm tra đủ điều kiện, thao tác và expected của từng ca với bằng chứng phù hợp.

`run-lab01-manual.mjs` hướng dẫn thực hiện từng bước của bất kỳ ca nào trong 99 ca. Người chạy phải ghi môi trường/dữ liệu, quan sát mỗi bước, actual cuối cùng và file ảnh/log nếu đánh dấu Pass hoặc Fail. Nó lưu bản ghi và bản sao chứng cứ vào `artifacts/lab04/evidence/lab01/manual/<run-id>/` từ gốc repository; trạng thái do người chạy khai báo, không phải kết luận tự động của TestCafe.
