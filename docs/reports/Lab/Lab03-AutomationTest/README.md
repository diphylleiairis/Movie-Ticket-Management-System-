# Lab03 — Unit test tự động cho Movie Ticket

Lab03 dùng JUnit 5 và Mockito cho backend Java 21. Đây là công cụ tương ứng với ví dụ NUnit của đề Lab03. Bộ kiểm thử gồm 58 UTC của 12 function trong Lab02 v1.2; mã `F01`–`F12` trong tên test trùng với workbook đó.

Chạy từ thư mục này bằng PowerShell:

```powershell
& ..\..\..\..\backend\mvnw.cmd -q test
```

Maven dùng mã nguồn backend và dependency cùng phiên bản với backend, còn các test nằm trong `src/test/java` của Lab03. Kết quả từng test được ghi vào `../../../../artifacts/lab03-maven/surefire-reports/`. Repository, storage và mail được giả lập; bộ test này không cần database và không kiểm tra transaction hay provider thật.

## Báo cáo Allure

Chạy từ thư mục Lab03 bằng PowerShell với JDK 21.

```powershell
& ..\..\..\..\backend\mvnw.cmd -Ptest-reports clean test allure:report
```

Lệnh `clean` xóa đầu ra Maven Lab03 của lần trước để báo cáo chỉ chứa kết quả của lần chạy mới. Kết quả Allure nằm trong `artifacts/lab03-maven/allure-results/` và báo cáo HTML nằm trong `artifacts/lab03-maven/allure-report/`, tính từ gốc repository.

Để xem báo cáo trong trình duyệt qua máy chủ cục bộ, chạy từ cùng thư mục.

```powershell
& ..\..\..\..\backend\mvnw.cmd -Ptest-reports allure:serve
```

## Kiểm thử đột biến với PIT

```powershell
& ..\..\..\..\backend\mvnw.cmd -Pmutation-tests test-compile pitest:mutationCoverage
```

PIT dùng các lớp test Lab03 xuất phát từ workbook Lab02 v1.2 để đo khả năng phát hiện đột biến trong các lớp Booking Settings, Catalog, Identity, Payment và Venue được chọn. Kiểm thử token QR vẫn chạy trong JUnit và xuất kết quả vào Allure. Mở `artifacts/lab03-maven/pit-reports/index.html` hoặc đọc `mutations.xml` trong cùng thư mục. Điểm PIT áp dụng cho phạm vi đã chọn.
