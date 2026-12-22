# Script thực thi ca Lab01 trong Lab04

Các script này thuộc **Lab04**, dùng 99 ca trong workbook Lab01 làm đầu vào cho phần system test. `lab01-cases.json` là bản trích điều kiện trước, bước thực hiện và expected. `sync-lab01-cases.py` đọc XLS gốc ở chế độ read-only để tạo lại bản trích; runner kiểm tra SHA-256 của workbook trước khi chạy để tránh dùng ca đã cũ.

Từ gốc repository:

```powershell
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --list
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.3-05
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --group 3.3
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --strict
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01-manual.mjs TC-3.1-01
```

Không có bộ lọc thì runner tạo báo cáo cho cả 99 ca và chạy những test đã được ánh xạ trong `lab01-automation.json`. Mỗi ca chưa có automation được ghi `Not Run`, kèm lý do và thủ tục có thể xem bằng `--show`. `--strict` trả mã lỗi nếu vẫn còn `Not Run`. Hiện ánh xạ `TC-3.3-05` tới TestCafe dành riêng cho Lab01, dùng dữ liệu Catalog giả để kiểm tra giao diện tìm kiếm rỗng; nó không chứng minh tích hợp backend.

Mỗi lần chạy lưu `run.json`, `results.csv`, JSON TestCafe và log vào `artifacts/lab04/evidence/lab01/<run-id>/` từ gốc repository. Runner không sửa workbook Lab01/Lab04. Chỉ cập nhật kết quả trong Lab04 sau khi kiểm tra đủ điều kiện, thao tác và expected của từng ca với bằng chứng phù hợp.

`run-lab01-manual.mjs` hướng dẫn thực hiện từng bước của bất kỳ ca nào trong 99 ca. Người chạy phải ghi môi trường/dữ liệu, quan sát mỗi bước, actual cuối cùng và file ảnh/log nếu đánh dấu Pass hoặc Fail. Nó lưu bản ghi và bản sao chứng cứ vào `artifacts/lab04/evidence/lab01/manual/<run-id>/` từ gốc repository; trạng thái do người chạy khai báo, không phải kết luận tự động của TestCafe.
