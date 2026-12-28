# Tổng hợp vị trí script và lệnh chạy tests

Ngày đối chiếu mã nguồn: 28/12/2026. Tài liệu tra cứu cách chạy, không phải báo cáo xác nhận các suite đã Pass. Lần lập tài liệu này không chạy lại tests và không thay đổi script hoặc cấu trúc thư mục.

## 1. Bắt đầu tại đâu?

Mở terminal tại thư mục gốc dự án:

```powershell
Set-Location 'E:\Project\Movie-Ticket-Management-System-'
```

Các lệnh dưới đây dùng `npm.cmd` để tránh trường hợp PowerShell chặn `npm.ps1`. Có thể dùng `npm` nếu máy cho phép. Nếu dùng RTK, thêm `rtk` trước lệnh.

Node/dependency, JDK 21 và môi trường từng nhóm được hướng dẫn tại [running-tests.md](../../../setup/running-tests.md). Unit test Lab03 không cần database; các ca API/database và browser thật cần môi trường test tương ứng. Không chạy song song các runner dùng chung Maven output, cổng hoặc database. Các runner tích hợp có thể reset dữ liệu trong database test riêng.

## 2. Những lệnh thường dùng nhất

| Bạn muốn làm gì? | Chạy từ gốc dự án |
|---|---|
| Chạy 58 unit test Lab02/Lab03, xem kết quả trên terminal | `npm.cmd run test:unit` |
| Chạy một lớp unit test | `npm.cmd run test:unit -- Lab03BookingSettingsTests` |
| Chạy một unit test F01-UTC01 | `npm.cmd run test:unit -- "Lab03BookingSettingsTests#f01Utc01_addsTenMinutes"` |
| Chạy unit Lab02/Lab03 và lưu evidence Lab04 | `npm.cmd run test:lab02` hoặc `npm.cmd run test:lab03` |
| Chạy 99 mã Lab01 theo mapping và lưu evidence Lab04 | `npm.cmd run test:lab01` |
| Chạy các nhóm mặc định của Lab04 | `npm.cmd run test:lab04` |
| Chạy bộ unit/security backend rộng hơn bộ 58 ca Lab | `npm.cmd run test:backend` |
| Chạy component test frontend | `npm.cmd run test:frontend` |
| Kiểm tra Chrome kết nối được với TestCafe | `npm.cmd run test:e2e:browser` |
| Chạy các suite UI dùng API giả qua runner Pages | `npm.cmd run test:e2e:pages` |

`test:lab02` và `test:lab03` là hai alias cùng gọi bước Unit của Lab04. `test:unit` chạy cùng bộ 58 UTC qua runner riêng, không tạo thư mục evidence Lab04. `test:backend` có phạm vi khác; nó loại các suite integration/persistence, `DemoApplicationTests` và `G11ArchiveLookupTests` theo selector trong mã hiện tại.

`test:lab04` mặc định điều phối Unit, Browser smoke, Pages, G1 và Lab01. Nó không có nghĩa chạy mọi script test trong repository. Chế độ báo cáo kết hợp `test:reports` còn thêm backend unit và frontend, nhưng cũng không tự chạy mọi phép đo tải/backup/provider.

## 3. Script chạy Lab02/Lab03 nằm ở đâu?

| Thành phần | Vị trí |
|---|---|
| Alias npm | [package.json ở gốc](../../../../package.json) |
| Runner unit riêng | [run-lab03.mjs](../Lab03-AutomationTest/run-lab03.mjs) |
| Mã 58 unit test | [Lab03-AutomationTest/src/](../Lab03-AutomationTest/src/) |
| Runner Unit có evidence Lab04 | [run-lab04.mjs](run-lab04.mjs), bước `--only Unit` |
| Hướng dẫn chi tiết | [Lab03 README](../Lab03-AutomationTest/README.md) |

Sáu lớp test nằm dưới `docs/reports/Lab/Lab03-AutomationTest/src/`:

