# Quy trình kiểm thử hệ thống đặt vé xem phim trực tuyến (Test Procedure)

| Thuộc tính | Nội dung |
| --- | --- |
| Mã tài liệu | TPROC-MTMS-01 |
| Phiên bản | 1.0 |
| Ngày lập | 27/12/2026 |
| Sản phẩm | Online Movie Ticket Booking Web Application (Movie Ticket Management System) |
| Tài liệu kế hoạch gốc | [Kế hoạch kiểm thử TP-MTMS-01](test-plan.md) |
| Phạm vi quy trình | Static/Build, SQL Alignment, White-box Unit (Lab03 & Backend/Frontend), Mock-API UI, Native Integration & Real-Backend E2E (G1–G10), Black-box System Testing (99 ca Lab01 / Lab04), NFR (k6 Load, G11 Backup/Recovery, Sandbox) |

---

## 1. Mục tiêu và nguyên tắc thực hiện

Tài liệu này mô tả **quy trình kiểm thử chuẩn** và **các bước thao tác chi tiết** để thực thi, thu thập bằng chứng, ghi nhận lỗi và báo cáo kết quả kiểm thử cho hệ thống Movie Ticket Management System (React/TypeScript, Spring Boot/Java 21 modular monolith, PostgreSQL).

### 1.1. Tài liệu cơ sở và thứ tự ưu tiên

Khi đối chiếu kết quả mong đợi (Expected Result), người thực hiện tuân thủ thứ tự ưu tiên sau:
1. Quyết định rõ ràng của chủ dự án.
2. [AGENTS.md](../../AGENTS.md) và [Quy tắc nghiệp vụ chi tiết](../requirements/business-rules.md).
3. Các [ADR](../adr/) đã duyệt và [Kiến trúc phần mềm](../design/software-structure.md).
4. [CONTEXT.md](../../CONTEXT.md) (thuật ngữ chuẩn của dự án).
5. [Kế hoạch kiểm thử (TP-MTMS-01)](test-plan.md), [Báo cáo kỹ thuật](../reports/bao-cao-ky-thuat.md), [Hướng dẫn chạy kiểm thử](../setup/running-tests.md), đặc tả trong [tests/test-cases/](../../tests/test-cases/), [tests/traceability/](../../tests/traceability/README.md) và bộ tài liệu **Lab01–Lab04** tại `docs/reports/Lab/`.

Nếu phát hiện mâu thuẫn giữa tài liệu và hành vi hệ thống ảnh hưởng đến kết quả mong đợi, **dừng kết luận cho kịch bản đó**, đánh dấu `Blocked` và ghi nhận vấn đề để làm rõ; không tự ý nới lỏng quy tắc nghiệp vụ để làm test Pass.

### 1.2. Nguyên tắc bắt buộc khi thực thi

- **Cô lập môi trường dữ liệu:** Mọi kiểm thử có ghi/xóa dữ liệu phải chạy trên cơ sở dữ liệu PostgreSQL cô lập (Docker cục bộ hoặc PGlite). Tuyệt đối không chạy test làm thay đổi dữ liệu trên cơ sở dữ liệu production (Supabase) hoặc cơ sở dữ liệu phát triển đang dùng chung.
- **Phân tách lớp kiểm thử rõ ràng:** Không suy ra `Pass` cho System Test hoặc tích hợp thật từ kết quả Unit Test (mock repository), UI Test dùng API giả (mock HTTP), hoặc màn hình checkout demo.
- **Bằng chứng tái lập được:** Mỗi đợt chạy phải ghi lại commit Git, trạng thái worktree, cấu hình môi trường, thời gian UTC, log thực thi, báo cáo XML/JSON và ảnh chụp màn hình vào thư mục `artifacts/` (bị Git bỏ qua).
- **An toàn dữ liệu nhạy cảm:** Không dùng giao dịch tiền thật, thẻ LIVE hoặc mật khẩu tài khoản thật; che thông tin nhạy cảm trước khi đính kèm log vào báo cáo lỗi.

---

## 2. Phân vai và điều kiện bắt đầu (Entry Criteria)

### 2.1. Phân vai thực hiện

| Vai trò | Trách nhiệm chính |
| --- | --- |
| **QA / Tester** | Rà soát yêu cầu/AC, thực thi Black-box System Test (Lab01/Lab04), kiểm tra UI/responsive, đối chiếu bằng chứng, ghi nhận Defect Log và tổng hợp báo cáo nghiệm thu. |
| **Developer** | Duy trì Unit/Integration Test (JUnit 5, Mockito, Spring Boot Test, Vitest), chuẩn bị fixture/test seam, sửa lỗi và chạy kiểm thử hồi quy mức mã nguồn. |
| **Người quản lý môi trường / Operator** | Quản lý container PostgreSQL test, schema migration, biến môi trường Sandbox (nếu có), diễn tập sao lưu/phục hồi G11. |
| **Chủ dự án / Reviewer** | Phê duyệt phạm vi đợt chạy, giải quyết mâu thuẫn nghiệp vụ và quyết định nghiệm thu theo Exit Criteria. |

### 2.2. Điều kiện bắt đầu đợt kiểm thử (Entry Criteria)

Trước khi bắt đầu bất kỳ giai đoạn nào, xác nhận đủ các điều kiện sau:
- [ ] Mã nguồn đã được chốt commit/nhánh cần kiểm thử (`git status` và `git rev-parse HEAD` đã được ghi nhận).
- [ ] Tài liệu yêu cầu, AC, bộ test case (`tests/test-cases/`, Lab01 XLS, Lab02 XLS) đã sẵn sàng và khớp phiên bản.
- [ ] Môi trường thực thi đáp ứng yêu cầu công cụ (JDK 21, Node.js, Docker Desktop, Chrome/Chromium).
- [ ] Không có tiến trình test khác đang dùng chung hoặc reset cùng database test.

---

