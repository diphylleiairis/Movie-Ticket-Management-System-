# Lab03 — Unit test tự động cho Movie Ticket

Lab03 dùng JUnit 5 và Mockito cho backend Java 21. Đây là công cụ tương ứng với ví dụ NUnit của đề Lab03. Bộ kiểm thử gồm 58 UTC của 12 function trong Lab02 v1 (`MTMS_Lab02_Unit_Test_Cases_v1.xls`); mã `F01`–`F12` trong tên test trùng với workbook đó.

Chạy từ thư mục này bằng Node.js:

```sh
node run-lab03.mjs test
```

Maven dùng mã nguồn backend và dependency cùng phiên bản với backend, còn sáu lớp `Lab03*Tests` nằm trong `src/<module>/` của Lab03. Maven chỉ biên dịch các lớp này, giữ mã `F01`–`F12` theo workbook v1. Các bản cùng tên trong `backend/src/test/java` dùng cùng mã truy vết v1; kết quả Lab03 được lấy riêng từ dự án Maven này. Kết quả từng test được ghi vào `../../../../artifacts/lab03-maven/surefire-reports/`. Repository, storage và mail được giả lập; bộ test này không cần database và không kiểm tra transaction hay provider thật.

## Báo cáo Allure

Chạy từ thư mục Lab03 bằng Node.js với JDK 21.

```sh
node run-lab03.mjs reports
```

Lệnh `clean` xóa đầu ra Maven Lab03 của lần trước để báo cáo chỉ chứa kết quả của lần chạy mới. Kết quả Allure nằm trong `artifacts/lab03-maven/allure-results/` và báo cáo HTML nằm trong `artifacts/lab03-maven/allure-report/`, tính từ gốc repository.

Để xem báo cáo trong trình duyệt qua máy chủ cục bộ, chạy từ cùng thư mục.

```sh
node run-lab03.mjs serve
```

## Kiểm thử đột biến với PIT

```sh
node run-lab03.mjs mutation
```

PIT dùng các lớp test Lab03 xuất phát từ workbook Lab02 v1 (`MTMS_Lab02_Unit_Test_Cases_v1.xls`) để đo khả năng phát hiện đột biến trong các lớp Booking Settings, Catalog, Identity, Payment và Venue được chọn. Kiểm thử token QR vẫn chạy trong JUnit và xuất kết quả vào Allure. Mở `artifacts/lab03-maven/pit-reports/index.html` hoặc đọc `mutations.xml` trong cùng thư mục. Điểm PIT áp dụng cho phạm vi đã chọn.