| File | Mã function | Số UTC theo bộ Lab |
|---|---|---:|
| `booking/Lab03BookingSettingsTests.java` | F01 | 4 |
| `catalog/Lab03CatalogTests.java` | F02–F04 | 13 |
| `identity/Lab03IdentityTests.java` | F05–F06 | 9 |
| `payment/Lab03PaymentMatchesTests.java` | F07 | 6 |
| `tickets/Lab03TicketQrTokensTests.java` | F08–F09 | 9 |
| `venue/Lab03VenueManagementTests.java` | F10–F12 | 17 |
| Tổng | F01–F12 | 58 |

Ví dụ `Lab03BookingSettingsTests#f01Utc01_addsTenMinutes`: trước `#` là tên lớp, sau `#` là tên phương thức. Đây là bộ lọc chạy một test, không phải đường dẫn file.

## 4. Script chạy 99 mã Lab01 nằm ở đâu?

Script điều phối phục vụ Lab04 nằm trong [lab01-system-tests/](lab01-system-tests/). Workbook Lab01 là nguồn tình huống; runner dùng bản trích JSON và mapping để thực thi.

| File | Vai trò |
|---|---|
| [run-lab01.mjs](lab01-system-tests/run-lab01.mjs) | Điểm chạy trực tiếp: cả bộ, một ID, một nhóm; tổng hợp trạng thái từng mã |
| [run-backend.mjs](lab01-system-tests/run-backend.mjs) | Runner nội bộ chọn Maven tests và đóng gói backend |
| [run-live.mjs](lab01-system-tests/run-live.mjs) | Runner nội bộ khởi động backend/frontend/fixture và chạy 46 thủ tục mới |
| [run-lab01-manual.mjs](lab01-system-tests/run-lab01-manual.mjs) | Hướng dẫn và ghi nhận một ca do người chạy quan sát |
| [lab01-cases.json](lab01-system-tests/lab01-cases.json) | Nội dung 99 ca dùng làm baseline thực thi |
| `lab01-automation.json`, `lab01-backend.json`, `lab01-live.json` | Ánh xạ ID tới các kiểm tra UI/SQL/backend/live |
| [lab01-live.test.js](../../../../tests/e2e/testcafe/lab01-live.test.js) | Mã 46 thủ tục browser/API backend thật |
| [G6IntegrationTests.java](../../../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java) | Chứa hai ca biên lịch sử và các kiểm tra tích hợp liên quan |

Các lệnh sau chạy tại gốc repository:

```powershell
# Chỉ liệt kê ID, chưa chạy test
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --list

# Chỉ xem điều kiện, bước và expected của một ca
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01

# Thực sự chạy một ca
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.1-01

# Chạy nhóm 3.6: chọn và giữ ghế
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --group 3.6

# Ghi nhận một ca chạy thủ công; người chạy phải nhập quan sát và bằng chứng
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01-manual.mjs TC-3.1-01
```

Không gọi riêng `run-backend.mjs` hoặc `run-live.mjs` như lệnh bắt đầu thông thường: chúng cần selection, thư mục đầu ra hoặc biến môi trường do runner chính chuẩn bị. Xem [hướng dẫn Lab01](lab01-system-tests/README.md) để chuẩn bị database, PGlite và đọc mức bằng chứng. Nếu hai container test đã được tạo theo setup, khởi động bằng:

```powershell
docker start movie-ticket-identity-tests movie-ticket-g1-tests
```

Lệnh trên chỉ khởi động container đã có, không tự tạo toàn bộ database/dependency còn thiếu. Runner live tự khởi động các dịch vụ test của nó; tránh chạy thêm backend khác trên cùng cổng.

### 4.1. Hướng dẫn chạy riêng từng test case Lab01

Thực hiện tuần tự trong cùng một cửa sổ PowerShell.

**Bước 1 — Mở thư mục gốc và đặt biến rút gọn đường dẫn runner:**

```powershell
Set-Location 'E:\Project\Movie-Ticket-Management-System-'
$lab01Runner = 'docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs'
```

Biến `$lab01Runner` chỉ có tác dụng trong cửa sổ terminal hiện tại. Khi mở cửa sổ mới, đặt lại biến hoặc dùng đường dẫn đầy đủ ở mục 4.

