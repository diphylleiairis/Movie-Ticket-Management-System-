# Báo cáo kỹ thuật hệ thống đặt vé xem phim trực tuyến

## 1. Kiến trúc hệ thống

Movie Ticket Management System là ứng dụng web phục vụ ba vai trò chính. Khách hàng tra cứu phim, chọn suất chiếu, đặt ghế và xem vé. Nhân viên rạp bán vé tại quầy và xác nhận lượt vào rạp. Quản trị viên quản lý danh mục phim, cụm rạp, suất chiếu, yêu cầu hoàn tiền và báo cáo.

Frontend chạy trên trình duyệt và gọi backend qua REST/JSON dưới tiền tố `/api/v1/`. Backend áp dụng kiến trúc **modular monolith**. Các module như Identity, Catalog, Venue, Scheduling, Booking, Payment và Tickets được đóng gói trong một ứng dụng Spring Boot. Mỗi module phụ trách dữ liệu và quy tắc nghiệp vụ của mình. Các module phối hợp qua giao diện ứng dụng công khai. [Thiết kế kiến trúc](../design/software-structure.md) · [Hợp đồng OpenAPI G0](../api/g0-openapi.json)

## 2. Ngôn ngữ và công nghệ

| Thành phần | Công nghệ | Vai trò trong hệ thống |
|---|---|---|
| Backend (BE) | **Java 21**, **Spring Boot 4.1.1**, Maven Wrapper | Spring MVC cung cấp REST API và Bean Validation kiểm tra đầu vào. Spring Security xử lý xác thực phiên, CSRF và phân quyền. Spring Data JPA và JDBC truy cập PostgreSQL. Apache POI tạo báo cáo Excel `.xlsx`. [Cấu hình Maven](../../backend/pom.xml) |
| Frontend (FE) | **TypeScript 6**, **React 19**, React Router 7 | Xây dựng giao diện web và điều hướng cho Khách hàng, Nhân viên rạp và Quản trị viên. `qrcode.react` hiển thị mã QR và `jsQR` đọc mã từ ảnh trong luồng check-in. [Cấu hình frontend](../../frontend/package.json) · [Bộ đọc ảnh QR](../../frontend/src/features/staff/read-qr-image.ts) |
| Giao diện và công cụ build | Tailwind CSS 4, Vite 8, Node.js và npm workspaces | Tailwind CSS định dạng giao diện. Vite chạy máy chủ phát triển và đóng gói frontend. npm quản lý frontend và bộ kiểm thử TestCafe. [Hướng dẫn cài đặt](../setup/frameworks.md) |

## 3. Cơ sở dữ liệu

Hệ thống sử dụng **PostgreSQL**, hệ quản trị cơ sở dữ liệu quan hệ. Schema `movie_app` lưu tài khoản, phim, rạp, phòng, ghế, suất chiếu, đơn đặt vé, lần thanh toán, vé và dữ liệu liên quan. Khóa ngoại và ràng buộc bảo vệ tính toàn vẹn dữ liệu. Giao dịch PostgreSQL bảo đảm thao tác giữ ghế được ghi nhận nguyên tử khi nhiều khách thao tác đồng thời. [Hướng dẫn cơ sở dữ liệu](../database/README.md) · [Thiết kế đặt vé và giữ ghế](../design/g5-booking.md)

### 3.1. Dev local — PostgreSQL trong Docker

Môi trường phát triển cục bộ dùng ảnh `postgres:17-alpine` qua Docker Compose. Khi tạo volume mới, PostgreSQL nạp `current_db.sql`, schema đích được sinh từ các migration **V1–V20**, sau đó nạp dữ liệu mẫu. Backend có thể chạy cùng PostgreSQL trong Compose để lập trình viên thử luồng nghiệp vụ với dữ liệu local. [Cấu hình Docker Compose](../../compose.dev-db.yaml) · [Hướng dẫn phát triển local](../setup/local-development.md)

### 3.2. Production — PostgreSQL trên Supabase

Supabase cung cấp dịch vụ lưu trữ và vận hành PostgreSQL. Backend kết nối bằng PostgreSQL JDBC và áp dụng kiểm tra quyền trước khi truy cập dữ liệu. Các bảng ứng dụng bật Row Level Security (RLS). Spring Boot quản lý tài khoản và phiên đăng nhập, còn trình duyệt truy cập dữ liệu nghiệp vụ qua REST API. Theo biên bản triển khai ngày **03/12/2026**, schema production được ghi nhận đến **V17**. Các migration V18–V20 có trong kho mã và được dùng để dựng schema dev local. [Biên bản triển khai Supabase](../database/supabase-deployment-2026-12-03.md) · [Hướng dẫn cơ sở dữ liệu](../database/README.md)

Các thay đổi schema được lưu trong tệp SQL có phiên bản. Kiến trúc định hướng dùng Flyway và quy trình hiện hành áp dụng migration riêng, ngoài quá trình khởi động backend. [Thư mục migration](../../backend/src/main/resources/db/migration/README.md)

## 4. Tích hợp bên ngoài và nền tảng triển khai

