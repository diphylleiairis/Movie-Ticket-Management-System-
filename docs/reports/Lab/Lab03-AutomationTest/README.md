# Lab03 — Unit test tự động cho Movie Ticket

Lab03 dùng JUnit 5 và Mockito cho backend Java 21. Đây là công cụ tương ứng với ví dụ NUnit của đề Lab03. Bộ kiểm thử gồm 58 UTC của 12 function trong Lab02 v1.2; mã `F01`–`F12` trong tên test trùng với workbook đó.

Chạy từ thư mục này bằng PowerShell:

```powershell
& ..\..\..\..\backend\mvnw.cmd -q test
```

Maven dùng mã nguồn backend và dependency cùng phiên bản với backend, còn các test nằm trong `src/test/java` của Lab03. Kết quả từng test được ghi vào `../../../../artifacts/lab03-maven/surefire-reports/`. Repository, storage và mail được giả lập; bộ test này không cần database và không kiểm tra transaction hay provider thật.
