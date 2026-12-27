# Movie Ticket Management System

Ứng dụng web đặt vé phim: React/TypeScript, Spring Boot/Java 21, PostgreSQL trên Supabase và TestCafe.

[Ứng dụng](https://movie-ticket-management-system-azure.vercel.app/) · [Backend health](https://movie-ticket-backend-mclp.onrender.com/api/v1/health)

Schema đã triển khai theo SRS/D01–D10; các luồng API/UI, thanh toán và vận hành vẫn cần tích hợp đầy đủ. Xem [kế hoạch hiện tại](docs/planning/srs-alignment-plan.md).

## Chạy với PostgreSQL local

Cần Docker Desktop và Node.js/npm. Bước `npm install` dùng JDK 21 để chuẩn bị
dependency Maven. Từ thư mục gốc, chạy PowerShell:

```powershell
npm.cmd install
npm.cmd run dev:backend
```

`dev:backend` build Docker image, khởi động PostgreSQL và backend ở chế độ nền,
rồi chờ API tại `http://127.0.0.1:8080/api/v1/health` sẵn sàng. PostgreSQL nạp
schema và seed khi tạo volume mới. Lệnh `npm.cmd run db:build` chỉ khởi động PostgreSQL.

Terminal frontend, từ thư mục gốc:

```powershell
npm.cmd run dev:frontend:local
```

### Tài khoản dev local

Đăng nhập tại `http://localhost:5173/login`. Cả ba tài khoản mẫu dùng mật khẩu
`MovieDev2026!`.

| Vai trò | Email |
| --- | --- |
| Admin | `admin@movie-ticket.test` |
| Cinema Staff (Dev Cinema Sài Gòn) | `staff@movie-ticket.test` |
| Customer | `customer@movie-ticket.test` |

### Biến môi trường local

Để đăng nhập bằng tài khoản mẫu và thử các chức năng dùng PostgreSQL local,
có thể chạy ngay với cấu hình sẵn. Để thử Resend hoặc SePay Test Mode, dùng
[`.env.example`](.env.example) làm mẫu cho `.env`. Xem [hướng dẫn biến môi trường và bổ sung suất chiếu](docs/setup/local-development.md).

### Tạo suất chiếu demo và vé check-in

Sau khi backend Docker chạy và đã cấu hình `TICKET_QR_KEYS` cùng
`TICKETS_QR_ACTIVE_VERSION`, chạy:

```powershell
npm.cmd run dev:demo-data
npm.cmd run dev:demo-data -- --days 3
```

Mặc định script tạo một suất chiếu và sơ đồ ghế cho mỗi phim đang hoạt động
trong 5 ngày, tính từ ngày mai theo giờ Việt Nam. Có thể truyền thêm
`--from YYYY-MM-DD` để chọn ngày bắt đầu và `--days` để chọn từ 1 đến 14 ngày.
Script chỉ tạo lịch và ghế cho các suất tương lai. Script chuẩn bị một vé cho suất
check-in ngay, in đường dẫn cho Staff và dùng lại vé đó nếu còn lượt trong khung
check-in. Mở **My Tickets** bằng tài khoản Customer mẫu để lấy QR.

### Chạy webhook SePay Sandbox

Cài SePay CLI bằng `npm.cmd install -g sepay-cli`, đăng nhập bằng `sepay login`,
bật Test Mode, rồi cấu hình API Key của webhook
trùng với `PAYMENT_SEPAY_WEBHOOK_SECRET` trên backend local. Chạy listener ở
một terminal. Lệnh sẽ chuyển tiếp webhook đến `POST /api/v1/payments/webhooks/sepay`.

```powershell
npm.cmd run sepay:webhook
```

Điền `BANK_ACOUNT_ID` một lần trong `.env` bằng XID của tài khoản Sandbox.
Script cũng đọc `BANK_ACCOUNT_ID` nếu cấu hình đang dùng tên này. Ở terminal
khác, chạy lệnh dưới đây rồi nhập số tiền và mã `MT...` từ checkout cho từng
giao dịch. Nhấn Enter ở ô số tiền hoặc nhập `q` để thoát.

```powershell
npm.cmd run sepay:simulate
```

[Cấu hình SePay Sandbox và biến môi trường local](docs/setup/local-development.md#resend-và-sepay-test-mode)

## Chạy dev với PostgreSQL đã cấu hình

Cần Node.js/npm, JDK 21 và database theo [hướng dẫn DB](docs/database/README.md). Chạy PowerShell từ thư mục gốc:

```powershell
npm.cmd install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Điền kết nối PostgreSQL và cấu hình email trong `.env` theo [.env.example](.env.example). Giữ secret ở backend; không commit `.env`. Backend không tự chạy migration.

Terminal backend:

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE = 'dev'
.\mvnw.cmd spring-boot:run
```

Terminal frontend, từ thư mục gốc:

```powershell
npm.cmd run dev:frontend
```

Frontend: `http://localhost:5173`; backend: `http://localhost:8080`. Google OAuth, email và Docker xem tại [Identity setup](docs/design/identity.md).

## Kiểm thử

### Backend với JUnit, Allure Report, JaCoCo và PIT

Chạy từ thư mục gốc với JDK 21. Đặt `JAVA_HOME` nếu terminal đang dùng Java khác.

```powershell
npm.cmd run test:backend             # JUnit unit và security
npm.cmd run test:backend:reports     # JUnit + Allure Report + JaCoCo
npm.cmd run test:backend:mutation    # PIT mutation testing
npm.cmd run test:backend:quality     # Chạy cả reports và mutation
```

Các lệnh trên dùng Maven Wrapper và chạy bộ test backend không cần PostgreSQL.
Báo cáo nằm tại `artifacts/backend-test-reports/` trong các thư mục `allure/`,
`jacoco/` và `pit/`. [Hướng dẫn xem báo cáo và chạy test tích hợp](docs/setup/running-tests.md#backend-test-reports)

### Frontend với Vitest và React Testing Library

Từ thư mục gốc, cài dependency bằng `npm.cmd install` nếu chưa cài, rồi chạy:

```powershell
npm.cmd run test:frontend
npm.cmd run lint:frontend
npm.cmd run build:frontend
```

`test:frontend` kiểm tra giới hạn chọn ghế, xử lý tranh chấp ghế và gửi lại yêu cầu khi mất kết nối. Các ca chạy trong jsdom với API mô phỏng. [Hướng dẫn kiểm thử frontend](docs/setup/running-tests.md#frontend-component-tests-lint-and-build)

### Kiểm thử tải với k6

Cần Docker Desktop, JDK 21 và k6. Cài k6 trên PATH, đặt `k6.exe` tại `artifacts/k6/k6.exe` hoặc trỏ biến `K6_BINARY` đến tệp thực thi. [Cài đặt k6](https://grafana.com/docs/k6/latest/set-up/install-k6/)

Lần đầu, tạo container PostgreSQL thử nghiệm:

```powershell
docker run --name movie-ticket-g1-tests -e POSTGRES_USER=g1_tests -e POSTGRES_PASSWORD=g1_tests_local_only -e POSTGRES_DB=g1_tests -p 127.0.0.1:15433:5432 -d postgres:17-alpine
```

Nếu đã tạo container, dùng `docker start movie-ticket-g1-tests`. Từ thư mục gốc, đóng gói backend và chạy bài đo:

```powershell
Push-Location backend
.\mvnw.cmd -B -ntp -DskipTests package
Pop-Location
npm.cmd run test:load:seats
```

Mặc định có 50 phiên Khách hàng, mỗi phiên gửi 10 yêu cầu đọc sơ đồ ghế. Dùng `npm.cmd run test:load:seats -- --count 500` để thử với 500 phiên. Bài đo chạy trên backend loopback và PostgreSQL thử nghiệm, yêu cầu 0 lỗi và p95 không quá 2 giây. Kết quả mặc định nằm tại `artifacts/g11-load-k6/results.json`. Các mức tải khác lưu trong thư mục riêng, ví dụ `artifacts/g11-load-k6/500-sessions/`. [Hướng dẫn kiểm thử tải](docs/setup/running-tests.md#k6-isolated-seat-availability-load)

### Kiểm thử trình duyệt với TestCafe

```powershell
npm.cmd run test:e2e:browser
npm.cmd run test:e2e:pages
npm.cmd run test:e2e:identity
```

Thêm `-- --browser true` vào bất kỳ lệnh E2E nào ở trên để xem Chrome chạy.

`test:e2e:browser` kiểm tra trình duyệt cho TestCafe. `test:e2e:pages` chạy các
bộ kiểm thử giao diện. `test:e2e:identity` kiểm thử luồng tài khoản và cần môi
trường test riêng. Kết quả chạy nằm trong `artifacts/`.
[Cách chuẩn bị và chạy test](docs/setup/running-tests.md) · [Kiểm chứng DB](docs/database/README.md#verification)

## Tài liệu và mã nguồn

- [Mục lục tài liệu và danh sách có thể bỏ](docs/README.md).
- [AGENTS.md](AGENTS.md): quy tắc làm việc; [CONTEXT.md](CONTEXT.md): thuật ngữ; [kiến trúc](docs/design/software-structure.md).
- `frontend/`: giao diện; `backend/`: API và migrations; `tests/`: test cases, TestCafe và fixtures; `scripts/`: tiện ích phát triển.