## 3. Tổng quan quy trình kiểm thử

```mermaid
flowchart TD
    S0["Bước 0: Chuẩn bị môi trường & Smoke trình duyệt"] --> S1["Giai đoạn 1: Static Analysis, Build & SQL Schema Alignment"]
    S1 --> S2["Giai đoạn 2: White-box Unit Test (Lab03 58 UTC, Backend & Frontend)"]
    S2 --> S3["Giai đoạn 3: UI Regression với Mock API (TestCafe Pages)"]
    S3 --> S4["Giai đoạn 4: Native API/DB Integration & Real-Backend E2E (G1–G10)"]
    S4 --> S5["Giai đoạn 5: Black-box System Test (99 ca Lab01 & Lab04)"]
    S5 --> S6["Giai đoạn 6: NFR — Load k6, Backup/Recovery G11, Sandbox & Bảo mật"]
    S6 --> S7["Giai đoạn 7: Defect Management, Retest, Traceability & Báo cáo"]
```

---

## 4. Bước 0: Chuẩn bị môi trường kiểm thử

Thực hiện toàn bộ các lệnh dưới đây trong **Windows PowerShell** tại thư mục gốc repository (`Movie-Ticket-Management-System-`), trừ khi có chỉ dẫn chuyển thư mục.

### Bước 0.1. Kiểm tra công cụ tiên quyết và cấu hình JDK 21

1. Xác nhận đã cài đặt:
   - **Node.js & npm** (đã kiểm chứng với Node.js 24, npm 11).
   - **Java 21 JDK** (bắt buộc cho Spring Boot 4.1.1 / Maven Wrapper).
   - **Docker Desktop** đang chạy (dùng cho các container PostgreSQL 17 cô lập).
   - **Google Chrome / Chromium** (dùng cho TestCafe).
   - **Grafana k6** (chỉ bắt buộc cho Giai đoạn 6.1 — đặt trên `PATH`, tại `artifacts/k6/k6.exe` hoặc khai báo `$env:K6_BINARY`).
2. Kiểm tra và trỏ `JAVA_HOME` tới JDK 21 nếu `java -version` chưa phải Java 21:
   ```powershell
   java -version
   # Nếu chưa phải Java 21, đặt đường dẫn JDK 21 của máy hiện tại:
   $env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot'
   ```

### Bước 0.2. Cài đặt phụ thuộc từ gốc repository

Chạy lệnh sau để cài đặt cả workspace `frontend`, `tests/e2e/testcafe` và tải sẵn dependency Maven backend (qua script `postinstall`):

```powershell
npm.cmd install
```

### Bước 0.3. Khởi tạo các container PostgreSQL kiểm thử cô lập

Hệ thống tách riêng 2 container PostgreSQL 17 để tránh xung đột dữ liệu giữa bộ Identity và các bộ G1/G3–G11:

1. **Container cho G1, G3–G11 & Lab04 (`movie-ticket-g1-tests`, cổng `127.0.0.1:15433`):**
   ```powershell
   # Nếu chưa tạo container:
   docker run --name movie-ticket-g1-tests -e POSTGRES_USER=g1_tests -e POSTGRES_PASSWORD=g1_tests_local_only -e POSTGRES_DB=g1_tests -p 127.0.0.1:15433:5432 -d postgres:17-alpine

   # Nếu container đã tồn tại:
   docker start movie-ticket-g1-tests
   ```
2. **Container cho Identity & G2 (`movie-ticket-identity-tests`, cổng `127.0.0.1:15432`):**
   ```powershell
   # Nếu đã có container theo docs/design/identity.md:
   docker start movie-ticket-identity-tests

   # Tạo thêm DB g2_tests một lần duy nhất (bỏ qua nếu đã tạo):
   docker exec movie-ticket-identity-tests psql -U identity_tests -d identity_tests -c "create database g2_tests"
   ```
3. **Chuẩn bị DB `g10_tests` cho G10 (chỉ cần tạo một lần trên `movie-ticket-g1-tests`):**
   ```powershell
   docker exec movie-ticket-g1-tests psql -U g1_tests -d g1_tests -c "create database g10_tests"
   ```

### Bước 0.4. Smoke test kết nối trình duyệt TestCafe

Kiểm tra khả năng khởi động Chrome và kết nối TestCafe trước khi chạy bất kỳ suite E2E nào (không cần backend hay database):

```powershell
npm.cmd run test:e2e:browser
```

- **Kết quả mong đợi:** 1/1 Pass.
- **Xử lý sự cố `BrowserConnectionError / E1063`:** Không gọi `testcafe.cmd` trực tiếp; luôn dùng script của dự án (vì script tự tạo thư mục profile tạm cô lập dưới `artifacts/testcafe-runtime/`). Nếu lỗi vẫn lặp lại, dừng các suite E2E và ghi nhận lỗi môi trường (không ghi thành defect sản phẩm).

### Bước 0.5. Chuẩn bị PGlite cho kiểm thử Schema SQL (chỉ chạy lần đầu)

```powershell
npm.cmd install --prefix artifacts/schema-validation --no-audit --no-fund --ignore-scripts @electric-sql/pglite
```

---

## 5. Giai đoạn 1: Kiểm tra tĩnh, Build & Tính toàn vẹn Schema SQL

Mục tiêu: Đảm bảo mã nguồn biên dịch sạch, không vi phạm quy tắc lint/type và các migration SQL (V1–V20) khớp hoàn toàn với schema đích `docs/database/current_db.sql`.

### Bước 1.1. Kiểm tra mã nguồn và đóng gói Frontend

```powershell
npm.cmd run lint:frontend
npm.cmd run build:frontend
```

- **Tiêu chí đạt:** Exit code `0`, không có lỗi ESLint hoặc TypeScript/Vite build.

### Bước 1.2. Đóng gói JAR Backend (dùng cho các runner E2E backend thật)