**Bước 2 — Tìm đúng mã test case:**

```powershell
node $lab01Runner --list
```

Đọc ID, tên ca và mức kiểm thử. Giữ nguyên ID trong danh sách, kể cả nhóm hồ sơ dùng dạng `TC-02-*`; không tự đổi thành `TC-3.2-*`.

**Bước 3 — Xem nội dung trước khi chạy:**

```powershell
node $lab01Runner --show TC-3.1-01
```

Lệnh này chỉ in tiền điều kiện, bước thực hiện, expected và mức kiểm thử; chưa chạy ca. Chuẩn bị dependency, Chrome hoặc database tương ứng theo mức kiểm thử và hướng dẫn môi trường ở trên.

**Bước 4 — Chạy đúng ID đã chọn:**

```powershell
node $lab01Runner --case TC-3.1-01
```

Ví dụ muốn chuyển sang một ca hồ sơ, chạy sau khi lượt trước kết thúc:

```powershell
node $lab01Runner --case TC-02-02
```

Thay ID sau `--case` để chọn ca khác. Không truyền đồng thời `--case`, `--show` và `--group`. Runner chọn một mã Lab01 cùng các kiểm tra hỗ trợ cần thiết; một phương thức backend dùng chung hoặc tham số hóa có thể tạo nhiều lượt JUnit, nhưng báo cáo Lab01 chỉ tổng hợp mã được chọn. Ca dùng browser/API thật vẫn có thể cần build backend và khởi động fixture, nên không kết thúc ngay như unit test.

**Bước 5 — Đọc kết quả và mở bằng chứng:**

Cuối terminal có tổng số `Pass`, `Fail`, `Blocked`, `Not Run` và dòng `Evidence:` chỉ đường dẫn của lượt vừa chạy. Với một mã được chọn, tổng bốn trạng thái phải bằng 1; xem trạng thái thực tế, không mặc định ca sẽ Pass.

| File trong `artifacts/lab04/evidence/lab01/<run-id>/` | Cách đọc |
|---|---|
| `results.csv` | Tìm ID vừa chọn, đọc `Status`, `Level`, `Reason` và `Evidence` |
| `run.json` | Kiểm tra `selected`, tổng trạng thái, baseline và thông tin phiên chạy |
| `backend.log`, `backend-results.json` | Xem kiểm tra Maven nếu ca có backend mapping |
| `live.log`, `live-testcafe.json`, `live-screenshots/` | Xem thủ tục browser/API thật nếu ca có live mapping; ảnh được tạo khi có lỗi |
| `testcafe.log`, `testcafe.json` | Xem ca UI mock nếu có mapping tương ứng |
| `sql.log`, `sql-results.json` | Xem ca SQL cô lập nếu có mapping tương ứng |

Chỉ những file thuộc tầng kiểm thử được chạy mới xuất hiện. Nếu `Blocked`, đọc log về môi trường, build hoặc kiểm tra thiếu; nếu `Fail`, đối chiếu assertion và actual với expected trước khi kết luận lỗi ứng dụng. Nếu báo `Unknown Lab01 case`, dùng lại `--list` để lấy đúng ID. Muốn thử lại sau khi khắc phục, chạy lại cùng lệnh `--case`; mỗi lượt có thư mục bằng chứng riêng.

## 5. Các entrypoint Lab04, TestCafe và báo cáo