| Dịch vụ | Vai trò và hiện trạng |
|---|---|
| Google OAuth 2.0 / OpenID Connect | Đăng nhập và liên kết Google cho Khách hàng. Spring Security xử lý callback, sau đó backend quản lý tài khoản và phiên của ứng dụng. Bộ E2E Identity dùng máy chủ OIDC giả lập. [Thiết kế Identity](../design/identity.md) · [Hướng dẫn kiểm thử](../setup/running-tests.md) |
| Resend / SMTP | Gửi thư xác minh email và khôi phục mật khẩu. Resend qua HTTPS là adapter mặc định. SMTP là tùy chọn khi có cấu hình máy chủ thư. Bộ E2E Identity dùng dịch vụ gửi thư giả lập. [Thiết kế Identity](../design/identity.md) · [Hướng dẫn kiểm thử](../setup/running-tests.md) |
| Supabase Storage | Lưu poster phim. Backend kiểm tra và tải tệp lên bucket poster, sau đó dùng URL ảnh trong danh mục phim. Khóa quản trị Storage được giữ ở backend. [Quyết định kiến trúc về poster](../adr/0007-catalog-poster-storage.md) |
| SePay Test Mode | Adapter hỗ trợ QR chuyển khoản, tra cứu giao dịch và tiếp nhận webhook. Biên bản smoke test ghi nhận SePay Sandbox nhận diện đúng mã của một giao dịch mô phỏng. Xác nhận đơn và phát hành vé qua webhook vẫn cần bằng chứng E2E với SePay. [Báo cáo smoke test SePay](../plan/g6-sepay-code-smoke.md) · [Hướng dẫn chạy Sandbox](../../README.md#chạy-webhook-sepay-sandbox) |
| PayPal Sandbox | Có mã adapter và luồng chuyển hướng sang trang thanh toán thử của PayPal. Tính năng phụ thuộc vào cấu hình và đang chờ nghiệm thu. [Kế hoạch tích hợp G6](../planning/srs-alignment-plan.md) |
| Vercel và Render | Cấu hình triển khai định tuyến frontend trên Vercel và backend trên Render. Vercel chuyển tiếp đường dẫn API và OAuth đến backend, giúp trình duyệt làm việc qua cùng origin của frontend. Backend được đóng gói thành JAR và có Dockerfile chạy với Java 21. [Cấu hình Vercel](../../frontend/vercel.json) · [Dockerfile backend](../../backend/Dockerfile) |

## 5. Công cụ và phạm vi kiểm thử

| Lớp kiểm thử | Công cụ | Phạm vi |
|---|---|---|
| Đơn vị backend | JUnit 5, Mockito | Kiểm tra quy tắc nghiệp vụ và các trường hợp lỗi trong xử lý tài khoản, đặt vé, thanh toán và quyền sử dụng vé. [Mã kiểm thử backend](../../backend/src/test/java/) |
| Tích hợp API và cơ sở dữ liệu | Spring Boot Test, MockMvc, PostgreSQL riêng trong Docker | Kiểm tra REST API, xác thực, phân quyền và giao dịch, gồm tranh chấp giữ ghế và xử lý yêu cầu lặp. [Hướng dẫn chạy kiểm thử](../setup/running-tests.md) |
| Kiểm tra SQL | Script Node.js với PGlite và các bộ kiểm tra trên PostgreSQL thực | PGlite kiểm tra schema, migration và ràng buộc trong môi trường cô lập. Các kịch bản đồng thời dùng PostgreSQL thực với nhiều kết nối. [Script kiểm tra schema](../../tests/test-data/check-database-alignment.mjs) · [Hướng dẫn chạy kiểm thử](../setup/running-tests.md) |
| Kiểm thử trình duyệt | TestCafe 3.7.6, Chrome/Chromium | Kiểm tra hành trình tài khoản, chọn suất và ghế, checkout, bán tại quầy, check-in và giao diện quản trị. Các bộ dùng API mô phỏng kiểm tra hành vi giao diện. Các bộ tích hợp chạy với backend thật, PostgreSQL kiểm thử và dịch vụ giả lập theo từng luồng. [Bộ kiểm thử TestCafe](../../tests/e2e/testcafe/) · [Truy vết kiểm thử](../../tests/traceability/README.md) |
| Kiểm thử thành phần frontend | Vitest, React Testing Library, jsdom | Kiểm tra giới hạn chọn ghế, phục hồi khi ghế vừa bị giữ và gửi lại cùng yêu cầu khi mất kết nối. Các ca dùng API mô phỏng. [Mã kiểm thử frontend](../../frontend/tests/live-seat-selection.test.tsx) |
| Kiểm tra mã frontend | ESLint, TypeScript compiler, Vite build | Kiểm tra quy tắc mã nguồn, kiểu dữ liệu và khả năng đóng gói. [Cấu hình frontend](../../frontend/package.json) · [Hướng dẫn chạy kiểm thử](../setup/running-tests.md) |
| Đo tải | k6, script Node.js G11 và PostgreSQL riêng | Lần chạy k6 ngày 18/12/2026 đạt p95 **152 ms** cho 500 lượt đọc sơ đồ ghế trên 50 phiên Khách hàng, với 0 lỗi và ngưỡng 2 giây. Runner G11 tiếp tục gửi 50 yêu cầu giữ ghế đồng thời và xác minh trong PostgreSQL rằng cả 50 đơn có phân bổ ghế nhất quán. Bằng chứng đo cục bộ nằm tại `artifacts/g11-load-k6/results.json`. [Hướng dẫn chạy k6](../setup/running-tests.md#k6-isolated-seat-availability-load) |

Báo cáo tổng hợp từ mã nguồn, cấu hình và biên bản kiểm chứng trong kho. Các kết quả chạy mới dùng môi trường thử nghiệm cục bộ. Trạng thái production được ghi theo biên bản triển khai.