```powershell
Push-Location backend
.\mvnw.cmd -B -ntp -DskipTests package
Pop-Location
```

- **Tiêu chí đạt:** Exit code `0`, tạo thành công file JAR trong `backend/target/`.
- **Lưu ý:** Không chạy lại lệnh `package` trong khi một runner E2E backend thật đang sử dụng file JAR.

### Bước 1.3. Kiểm tra đồng bộ Schema đích và chạy SQL Alignment (PGlite)

```powershell
node tests/test-data/build-database-schema.mjs --check
node tests/test-data/check-database-alignment.mjs
```

- **Phạm vi kiểm chứng:** Nạp sạch V1→V20, diễn tập nâng cấp từ V1+V2 có dữ liệu, giữ nguyên fingerprint cột cũ, kiểm tra ràng buộc 12 ghế sau khi hạ cấu hình tối đa, thu tiền mặt, hoàn tiền toàn phần/một phần, khóa layout phòng chiếu, tính quyền vào rạp `E = N - A - R - B`, chốt báo cáo bất biến và metadata lưu trữ/RLS.
- **Tiêu chí đạt:** Tất cả các kiểm tra (79+ checks tùy phiên bản migration hiện hành) đều `Pass`, 0 lỗi.
- **Bằng chứng:** `artifacts/schema-validation/results.json`.

---

## 6. Giai đoạn 2: Kiểm thử hộp trắng (White-box Unit Testing)

Mục tiêu: Kiểm chứng các nhánh logic nghiệp vụ, điều kiện biên, xử lý ngoại lệ và adapter ở mức cô lập (sử dụng mock cho repository, mail, storage).

### Bước 2.1. Chạy bộ Unit Test Lab03 (58 UTC / 12 Functions F01–F12)

Bộ test Lab03 ánh xạ 1-1 với 58 Unit Test Case trong `docs/reports/Lab/Lab02-WritingUnitTestCase/Movie_Ticket_Lab02_Unit_Test_Cases_v1.2.xls`.

- **Cách 1 — Chạy trực tiếp từ thư mục Lab03:**
  ```powershell
  Push-Location docs/reports/Lab/Lab03-AutomationTest
  & ..\..\..\..\backend\mvnw.cmd -q test
  Pop-Location
  ```
- **Cách 2 — Chạy qua script tổng hợp Lab04 (khuyến nghị vì tự tạo manifest và CSV):**
  ```powershell
  ./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only Unit
  ```
- **Tiêu chí đạt:** 6 file Surefire XML (`TEST-*Lab03*Tests.xml`) được cập nhật mới, tổng cộng **58 tests, 0 failures, 0 errors, 0 skipped**.
- **Bằng chứng:** `artifacts/lab03-maven/surefire-reports/` và `artifacts/lab04/evidence/<run-id>/unit-results.csv`.

### Bước 2.2. Chạy bộ Unit & Security Test Backend chính

```powershell
Push-Location backend
.\mvnw.cmd test
Pop-Location
```

- **Lưu ý quan trọng:** Nếu chưa cấu hình `TEST_DB_URL`, chỉ chạy các test không làm thay đổi dữ liệu hoặc dùng tùy chọn `--unit-regression` của các runner G3/G4/G5/G6 để loại trừ live-DB smoke test.
- **Bằng chứng:** `backend/target/surefire-reports/`.

### Bước 2.3. Chạy Component Test Frontend (Vitest + React Testing Library)

```powershell
npm.cmd run test:frontend
```

- **Phạm vi kiểm chứng:** Giới hạn chọn ghế động theo cấu hình, phục hồi khi ghế vừa bị giữ bởi người khác, gửi lại cùng yêu cầu (idempotency) khi mất kết nối mạng (`frontend/tests/live-seat-selection.test.tsx`).
- **Tiêu chí đạt:** 100% test cases Pass.

---

## 7. Giai đoạn 3: Kiểm thử giao diện với Mock API (UI Regression)

Mục tiêu: Kiểm tra hành vi trình duyệt, điều hướng, màn hình phục hồi lỗi (404, 4xx, 5xx), bố cục desktop & mobile (375px), kiểm soát form và trạng thái loading/empty/error mà không phụ thuộc database.

### Bước 3.1. Chạy toàn bộ các suite UI mặc định

```powershell
npm.cmd run test:e2e:pages
```

### Bước 3.2. Chạy chọn lọc theo phân hệ bằng `PAGE_TEST_SUITES`

Đặt biến môi trường `PAGE_TEST_SUITES` (danh sách ngăn cách bởi dấu phẩy) trước khi gọi runner:

| Phân hệ cần kiểm tra | Lệnh PowerShell |
| --- | --- |
| Phục hồi trang & bố cục đặt vé | `$env:PAGE_TEST_SUITES = 'page-recovery,booking-layout'; npm.cmd run test:e2e:pages` |
| Cài đặt Booking/Admin (G1) | `$env:PAGE_TEST_SUITES = 'booking-settings,admin-settings,page-recovery'; npm.cmd run test:e2e:pages` |
| Tài khoản & đổi email (G2) | `$env:PAGE_TEST_SUITES = 'account,email-change,account-session'; npm.cmd run test:e2e:pages` |
| Lịch chiếu công khai (G4) | `$env:PAGE_TEST_SUITES = 'public-showtimes,booking-layout'; npm.cmd run test:e2e:pages` |
| Vé của tôi & Staff Check-in (G7) | `$env:PAGE_TEST_SUITES = 'account,staff-check-in'; npm.cmd run test:e2e:pages` |
| Báo cáo & Dashboard Admin (G10) | `$env:PAGE_TEST_SUITES = 'admin-reports,admin-dashboard'; npm.cmd run test:e2e:pages` |

Sau khi chạy xong, xóa biến lọc để tránh ảnh hưởng lần chạy sau:
```powershell
Remove-Item Env:PAGE_TEST_SUITES -ErrorAction SilentlyContinue
```

