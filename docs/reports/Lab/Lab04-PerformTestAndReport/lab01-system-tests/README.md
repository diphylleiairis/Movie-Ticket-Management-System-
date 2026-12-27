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

Dùng Node.js, JDK 21, Chrome, các dependency npm và hai container test đã thiết lập theo `docs/setup/running-tests.md`. Maven tạo lại dữ liệu test. Tránh chạy đồng thời với suite dùng chung database. G5 dùng riêng `lab01_g5_tests`, được tạo lần đầu trong container G1.

```sh
docker start movie-ticket-identity-tests movie-ticket-g1-tests
# Chỉ cài nếu chưa có PGlite
npm install --prefix artifacts/schema-validation --no-audit --no-fund --ignore-scripts @electric-sql/pglite
npm run test:lab01
```

Mặc định runner chạy cả 99 mã. `lab01-automation.json` khai báo 13 ca TestCafe với API giả và 11 ca SQL trên PGlite. SQL dùng đồng hồ cố định trong hai hàm của database tạm để kiểm tra biên. `lab01-backend.json` ánh xạ 75 mã tới phương thức Maven. Một phương thức có thể kiểm tra nhiều mã.

Cột `CheckStatus` ghi kết quả kiểm tra tự động. Cột `Status` dùng cho báo cáo Lab01 và Allure. Với `backend-support`, kiểm tra đạt vẫn để `Not Run` vì chưa đủ bằng chứng cho toàn bộ các bước. Đọc kết quả cùng cột `Level`. UI mock chỉ chứng minh hành vi giao diện. `--strict` trả lỗi nếu còn `Not Run`. Fail và Blocked luôn trả lỗi.

Mỗi lần chạy lưu `run.json`, `results.csv`, JSON TestCafe và log vào `artifacts/lab04/evidence/lab01/<run-id>/` từ gốc repository. Runner không sửa workbook Lab01/Lab04. Chỉ cập nhật kết quả trong Lab04 sau khi kiểm tra đủ điều kiện, thao tác và expected của từng ca với bằng chứng phù hợp.

`run-lab01-manual.mjs` hướng dẫn thực hiện từng bước của bất kỳ ca nào trong 99 ca. Người chạy phải ghi môi trường/dữ liệu, quan sát mỗi bước, actual cuối cùng và file ảnh/log nếu đánh dấu Pass hoặc Fail. Nó lưu bản ghi và bản sao chứng cứ vào `artifacts/lab04/evidence/lab01/manual/<run-id>/` từ gốc repository; trạng thái do người chạy khai báo, không phải kết luận tự động của TestCafe.