| Lệnh từ gốc | Script thực sự được gọi | Phạm vi |
|---|---|---|
| `npm.cmd run test:lab04:browser` | `run-lab04.mjs --only Browser` → `tests/test-data/check-testcafe-browser.mjs` | Browser smoke, kèm evidence Lab04 |
| `npm.cmd run test:lab04:pages` | `run-lab04.mjs --only Pages` → `tests/test-data/run-page-recovery-e2e.mjs` | UI mock, gồm lựa chọn page-recovery/booking-layout của Lab04 |
| `npm.cmd run test:lab04:g1` | `run-lab04.mjs --only G1` → `tests/test-data/run-g1-settings-e2e.mjs` | Cài đặt hệ thống qua backend/DB test thật |
| `npm.cmd run test:e2e:identity` | `tests/test-data/run-identity-e2e.mjs` | Identity browser với môi trường/fixture riêng |
| `npm.cmd run test:lab03:reports` | `run-lab03.mjs reports` | Chạy lại unit và tạo Allure Lab03 |
| `npm.cmd run test:lab03:serve` | `run-lab03.mjs serve` | Mở Allure qua máy chủ cục bộ; không thay thế bước chạy tests |
| `npm.cmd run test:lab03:mutation` | `run-lab03.mjs mutation` | PIT trên phạm vi Lab03 đã cấu hình |
| `npm.cmd run test:backend:reports` | `scripts/test-backend.mjs reports` | Backend unit/security + JaCoCo/Allure |
| `npm.cmd run test:backend:mutation` | `scripts/test-backend.mjs mutation` | PIT backend theo cấu hình riêng |
| `npm.cmd run test:lab01 -- --reports` | `run-lab04.mjs --only Lab01 --reports` | Lab01 kèm Allure |
| `npm.cmd run test:lab03 -- --reports` | `run-lab04.mjs --only Unit --reports` | Unit kèm PIT và Allure |
| `npm.cmd run test:reports` | `run-lab04.mjs --combined` | Báo cáo kết hợp backend/frontend và các nhóm mặc định Lab04 |

Các lệnh chỉ ghi `run-lab04.mjs` hoặc `run-lab03.mjs` trong bảng trên là đường đi điều phối; vị trí đầy đủ nằm tại mục 3–4. Đây không phải các lệnh Node rút gọn để copy trực tiếp.

## 6. Các runner bổ sung theo module và database

Các file trong bảng đều thuộc `tests/test-data/`. Dùng từ gốc theo dạng `node tests/test-data/<tên-file>`, sau khi đọc điều kiện của suite trong [running-tests.md](../../../setup/running-tests.md). Các runner browser theo module có thể cần backend JAR đã được đóng gói; ưu tiên runner `checks` hoặc bước package được hướng dẫn thay vì dùng JAR cũ.

| File | Mục đích |
|---|---|
| `run-g3-checks.mjs` | Backend checks và luồng browser được runner điều phối cho Catalog/Venue |
| `run-g3-e2e.mjs` | Browser Catalog/Venue qua backend test |
| `run-g4-checks.mjs` | Backend checks và luồng browser được runner điều phối cho Scheduling |
| `run-g4-e2e.mjs` | Browser Scheduling qua backend test |
| `run-g5-checks.mjs` | Backend checks/đóng gói cho giữ ghế; browser chạy bằng runner riêng |
| `run-g5-e2e.mjs` | Browser chọn và giữ ghế |
| `run-g6-checks.mjs` | Backend checks/đóng gói cho Payment; không thay thế runner browser |
| `run-g6-e2e.mjs` | Browser thanh toán với provider fixture |
| `check-database-alignment.mjs` | Kiểm tra schema/quy tắc SQL cô lập bằng PGlite |
| `check-g0-database-recovery.mjs` | Kiểm tra database/recovery trong môi trường cô lập |
| `check-live-database-upgrade.mjs` | Diễn tập SQL nâng cấp bằng PGlite; cần các file preflight/upgrade trong artifacts đã chuẩn bị |
| `check-admin-prefetch.mjs` | Chạy kiểm tra TypeScript cache/prefetch qua Vite; không cần browser/backend/database |
| `run-g11-booking-load.mjs` | Phép đo tải ghế; `npm.cmd run test:load:seats` gọi chế độ `--k6`, cần k6 và môi trường riêng |
| `run-g11-backup-drill.mjs` | Diễn tập backup/restore trên dữ liệu test cô lập |
| `run-g11-recovery-http.mjs` | Kiểm chứng phục hồi qua HTTP; cần kết quả `artifacts/g11-backup/drill.json` của bước drill |

Ví dụ chạy bộ G6 đã thiết lập môi trường, theo thứ tự:

```powershell
node tests/test-data/run-g6-checks.mjs
node tests/test-data/run-g6-e2e.mjs
```