### Bước 3.3. Quan sát trực quan trên trình duyệt (khi cần debug)

```powershell
$env:PAGE_TEST_BROWSER = 'chrome'
npm.cmd run test:e2e:pages
# Trở lại chế độ headless:
Remove-Item Env:PAGE_TEST_BROWSER -ErrorAction SilentlyContinue
```

- **Bằng chứng:** Ảnh chụp màn hình lỗi và log nằm tại `artifacts/page-recovery-e2e/`.
- **Giới hạn bắt buộc ghi trong báo cáo:** Các suite này dùng API giả (mock HTTP), **không** thay thế cho kiểm thử tích hợp backend/DB/provider.

---

## 8. Giai đoạn 4: Kiểm thử tích hợp Native API/DB & E2E Backend thật (G1–G10)

Mục tiêu: Xác minh hành vi thực tế xuyên suốt Spring Security, CSRF, Application Contracts, Transaction PostgreSQL, tranh chấp đồng thời (multi-connection concurrency) và luồng trình duyệt TestCafe chạy với backend Spring Boot + PostgreSQL cô lập.

> **Yêu cầu tiên quyết:** Đã hoàn thành Bước 0.3 (container Docker đang chạy) và Bước 1.2 (đã build JAR backend mới nhất).

### 8.1. G1 — Cấu hình Booking & Scheduling (`CFG-01–16`, `SRH-01–05, 15–18`)

1. **Chạy Native API/Persistence Integration trên `g1_tests`:**
   ```powershell
   $env:G1_TEST_DB_URL = 'jdbc:postgresql://127.0.0.1:15433/g1_tests'
   Push-Location backend
   .\mvnw.cmd '-Dtest=BookingSettings*Tests' test
   Pop-Location
   ```
2. **Chạy Real-Backend TestCafe trên `g1_browser_tests`:**
   ```powershell
   node tests/test-data/run-g1-settings-e2e.mjs
   ```
3. **Điểm kiểm chứng chính:** Giá trị khởi tạo `10/10/15/180`, từ chối số `0`/âm/phân số/tràn int32, ghi nhận version bất biến, snapshot giữ nguyên trên Booking/Showtime cũ sau khi Admin cập nhật, tranh chấp 2 phiên đồng thời (`pg_blocking_pids`).
4. **Bằng chứng:** `artifacts/g1-settings-e2e/` và `backend/target/surefire-reports/`.

### 8.2. G2 — Identity, Phân quyền, Google OIDC & Đổi Email (`ID-T01–22`, `IAR-01–15`, `ECH-01–12`)

1. **Chạy Native Integration, Clock & Security Tests trên `identity_tests` và `g2_tests`:**
   ```powershell
   $env:G2_TEST_DB_URL = 'jdbc:postgresql://127.0.0.1:15432/g2_tests'
   $env:TEST_DB_URL = 'jdbc:postgresql://127.0.0.1:15432/identity_tests'
   $env:TEST_DB_USER = 'identity_tests'
   $env:TEST_DB_PASSWORD = 'identity_tests_local_only'
   Push-Location backend
   .\mvnw.cmd '-DargLine=-Duser.timezone=UTC' '-Dtest=EmailChanges*Tests,Identity*Tests,GoogleReturnNavigationTests,ResendIdentityMailTests' package
   Pop-Location
   ```
2. **Chạy Real-Backend TestCafe Identity (dùng OIDC & Resend fixture cục bộ trên `g2_identity_browser_tests`):**
   ```powershell
   npm.cmd run test:e2e:identity
   ```
3. **Điểm kiểm chứng chính:** Đăng ký/xác minh 6 số, Google OIDC `email_verified=true`, không tự merge email trùng, phân quyền Customer-only cho Profile & Forgot password (chặn Admin/Staff kể cả token cũ), đổi mật khẩu trong workspace, SUSPENSE chặn ngay ở request kế tiếp, đổi email có xác minh giữ nguyên Booking/Ticket/Google subject, tranh chấp 2 Customer đổi cùng 1 email.
4. **Bằng chứng:** `artifacts/identity-e2e/`.

### 8.3. G3 — Catalog & Venue (`G3-01–15`, `BB-CAT-01–03`, `BB-VEN-01`)

```powershell
# Chạy đầy đủ: diễn tập nâng cấp V8, Native HTTP/DB/Race trên g3_tests và 3 luồng TestCafe backend thật trên g3_browser_tests
node tests/test-data/run-g3-checks.mjs

# Các tùy chọn chạy riêng:
node tests/test-data/run-g3-checks.mjs --backend-only
node tests/test-data/run-g3-checks.mjs --unit-regression
node tests/test-data/run-g3-checks.mjs --ui-regression
node tests/test-data/run-g3-e2e.mjs
```

- **Điểm kiểm chứng chính:** Tạo/sửa/archive Movie (chặn archive khi còn Showtime tương lai, chặn tạo Showtime cho phim Archived), quan hệ Location–Cinema–Hall, cấu hình cửa sổ check-in riêng từng Cinema (không âm), khóa bất biến Seat Layout suốt đời ngay sau khi Hall từng có Showtime.
- **Bằng chứng:** `artifacts/g3-e2e/`.

### 8.4. G4 — Scheduling & Public Showtimes (`G4-01–10`, `BB-SCH-01–02`)

```powershell
# Chạy đầy đủ: Native HTTP/Transaction trên g4_tests + Real-Backend TestCafe trên g4_browser_tests
node tests/test-data/run-g4-checks.mjs

# Các tùy chọn chạy riêng:
node tests/test-data/run-g4-checks.mjs --backend-only
node tests/test-data/run-g4-checks.mjs --unit-regression
node tests/test-data/run-g4-checks.mjs --ui-regression
node tests/test-data/run-g4-e2e.mjs
```

- **Điểm kiểm chứng chính:** Kiểm tra chồng lịch theo cả hai phía bằng buffer đã snapshot của suất trước (ví dụ phim 120 phút lúc 19:00 với buffer 15 phút: từ chối 21:14, chấp nhận 21:15/21:16), cho phép khác Hall cùng giờ, chặn xóa Showtime đã có confirmed Booking, bảo toàn `Captured screening` khi sửa lịch.
- **Bằng chứng:** `artifacts/g4-e2e/`.

### 8.5. G5 — Booking, Chọn & Giữ ghế nguyên tử (`G5-01–08`, `BB-BKG-01–04`, `WB-BKG-01–02`)

```powershell
node tests/test-data/run-g5-checks.mjs --backend-only
node tests/test-data/run-g5-checks.mjs --unit-regression
node tests/test-data/run-g5-e2e.mjs
```

- **Điểm kiểm chứng chính:** Lấy ghế nguyên tử (all-or-nothing, không tạo hold một phần khi tập ghế giao nhau), 2 giao dịch tranh cùng ghế E5 chỉ 1 người thắng, Sold Out chỉ hiển thị khi 100% ghế `BOOKED` (không phải `HELD`), hết hạn hold trả ghế về `AVAILABLE` mà không gia hạn khi reload/retry.
- **Bằng chứng:** `artifacts/g5-e2e/`.

### 8.6. G6, G7, G8 & G9 — Payment, Tickets/Check-in, Counter Sales & Customer Refunds

Các phân hệ G6–G9 dùng chung runner tích hợp native `g6_tests` và trình duyệt `g6_browser_tests` với **Authenticated Fake Payment Provider** cục bộ (cô lập hoàn toàn khỏi `.env` thật):

```powershell
# Bước 1: Build JAR & chạy toàn bộ Native API / Transaction / Concurrency checks (G6–G9)
node tests/test-data/run-g6-checks.mjs

# (Tùy chọn) Chạy hồi quy Unit/Security backend cô lập
node tests/test-data/run-g6-checks.mjs --unit-regression

# Bước 2: Chạy Real-Backend TestCafe (Online checkout, My Tickets & Staff Check-in, Counter Cash/Print/Group Entry, Customer Refund Request/Approve/Manual Confirm)
node tests/test-data/run-g6-e2e.mjs
```

- **Điểm kiểm chứng rủi ro cao (P0) bắt buộc xác nhận trong log & DB:**
  - **Payment (G6):** Một active Payment Attempt tại một thời điểm, idempotency theo attempt, xác thực chữ ký/số tiền/tiền tệ/tham chiếu trước khi đổi trạng thái, xử lý đủ nhánh `SUCCESS / FAILED / CANCELLED / UNKNOWN / PENDING`, xử lý `Late SUCCESS` (ghế AVAILABLE → confirm nguyên tử; ghế đã BOOKED → không cấp vé, tạo reversal + audit; ghế đang HELD bởi Booking khác → không chiếm hold khác).
  - **Tickets & Check-in (G7):** Đúng 1 Ticket/QR cho 1 Booking, lịch sử theo `Showtime.start + 30×24h` (inclusive) và giữ vé upcoming/open-window; scan QR chỉ xem trước không trừ lượt; check-in nguyên tử theo từng nhóm (`3 + 2` trên vé 5 ghế), hai Staff tranh 2 lượt cuối không vượt `E`, retry cùng request ID trả kết quả cũ không tăng audit, chặn trước/sau cửa sổ check-in riêng của Cinema.
  - **Counter Sales (G8):** Staff chỉ bán/in trong đúng Cinema được Admin gán, không cần tài khoản Customer, chỉ tạo trong cửa sổ check-in inclusive, thu tiền mặt ghi 1 Cash Receipt (không tạo fake Payment Attempt), in/in lại không tiêu lượt vào, xác nhận vào rạp nguyên nhóm là thao tác tách biệt.
  - **Customer Refunds (G9):** Từ chối yêu cầu mới sau first entry hoặc sau cutoff `m_refund` nghiêm ngặt; yêu cầu hợp lệ trước entry vẫn tiếp tục và phần không bị block vẫn vào rạp được (`E = N - A - R - B`); duyệt yêu cầu không giải phóng ghế ngay; chỉ giải phóng ghế `BOOKED` sau khi có xác nhận chuyển khoản thủ công bởi Admin (`Manual refund confirmation` theo ADR 0025) đồng bộ với thu hồi quyền và ghi nhận kế toán trong cùng transaction.
- **Bằng chứng:** `artifacts/g6-e2e/`.

### 8.7. G10 — Báo cáo Doanh thu/Lợi nhuận (BM22/BM23) & Xuất Excel (`RPS-01–12`, `REP-01–20`)

```powershell
$env:G6_TEST_DB_URL = 'jdbc:postgresql://127.0.0.1:15433/g10_tests'
Push-Location backend
.\mvnw.cmd '-Dtest=G6IntegrationTests,AdminDashboardTests,AdminDashboardSecurityTests,ReportWorkbookTests' test
Pop-Location
Remove-Item Env:G6_TEST_DB_URL -ErrorAction SilentlyContinue
```

- **Điểm kiểm chứng chính:** BM22 theo ngày phát sinh giao dịch đã xác minh (giờ Việt Nam, VND gốc, loại dữ liệu thử), BM23 vé theo tháng Showtime, phim xem nhiều theo `ACCEPTED admissions` thực tế; thiếu input chi phí/đồ ăn ngoài không tự coi là `0` và không cho chốt tháng; snapshot tháng đã chốt bất biến; chứng từ trễ của kỳ đã chốt hạch toán điều chỉnh vào ngày đầu tiên của kỳ mở tiếp theo; file `.xlsx` xuất đúng phiên bản view và chống công thức độc hại (formula injection).

---

## 9. Giai đoạn 5: Kiểm thử Hệ thống Hộp đen — Bộ Lab01 (99 ca) & Lab04