Các runner G3–G6 có thể chứa đường dẫn JDK hoặc cấu hình Windows riêng; kiểm tra source và setup trên máy khác. Không dùng một lệnh `mvnw test` để thay thế toàn bộ hướng dẫn integration: các lớp cần database test khác nhau và một số lớp chỉ được kích hoạt khi có đúng biến môi trường.

## 7. Mã test nằm ở đâu?

| Loại test | Thư mục nguồn |
|---|---|
| 58 unit test Lab03 | [docs/reports/Lab/Lab03-AutomationTest/src/](../Lab03-AutomationTest/src/) |
| JUnit backend mở rộng | [backend/src/test/java/](../../../../backend/src/test/java/) |
| Component test frontend | [frontend/src/](../../../../frontend/src/), tìm file `.test.ts` / `.test.tsx` |
| TestCafe nghiệp vụ/UI | [tests/e2e/testcafe/](../../../../tests/e2e/testcafe/) |
| Chrome connection smoke | [tests/e2e/browser-startup/](../../../../tests/e2e/browser-startup/) |
| Runner, fixture và kiểm tra SQL | [tests/test-data/](../../../../tests/test-data/) |
| Đặc tả test case dạng Markdown | [tests/test-cases/](../../../../tests/test-cases/); đây không phải script tự chạy |
| Mapping/truy vết | [tests/traceability/](../../../../tests/traceability/) |

Các test Node của runner cũng có thể chạy riêng, ví dụ:

```powershell
node --test docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/runner.test.mjs
node --test docs/reports/Lab/Lab04-PerformTestAndReport/lab-runtime.test.mjs
```

Các file `scripts/run-junit-selection.mjs` và `scripts/run-testcafe-selection.mjs` hỗ trợ chọn test khi dùng VS Code/Code Runner; không phải toàn bộ suite. Đọc mục VS Code trong setup nếu muốn chạy từ file đang mở. Chạy trực tiếp một file `.test.js` bằng `node` không thay thế TestCafe và môi trường mà runner chuẩn bị.

## 8. Kết quả được lưu ở đâu?

| Cách chạy | Đầu ra chính tính từ gốc repository |
|---|---|
| `test:unit` | Terminal và `artifacts/lab03-maven/surefire-reports/` |
| `test:lab02`, `test:lab03`, các bước Lab04 | `artifacts/lab04/evidence/<run-id>/`, xem `run.json` và log theo bước |
| 99 mã Lab01 qua Lab04 | `artifacts/lab04/evidence/lab01/<run-id>/`: `results.csv`, `run.json`, log, JSON TestCafe và ảnh lỗi khi có |
| Lab03 Allure/PIT qua runner riêng | `artifacts/lab03-maven/allure-report/`, `artifacts/lab03-maven/pit-reports/` |
| Backend unit | `backend/target/surefire-reports/`; báo cáo bổ sung theo cấu hình Maven |
| Frontend | Terminal; báo cáo JSON chỉ có khi runner/câu lệnh yêu cầu xuất |
| Báo cáo kết hợp | `artifacts/test-reports/<run-id>/` |
| G3/G4/G5/G6 | Các thư mục tương ứng `artifacts/g3-e2e/` đến `artifacts/g6-e2e/` |
| Tải k6 | `artifacts/g11-load-k6/` |
| Backup/recovery drill | `artifacts/g11-backup/` |

Runner không tự ghi kết quả vào workbook Excel. Với Lab01, kiểm tra cột `Level`, `Status`, baseline và cảnh báo `workbookInSync`; UI mock không chứng minh provider thật. Artifact được Git ignore nên máy khác cần chạy lại hoặc nhận bằng chứng riêng.

Nếu chỉ cần bắt đầu: chạy một UTC → một lớp → `test:unit` → một ca Lab01 → một nhóm Lab01 → `test:lab01`. Chỉ dùng `test:lab04` sau khi môi trường các nhóm đã sẵn sàng. Danh mục giải thích từng ca và assertion nằm tại [all-tests-guide.md](../../../test/all-tests-guide.md).