Mục tiêu: Thực thi, đối chiếu và cập nhật kết quả kiểm thử hệ thống theo đúng 99 ca hộp đen gốc trong `docs/reports/Lab/Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls` phục vụ bàn giao Lab04.

### 9.1. Danh mục 99 ca Lab01 theo 13 nhóm nghiệp vụ

| Nhóm trong Lab01 | Số ca | Phân hệ ứng dụng |
| --- | ---: | --- |
| 3.1 Tài khoản | 22 | Identity |
| 3.2 Hồ sơ | 11 | Identity, Tickets |
| 3.3 Phim | 6 | Catalog (`TC-3.3-05` có TestCafe mock UI riêng) |
| 3.4 Rạp và ghế | 4 | Venue |
| 3.5 Suất chiếu | 5 | Scheduling |
| 3.6 Chọn và giữ ghế | 8 | Booking, Venue |
| 3.7 Thanh toán | 9 | Booking, Payment, Tickets |
| 3.8 Vé và lịch sử | 5 | Tickets |
| 3.9 Check-in | 9 | Tickets, Ticket Validation |
| 3.10 Tại quầy | 5 | Identity, Booking, Payment, Tickets |
| 3.11 Hoàn tiền | 7 | Booking, Payment, Tickets |
| 3.12 Thông số | 4 | Booking, Scheduling |
| 3.13 Báo cáo | 4 | Booking, Payment |
| **Tổng cộng** | **99** | |

### 9.2. Bước 5.1 — Chạy script tổng hợp Lab04

Chạy toàn bộ các bước tự động của Lab04 (Lab03 Unit 58 UTC → Browser Smoke → Pages Mock UI → Build & G1 Real-Backend → Báo cáo 99 ca Lab01):

```powershell
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1
```

Hoặc chạy riêng từng phần:
```powershell
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only Lab01
```

- **Bằng chứng sinh tự động:** `artifacts/lab04/evidence/<thời-gian-UTC>/run.json` và `artifacts/lab04/evidence/lab01/<run-id>/results.csv`.

### 9.3. Bước 5.2 — Tra cứu và chạy chọn lọc ca Lab01

```powershell
# Liệt kê đủ 99 mã ca
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --list

# Xem điều kiện trước, các bước thao tác và Expected chi tiết của 1 ca
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01

# Chạy 1 ca hoặc 1 nhóm đã được ánh xạ tự động (runner tự kiểm tra SHA-256 workbook gốc)
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.3-05
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --group 3.3

# Chế độ kiểm tra nghiêm ngặt (trả exit code khác 0 nếu còn ca Not Run)
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --strict
```

### 9.4. Bước 5.3 — Thực thi thủ công các ca hệ thống chưa có automation đầy đủ

1. **Khởi động môi trường ứng dụng local (PostgreSQL Docker V1–V20 + Backend + Frontend):**
   ```powershell
   # Terminal 1: Khởi động PostgreSQL local + Spring Boot (http://127.0.0.1:8080)
   npm.cmd run dev:backend

   # Terminal 2: Nạp thêm suất chiếu demo và vé check-in hợp lệ cho Staff
   npm.cmd run dev:demo-data

   # Terminal 3: Khởi động Frontend Vite (local-db mode, hoặc dev:frontend nếu bật Google OAuth)
   npm.cmd run dev:frontend:local
   ```
2. **Chạy trình hướng dẫn thực thi thủ công cho từng mã ca:**
   ```powershell
   node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01-manual.mjs TC-3.1-01
   ```
3. **Thao tác bắt buộc trong quá trình chạy thủ công:**
   - Khai báo môi trường, tài khoản test và ID dữ liệu sử dụng.
   - Thực hiện tuần tự từng bước theo hiển thị từ `--show` / `run-lab01-manual.mjs`.
   - Ghi nhận quan sát thực tế (Actual Result) cho từng bước.
   - Chụp ảnh màn hình / lưu log phản hồi API và nhập đường dẫn chứng cứ trước khi chọn `Pass` hoặc `Fail`.
   - Bản ghi và bản sao chứng cứ được lưu tại `artifacts/lab04/evidence/lab01/manual/<run-id>/`.

### 9.5. Bước 5.4 — Cập nhật bộ 4 workbook bàn giao Lab04

Chỉ cập nhật vào các file `.xls` trong `docs/reports/Lab/Lab04-PerformTestAndReport/` sau khi đã có bằng chứng đầy đủ khớp toàn bộ precondition, step và expected:
1. `Movie_Ticket_Lab04_Unit_Test_Cases.xls`: Cập nhật từ 6 file Surefire XML / `unit-results.csv` của Lab03 (58 UTC).
2. `Movie_Ticket_Lab04_Unit_Defect_Log.xls`: Ghi lỗi nếu có UTC Fail; để trống nếu 58/58 Pass.
3. `Movie_Ticket_Lab04_System_Test_Cases.xls`: Chỉ điền `Pass`/`Fail`, ngày chạy và đường dẫn chứng cứ cho các ca đã kiểm chứng trọn vẹn trên hệ thống thật; các ca chỉ chạy UI mock hoặc chưa kiểm đủ bước phải giữ nguyên `Untested`.
4. `Movie_Ticket_Lab04_System_Defect_Log.xls`: Chỉ ghi defect sản phẩm đã tái hiện được; liên kết chặt `Defect ID` với `TC ID`. Không ghi lỗi cấu hình môi trường (ví dụ Chrome không kết nối) thành defect sản phẩm.
5. Mở lại các file `.xls` bằng Excel để kiểm tra công thức tổng hợp (Test Report) và định dạng hiển thị.

---

## 10. Giai đoạn 6: Kiểm thử Phi chức năng & Vận hành (NFR, Load, Backup/Recovery & Sandbox)

### 10.1. Kiểm thử tải & tranh chấp đồng thời (NFR-04/05 — k6 + G11 Runner)

**Mục tiêu:** Đo thời gian phản hồi đọc sơ đồ ghế ở ngưỡng **p95 ≤ 2 giây** với tối thiểu **50 phiên Customer đồng thời** (0% lỗi), đồng thời xác minh tính nhất quán khi 50 phiên cùng gửi yêu cầu giữ ghế song song trên PostgreSQL thật.

1. Đảm bảo `movie-ticket-g1-tests` đang chạy và backend đã được build (Bước 0.3 & 1.2).
2. Chạy bài đo tải chuẩn 50 phiên (mỗi phiên 10 lượt GET sơ đồ ghế = 500 request, sau đó 50 lệnh giữ ghế đồng thời):
   ```powershell
   npm.cmd run test:load:seats
   ```
3. (Tùy chọn) Mở rộng mức tải lên 500 phiên:
   ```powershell
   npm.cmd run test:load:seats -- --count 500
   ```
4. **Tiêu chí đạt:**
   - 100% phản hồi chứa đúng số ghế kỳ vọng, 0 lỗi HTTP/timeout (không loại bỏ request lỗi khi tính p95).
   - `http_req_duration p(95) <= 2000 ms`.
   - Kiểm tra hậu kỳ trên PostgreSQL (`g11_k6_load_tests`): toàn bộ phân bổ ghế nhất quán, không có ghế nào bị cấp trùng cho hai Booking.
5. **Bằng chứng:** `artifacts/g11-load-k6/results.json` (hoặc thư mục con `500-sessions/`).

### 10.2. Diễn tập Sao lưu, Lưu trữ dài hạn & Phục hồi (DI-03 / BTR-01–20 / ADR 0017)

**Mục tiêu:** Chứng minh khả năng sao lưu mã hóa, khôi phục trên cơ sở dữ liệu trống cô lập, giữ nguyên tính bất biến báo cáo/lịch sử và kiểm tra chế độ `recovery` khóa ghi nghiệp vụ (mục tiêu vận hành: RPO ≤ 7 ngày, RTO ≤ 24 giờ, lưu 8 bản tuần / 12 bản tháng).

1. **Chạy diễn tập cô lập đầy đủ:**
   ```powershell
   node tests/test-data/run-g11-booking-load.mjs
   node tests/test-data/run-g11-backup-drill.mjs
   ```
2. **Kiểm tra unit test vòng xoay lưu trữ (8 tuần / 12 tháng):**
   ```powershell
   node tests/test-data/g11-retention-slots.test.mjs
   ```
3. **Kiểm tra đọc HTTP trên bản phục hồi ở chế độ chỉ đọc (`test,recovery`):**
   ```powershell
   node tests/test-data/run-g11-recovery-http.mjs
   ```
4. **Điểm kiểm chứng chính:** Fingerprint CSDL trước/sau khôi phục khớp, giải mã AES-GCM và SHA-256 gói archive hợp lệ, profile `recovery` tắt các worker hết hạn/thanh toán/hoàn tiền và chặn mọi mutation nghiệp vụ trong khi vẫn giữ phân quyền trên API đọc.
5. **Bằng chứng:** `artifacts/g11-backup/drill.json`. Xem thêm chi tiết vận hành tại [Runbook sao lưu và lưu trữ dài hạn](../setup/backup-and-long-term-retention.md).

### 10.3. Kiểm thử tích hợp Sandbox có kiểm soát (SePay Test Mode / Resend)

Chỉ thực hiện khi có biến môi trường Sandbox hợp lệ trong `.env` (không dùng tài khoản/thẻ LIVE):

1. **Smoke test nhận diện mã thanh toán SePay:**
   ```powershell
   node tests/test-data/sepay-code-smoke.mjs
   ```
2. **Kiểm thử luồng Webhook SePay Sandbox trên máy local:**
   - Khởi động backend local (`npm.cmd run dev:backend`).
   - Terminal 1: Chạy listener chuyển tiếp webhook Sandbox tới `POST /api/v1/payments/webhooks/sepay`:
     ```powershell
     npm.cmd run sepay:webhook
     ```
   - Terminal 2: Tạo đơn đặt vé trên frontend, lấy mã thanh toán `MT...` và mô phỏng chuyển khoản:
     ```powershell
     npm.cmd run sepay:simulate
     ```
   - Xác minh: Backend xác thực API Key webhook, khớp số tiền và mã `MT...`, chuyển Booking sang `CONFIRMED`, ghế sang `BOOKED` và phát hành đúng 1 Ticket/QR.

### 10.4. Kiểm thử Bảo mật & Giao diện đa thiết bị (NFR-01/02, Responsive)

- **Bảo mật:** Xác minh mật khẩu lưu dạng hash an toàn (BCrypt), session cookie HTTP-only/secure theo môi trường, mọi mutation đều yêu cầu CSRF token, không log raw credentials/token nhạy cảm, server từ chối mọi request vượt quyền (Anonymous/Customer/Staff gọi `/api/v1/admin/**`, Customer gọi Staff Check-in, Staff thao tác ngoài Cinema được gán).
- **Responsive & Accessibility:** Kiểm tra trên Chrome desktop và viewport mobile **375px** (`booking-layout.test.js`, `admin-reports.test.js`, `staff-check-in.test.js` và rà soát thủ công): không tràn ngang, điều hướng bàn phím (`Tab`/`Enter`), focus rõ ràng, trạng thái loading/empty/error đầy đủ.

---

## 11. Giai đoạn 7: Quản lý Lỗi, Thu thập Bằng chứng & Tiêu chí Nghiệm thu

### 11.1. Quy trình ghi nhận và xử lý lỗi (Defect Management)

Khi phát hiện sai lệch giữa Kết quả thực tế (Actual) và Kết quả mong đợi (Expected), ghi nhận ngay vào Defect Log với đầy đủ các trường:

| Trường thông tin | Yêu cầu nội dung |
| --- | --- |
| **Defect ID** | Mã lỗi duy nhất (ví dụ `UNIT-001`, `SYS-001`). |
| **Test Case / Requirement** | Mã ca (`TC-x.x-xx`, `BB-*`, `WB-*`, `G6-*`, ...) và mã yêu cầu SRS/ADR liên quan. |
| **Build / Commit & Môi trường** | Hash commit Git, lớp kiểm thử (Unit / Native Integration / Real-Backend E2E / Manual), tên DB test. |
| **Precondition & Test Data ID** | Trạng thái dữ liệu trước khi chạy và mã bản ghi/tài khoản test. |
| **Steps to Reproduce** | Các bước tái hiện chi tiết, có thể lặp lại được. |
| **Expected vs Actual** | Kết quả mong đợi theo tài liệu gốc và kết quả quan sát được. |
| **Severity** | `Critical` (mất tính nhất quán tiền/ghế/lượt vào hoặc vượt quyền); `High` (luồng chính bị chặn/sai); `Medium` (chức năng phụ có cách xử lý tạm); `Low` (lỗi hiển thị nhỏ). |
| **Priority & Owner** | Mức độ ưu tiên sửa và người chịu trách nhiệm. |
| **Evidence** | Đường dẫn log, JSON/XML, ảnh chụp màn hình (đã che dữ liệu nhạy cảm). |

**Quy trình đóng lỗi:** Lỗi sau khi Developer sửa phải được **Retest** trên build mới và chạy lại các ca **Regression** liên quan. Chỉ chuyển trạng thái `Closed` khi có bằng chứng `Pass` mới.

### 11.2. Mẫu ghi nhận kết quả thực thi & Cấu trúc lưu trữ bằng chứng

Mỗi dòng báo cáo kết quả chuẩn tuân theo cấu trúc:
```text
Run ID | Commit | Requirement/AC | Case ID | BB/WB | Lớp kiểm thử | Môi trường | Expected | Actual | Status | Defect | Evidence
```
Trạng thái hợp lệ: `Pass`, `Fail`, `Blocked`, `Not Run` (kèm lý do rõ ràng nếu `Blocked` hoặc `Not Run`).

| Loại đầu ra | Thư mục lưu trữ |
| --- | --- |
| Kế hoạch & Quy trình kiểm thử | `docs/test/test-plan.md`, `docs/test/test-procedure.md` |
| Đặc tả Test Case chi tiết | `tests/test-cases/` |
| Ma trận truy vết (Traceability) | `tests/traceability/` |
| Bộ tài liệu & workbook Lab01–Lab04 | `docs/reports/Lab/` |
| Bằng chứng máy sinh (log, XML, JSON, PNG — bị Git ignore) | `artifacts/schema-validation/`, `artifacts/lab03-maven/`, `artifacts/lab04/evidence/`, `artifacts/g1-settings-e2e/`, `artifacts/identity-e2e/`, `artifacts/page-recovery-e2e/`, `artifacts/g3-e2e/`, `artifacts/g4-e2e/`, `artifacts/g5-e2e/`, `artifacts/g6-e2e/`, `artifacts/g11-load-k6/`, `artifacts/g11-backup/` |
| Báo cáo tổng kết được rà soát | `docs/reports/` |

### 11.3. Tiêu chí Tạm dừng và Tiếp tục (Suspension & Resumption Criteria)

- **Tạm dừng (Suspend) suite bị ảnh hưởng khi:**
  - Database test không được cách ly hoặc seed dữ liệu bị hỏng.
  - Fixture/fake provider không đúng hợp đồng hoặc trình duyệt TestCafe không khởi động được (`BrowserConnectionError`).
  - Build không khởi động được hoặc xuất hiện lỗi `Critical` (P0) làm vô hiệu hóa chuỗi kịch bản phía sau.
  - *Hành động:* Giữ nguyên log/snapshot, khoanh vùng các ca bị ảnh hưởng, ghi lý do `Blocked`.
- **Tiếp tục (Resume) khi:**
  - Nguyên nhân gốc đã được khắc phục, môi trường/DB test đã được reset sạch, smoke test môi trường (`test:e2e:browser` hoặc kết nối DB) đã `Pass`.
  - Chạy lại toàn bộ các ca bị ảnh hưởng hoặc phụ thuộc kết quả trước khi tạm dừng.

### 11.4. Tiêu chí Kết thúc / Nghiệm thu (Exit Criteria)

Một đợt kiểm thử chỉ được đánh giá hoàn tất khi đạt đồng thời các tiêu chí sau:
- [ ] **100% ca P0 và P1** trong phạm vi phát hành đã thực thi và đạt `Pass`; không còn lỗi `Critical` hoặc `High` đang mở. Ca `Blocked` / `Not Run` không được tính là `Pass`.
- [ ] **Không vi phạm bất biến lõi (Core Invariants):** Không đặt trùng ghế, không xác nhận thanh toán sai/trùng, không phát hành trùng Ticket/QR, không vượt số lượt vào `E = N - A - R - B`, không lộ dữ liệu xuyên tài khoản/vai trò.
- [ ] **Đạt chỉ tiêu hiệu năng (khi chạy đợt NFR):** `p95 <= 2 giây` cho đọc sơ đồ ghế trên tối thiểu 50 phiên đồng thời và phân bổ giữ ghế đồng thời nhất quán trên PostgreSQL.
- [ ] **Lỗi P2 tồn đọng** (nếu có) đều có đánh giá tác động, người chịu trách nhiệm và được chủ dự án chấp nhận rõ ràng.
- [ ] **Hoàn tất truy vết và báo cáo:** Đầy đủ ma trận traceability, phân tách rõ số lượng `Pass / Fail / Blocked / Not Run` theo từng lớp kiểm thử (Unit, Mock UI, Native DB/API, Real-Backend E2E, Sandbox) và đường dẫn bằng chứng tái lập.
