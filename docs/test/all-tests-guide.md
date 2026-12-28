# Bản đồ toàn bộ kiểm thử của ứng dụng đặt vé và các Lab

> Ảnh chụp nguồn ngày 28/12/2026 trên nhánh `LabReport` tại `ebb5e29`. Tài liệu đọc **working tree hiện tại**; một số runner/test và tài liệu đang chưa commit. Đây là hướng dẫn và danh mục, không phải chứng nhận toàn hệ thống đã Pass.

## Mục lục

1. [Phạm vi, thuật ngữ và cách đọc kết quả](#1-phạm-vi-thuật-ngữ-và-cách-đọc-kết-quả)
2. [Chạy test từ dễ đến khó](#2-chạy-test-từ-dễ-đến-khó)
3. [Lab01: 99 ca hộp đen](#3-lab01-99-ca-hộp-đen)
4. [Lab02/Lab03: 58 unit test](#4-lab02lab03-58-unit-test)
5. [JUnit backend](#5-junit-backend)
6. [TestCafe và browser startup](#6-testcafe-và-browser-startup)
7. [Frontend, Node, SQL, tải và phục hồi](#7-frontend-node-sql-tải-và-phục-hồi)
8. [320 test case đặc tả của ứng dụng](#8-320-test-case-đặc-tả-của-ứng-dụng)
9. [Bằng chứng, giới hạn và cách cập nhật](#9-bằng-chứng-giới-hạn-và-cách-cập-nhật)

## 1. Phạm vi, thuật ngữ và cách đọc kết quả

Tài liệu bao gồm test và test case của ứng dụng đặt vé, Lab01–Lab04, các runner kiểm tra database, tải và phục hồi của ứng dụng. Không bao gồm fixture nghiên cứu `test-smells/`, lint/build, ảnh minh họa GUI hoặc mã seed chỉ dùng để chuẩn bị dữ liệu. Mỗi đường dẫn dưới đây là mã hoặc đặc tả đang có; một file test **không tự chứng minh** nó đã được chạy.

- **Test case/đặc tả**: điều kiện trước, thao tác/dữ liệu và expected. Xem `tests/test-cases/` và workbook Lab.
- **Test chạy được**: mã Java/JS/SQL thực thi assertion. Một method tham số hóa có nhiều lượt chạy; số method không phải số kết quả JUnit.
- **Mock/fixture**: trả dữ liệu do test đặt trước. Pass ở lớp này chứng minh nhánh code/UI với dữ liệu giả, không chứng minh database hoặc nhà cung cấp thật.
- **Unit**: kiểm tra một hàm/lớp cô lập; **integration**: kiểm tra API, module, transaction hoặc database; **TestCafe**: thao tác trình duyệt; **k6**: phép đo tải.
- **Pass/Fail/Blocked/Not Run**: chỉ dùng cho một lượt chạy có bằng chứng. `Skipped` trong Allure của Lab01 thể hiện ca chưa được chạy đầy đủ, không phải Pass. Bảng đặc tả ở mục 8 không tự cấp trạng thái Pass.
- **Arrange → Act → Assert**: chuẩn bị dữ liệu/mock → gọi chức năng → so sánh actual với expected. `assertThrows` Pass khi ném **đúng loại** ngoại lệ; `verify(..., never())` kiểm tra không gọi dependency.

Nguồn đối chiếu: [test plan](test-plan.md), [hướng dẫn môi trường](../setup/running-tests.md), [kiến trúc](../design/software-structure.md), [business rules](../requirements/business-rules.md), [traceability](../../tests/traceability/README.md). Khi tài liệu lịch sử và mã mới khác nhau, kiểm tra Git revision, `run.json` và source test của lượt chạy cụ thể.

## 2. Chạy test từ dễ đến khó

Các lệnh dưới đây chạy từ **gốc repository** trong PowerShell. `rtk` là tiền tố CLI theo `RTK.md`; Windows dùng `npm.cmd` nếu `npm.ps1` bị PowerShell chặn. Cài dependency và JDK 21 theo [running-tests.md](../setup/running-tests.md). Không chạy đồng thời hai runner cùng dùng Maven output, cổng hoặc database test.

```powershell
# Một UTC Lab03 (F01-UTC01); # ngăn cách tên lớp và tên method trong -Dtest
rtk npm.cmd run test:unit -- "Lab03BookingSettingsTests#f01Utc01_addsTenMinutes"
# Một lớp, rồi cả 58 UTC
rtk npm.cmd run test:unit -- Lab03BookingSettingsTests
rtk npm.cmd run test:unit
# Unit/security backend không cần PostgreSQL
rtk npm.cmd run test:backend
# Vitest frontend
rtk npm.cmd run test:frontend
# Lab01: chỉ xem một ca, không chạy
rtk node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01
# Lab01: chạy một ca (cần môi trường test tương ứng)
rtk node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --case TC-3.1-01
# Lab04 đầy đủ (cần Chrome, JDK, Docker/database test, có thể reset dữ liệu test)
rtk npm.cmd run test:lab04
```

Để chạy một method JUnit backend, mở PowerShell trong `backend/` và dùng `rtk .\mvnw.cmd "-Dtest=ClassName#methodName" test`. `-Dtest` là bộ lọc Surefire, không phải tên file. Các lớp `*IntegrationTests`, `*PersistenceTests` và kiểm tra HTTP/DB có điều kiện môi trường riêng; đọc [setup](../setup/running-tests.md) trước, dùng **database test cô lập**. `npm run test:backend` cố ý loại các suite này; `mvnw test` không loại chúng.

**Ví dụ đọc một ca:** [F07-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L38) dựng `Attempt` có quote `100000 VND`, rồi đưa bằng chứng `SUCCESS` với `99999 VND`. `assertFalse(operations.matches(...))` là expected: bằng chứng sai số tiền phải bị bác. Ca này dùng `JdbcTemplate` mock và không xác minh giao dịch với provider thật. Khi lệnh một UTC kết thúc, đọc `Tests run`, `Failures`, `Errors`; một ngoại lệ đúng mà `assertThrows` chờ vẫn là Pass.

Báo cáo: Lab03 Surefire ở `artifacts/lab03-maven/surefire-reports/`; Lab01/Lab04 ở `artifacts/lab04/evidence/`; frontend Vitest in trên terminal; backend Allure/JaCoCo/PIT theo [hướng dẫn](../setup/running-tests.md). Xem `run.json` và từng file kết quả, không suy ra Pass từ exit code của một runner khác.

## 3. Lab01: 99 ca hộp đen

Nguồn expected là [bản trích JSON 99 ca](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json) từ workbook Lab01. `--show ID` in đủ thủ tục. **Workbook SHA hiện lệch bản trích** (`workbookInSync=false` ở lượt chạy dưới đây), nên runner dùng JSON làm baseline và cảnh báo; cần đồng bộ/rà lại workbook trước khi khẳng định hai nguồn giống nhau.

Lượt chạy **lịch sử** `20261228T032938507Z` ghi 99 Pass, 0 Fail/Blocked/Not Run theo các mức bằng chứng sau: 13 UI với API giả, 11 SQL cô lập, 29 backend integration và 46 browser/API với backend thật cùng PostgreSQL test. Email/Google/thanh toán vẫn dùng fixture cục bộ. Tài liệu này không chạy lại 99 ca sau các sửa đổi chưa commit. [Manifest](../../artifacts/lab04/evidence/lab01/20261228T032938507Z/run.json) · [CSV](../../artifacts/lab04/evidence/lab01/20261228T032938507Z/results.csv) (bằng chứng local trong `artifacts/` bị Git ignore, máy khác có thể không có) · [báo cáo giới hạn](../../docs/reports/Lab/Lab04-PerformTestAndReport/BAO_CAO_CAC_CA_LAB01_NOT_RUN.md).

### 3.1 Tài khoản (22 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.1-01` — Đăng ký bằng email hợp lệ | Khách chưa đăng nhập; new.customer@example.test chưa được sử dụng; email test hoạt động. | 1. Mở /register trên desktop và màn hình rộng 375 px; kiểm tra các trường và nút không bị che hoặc cắt.<br>2. Nhập tên, email mới, mật khẩu hợp lệ và xác nhận điều khoản.<br>3. Gửi form, kiểm tra màn hình xác minh và thử đăng nhập trước khi nhập mã. | Form hiển thị đầy đủ; tạo một Customer chờ xác minh và gửi mã tới đúng email; chưa đăng nhập bình thường được. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L71) | Pass |
| `TC-3.1-02` — Đăng ký bằng email đã tồn tại | Email test đã thuộc một tài khoản. | 1. Chuẩn bị một email đã thuộc tài khoản trong dữ liệu test.<br>2. Mở /register, nhập email đó cùng các thông tin hợp lệ khác.<br>3. Gửi form và tra cứu số tài khoản sử dụng email này. | Form báo lỗi phù hợp; không tạo Customer thứ hai. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L79) | Pass |
| `TC-3.1-03` — Xác minh bằng mã đúng còn hạn | Customer mới đang chờ xác minh; email test cung cấp mã sáu chữ số còn hạn. | 1. Đăng ký một Customer mới và lấy mã xác minh còn hạn từ dịch vụ email test.<br>2. Nhập mã vào màn hình xác minh rồi xác nhận.<br>3. Đăng nhập bằng tài khoản vừa xác minh. | Tài khoản được kích hoạt một lần và đăng nhập được. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L276) | Pass |
| `TC-3.1-04` — Nhập mã xác minh sai | Customer mới đang chờ xác minh; biết mã hợp lệ để chọn một mã khác. | 1. Đăng ký một Customer mới và giữ tài khoản ở trạng thái chờ xác minh.<br>2. Nhập một mã sáu chữ số khác mã hợp lệ rồi xác nhận.<br>3. Thử đăng nhập bằng tài khoản đó. | Báo mã không hợp lệ; tài khoản vẫn chờ xác minh và không đăng nhập được. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L86) | Pass |
| `TC-3.1-05` — Nhập mã xác minh hết hạn | Có mã xác minh và đồng hồ test điều khiển được. | 1. Đăng ký một Customer mới và lấy mã xác minh.<br>2. Dùng đồng hồ test đưa thời điểm hiện tại qua hạn của mã.<br>3. Nhập mã đã hết hạn, xác nhận và kiểm tra trạng thái tài khoản. | Mã bị từ chối; tài khoản không được kích hoạt. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L357) | Pass |
| `TC-3.1-06` — Gửi lại mã xác minh | Customer đang chờ xác minh và đã qua thời gian chờ gửi lại. | 1. Đăng ký một Customer mới và lưu mã xác minh đầu tiên.<br>2. Chọn Gửi lại mã khi đã đủ thời gian cho phép; lấy mã mới từ dịch vụ email test.<br>3. Thử xác minh bằng mã cũ, sau đó xác minh bằng mã mới. | Mã cũ không còn hiệu lực; mã mới còn hạn kích hoạt được tài khoản. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L368) | Pass |
| `TC-3.1-07` — Đăng nhập bằng mật khẩu, tải lại và đăng xuất | Customer ACTIVE có mật khẩu hợp lệ. | 1. Mở /login trên desktop và màn hình rộng 375 px; kiểm tra form không bị che hoặc cắt.<br>2. Đăng nhập bằng Customer ACTIVE, sau đó tải lại trang.<br>3. Chọn Đăng xuất rồi thử mở lại trang yêu cầu đăng nhập. | Form hiển thị đầy đủ; đăng nhập tạo phiên, tải lại vẫn đúng Customer; đăng xuất kết thúc phiên cũ. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L94) | Pass |
| `TC-3.1-08` — Đăng nhập bằng mật khẩu sai | Customer ACTIVE có email và mật khẩu xác định. | 1. Mở /login và nhập email của Customer ACTIVE.<br>2. Nhập mật khẩu sai rồi gửi form.<br>3. Kiểm tra thông báo và gọi API xem phiên hiện tại. | Hiển thị lỗi đăng nhập; không tạo phiên. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L100) | Pass |
| `TC-3.1-09` — Đăng nhập Google với email đã xác minh | Fixture Google hợp lệ có email_verified=true và email mới. | 1. Cấu hình fixture Google trả danh tính hợp lệ với email_verified=true và email mới.<br>2. Chọn đăng nhập Google và hoàn tất callback test.<br>3. Đăng xuất, đăng nhập lại bằng cùng danh tính Google và đối chiếu Customer ID. | Tạo Customer ACTIVE không cần mã email; lần sau giữ cùng Customer ID, không tạo tài khoản thứ hai. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L105) | Pass |
| `TC-3.1-10` — Google trả email chưa xác minh | Fixture Google có email_verified=false. | 1. Cấu hình fixture Google trả email_verified=false.<br>2. Chọn đăng nhập Google và hoàn tất callback test.<br>3. Kiểm tra phiên đăng nhập và tra cứu tài khoản theo email vừa dùng. | Không kích hoạt Customer và không tạo phiên đăng nhập. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L400) | Pass |
| `TC-3.1-11` — Customer truy cập chức năng Admin | Customer ACTIVE đã đăng nhập. | 1. Đăng nhập bằng một tài khoản Customer ACTIVE.<br>2. Mở trực tiếp đường dẫn trang Admin.<br>3. Gọi một API Admin được bảo vệ bằng cùng phiên Customer và kiểm tra dữ liệu sau yêu cầu. | Giao diện không cấp chức năng Admin; server từ chối API và không đổi dữ liệu. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L111) | Pass |
| `TC-3.1-12` — Đặt lại mật khẩu bằng token hợp lệ | Customer ACTIVE có email hiện hành đã xác minh; email test cấp token còn hạn. | 1. Yêu cầu đặt lại mật khẩu cho Customer và lấy liên kết còn hạn từ dịch vụ email test.<br>2. Mở liên kết, nhập và xác nhận mật khẩu mới hợp lệ rồi gửi form.<br>3. Đăng nhập bằng mật khẩu mới, kiểm tra phiên cũ và thử dùng lại liên kết. | Mật khẩu mới hoạt động trên cùng Customer ID; phiên cũ mất hiệu lực; token dùng lại không đổi mật khẩu. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L654) | Pass |
| `TC-3.1-13` — Token đặt lại mật khẩu hết hạn | Customer đủ điều kiện có token; điều khiển được đồng hồ test. | 1. Yêu cầu đặt lại mật khẩu cho Customer đủ điều kiện và lấy token.<br>2. Dùng đồng hồ test đưa thời điểm hiện tại qua hạn của token.<br>3. Gửi mật khẩu mới bằng token đó rồi thử đăng nhập bằng mật khẩu mới. | Yêu cầu bị từ chối; mật khẩu và Customer ID không đổi. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L716) | Pass |
| `TC-3.1-14` — Customer Google tạo mật khẩu đầu tiên | Customer ACTIVE tạo bằng Google, chưa có mật khẩu; email hiện hành đã xác minh. | 1. Chuẩn bị Customer Google và yêu cầu liên kết đặt lại mật khẩu.<br>2. Mở liên kết và đặt mật khẩu đầu tiên hợp lệ.<br>3. Đăng nhập lần lượt bằng mật khẩu mới và Google; đối chiếu Customer ID và vé đã có. | Hai cách đăng nhập trỏ về cùng Customer ID và giữ Booking/Ticket; không tạo Customer mới. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L118) | Pass |
| `TC-3.1-15` — Admin và Staff không dùng Quên mật khẩu | Có email của Admin ACTIVE và Staff ACTIVE. | 1. Chuẩn bị email của một Admin ACTIVE và một Staff ACTIVE.<br>2. Lần lượt gửi yêu cầu Quên mật khẩu cho từng email.<br>3. Kiểm tra token, email khôi phục và trạng thái mật khẩu của hai tài khoản. | Không cấp token hoặc gửi email khôi phục cho hai vai trò; mật khẩu không đổi. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L672) | Pass |
| `TC-3.1-16` — Admin tự đổi mật khẩu thành công | Admin đăng nhập ở hai phiên độc lập; biết mật khẩu hiện tại. | 1. Đăng nhập Admin ở hai phiên độc lập và mở Đổi mật khẩu trong dashboard.<br>2. Ở phiên thứ nhất, nhập mật khẩu hiện tại đúng, mật khẩu mới hợp lệ và xác nhận khớp; gửi form.<br>3. Kiểm tra hai phiên; đăng xuất rồi thử đăng nhập bằng mật khẩu cũ và mới. | Phiên đang thao tác tiếp tục dùng được; phiên kia và mật khẩu cũ hết hiệu lực; mật khẩu mới đăng nhập được. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L495) | Pass |
| `TC-3.1-17` — Staff tự đổi mật khẩu thành công | Staff đăng nhập ở hai phiên độc lập; biết mật khẩu hiện tại. | 1. Đăng nhập Staff ở hai phiên độc lập và mở Đổi mật khẩu trong dashboard.<br>2. Ở phiên thứ nhất, nhập mật khẩu hiện tại đúng, mật khẩu mới hợp lệ và xác nhận khớp; gửi form.<br>3. Kiểm tra hai phiên; đăng xuất rồi thử đăng nhập bằng mật khẩu cũ và mới. | Phiên đang thao tác tiếp tục dùng được; phiên kia và mật khẩu cũ hết hiệu lực; mật khẩu mới đăng nhập được. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L495) | Pass |
| `TC-3.1-18` — Sai mật khẩu hiện tại | Admin hoặc Staff đã đăng nhập. | 1. Đăng nhập Admin hoặc Staff và mở Đổi mật khẩu.<br>2. Nhập sai mật khẩu hiện tại, nhập mật khẩu mới hợp lệ và xác nhận khớp; gửi form.<br>3. Kiểm tra thông báo, phiên hiện tại và thử đăng nhập bằng mật khẩu mới. | Báo lỗi; mật khẩu không đổi; phiên hiện tại vẫn hợp lệ. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L128) | Pass |
| `TC-3.1-19` — Xác nhận mật khẩu mới không khớp | Admin hoặc Staff đã đăng nhập. | 1. Đăng nhập Admin hoặc Staff và mở Đổi mật khẩu.<br>2. Nhập đúng mật khẩu hiện tại nhưng hai giá trị mật khẩu mới và xác nhận khác nhau.<br>3. Gửi form; kiểm tra thông báo và thử đăng nhập bằng giá trị mật khẩu mới. | Form báo lỗi; mật khẩu không đổi. | UI + API giả; [mã](../../tests/e2e/testcafe/staff-check-in.test.js#L215) | Pass |
| `TC-3.1-20` — Admin tạo Staff hợp lệ | Admin đã đăng nhập; email Staff mới chưa được sử dụng. | 1. Mở /admin/users trên desktop và màn hình rộng 375 px; kiểm tra form tạo Staff hiển thị đầy đủ.<br>2. Nhập email mới, thông tin bắt buộc và mật khẩu ban đầu hợp lệ; gửi form.<br>3. Kiểm tra tài khoản trong Users, sau đó đăng nhập bằng tài khoản Staff vừa tạo. | Tài khoản có vai trò CINEMA_STAFF, trạng thái ACTIVE và đăng nhập được; form hiển thị đầy đủ. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L138) | Pass |
| `TC-3.1-21` — Hai yêu cầu tạo Staff cùng email | Email mới chưa tồn tại; có hai phiên Admin độc lập. | 1. Chuẩn bị một email mới và hai phiên Admin độc lập.<br>2. Gửi yêu cầu tạo Staff cùng email gần đồng thời từ hai phiên.<br>3. Tra cứu tài khoản theo email đó và kiểm tra kết quả của cả hai yêu cầu. | Chỉ một tài khoản được tạo; yêu cầu còn lại bị từ chối do trùng email. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L150) | Pass |
| `TC-3.1-22` — Tài khoản thiếu quyền tạo Staff | Customer hoặc Staff đã đăng nhập. | 1. Đăng nhập bằng Customer hoặc Staff trong dữ liệu test.<br>2. Dùng phiên đó gọi API tạo Staff với thông tin hợp lệ.<br>3. Kiểm tra phản hồi và tra cứu xem tài khoản mới có được tạo hay không. | Server từ chối; không tạo tài khoản mới. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L148) | Pass |

### 3.2 Hồ sơ (11 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-02-01` — Hiển thị hồ sơ Customer | Customer ACTIVE đã đăng nhập. | 1. Mở /account.<br>2. Xem phần hồ sơ trên desktop.<br>3. Chuyển trình duyệt sang chiều rộng 375 px và xem lại phần hồ sơ. | Tên, số điện thoại và email hiển thị rõ; form không bị che hoặc cắt; email không thể sửa trong form tên/số điện thoại. | UI + API giả; [mã](../../tests/e2e/testcafe/account.test.js#L134) | Pass |
| `TC-02-02` — Cập nhật tên và số điện thoại hợp lệ | Customer ACTIVE đã đăng nhập. | 1. Mở /account và chọn sửa hồ sơ.<br>2. Nhập tên và số điện thoại hợp lệ.<br>3. Chọn Lưu.<br>4. Tải lại trang hồ sơ. | Tên và số điện thoại mới được lưu trên cùng Customer ID; email, vai trò và Booking/Ticket không đổi. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L155) | Pass |
| `TC-02-03` — Tên để trống | Customer ACTIVE đã đăng nhập. | 1. Mở form sửa hồ sơ.<br>2. Xóa nội dung ô tên.<br>3. Chọn Lưu. | Form báo lỗi; tên đã lưu trước đó không đổi. | UI + API giả; [mã](../../tests/e2e/testcafe/account.test.js#L147) | Pass |
| `TC-02-04` — Customer sửa hồ sơ của người khác | Có Customer A và B; A đã đăng nhập | 1. Gửi yêu cầu cập nhật hồ sơ bằng phiên của A, kèm ID của B trong dữ liệu yêu cầu.<br>2. Gọi API đọc hồ sơ của B bằng tài khoản test có quyền kiểm tra. | Yêu cầu không cập nhật B; hồ sơ B giữ nguyên. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L592) | Pass |
| `TC-02-05` — Admin/Staff tự sửa hồ sơ Customer | Có tài khoản Admin và Staff. | 1. Đăng nhập Admin và mở trực tiếp /account.<br>2. Gửi yêu cầu cập nhật tên/số điện thoại bằng phiên Admin.<br>3. Lặp lại hai thao tác trên bằng phiên Staff. | Cả hai vai trò không thấy form sửa hồ sơ Customer; server từ chối cập nhật và không đổi dữ liệu. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L163) | Pass |
| `TC-02-06` — Yêu cầu đổi sang email mới | Customer ACTIVE đã đăng nhập; email mới chưa được dùng. | 1. Mở chức năng đổi email trên /account.<br>2. Nhập email mới và chọn gửi yêu cầu.<br>3. Mở lại thông tin tài khoản trước khi nhập mã xác minh. | Mã được gửi đến email mới; email cũ vẫn là email hiện hành cho đến khi xác minh thành công. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L172) | Pass |
| `TC-02-07` — Xác minh email mới bằng mã đúng | Customer đã yêu cầu đổi email; có mã còn hạn. | 1. Mở bước xác minh email mới.<br>2. Nhập mã đúng và chọn Xác nhận.<br>3. Tải lại /account.<br>4. Mở lại Booking/Ticket hiện có của Customer. | Email mới trở thành email hiện hành; Customer ID, Booking/Ticket và liên kết Google nếu có vẫn được giữ. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L180) | Pass |
| `TC-02-08` — Nhập mã đổi email sai | Customer đã yêu cầu đổi email; có mã còn hạn. | 1. Mở bước xác minh email mới.<br>2. Nhập mã khác mã hợp lệ.<br>3. Chọn Xác nhận. | Mã bị từ chối; email cũ vẫn là email hiện hành. | UI + API giả; [mã](../../tests/e2e/testcafe/email-change.test.js#L86) | Pass |
| `TC-02-09` — Nhập mã đổi email hết hạn | Có mã đổi email đã hết hạn theo đồng hồ test. | 1. Mở bước xác minh email mới.<br>2. Nhập mã đã hết hạn.<br>3. Chọn Xác nhận. | Mã bị từ chối; email cũ không thay đổi. | UI + API giả; [mã](../../tests/e2e/testcafe/email-change.test.js#L86) | Pass |
| `TC-02-10` — Yêu cầu email đã được sử dụng | Email đích đã thuộc tài khoản khác. | 1. Mở chức năng đổi email.<br>2. Nhập email đã được sử dụng.<br>3. Chọn gửi yêu cầu. | Yêu cầu bị từ chối; không thay email hiện hành. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L190) | Pass |
| `TC-02-11` — Gửi lại mã đổi email | Customer đã yêu cầu đổi email và đã đủ thời gian gửi lại mã. | 1. Chọn Gửi lại mã.<br>2. Nhập mã cũ và chọn Xác nhận.<br>3. Nhập mã mới và chọn Xác nhận. | Mã cũ bị từ chối; mã mới còn hạn xác minh được email mới. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L146) | Pass |

### 3.3 Phim (6 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.3-01` — Tạo phim hợp lệ | Admin đã đăng nhập; mã phim mới chưa tồn tại. | 1. Mở /admin/movies và chọn thêm phim.<br>2. Nhập các trường bắt buộc, thời lượng hợp lệ và lưu.<br>3. Mở lại phim vừa tạo. | Phim được lưu đúng dữ liệu, hiển thị trong danh sách quản trị và catalog ACTIVE. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L205) | Pass |
| `TC-3.3-02` — Từ chối thời lượng phim không hợp lệ | Admin đã đăng nhập. | 1. Mở form thêm phim.<br>2. Nhập thời lượng 0 cùng các trường khác hợp lệ.<br>3. Chọn lưu và tra cứu danh sách phim. | Báo lỗi thời lượng; không tạo phim. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L216) | Pass |
| `TC-3.3-03` — Từ chối archive phim còn suất tương lai | Phim ACTIVE đã có Showtime tương lai. | 1. Mở phim trong /admin/movies.<br>2. Chọn archive.<br>3. Tra cứu lại phim và Showtime. | Archive bị từ chối; phim và Showtime còn nguyên. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L71) | Pass |
| `TC-3.3-04` — Tìm và mở phim ACTIVE | Có phim ACTIVE và ARCHIVED trong dữ liệu test. | 1. Mở /movie-list trên desktop và chiều rộng 375 px.<br>2. Nhập từ khóa của phim ACTIVE và áp dụng tìm kiếm.<br>3. Mở trang chi tiết của phim tìm được. | Bố cục không cắt nội dung; kết quả và chi tiết đúng phim; phim ARCHIVED không hiện như ACTIVE. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L223) | Pass |
| `TC-3.3-05` — Tìm phim không có kết quả | Catalog có dữ liệu. | 1. Mở /movie-list.<br>2. Nhập từ khóa không khớp phim nào.<br>3. Chọn tìm kiếm. | Hiển thị trạng thái không có kết quả rõ ràng; không hiện phim sai. | UI + API giả; [mã](../../tests/e2e/testcafe/lab01-catalog.test.js#L26) | Pass |
| `TC-3.3-06` — Mở chi tiết phim không tồn tại | ID phim test không tồn tại. | 1. Mở trực tiếp URL chi tiết với ID không tồn tại.<br>2. Quan sát thông báo và thao tác phục hồi. | Hiển thị lỗi/không tìm thấy phù hợp; có đường quay về catalog. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L236) | Pass |

### 3.4 Rạp và ghế (4 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.4-01` — Lưu cấu hình địa điểm và phòng hợp lệ | Admin đã đăng nhập; dữ liệu Location/Cinema test sẵn có. | 1. Mở /admin/venues.<br>2. Chọn Location, Cinema và Hall; nhập thông số hợp lệ.<br>3. Lưu rồi tải lại danh sách. | Quan hệ Location–Cinema–Hall và thông số mới được lưu đúng; form hiển thị đủ ở desktop/mobile. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L242) | Pass |
| `TC-3.4-02` — Từ chối phút check-in âm | Admin đã đăng nhập; Cinema có cấu hình hợp lệ. | 1. Mở cấu hình Cinema.<br>2. Nhập phút mở check-in = -1.<br>3. Chọn lưu và đọc lại cấu hình. | Báo lỗi; cấu hình cũ không đổi. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L205) | Pass |
| `TC-3.4-03` — Gán layout cho Hall chưa dùng | Hall chưa từng có Showtime; có mẫu layout hợp lệ. | 1. Mở Hall trong /admin/venues.<br>2. Chọn mẫu layout và lưu.<br>3. Mở lại sơ đồ ghế của Hall. | Layout được gán đúng số hàng, ghế và nhãn. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L133) | Pass |
| `TC-3.4-04` — Từ chối đổi layout Hall đã dùng | Hall đã từng có Showtime và có vé lịch sử. | 1. Mở Hall đã dùng.<br>2. Chọn layout khác và lưu.<br>3. Mở lại Hall và vé lịch sử. | Server từ chối; layout và thông tin ghế trên vé cũ giữ nguyên. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L239) | Pass |

### 3.5 Suất chiếu (5 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.5-01` — Tạo Showtime hợp lệ | Admin; phim ACTIVE, Hall hợp lệ và khoảng giờ trống. | 1. Mở /admin/showtimes trên desktop và chiều rộng 375 px.<br>2. Chọn phim, Hall, ngày giờ hợp lệ.<br>3. Lưu và mở lại danh sách. | Form không bị cắt; Showtime mới xuất hiện đúng phim, Hall và giờ. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L261) | Pass |
| `TC-3.5-02` — Từ chối Showtime trước khoảng đệm | Phim dài 120 phút; suất trước bắt đầu 19:00; buffer chốt 15 phút. | 1. Mở form tạo Showtime cùng Hall.<br>2. Nhập giờ bắt đầu 21:14.<br>3. Chọn lưu. | Yêu cầu bị từ chối vì chồng lịch; không tạo Showtime. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L94) | Pass |
| `TC-3.5-03` — Chấp nhận Showtime đúng biên khoảng đệm | Phim dài 120 phút; suất trước 19:00; buffer chốt 15 phút. | 1. Mở form tạo Showtime cùng Hall.<br>2. Nhập giờ bắt đầu 21:15.<br>3. Chọn lưu. | Showtime được tạo nếu các ràng buộc khác hợp lệ. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L94) | Pass |
| `TC-3.5-04` — Hai Hall chiếu cùng giờ | Có hai Hall hợp lệ riêng biệt. | 1. Tạo suất 19:00 ở Hall A.<br>2. Tạo suất 19:00 ở Hall B.<br>3. Mở danh sách của hai Hall. | Cả hai suất được chấp nhận và gắn đúng Hall. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L467) | Pass |
| `TC-3.5-05` — Từ chối xóa suất có Booking confirmed | Showtime có ít nhất một Booking CONFIRMED. | 1. Mở Showtime trong trang Admin.<br>2. Chọn xóa và xác nhận.<br>3. Đọc lại Showtime và Ticket liên quan. | Xóa bị từ chối; Showtime và Ticket còn nguyên. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L203) | Pass |

### 3.6 Chọn và giữ ghế (8 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.6-01` — Lọc suất theo Location và Cinema | Phim có suất ở hai Location/Cinema. | 1. Mở chi tiết phim.<br>2. Chọn Location A rồi Cinema A.<br>3. Đổi sang Location B và xem danh sách suất. | Chỉ hiện Cinema/Showtime thuộc Location đang chọn và đúng phim. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L294) | Pass |
| `TC-3.6-02` — Suất toàn BOOKED hiển thị Sold Out | Suất A có toàn bộ ghế BOOKED. | 1. Mở danh sách Showtime của phim.<br>2. Xem trạng thái suất A. | Suất bị vô hiệu và ghi Sold Out. | UI + API giả; [mã](../../tests/e2e/testcafe/public-showtimes.test.js#L91) | Pass |
| `TC-3.6-03` — Suất toàn HELD chưa Sold Out | Suất B có toàn bộ ghế HELD nhưng chưa ghế nào BOOKED. | 1. Mở danh sách Showtime của phim.<br>2. Xem trạng thái suất B. | Suất không ghi Sold Out chỉ vì ghế tạm giữ. | UI + API giả; [mã](../../tests/e2e/testcafe/public-showtimes.test.js#L91) | Pass |
| `TC-3.6-04` — Hiển thị đúng sơ đồ và trạng thái ghế | Showtime có ghế AVAILABLE, HELD bởi người khác và BOOKED. | 1. Mở /seat-selection trên desktop và chiều rộng 375 px.<br>2. Xem hàng, nhãn và trạng thái ghế.<br>3. Thử chọn ghế HELD và BOOKED. | Sơ đồ đúng Hall, không bị cắt; chỉ ghế AVAILABLE chọn được. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L304) | Pass |
| `TC-3.6-05` — Giới hạn chọn ghế và bỏ chọn | max_seats của Booking mới là 10; có ít nhất 11 ghế AVAILABLE. | 1. Chọn 10 ghế AVAILABLE.<br>2. Thử chọn ghế thứ 11.<br>3. Bỏ chọn một ghế. | Không thêm được ghế thứ 11; vẫn bỏ chọn ghế đã chọn được. | UI + API giả; [mã](../../tests/e2e/testcafe/booking-settings.test.js#L55) | Pass |
| `TC-3.6-06` — Hai Customer cùng giữ một ghế | E5 AVAILABLE; hai Customer đã xác minh. | 1. Mở cùng suất ở hai phiên.<br>2. Gửi giữ E5 gần đồng thời.<br>3. Đọc kết quả hai yêu cầu và trạng thái E5. | Chỉ một Booking giữ E5; phiên kia bị từ chối. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L320) | Pass |
| `TC-3.6-07` — Một ghế xung đột làm hủy toàn bộ hold | E5 HELD bởi A; E6 AVAILABLE. | 1. Đăng nhập Customer B.<br>2. Gửi yêu cầu giữ E5 và E6.<br>3. Đọc trạng thái cả hai ghế. | Yêu cầu B bị từ chối; E6 không bị giữ một phần. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L330) | Pass |
| `TC-3.6-08` — Hold hết hạn khi browser đóng | Booking HELD có hạn do server chốt; đồng hồ test điều khiển được. | 1. Tạo hold rồi đóng browser.<br>2. Đưa đồng hồ test tới thời điểm hết hạn.<br>3. Đọc Booking và trạng thái ghế. | Hold hết hạn theo giờ server; ghế trở lại AVAILABLE; browser đóng không kéo dài hạn. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L339) | Pass |

### 3.7 Thanh toán (9 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.7-01` — Checkout hiển thị giá và Booking đã giữ | Customer sở hữu Booking HELD còn hạn. | 1. Mở /ticket-checkout trên desktop và chiều rộng 375 px.<br>2. Xem ghế, giá và phương thức thanh toán.<br>3. Tải lại trang checkout. | Cùng Booking/ghế/giá do server cung cấp được khôi phục; nội dung không bị cắt. | UI + API giả; [mã](../../tests/e2e/testcafe/booking-layout.test.js#L113) | Pass |
| `TC-3.7-02` — Pay lặp không tạo hai Attempt active | Booking HELD còn hạn; provider test sẵn sàng. | 1. Gửi Pay hai lần với cùng khóa thao tác.<br>2. Đọc Payment Attempt và yêu cầu provider. | Chỉ một Attempt active và một thao tác provider cho cùng yêu cầu. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L945) | Pass |
| `TC-3.7-03` — FAILED rồi retry trước hạn hold | Attempt đầu FAILED; hold còn hạn. | 1. Mở checkout sau kết quả FAILED.<br>2. Chọn thử lại thanh toán.<br>3. Đọc Attempt mới và Booking. | Retry tạo Attempt mới cùng Booking; ghế và hạn hold gốc không đổi. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L909) | Pass |
| `TC-3.7-04` — Retry khi hold đã hết hạn | Attempt FAILED và hạn hold đã qua. | 1. Mở checkout của Booking cũ.<br>2. Chọn thử lại thanh toán.<br>3. Đọc Booking và Attempt. | Yêu cầu bị từ chối; không tạo Attempt active mới. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L898) | Pass |
| `TC-3.7-05` — Callback thiếu xác thực | Booking HELD; Attempt có quote đã chốt. | 1. Gửi callback thiếu xác thực bằng provider fixture.<br>2. Đọc Booking, ghế và Ticket. | Không xác nhận Booking, không tạo Ticket và không ghi nhận tiền hợp lệ. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L395) | Pass |
| `TC-3.7-06` — Callback sai số tiền | Booking HELD; Attempt có quote đã chốt. | 1. Gửi callback đã xác thực nhưng amount khác quote đã chốt.<br>2. Đọc Booking, ghế và Ticket. | Không xác nhận Booking, không tạo Ticket hoặc ghi nhận khoản tiền sai. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L402) | Pass |
| `TC-3.7-07` — SUCCESS hợp lệ và callback lặp | Provider fixture trả SUCCESS xác thực; Booking còn quyền ghế. | 1. Gửi SUCCESS hợp lệ.<br>2. Gửi lại cùng kết quả.<br>3. Đọc Booking, collection và Ticket. | Booking CONFIRMED, ghế BOOKED; đúng một collection và một Ticket/QR. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L410) | Pass |
| `TC-3.7-08` — SUCCESS muộn khi ghế đã bán cho người khác | Hold cũ hết hạn; một ghế đã BOOKED bởi Booking khác. | 1. Gửi SUCCESS muộn cho Attempt cũ.<br>2. Đọc hai Booking, ghế và Ticket. | Không chiếm ghế hoặc cấp Ticket cho Booking cũ; ghi nhận xử lý đảo giao dịch. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L445) | Pass |
| `TC-3.7-09` — Reversal chưa hoàn tất | SUCCESS muộn cần reversal; provider chưa xác nhận trả tiền. | 1. Mở trạng thái Booking/Attempt cần đối soát.<br>2. Truy vấn trạng thái reversal qua API. | Hiển thị đang xử lý/không chắc chắn; không báo đã hoàn tiền khi chưa có bằng chứng. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L425) | Pass |

### 3.8 Vé và lịch sử (5 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.8-01` — Lấy lại vé sau đăng nhập | Customer có Booking CONFIRMED và Ticket/QR. | 1. Đăng xuất và đóng browser.<br>2. Đăng nhập lại bằng cùng Customer.<br>3. Mở /account và vé sắp tới. | Lấy lại đúng Ticket/QR, phim, suất và ghế; QR hiển thị đủ trên mobile. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L441) | Pass |
| `TC-3.8-02` — Khách khác không đọc được Ticket | Ticket thuộc Customer A; Customer B đã đăng nhập. | 1. Dùng phiên B mở đường dẫn Ticket của A.<br>2. Dùng phiên B gọi API chi tiết Ticket A. | Server từ chối và không lộ QR hoặc giao dịch của A. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L451) | Pass |
| `TC-3.8-03` — Vé cũ vẫn chỉ phim đã archive | Customer có Ticket confirmed của phim có thể archive hợp lệ. | 1. Admin archive phim sau khi không còn Showtime tương lai.<br>2. Customer mở lại vé/lịch sử. | Vé cũ giữ tên phim và thông tin mua; archive không xóa Ticket. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L458) | Pass |
| `TC-3.8-04` — Ticket hiện đúng ranh giới lịch sử 30 x 24 giờ | Ticket đã qua cửa sổ check-in; điều khiển được giờ server. | 1. Đặt giờ server đúng Showtime.start + 30 x 24 giờ.<br>2. Mở lịch sử của Customer. | Ticket vẫn hiện tại ranh giới bao gồm. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L918) | Pass |
| `TC-3.8-05` — Ticket qua ranh giới lịch sử | Ticket đã qua cửa sổ check-in; điều khiển được giờ server. | 1. Đặt giờ server sau Showtime.start + 30 x 24 giờ một đơn vị nhỏ.<br>2. Mở lịch sử và tra cứu dữ liệu giao dịch gốc. | Ticket không hiện trong lịch sử gần đây; giao dịch gốc không bị xóa. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L921) | Pass |

### 3.9 Check-in (9 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.9-01` — Quét QR chỉ để xem trước | Staff thuộc Cinema; Ticket 5 ghế còn 5 lượt trong cửa sổ check-in. | 1. Mở /staff/checkin trên desktop và chiều rộng 375 px.<br>2. Quét hoặc nhập QR.<br>3. Xem thông tin mà chưa chọn xác nhận vào. | Hiện đúng Ticket, suất và 5 lượt; quét chưa tiêu lượt; form không bị cắt. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L472) | Pass |
| `TC-3.9-02` — Nhận nhóm 3 rồi nhóm 2 | Ticket 5 ghế, chưa ai vào, trong cửa sổ check-in. | 1. Quét QR và xác nhận 3 người.<br>2. Quét lại cùng QR và xác nhận 2 người.<br>3. Mở trạng thái Ticket. | Sau lần đầu còn 2; sau lần hai đủ 5 và USED; có hai lần ghi nhận. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L717) | Pass |
| `TC-3.9-03` — Từ chối số người vượt phần còn lại | Ticket 5 ghế đã nhận 3 người. | 1. Quét lại QR.<br>2. Nhập số người vào = 3 và xác nhận.<br>3. Mở lại Ticket. | Yêu cầu bị từ chối; số đã vào vẫn là 3. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L727) | Pass |
| `TC-3.9-04` — Hai yêu cầu đồng thời không vượt số ghế | Ticket còn 2 lượt; hai phiên Staff độc lập. | 1. Gửi đồng thời hai yêu cầu nhận 2 người với request ID khác nhau.<br>2. Đọc số lượt đã vào và log. | Chỉ một yêu cầu thành công; tổng lượt không vượt số ghế. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L498) | Pass |
| `TC-3.9-05` — Retry check-in không cộng đôi | Đã xác nhận 3 người bằng request ID X. | 1. Gửi lại request ID X với cùng payload.<br>2. Đọc số lượt và log check-in. | Trả kết quả cũ; số lượt vẫn là 3 và chỉ một log được chấp nhận. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L747) | Pass |
| `TC-3.9-06` — Trước cửa sổ check-in bị từ chối | Cinema mở trước 30 phút; Showtime 19:00. | 1. Đặt giờ server 18:29:59.<br>2. Gửi check-in cho Ticket hợp lệ. | Bị từ chối; không tiêu lượt. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L757) | Pass |
| `TC-3.9-07` — Biên mở check-in được chấp nhận | Cinema mở trước 30 phút; Showtime 19:00. | 1. Đặt giờ server 18:30:00.<br>2. Gửi check-in cho Ticket hợp lệ. | Yêu cầu được chấp nhận. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L767) | Pass |
| `TC-3.9-08` — Biên đóng check-in được chấp nhận | Cinema đóng sau 15 phút; Showtime 19:00. | 1. Đặt giờ server 19:15:00.<br>2. Gửi check-in cho Ticket hợp lệ. | Yêu cầu được chấp nhận. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L777) | Pass |
| `TC-3.9-09` — Sau cửa sổ check-in bị từ chối | Cinema đóng sau 15 phút; Showtime 19:00. | 1. Đặt giờ server 19:15:01.<br>2. Gửi check-in cho Ticket hợp lệ. | Bị từ chối; không tiêu lượt. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L787) | Pass |

### 3.10 Tại quầy (5 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.10-01` — Staff chỉ bán trong Cinema được phân công | Staff được gán Cinema A; có Showtime ở Cinema A và B. | 1. Mở /staff/create-booking.<br>2. Chọn suất ở Cinema A.<br>3. Gửi yêu cầu tạo Booking cho suất ở Cinema B. | Chỉ Cinema A được bán; server từ chối yêu cầu cho Cinema B. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L501) | Pass |
| `TC-3.10-02` — Khách vãng lai mua vé bằng tiền mặt | Staff thuộc Cinema; suất bán hợp lệ, ghế AVAILABLE; khách không có tài khoản. | 1. Mở form tạo Booking tại quầy.<br>2. Chọn suất và ghế, nhập tên/liên hệ khách.<br>3. Xác nhận đã nhận tiền mặt theo luồng test. | Booking CONFIRMED, ghế BOOKED, đúng một Ticket/QR; không tạo Customer giả. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L513) | Pass |
| `TC-3.10-03` — Chuyển khoản chưa xác minh không cấp vé | Counter Booking chờ chuyển khoản; provider chưa xác minh tiền. | 1. Chọn thanh toán chuyển khoản.<br>2. Gửi thông tin chuyển khoản chưa có kết quả xác minh.<br>3. Mở trạng thái Booking và Ticket. | Không tự xác nhận Booking hoặc phát hành Ticket chỉ từ thao tác trình duyệt. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L650) | Pass |
| `TC-3.10-04` — In lỗi rồi in lại cùng Ticket | Counter Booking đã confirmed, có một Ticket/QR. | 1. Chọn in và mô phỏng máy in lỗi.<br>2. Chọn in lại Ticket.<br>3. Đọc Ticket, thu tiền và lượt check-in. | In lại đúng Ticket/QR cũ; không thu tiền hoặc tạo vé/lượt vào mới. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L520) | Pass |
| `TC-3.10-05` — Xác nhận nhóm vào là thao tác riêng | Counter Ticket hợp lệ; nhóm hiện diện trong cửa sổ check-in. | 1. Hoàn tất thanh toán và phát hành Ticket.<br>2. Mở thao tác xác nhận vào rạp.<br>3. Nhập số người hiện diện và xác nhận. | Phát hành/in vé chưa tiêu lượt; xác nhận riêng mới ghi lượt vào hợp lệ. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L558) | Pass |

### 3.11 Hoàn tiền (7 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.11-01` — Customer gửi yêu cầu hoàn hợp lệ | Customer sở hữu Booking paid, chưa check-in, trước hạn refund. | 1. Mở vé/Booking của mình.<br>2. Chọn ghế cần hoàn, nhập lý do và gửi yêu cầu.<br>3. Mở trạng thái yêu cầu. | Tạo yêu cầu chờ Admin; không báo đã trả tiền; ghế chưa AVAILABLE chỉ vì gửi yêu cầu. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L537) | Pass |
| `TC-3.11-02` — Khách khác không yêu cầu hoàn Booking | Booking thuộc A; B đã đăng nhập. | 1. Dùng phiên B mở Booking của A.<br>2. Gửi yêu cầu hoàn cho Booking A. | Server từ chối; Booking/Ticket của A không đổi. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L545) | Pass |
| `TC-3.11-03` — Yêu cầu hoàn sau check-in bị từ chối | Ticket đã ghi ít nhất một lượt vào. | 1. Mở Booking.<br>2. Gửi yêu cầu hoàn mới.<br>3. Đọc Ticket và danh sách yêu cầu. | Không tạo yêu cầu mới; lượt đã vào và vé giữ nguyên. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L867) | Pass |
| `TC-3.11-04` — Yêu cầu đúng hạn cutoff bị từ chối | Booking có m_refund đã chốt; điều khiển giờ server. | 1. Đặt giờ server đúng Showtime.start - m_refund.<br>2. Gửi yêu cầu hoàn mới. | Bị từ chối vì yêu cầu mới phải trước cutoff. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L877) | Pass |
| `TC-3.11-05` — Yêu cầu sau hạn cutoff bị từ chối | Booking có m_refund đã chốt; điều khiển giờ server. | 1. Đặt giờ server sau Showtime.start - m_refund.<br>2. Gửi yêu cầu hoàn mới. | Bị từ chối; không tạo yêu cầu hoàn. | Chưa ánh xạ; [mã](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json#L887) | Pass |
| `TC-3.11-06` — Admin duyệt yêu cầu đủ điều kiện | Có yêu cầu hợp lệ đang chờ; Admin đăng nhập. | 1. Mở /admin/refunds và chọn yêu cầu.<br>2. Chọn duyệt.<br>3. Đọc trạng thái yêu cầu, ghế và tiền hoàn. | Quyết định được lưu; chưa báo hoàn tiền hoặc nhả ghế trước khi chuyển tiền được xác nhận. | Backend integration; [mã](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L711) | Pass |
| `TC-3.11-07` — Admin từ chối yêu cầu | Có yêu cầu đang chờ; Admin đăng nhập. | 1. Mở /admin/refunds và chọn yêu cầu.<br>2. Nhập lý do từ chối và xác nhận.<br>3. Mở lại trạng thái Ticket/yêu cầu. | Yêu cầu bị từ chối; quyền hợp lệ được xử lý theo quy tắc, không ghi giao dịch hoàn tiền giả. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L552) | Pass |

### 3.12 Thông số (4 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.12-01` — Hiển thị và lưu thông số hợp lệ | Admin đã đăng nhập; cấu hình khởi tạo 10/10/15/180. | 1. Mở /admin/settings trên desktop và chiều rộng 375 px.<br>2. Nhập các số nguyên dương hợp lệ mới.<br>3. Chọn lưu và tải lại trang. | Form không bị cắt; max_seats, m_seat_holds, m_movie_gap, m_refund mới được lưu. | UI + API giả; [mã](../../tests/e2e/testcafe/admin-settings.test.js#L102) | Pass |
| `TC-3.12-02` — Từ chối giá trị bằng 0 | Admin đã đăng nhập; cấu hình hiện tại hợp lệ. | 1. Mở /admin/settings.<br>2. Nhập m_seat_holds = 0.<br>3. Chọn lưu và đọc lại cấu hình. | Báo lỗi; toàn bộ cấu hình cũ không đổi. | UI + API giả; [mã](../../tests/e2e/testcafe/admin-settings.test.js#L118) | Pass |
| `TC-3.12-03` — Từ chối giá trị âm | Admin đã đăng nhập; cấu hình hiện tại hợp lệ. | 1. Mở /admin/settings.<br>2. Nhập max_seats = -1.<br>3. Chọn lưu và đọc lại cấu hình. | Báo lỗi; không tự cắt hoặc đổi thành số khác. | UI + API giả; [mã](../../tests/e2e/testcafe/admin-settings.test.js#L118) | Pass |
| `TC-3.12-04` — Booking và Showtime cũ giữ snapshot | Có Booking HELD và Showtime tạo theo cấu hình cũ. | 1. Đổi m_seat_holds và m_movie_gap sang số nguyên dương mới.<br>2. Đọc Booking/Showtime cũ.<br>3. Tạo Booking/Showtime mới và đọc lại. | Bản cũ giữ hạn/buffer đã chốt; bản mới áp dụng giá trị mới. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L356) | Pass |

### 3.13 Báo cáo (4 ca)

| Ca / tình huống | Điều kiện | Thao tác | Expected | Mức chứng cứ / nguồn | Run 28/12 |
|---|---|---|---|---|---|
| `TC-3.13-01` — Doanh thu theo khoảng ngày hợp lệ | Admin; có giao dịch tiền đã xác minh trong kỳ. | 1. Mở /admin/reports trên desktop và chiều rộng 375 px.<br>2. Chọn khoảng ngày hợp lệ và xem doanh thu.<br>3. Đối chiếu tổng với dữ liệu fixture. | Báo cáo hiển thị đủ số và đúng kỳ; tổng theo VND từ giao dịch đã xác minh. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L594) | Pass |
| `TC-3.13-02` — Loại giao dịch test và chưa xác minh | Fixture có giao dịch thật đã xác minh, giao dịch test và giao dịch chưa xác minh. | 1. Chọn kỳ chứa cả ba loại giao dịch.<br>2. Mở báo cáo doanh thu.<br>3. Đối chiếu các dòng nguồn. | Không cộng giao dịch test hoặc chưa xác minh vào doanh thu thực. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L599) | Pass |
| `TC-3.13-03` — Lợi nhuận dùng đúng nguồn đã chốt | Admin; có doanh thu và chi phí hợp lệ của kỳ test. | 1. Mở báo cáo lợi nhuận của kỳ.<br>2. Nhập hoặc chọn nguồn chi phí theo giao diện được cung cấp.<br>3. Xem và đối chiếu kết quả. | Lợi nhuận được tính từ nguồn tiền và chi phí hợp lệ, có thể truy vết. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L623) | Pass |
| `TC-3.13-04` — Kỳ đã đóng không bị sửa trực tiếp | Kỳ báo cáo đã đóng với dữ liệu đầy đủ. | 1. Mở lại kỳ đã đóng.<br>2. Thử thay đổi trực tiếp báo cáo đã đóng.<br>3. Đọc lại phiên bản báo cáo. | Bản đã đóng giữ nguyên; bằng chứng đến muộn đi theo điều chỉnh kỳ mở, không viết đè. | Browser/API thật + backend hỗ trợ; [mã](../../tests/e2e/testcafe/lab01-live.test.js#L632) | Pass |

## 4. Lab02/Lab03: 58 unit test

Lab02 [workbook v1](../../docs/reports/Lab/Lab02-WritingUnitTestCase/MTMS_Lab02_Unit_Test_Cases_v1.xls) định nghĩa 12 hàm F01–F12; Lab03 hiện thực chúng bằng JUnit 5/Mockito trong sáu lớp dưới `docs/reports/Lab/Lab03-AutomationTest/src/`. `npm run test:lab02` và `test:lab03` cùng chạy bộ 58 ca này. Các lớp `Lab03*Tests` trong `backend/src/test/` là bản cùng mã ca để phục vụ backend suite; không cộng chúng thành 116 UTC độc lập. [Hướng dẫn Lab02 chi tiết](../../docs/reports/Lab/Lab02-WritingUnitTestCase/HUONG_DAN_LAB02.md) ghi các chênh lệch workbook/mã.

Ví dụ: `F07-UTC03` ứng với method `f07Utc03_rejectsWrongAmount`; chạy `rtk npm.cmd run test:unit -- "Lab03PaymentMatchesTests#f07Utc03_rejectsWrongAmount"`. Bộ test dùng mock repository/storage/mail nên Pass không chứng minh transaction, PostgreSQL hay provider thật. Bảng dưới diễn giải **đầu vào và assertion thực tế trong mã**; một ô Excel ghi expected không tự cập nhật từ JUnit.

### Giải thích từng UTC

Mã đầy đủ của ca được ghép từ mã hàm và UTC, ví dụ `F02-UTC01`. Trong từng bảng dưới đây, “kiểm tra” chỉ mô tả assertion/interaction hiện có; không ngụ ý đã bao phủ toàn bộ yêu cầu của chức năng.

#### F01 — BookingSettings.addMinutes: 4 ca

Hàm cộng thời gian theo phút, từ chối số phút không dương và kết quả ngoài miền timestamp PostgreSQL được mã Java áp dụng. `Showtimes` dùng hàm này để tính giờ kết thúc và kết thúc khoảng đệm khi kiểm tra lịch. Không có mock hoặc kết nối database.

| Ca | Dữ liệu trong mã test | Kiểm tra và lý do |
|---|---|---|
| [F01-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/booking/Lab03BookingSettingsTests.java#L12) | `2026-12-20T10:00:00Z`, 10 phút | Kết quả bằng `10:10`; dữ liệu hợp lệ thông thường |
| [F01-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/booking/Lab03BookingSettingsTests.java#L16) | Cùng thời điểm, 1 phút | Kết quả bằng `10:01`; biên dương nhỏ nhất |
| [F01-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/booking/Lab03BookingSettingsTests.java#L20) | Cùng thời điểm, 0 phút | `IllegalArgumentException`, thông báo `Duration must be a positive int32 integer.` |
| [F01-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/booking/Lab03BookingSettingsTests.java#L25) | `+294276-12-31T23:59:00Z`, 1 phút | `IllegalArgumentException`, thông báo `The resulting time cannot be represented.` |

UTC04 kiểm tra guard trong Java, không thử ghi timestamp vào PostgreSQL. Lưu ý chênh lệch đầu vào workbook tại mục 2.3.

#### F02 — AdminMovies.create: 5 ca

Luồng mã: `create(input)` → `save(null, input)` → kiểm tra trường văn bản, slug, thời lượng, URL và thể loại → `insert` → `attachGenre` → `find`. `null` là ID hiện có chưa tồn tại, tức tạo mới. Nhánh `save(existingId, input)` phục vụ sửa phim, không phải trọng tâm F02.

`repository` và `schedules` là mock. Dữ liệu chung: tên `Phim A`, mô tả `Mô tả phim`, độ tuổi `P`, ngày phát hành `2026-12-20`. Thay từng trường để cô lập lỗi.

| Ca | Đầu vào / fixture | Kiểm tra và nhánh |
|---|---|---|
| [F02-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L36) | Slug `phim-a`, 120 phút, URL HTTPS, `[Drama]`; insert trả M1, find trả Movie đã chuẩn bị | Đúng ID, `ACTIVE`, slug, duration; gọi insert đúng tham số và gắn `Genre("Drama", "drama")` |
| [F02-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L50) | Slug `Phim-A`, các trường khác hợp lệ | `InvalidMovie`; không gọi insert vì slug chứa chữ hoa |
| [F02-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L55) | Thời lượng 0 | `InvalidMovie`; không gọi insert vì thời lượng phải dương |
| [F02-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L60) | Poster `file:///a.jpg` | `InvalidMovie`; không gọi insert vì URL không phải HTTP(S) |
| [F02-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L65) | Danh sách thể loại rỗng | `InvalidMovie`; không gọi insert vì cần 1–10 thể loại |

`text()` loại null, blank, ký tự null và chuỗi quá dài, rồi bỏ khoảng trắng hai đầu. `intValueExact()` từ chối thời lượng không biểu diễn chính xác bằng int; kiểm tra tiếp từ chối giá trị ≤0. URL được kiểm tra cấu trúc, không tải ảnh thật. Thể loại được chuẩn hóa slug và loại trùng bằng `TreeMap.putIfAbsent()`.

Trạng thái `ACTIVE` ở UTC01 đến từ Movie mock trả về. Ca này kiểm tra service gửi lệnh đúng và trả dữ liệu tương ứng; chưa chứng minh default/constraint của database. Bốn ca lỗi chỉ kiểm tra loại ngoại lệ và việc không insert, không assert nội dung thông báo lỗi.

#### F03 — AdminMovies.archive: 3 ca

Luồng mã: `repository.lock(id)` → hỏi Scheduling có suất tương lai → nếu không có thì archive → đọc lại phim. Repository và hợp đồng Scheduling đều được mock.

| Ca | Fixture | Kiểm tra và nhánh |
|---|---|---|
| [F03-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L70) | Không có suất tương lai; find trả Movie `ARCHIVED` | Trả đúng Movie; gọi lock và archive. `hasFutureScreenings` không được stub riêng nên mock boolean trả false |
| [F03-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L79) | `hasFutureScreenings(M2)` trả true | `MovieConflict`; đã gọi lock nhưng không gọi archive |
| [F03-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L86) | `lock(M3)` ném `MissingMovie` | Truyền ngoại lệ ra ngoài; không gọi archive và không tương tác Scheduling |

Việc gọi mock `lock()` không chứng minh khóa database hoạt động hoặc ngăn race; cần integration/native PostgreSQL cho kết luận đó.

#### F04 — MoviePosters.upload: 5 ca

Hàm kiểm tra byte ảnh, nhận diện định dạng bằng phần đầu dữ liệu, đối chiếu MIME khai báo rồi gọi storage với tên object mới. Storage là mock. Các byte PNG/JPEG trong test là dữ liệu tối thiểu để đi qua nhánh nhận diện, không phải ảnh đầy đủ đã được trình duyệt giải mã.

| Ca | Đầu vào / mock | Kiểm tra và nhánh |
|---|---|---|
| [F04-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L93) | Byte có đầu PNG, MIME `image/png`; storage trả URL fixture | Trả đúng URL; storage nhận cùng byte, MIME PNG, tên có mẫu UUID và đuôi `.png` |
| [F04-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L99) | Byte có đầu JPEG, MIME `application/octet-stream` | Nhận diện thành JPEG; gọi storage với MIME `image/jpeg`, đuôi `.jpg` |
| [F04-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L105) | Mảng byte rỗng | `InvalidPoster`; không tương tác storage |
| [F04-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L110) | Byte `{1,2,3}`, khai báo PNG | `InvalidPoster`; không tương tác storage vì nội dung không được hỗ trợ |
| [F04-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java#L115) | Nội dung PNG nhưng MIME JPEG | `InvalidPoster`; không tương tác storage vì khai báo không khớp |

Bộ 5 ca chưa kiểm tra mọi nhánh như WebP, giới hạn 5 MB hoặc lỗi storage. Không có upload Supabase thật trong các ca này.

#### F05 — IdentityService.register: 4 ca

Luồng mã: kiểm tra mật khẩu → chuẩn hóa email → khóa khóa nghiệp vụ email → kiểm tra tồn tại → lấy giờ → tạo Customer chờ xác minh → tạo challenge từ mã 6 chữ số → gọi gửi mail → trả challenge ID.

Mock gồm repository tài khoản, `PasswordEncoder` và mail. Fixture cố định giờ `Instant.EPOCH`, email `an@example.test`, account/challenge ID; encoder trả chuỗi giả cho mật khẩu và mã xác minh. Không thực hiện BCrypt hay gửi email thật trong nhóm này.

| Ca | Đầu vào / fixture | Kiểm tra và nhánh |
|---|---|---|
| [F05-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L41) | Tên An, email ` AN@EXAMPLE.TEST `, mật khẩu `Password1` | Trả challenge ID; khóa và tạo với email chuẩn hóa; tạo challenge; gọi mail tới đúng email với chuỗi 6 chữ số |
| [F05-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L50) | Repository trả tài khoản đã có email | `IdentityException`: status 409, code `EMAIL_EXISTS`; không create, không gọi mail |
| [F05-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L59) | Mật khẩu `short1` | `IdentityException`: status 400, code `INVALID_PASSWORD`; không create, không gọi mail |
| [F05-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L67) | Dữ liệu hợp lệ; mail ném `DeliveryUnavailable` | Ngoại lệ truyền ra ngoài; xác nhận đã gọi create và gửi mã 6 chữ số |

UTC01 kiểm tra mẫu 6 chữ số, không đòi một mã ngẫu nhiên cố định. UTC04 không chứng minh rollback tài khoản/challenge: repository là mock và service được tạo trực tiếp, không có Spring transaction thật.

#### F06 — IdentityService.authenticate: 5 ca

Hàm chuẩn hóa email, tìm account, chọn hash, kiểm tra mật khẩu rồi kiểm tra trạng thái. Nếu hợp lệ thì trả account. Các số 401/403 dưới đây là thuộc tính của `IdentityException`, không phải HTTP response đã đi qua controller.

| Ca | Đầu vào / mock | Kiểm tra và nhánh |
|---|---|---|
| [F06-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L75) | Email viết hoa; account ACTIVE đã xác minh; encoder.matches trả true | Trả đúng account đã chuẩn bị |
| [F06-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L82) | Email không tồn tại; mock trả Optional rỗng | Status 401, code `INVALID_CREDENTIALS` |
| [F06-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L88) | Account `SUSPENSE`; mật khẩu khớp | Status 403, code `ACCOUNT_SUSPENDED` |
| [F06-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L96) | Account `PENDING_VERIFICATION`, chưa xác minh; mật khẩu khớp; không có pending challenge được mock trả về | Status 403, code `EMAIL_NOT_VERIFIED` |
| [F06-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/identity/Lab03IdentityTests.java#L104) | Account ACTIVE; mật khẩu gồm 73 ký tự ASCII `x` | Status 401, code `INVALID_CREDENTIALS`; gọi `matches("invalid-password", "hash")` |

UTC05 dùng 73 ký tự ASCII nên tương ứng 73 UTF-8 byte. Quy tắc trong mã là số byte, không phải mọi chuỗi 73 ký tự đều có cùng cách tính. F06 chưa kiểm tra tất cả nhánh như sai mật khẩu ở account ACTIVE hay account DISABLED. F06 cũng không kiểm tra tạo session hoặc cookie đăng nhập.

#### F07 — PaymentOperations.matches: 6 ca

Hàm đối chiếu một Evidence với Attempt theo tham chiếu, Booking/Attempt ID, môi trường, tiền và trạng thái. Attempt fixture dùng 100.000 VND, môi trường TEST, provider FAKE, order reference O1. Hàm trả boolean; nó không xác nhận Booking, thu tiền hoặc tự chứng minh Evidence đã được provider xác thực.

| Ca | Evidence | Kiểm tra và lý do |
|---|---|---|
| [F07-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L28) | SUCCESS, 100000 VND, capture CAP1, có thời điểm xảy ra, các ID/ref khớp | true; không tương tác JDBC |
| [F07-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L33) | FAILED, 100000 VND, không capture/time | true; dữ liệu khớp và điều kiện capture/time chỉ bắt buộc với SUCCESS; không tương tác JDBC |
| [F07-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L38) | SUCCESS nhưng amount 99999 | false vì sai số tiền |
| [F07-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L42) | SUCCESS, đúng amount/capture nhưng thiếu occurrence time | false |
| [F07-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L46) | Status `UNKNOWN_CODE` | false vì ngoài tập trạng thái được chấp nhận |
| [F07-UTC06](../../docs/reports/Lab/Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java#L50) | FAILED nhưng amount null | false vì không có số tiền để đối chiếu |

`matches == true` không đồng nghĩa “thanh toán thành công”: UTC02 trả true cho một kết quả FAILED khớp giao dịch. Trạng thái `UNKNOWN` hợp lệ trong hợp đồng khác với chuỗi `UNKNOWN_CODE` của UTC05. Các ca này chưa kiểm tra toàn bộ tổ hợp ID, currency, reference hoặc callback thật.

#### F08 — TicketQrTokens.issue: 4 ca

Nhóm này kiểm tra chức năng tạo gói token với key version, ciphertext và hash. Chỉ dùng khóa tổng hợp dành cho test; không dùng khóa vận hành. Đây là kiểm tra hợp đồng đầu vào/đầu ra và round-trip, không phải đánh giá độ an toàn của thuật toán mật mã.

| Ca | Cấu hình / thao tác | Assertion hiện có |
|---|---|---|
| [F08-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L16) | Map có v1 với khóa tổng hợp 32 byte; issue v1 | Version v1; ciphertext không null, dài ít nhất 29 byte; hash đúng mẫu 64 ký tự hex; recover không null và hash của token khớp hash phát hành |
| [F08-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L28) | Map chỉ có v1 nhưng issue v2 | `IllegalStateException`, đúng thông báo `Ticket issuance key unavailable` |
| [F08-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L33) | Khóa tổng hợp chỉ 16 byte | `IllegalStateException` |
| [F08-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L38) | Version đầu vào null | `IllegalStateException` |

Nhóm này chưa chứng minh một Booking chỉ phát hành một Ticket hoặc QR hiển thị/quét được trên giao diện.

#### F09 — TicketQrTokens.recover: 5 ca

Hàm thử khôi phục token từ gói đã lưu theo key version và hash mong đợi. Cả năm ca dùng dữ liệu tổng hợp hoặc đầu ra từ `issue()` trong cùng bài test.

| Ca | Thiết lập | Assertion hiện có |
|---|---|---|
| [F09-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L42) | Gói vừa issue, đúng version và hash | Kết quả không null; riêng ca này không so sánh với một token gốc được lưu độc lập |
| [F09-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L47) | Gói hợp lệ nhưng map khôi phục không có khóa | null |
| [F09-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L52) | Gói đầu vào đã bị thay đổi so với gói vừa phát hành | null |
| [F09-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L59) | Gói hợp lệ nhưng hash mong đợi không khớp | null |
| [F09-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java#L64) | Đầu vào ciphertext chỉ 28 byte | null |

null là kết quả từ chối theo hợp đồng hàm, vì vậy các ca từ chối Pass khi `assertNull` đạt. Quyền sở hữu Ticket, cửa sổ check-in và số người vào rạp thuộc test khác.

#### F10 — VenueManagement.assign: 5 ca

Hàm gán layout cho Hall. Thứ tự: đọc Hall theo chế độ khóa → kiểm tra Cinema → nếu layout không đổi thì trả luôn → nếu đã khóa layout thì từ chối → kiểm tra layout tồn tại → assign → đọc lại Hall. Repository là mock.

| Ca | Fixture / yêu cầu | Kiểm tra và nhánh |
|---|---|---|
| [F10-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L32) | H1 thuộc C1, layout L1 chưa khóa; đổi sang L2; lần đọc sau trả Hall L2 | Đúng Hall ID và layout L2; gọi requireLayout và assign |
| [F10-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L42) | Hall đã khóa nhưng yêu cầu lại chính L1 | Trả Hall hiện có; không gọi assign. Đây là retry không thay đổi dữ liệu |
| [F10-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L50) | Hall thuộc C1 nhưng input chọn C2 | `Conflict`, đúng thông báo sai Cinema; không assign |
| [F10-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L57) | Hall đã khóa L1, yêu cầu đổi L2 | `Conflict`, đúng thông báo layout khóa vĩnh viễn sau Showtime đầu tiên; không assign |
| [F10-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L64) | Hall chưa khóa; requireLayout(L2) ném Missing | Truyền `Missing`; không assign |

Các ID H1/C1/L1/L2 là alias của UUID fixture. UTC02 không cho đổi layout sau khóa: nó chỉ chấp nhận yêu cầu giữ nguyên layout. Không suy từ mock `hall(id, true)` rằng khóa SQL đã được kiểm chứng.

#### F11 — VenueManagement.saveCinema: 6 ca

Hàm chuẩn hóa tên/địa chỉ, kiểm tra hai offset check-in, kiểm tra Location tồn tại rồi yêu cầu lưu Cinema. Offset là số phút mở trước/đóng sau mốc suất chiếu; không phải bốn thông số cấu hình Booking toàn hệ thống.

| Ca | Đầu vào / mock | Kiểm tra và nhánh |
|---|---|---|
| [F11-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L71) | Cinema A, opens=30, closes=15; repository trả Cinema tương ứng | ID và offset đúng; gọi requireLocation và saveCinema đúng tham số |
| [F11-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L82) | opens=0, closes=0 | Trả hai offset 0; gọi saveCinema với 0,0 |
| [F11-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L91) | opens=-1, closes=15 | `Invalid`; không gọi saveCinema |
| [F11-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L96) | opens=30.5, closes=15 | `Invalid`; không gọi saveCinema |
| [F11-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L101) | requireLocation ném Missing | `Missing`; không gọi saveCinema |
| [F11-UTC06](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L107) | Tên Cinema chỉ có khoảng trắng | `Invalid`; không gọi saveCinema |

Offset Cinema cho phép 0. Không áp dụng quy tắc minutes >0 của F01 sang F11. Hai ca đầu kiểm tra giá trị trả về từ mock và lời gọi lưu, chưa xác nhận dữ liệu thật trong PostgreSQL.

#### F12 — VenueManagement.createLayout: 6 ca

Hàm nhận tên và mã ghế, kiểm tra danh sách không rỗng/trùng, giới hạn lưới A–M và 1–13, tạo tọa độ rồi sắp xếp theo hàng/cột trước khi gọi repository. Giới hạn lưới trong mã là 13×13, tối đa 169 vị trí; mỗi layout chỉ chọn các ghế cần có trong lưới đó.

| Ca | Đầu vào | Kiểm tra và nhánh |
|---|---|---|
| [F12-UTC01](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L117) | Tên `  Layout A   `; ghế `[M13, A1]` | Tên thành `Layout A`; danh sách trả về `[A1, M13]`; M13 có tọa độ x=12,y=12; có gọi createLayout |
| [F12-UTC02](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L127) | Tên hợp lệ; một ghế `[A1]` | Chấp nhận biên một ghế; đúng tên, danh sách và có gọi createLayout |
| [F12-UTC03](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L135) | Danh sách rỗng | `Invalid`; không gọi createLayout |
| [F12-UTC04](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L140) | `[A1, A1]` | `Invalid`; không gọi createLayout vì trùng |
| [F12-UTC05](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L145) | `[N1]` | `Invalid`; không gọi createLayout vì hàng vượt M |
| [F12-UTC06](../../docs/reports/Lab/Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java#L150) | `[A14]` | `Invalid`; không gọi createLayout vì cột vượt 13 |

Mock dùng `thenAnswer` để trả Layout từ tên và positions mà service truyền vào. Vì vậy việc trim, sắp xếp và tính tọa độ được kiểm tra trên dữ liệu service thực sự tạo ra, nhưng thao tác lưu database vẫn là giả lập.

## 5. JUnit backend

Danh mục dưới đây có **288 phương thức test trong 43 file Java** của backend tại snapshot hiện tại; số invocation khi chạy có thể lớn hơn vì `@ParameterizedTest`. Bảng trích tối đa hai assertion/`verify` đầu trong từng method làm dấu mốc để đọc mã, **không phải toàn bộ assertion**. Diễn giải tên method chỉ giúp tìm tình huống; mở liên kết mã để xem fixture, Act và tất cả expected. Các ca không có bằng chứng chạy mới trong lượt viết được ghi **có mã, chưa chạy lại**, không mặc định Pass.

Chạy một ca từ `backend/`: `rtk .\mvnw.cmd "-Dtest=TenLop#tenMethod" test`. Tên lớp/Method lấy từ liên kết dưới đây. Suite integration/persistence cần DB riêng; `test:backend` ở gốc chọn unit/security và cố ý loại integration, persistence, `DemoApplicationTests` và `G11ArchiveLookupTests`.

### DatabasePoolConfigurationTests (1 phương thức)

Kiểm tra biến cấu hình Hikari pool áp dụng đúng mà không mở kết nối thật.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`documentedDeploymentVariablesOverridePoolSettingsWithoutOpeningConnections`](../../backend/src/test/java/com/se113/movie_ticket_ms/DatabasePoolConfigurationTests.java#L13) | Kiểm tra đã ghi trong tài liệu triển khai biến cấu hình ghi đè pool thiết lập không có mở kết nối. | `assertEquals(4, config.getMaximumPoolSize());`<br>`assertEquals(0, config.getMinimumIdle());` |

### DemoApplicationTests (1 phương thức)

Spring context smoke test: ứng dụng khởi động; phụ thuộc cấu hình database khi chạy.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`contextLoads`](../../backend/src/test/java/com/se113/movie_ticket_ms/DemoApplicationTests.java#L11) | Kiểm tra context tải. | Xem assertion trong mã nguồn. |

### AdminBookingsTests (2 phương thức)

Danh sách Booking Admin gồm trang, trạng thái cũ và số tiền gốc.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`listIncludesOldUnconfirmedBookingsWithOriginalMoneyAndAllPages`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminBookingsTests.java#L22) | Kiểm tra danh sách bao gồm cũ unconfirmed Booking với gốc money và tất cả trang. | `assertEquals(80, result.total());`<br>`assertEquals("CANCELLED", result.items().getFirst().status());` |
| [`invalidPagesDoNotReadRepositories`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminBookingsTests.java#L42) | Kiểm tra không hợp lệ trang thực hiện không đọc repositories. | `assertThrows(IllegalArgumentException.class, () -> service.list(-1, 25));`<br>`assertThrows(IllegalArgumentException.class, () -> service.list(0, 0));` |

### AdminDashboardSecurityTests (6 phương thức)

API dashboard Admin: session, role, CSRF, cache và tham số lọc.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`anonymousCannotReadDashboard`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardSecurityTests.java#L27) | Kiểm tra khách chưa đăng nhập không thể đọc bảng điều khiển. | `mvc.perform(get("/api/v1/admin/dashboard")).andExpect(status().isUnauthorized());`<br>`verifyNoInteractions(dashboard);` |
| [`customerCannotReadDashboard`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardSecurityTests.java#L31) | Kiểm tra Customer không thể đọc bảng điều khiển. | `mvc.perform(get("/api/v1/admin/dashboard")).andExpect(status().isForbidden());`<br>`verifyNoInteractions(dashboard);` |
| [`staffCannotReadDashboard`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardSecurityTests.java#L35) | Kiểm tra Staff không thể đọc bảng điều khiển. | `mvc.perform(get("/api/v1/admin/dashboard")).andExpect(status().isForbidden());`<br>`verifyNoInteractions(dashboard);` |
| [`adminReadsUncachedOverviewWithDefaultPeriod`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardSecurityTests.java#L39) | Kiểm tra Admin đọc chưa cache tổng quan với default kỳ. | `mvc.perform(get("/api/v1/admin/dashboard")).andExpect(status().isOk())`<br>`.andExpect(header().string("Cache-Control", "no-store"));` |
| [`adminCanChooseWeek`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardSecurityTests.java#L44) | Kiểm tra Admin có thể choose week. | `mvc.perform(get("/api/v1/admin/dashboard?days=7")).andExpect(status().isOk());`<br>`verify(dashboard).overview(7);` |
| [`unboundedPeriodIsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardSecurityTests.java#L48) | Kiểm tra unbounded kỳ là bị từ chối. | `mvc.perform(get("/api/v1/admin/dashboard?days=36500")).andExpect(status().isBadRequest());`<br>`verifyNoInteractions(dashboard);` |

### AdminDashboardTests (3 phương thức)

Số liệu Overview, thời gian Việt Nam, lượt vào và thứ hạng phim.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`emptyDatabaseReturnsEmptyOverviewAndVietnamCalendarBoundaries`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardTests.java#L37) | Kiểm tra rỗng database trả về rỗng tổng quan và Việt Nam calendar các biên. | `assertEquals(LocalDate.parse("2026-10-26"), result.from());`<br>`assertEquals(LocalDate.parse("2026-11-01"), result.through());` |
| [`acceptedAdmissionsDrivePopularityAndRecentKeepsOriginalCurrencyAndStatus`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardTests.java#L47) | Kiểm tra accepted lượt vào drive popularity và gần đây giữ gốc tiền tệ và trạng thái. | `assertEquals(1, result.topMovies().size());`<br>`assertEquals(5, result.topMovies().getFirst().admissions());` |
| [`invalidPeriodDoesNotReadData`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/AdminDashboardTests.java#L64) | Kiểm tra không hợp lệ kỳ có không đọc dữ liệu. | `assertThrows(IllegalArgumentException.class, () -> dashboard.overview(365));`<br>`verifyNoInteractions(bookings, accounts, catalog, screenings, admissions, reports);` |

### ReportWorkbookTests (1 phương thức)

Kiểm tra file báo cáo XLSX giữ nguyên số tiền và tránh công thức ngoài ý muốn.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`workbookPreservesVersionAmountsAndFormulaLikeReferencesAsText`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/application/ReportWorkbookTests.java#L20) | Kiểm tra workbook giữ nguyên phiên bản amounts và formula like references như text. | `assertEquals(id.toString(), summary.getRow(0).getCell(1).getStringCellValue());`<br>`assertEquals(cutoff.toString(), summary.getRow(2).getCell(1).getStringCellValue());` |

### BookingSettingsHttpIntegrationTests (1 phương thức)

Công bố phiên bản cấu hình qua HTTP/CSRF, đọc lại giá trị trong PostgreSQL test.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`sessionAdminPublishesAtomicallyThroughHttpAndRealDatabase`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsHttpIntegrationTests.java#L36) | Kiểm tra phiên Admin publishes atomically through HTTP và thật database. | `.andExpect(status().isOk()).andExpect(jsonPath("$.maxSeats").value(51))`<br>`.andExpect(jsonPath("$.changedBy").value(account.id().toString()));` |

### BookingSettingsPersistenceTests (6 phương thức)

Phiên bản cấu hình, snapshot Booking/Showtime và race công bố trong PostgreSQL test.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`oldAndNewRecordsKeepOneVersionAndOriginalDeadlines`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsPersistenceTests.java#L93) | Kiểm tra cũ và mới bản ghi giữ một phiên bản và gốc hạn chót. | `assertEquals(first, jdbc.queryForMap("select * from movie_app.bookings where id=?", first.get("id")));`<br>`assertEquals(version.version(), ((Number)second.get("settings_version_id")).longValue());` |
| [`precedingBufferAndEditedShowtimeRetainSnapshots`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsPersistenceTests.java#L107) | Kiểm tra trước đó khoảng đệm và edited suất chiếu giữ snapshot. | `assertThrows(Exception.class, () -> screening(f.hall(), f.movie(), end.plusSeconds(14*60)));`<br>`assertEquals(7, jdbc.queryForObject("select captured_movie_gap::int from movie_app.showtimes where id=?",` |
| [`staleWriteAndInvalidMixedUpdatePublishNothing`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsPersistenceTests.java#L123) | Kiểm tra cũ ghi và không hợp lệ hỗn hợp cập nhật publish nothing. | `assertThrows(BookingSettings.Conflict.class, () -> tx.execute(s -> repository.change(admin, old.version()`<br>`assertThrows(Exception.class, () -> jdbc.queryForObject("select movie_app.change_system_settings(?,?,12,0` |
| [`incrementalMigrationPreservesGenuineSnapshotAndRejectsInfiniteTimes`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsPersistenceTests.java#L134) | Kiểm tra incremental migration giữ nguyên genuine snapshot và từ chối infinite times. | `assertEquals(beforeV6, jdbc.queryForMap("select * from movie_app.bookings where id=?", beforeV6.get("id")`<br>`assertEquals(60, ((Number)beforeV6.get("captured_refund_minutes")).intValue());` |
| [`publicationWaitsForCapturedCreationAndNewCinemaUsesNewVersion`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsPersistenceTests.java#L150) | Kiểm tra công bố đợi cho đã chụp tạo mới và mới rạp dùng mới phiên bản. | `assertEquals(original, repository.current(true).version());`<br>`assertTrue(locked.await(10, TimeUnit.SECONDS));` |
| [`creationWaitsForConcurrentPublicationThenCapturesWholeVersion`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsPersistenceTests.java#L178) | Kiểm tra tạo mới đợi cho đồng thời công bố sau đó chụp lại toàn bộ phiên bản. | `assertTrue(locked.await(10, TimeUnit.SECONDS));`<br>`assertEquals(published.version(), ((Number)created.get("settings_version_id")).longValue());` |

### BookingSettingsSecurityTests (9 phương thức)

Vai trò Admin, CSRF và từ chối giá trị cấu hình không hợp lệ.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`anonymousDenied`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L48) | Kiểm tra khách chưa đăng nhập bị từ chối. | `mvc.perform(get("/api/v1/admin/settings")).andExpect(status().isUnauthorized())`<br>`.andExpect(header().exists("X-Request-ID")).andExpect(jsonPath("$.requestId").isString());` |
| [`otherRolesDenied`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L54) | Kiểm tra khác vai trò bị từ chối (nhiều bộ dữ liệu). | `mvc.perform(get("/api/v1/admin/settings").with(user("actor").roles(role))).andExpect(status().isForbidden`<br>`.contentType("application/json").content(valid)).andExpect(status().isForbidden());` |
| [`csrfRequired`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L61) | Kiểm tra CSRF bắt buộc. | `mvc.perform(put("/api/v1/admin/settings").with(admin()).contentType("application/json").content(valid)).a`<br>`verifyNoInteractions(settings);` |
| [`invalidNumbersNeverReachPersistence`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L65) | Kiểm tra không hợp lệ numbers không bao giờ reach persistence (nhiều bộ dữ liệu). | `.andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_SETTINGS"));`<br>`verifyNoInteractions(settings);` |
| [`missingOrExtraFieldsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L72) | Kiểm tra thiếu hoặc extra trường dữ liệu bị từ chối. | `mvc.perform(put("/api/v1/admin/settings").with(admin()).with(csrf()).contentType("application/json").cont`<br>`verifyNoInteractions(settings);` |
| [`validWriteUsesSessionActorAndStaleWriteConflicts`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L77) | Kiểm tra hợp lệ ghi dùng phiên vai trò và cũ ghi conflicts. | `.andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"))`<br>`.andExpect(jsonPath("$.version").value(2)).andExpect(jsonPath("$.changedBy").value(adminId.toString()));` |
| [`readIsUncached`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L86) | Kiểm tra đọc là chưa cache. | `mvc.perform(get("/api/v1/admin/settings").with(admin()).header("X-Request-ID", correlation)).andExpect(st`<br>`.andExpect(header().string("Cache-Control", "no-store")).andExpect(header().string("X-Request-ID", correl` |
| [`anonymousSelectionReadExposesNoAdminAuditOrMutation`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L93) | Kiểm tra khách chưa đăng nhập lựa chọn đọc exposes không có Admin audit hoặc thay đổi. | `mvc.perform(get("/api/v1/booking/settings")).andExpect(status().isOk())`<br>`.andExpect(header().string("Cache-Control", "no-store"))` |
| [`temporaryDatabaseFailureReturnsSanitizedRetryGuidance`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsSecurityTests.java#L101) | Kiểm tra temporary database lỗi trả về đã lọc thử lại guidance. | `mvc.perform(get("/api/v1/admin/settings").with(admin())).andExpect(status().isServiceUnavailable())`<br>`.andExpect(jsonPath("$.code").value("SETTINGS_UNAVAILABLE"))` |

### BookingSettingsTests (2 phương thức)

Quy tắc cộng phút và giới hạn thời gian ở lớp BookingSettings.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`positiveInt32HasNoBusinessCeiling`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsTests.java#L9) | Kiểm tra dương int32 có không có business ceiling. | `assertDoesNotThrow(() -> new BookingSettings.Values(51, 61, 181, Integer.MAX_VALUE));`<br>`assertThrows(IllegalArgumentException.class, () -> new BookingSettings.Values(0, 10, 15, 180));` |
| [`durationUsesLongSecondsAndRejectsTimestampOverflow`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/BookingSettingsTests.java#L14) | Kiểm tra thời lượng dùng long seconds và từ chối mốc thời gian overflow. | `assertEquals(now.plusSeconds(128849018820L), BookingSettings.addMinutes(now, Integer.MAX_VALUE));`<br>`assertThrows(IllegalArgumentException.class, () -> BookingSettings.addMinutes(Instant.MAX, 1));` |

### G11ArchiveLookupTests (1 phương thức)

Tra cứu dữ liệu giao dịch được lưu trữ dài hạn và tính nhất quán của hợp đồng đọc.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`adminOnlyLookupAndIdempotentRetrievalRequestOnVerifiedPackage`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G11ArchiveLookupTests.java#L35) | Kiểm tra Admin chỉ lookup và idempotent retrieval yêu cầu trên đã xác minh package. | `mvc.perform(get(path + "/archive-index").with(principal("CUSTOMER"))).andExpect(status().isForbidden());`<br>`mvc.perform(get(path + "/archive-index").with(admin)).andExpect(status().isOk())` |

### G5IntegrationTests (7 phương thức)

Giữ ghế, giá/snapshot, hết hạn và tranh chấp Booking trên database test.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`timeoutAndEndAreAtomicOwnedAndRepeatable`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L76) | Kiểm tra hết thời gian và end là nguyên tử thuộc chủ sở hữu và lặp lại được. | `assertFalse(expiration.expire(hold.id()));`<br>`assertThrows(com.se113.movie_ticket_ms.modules.booking.application.SeatHolds.Missing.class,()->expiration` |
| [`httpOwnershipCsrfReplay`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L117) | Kiểm tra HTTP quyền sở hữu CSRF chạy lại. | `mvc.perform(get("/api/v1/showtimes/"+UUID.randomUUID()+"/seats").with(principal(actor))).andExpect(status`<br>`mvc.perform(post("/api/v1/bookings/holds").with(principal(actor)).header("Idempotency-Key",key).contentTy` |
| [`atomicRejectsInvalidSelectionAndReplaysOriginal`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L164) | Kiểm tra nguyên tử từ chối không hợp lệ lựa chọn và chạy lại gốc. | `assertEquals(first,holds.confirm(actor,key,command));`<br>`assertThrows(com.se113.movie_ticket_ms.modules.booking.application.SeatHolds.Conflict.class,()->holds.con` |
| [`competingMultiSeatTransactionsHaveOneWinner`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L181) | Kiểm tra cạnh tranh multi ghế transactions có một bên thắng. | `assertEquals(1,won);`<br>`assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.bookings",Integer.class));` |
| [`concurrentIdenticalRequestsReturnOneBooking`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L195) | Kiểm tra đồng thời giống hệt requests trả về một Booking. | `var a=pool.submit(job);var b=pool.submit(job);assertEquals(a.get(20,java.util.concurrent.TimeUnit.SECONDS`<br>`assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.bookings",Integer.class));` |
| [`snapshotAndDeadlineSurvivePolicyChangeAndRead`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L206) | Kiểm tra snapshot và deadline survive policy thay đổi và đọc. | `assertEquals("200000.00",hold.total());assertEquals(10,hold.holdMinutes());assertEquals(180,hold.refundMi`<br>`assertEquals(hold,holds.read(actor,hold.id()).hold());assertEquals(hold,holds.confirm(actor,key,command))` |
| [`realMapUsesPhysicalIdsAndHidesBuyerData`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G5IntegrationTests.java#L217) | Kiểm tra thật map dùng vật lý ids và hides buyer dữ liệu. | `assertEquals(2,result.seats().size()); assertEquals(10,result.maxSeats());`<br>`assertEquals(Set.of("A1","A2"),result.seats().stream().map(s->s.code()).collect(java.util.stream.Collecto` |

### G6IntegrationTests (26 phương thức)

Tích hợp Booking, Payment, Ticket, hoàn tiền và bán tại quầy trên database test; nhiều ca kiểm tra replay và concurrency.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`adminProvisionsOneStaffAccountWithPasswordLoginAndNoCinema`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L150) | Kiểm tra Admin provisions một Staff tài khoản với mật khẩu đăng nhập và không có rạp. | `assertEquals(List.of(201, 409), java.util.stream.Stream.of(first, second)`<br>`assertEquals("CINEMA_STAFF", created.path("role").asText());` |
| [`reportingUsesVerifiedOccurrenceAndDeniesUnauthorizedAccess`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L192) | Kiểm tra reporting dùng đã xác minh occurrence và denies unauthorized access. | `mvc.perform(get(path + "/options")).andExpect(status().isUnauthorized());`<br>`mvc.perform(get(path + "/options").with(denied)).andExpect(status().isForbidden());` |
| [`profitClosingRejectsConcurrentWriteAndKeepsTheExportedSnapshotStable`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L239) | Kiểm tra profit closing từ chối đồng thời ghi và giữ exported snapshot stable. | `mvc.perform(post(path + "/close").with(admin).contentType("application/json").content(close)).andExpect(s`<br>`mvc.perform(post(path + "/close").with(admin).with(csrf()).contentType("application/json").content(close)` |
| [`authenticProviderStatusMustMatchEveryImmutableField`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L290) | Kiểm tra authentic nhà cung cấp trạng thái must match mọi immutable field. | `assertEquals(bad.size(),jdbc.queryForObject("select count(*) from movie_app.payment_events where verifica`<br>`assertEquals("HELD",holds.read(actor,booking).hold().status());assertEquals(0,jdbc.queryForObject("select` |
| [`concurrentSuccessCommitsOneTicketAndRecoverableEncryptedQr`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L318) | Kiểm tra đồng thời thành công commit một Ticket và recoverable encrypted QR. | `assertTrue(x.get(20,TimeUnit.SECONDS));assertTrue(y.get(20,TimeUnit.SECONDS));`<br>`assertEquals("CONFIRMED",holds.read(actor,booking).hold().status());` |
| [`ticketFailureRollsBackCaptureBookingSeatsAndFact`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L338) | Kiểm tra Ticket lỗi quay lại trở lại capture Booking ghế và fact. | `assertThrows(org.springframework.dao.DataAccessException.class,()->payments.reconcile(a.id()));`<br>`assertEquals("HELD",holds.read(actor,booking).hold().status());assertEquals("PENDING",operations.get(a.id` |
| [`missingQrKeyRejectsWebhookSettlementAndRetryIssuesOneTicket`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L351) | Kiểm tra thiếu QR khóa từ chối webhook settlement và thử lại issues một Ticket. | `var failure = assertThrows(jakarta.servlet.ServletException.class, () -> mvc.perform(webhook));`<br>`assertEquals("Ticket issuance key unavailable", failure.getCause().getMessage());` |
| [`lateSuccessReacquiresAllAvailableSeats`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L421) | Kiểm tra đến muộn thành công reacquires tất cả available ghế. | `assertEquals("CONFIRMED",holds.read(actor,a.bookingId()).hold().status());assertEquals(0,refunds.get());`<br>`assertEquals(2,jdbc.queryForObject("select count(*) from movie_app.showtime_seats where state='BOOKED'",I` |
| [`lateSuccessNeverStealsAnotherHoldAndUnknownReversalQueriesSameOperation`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L426) | Kiểm tra đến muộn thành công không bao giờ steals khác giữ ghế và không rõ reversal queries cùng operation. | `assertEquals("REVERSAL_PENDING",holds.read(actor,a.bookingId()).hold().status());assertEquals(1,refunds.g`<br>`assertEquals(0,jdbc.queryForObject("select count(*) from movie_app.tickets",Integer.class));` |
| [`lateSuccessCannotReplaceAmendedCapturedScreening`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L439) | Kiểm tra đến muộn thành công không thể replace amended đã chụp suất chiếu. | `assertEquals("REVERSED",holds.read(actor,a.bookingId()).hold().status());assertEquals(1,refunds.get());`<br>`assertEquals(0,jdbc.queryForObject("select count(*) from movie_app.tickets",Integer.class));` |
| [`lateSuccessNeverStealsBookedSeatsOrDuplicatesAnotherTicket`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L445) | Kiểm tra đến muộn thành công không bao giờ steals booked ghế hoặc duplicates khác Ticket. | `assertEquals("REVERSED",holds.read(actor,a.bookingId()).hold().status());assertEquals(1,refunds.get());`<br>`assertEquals(second.id(),jdbc.queryForObject("select booking_id from movie_app.tickets",UUID.class));` |
| [`completeForeignCurrencyReversalKeepsOriginalVndDespiteRounding`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L453) | Kiểm tra complete foreign tiền tệ reversal giữ gốc VND despite rounding. | `assertEquals(new java.math.BigDecimal("0.00"),jdbc.queryForObject("select sum(case when kind='COLLECTION'` |
| [`uncertainQueryAfterReleasedPendingTimeoutNeverReactivatesExpiredAttempt`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L468) | Kiểm tra uncertain truy vấn sau released đang chờ hết thời gian không bao giờ reactivates hết hạn lần thanh toán. | `assertEquals("UNKNOWN",operations.get(a.id()).status());assertFalse(operations.get(a.id()).active());`<br>`assertEquals("EXPIRED",holds.read(actor,booking).hold().status());` |
| [`expiryAndSuccessRaceHasOneConsistentPurchase`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L478) | Kiểm tra hết hạn và thành công race có một consistent giao dịch mua. | `assertFalse(x.get(20,TimeUnit.SECONDS));assertTrue(y.get(20,TimeUnit.SECONDS));`<br>`assertEquals("CONFIRMED",holds.read(actor,booking).hold().status());assertEquals(1,jdbc.queryForObject("s` |
| [`issuedQrSupportsScopedPreviewAndConcurrentGroupAdmission`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L498) | Kiểm tra issued QR supports scoped preview và đồng thời group lượt vào. | `.andExpect(status().isOk()).andReturn();`<br>`assertEquals(booking.toString(), ticket.path("bookingId").asText());` |
| [`counterCashPrintAndWholeGroupRemainScopedAfterReassignment`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L558) | Kiểm tra counter tiền mặt in và toàn bộ group remain scoped sau reassignment. | `mvc.perform(create.with(staffPrincipal)).andExpect(status().isForbidden());`<br>`mvc.perform(create.with(principal(actor))).andExpect(status().isForbidden());` |
| [`counterTransferWaitsForVerifiedEvidenceAndRacesOnlineForSameSeats`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L650) | Kiểm tra counter transfer đợi cho đã xác minh bằng chứng và races online cho cùng ghế. | `assertEquals(onlineId == null ? 200 : 409,response.getResponse().getStatus());`<br>`assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.bookings where status='HELD'",Integer.` |
| [`manualRefundRetriesFailedLocalCommitWithoutCallingProvider`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L711) | Kiểm tra manual hoàn tiền thử lại thất bại local commit không có calling nhà cung cấp. | `.andExpect(status().isOk()).andReturn());`<br>`assertEquals(2,options.path("seats").size());` |
| [`manualRefundCompletesTwoDisjointPartialsAfterConcurrentReview`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L773) | Kiểm tra manual hoàn tiền completes hai disjoint partials sau đồng thời review. | `assertEquals(Set.of(200,409),Set.of(first.get(20,TimeUnit.SECONDS),next.get(20,TimeUnit.SECONDS)));`<br>`assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.refund_decision_audit where refund_req` |
| [`refundRequestRacesFirstAdmission`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L801) | Kiểm tra hoàn tiền yêu cầu races đầu tiên lượt vào. | `String code=body(mvc.perform(get("/api/v1/tickets/mine").with(principal(actor))).andExpect(status().isOk(`<br>`assertEquals("ACCEPTED",admission);` |
| [`ownedApiRequiresCustomerAndCsrf`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L883) | Kiểm tra thuộc chủ sở hữu API yêu cầu Customer và CSRF. | `.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isForbidden());`<br>`.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())` |
| [`lab01ExpiredHoldRejectsPaymentRetry`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L898) | Kiểm tra lab01 hết hạn giữ ghế từ chối Payment thử lại. | `assertThrows(SeatHolds.Conflict.class, () -> payments.start(actor, booking, UUID.randomUUID(), "FAKE"));`<br>`assertEquals(1, creates.get());` |
| [`failedRetryUsesNewAttemptAndSameOriginalDeadline`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L909) | Kiểm tra thất bại thử lại dùng mới lần thanh toán và cùng gốc deadline. | `assertNotEquals(first.id(),retry.id());assertEquals(original,holds.read(actor,booking).hold());`<br>`assertEquals(first.id(),payments.start(actor,booking,key,"FAKE").id());assertEquals(2,creates.get());` |
| [`lab01HistoryIncludesExactThirtyDayBoundary`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L918) | Kiểm tra lab01 lịch sử bao gồm chính xác ba mươi day biên. | Xem assertion trong mã nguồn. |
| [`lab01HistoryHidesAfterBoundaryWithoutDeletingPurchase`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L921) | Kiểm tra lab01 lịch sử hides sau biên không có deleting giao dịch mua. | `.andExpect(status().isOk()).andReturn());`<br>`assertEquals(after ? 0 : 1, result.path("tickets").size());` |
| [`repeatedAndConcurrentPayHaveOneDurableDispatch`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java#L945) | Kiểm tra repeated và đồng thời pay có một durable dispatch. | `assertEquals(a.get(20,TimeUnit.SECONDS).id(),b.get(20,TimeUnit.SECONDS).id());`<br>`assertEquals(1,creates.get());assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.payment_` |

### Lab03BookingSettingsTests (4 phương thức)

Bản test nằm trong backend; đối chiếu bộ Lab03 riêng ở mục 4. Không cộng hai vị trí thành hai bộ UTC độc lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`f01Utc01_addsTenMinutes`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/Lab03BookingSettingsTests.java#L12) | Kiểm tra f01 utc01 adds ten minutes. | `assertEquals(Instant.parse("2026-12-20T10:10:00Z"), BookingSettings.addMinutes(TIME, 10));` |
| [`f01Utc02_acceptsOneMinuteBoundary`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/Lab03BookingSettingsTests.java#L16) | Kiểm tra f01 utc02 chấp nhận một minute biên. | `assertEquals(Instant.parse("2026-12-20T10:01:00Z"), BookingSettings.addMinutes(TIME, 1));` |
| [`f01Utc03_rejectsZeroDuration`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/Lab03BookingSettingsTests.java#L20) | Kiểm tra f01 utc03 từ chối 0 thời lượng. | `assertEquals("Duration must be a positive int32 integer.",`<br>`assertThrows(IllegalArgumentException.class, () -> BookingSettings.addMinutes(TIME, 0)).getMessage());` |
| [`f01Utc04_rejectsTimestampOutsidePostgresRange`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/Lab03BookingSettingsTests.java#L25) | Kiểm tra f01 utc04 từ chối mốc thời gian ngoài postgres range. | `assertEquals("The resulting time cannot be represented.", assertThrows(IllegalArgumentException.class,` |

### AdminMoviePostersSecurityTests (5 phương thức)

Quyền upload poster, CSRF, kích cỡ/MIME và lỗi API.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`anonymousCannotUpload`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviePostersSecurityTests.java#L33) | Kiểm tra khách chưa đăng nhập không thể tải lên. | `mvc.perform(multipart("/api/v1/admin/movies/posters").file(image).with(csrf())).andExpect(status().isUnau`<br>`verifyNoInteractions(posters);` |
| [`otherRolesCannotUpload`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviePostersSecurityTests.java#L37) | Kiểm tra khác vai trò không thể tải lên (nhiều bộ dữ liệu). | `mvc.perform(multipart("/api/v1/admin/movies/posters").file(image).with(user("actor").roles(role)).with(cs`<br>`verifyNoInteractions(posters);` |
| [`csrfIsRequired`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviePostersSecurityTests.java#L42) | Kiểm tra CSRF là bắt buộc. | `mvc.perform(multipart("/api/v1/admin/movies/posters").file(image)).andExpect(status().isForbidden());`<br>`verifyNoInteractions(posters);` |
| [`adminReceivesTheUploadedPublicUrlWithoutCaching`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviePostersSecurityTests.java#L46) | Kiểm tra Admin receives uploaded công khai URL không có caching. | `mvc.perform(multipart("/api/v1/admin/movies/posters").file(image).with(csrf())).andExpect(status().isCrea`<br>`.andExpect(header().string("Cache-Control", "no-store")).andExpect(jsonPath("$.posterUrl").value("https:/` |
| [`invalidImagesAndProviderFailureReturnUsefulErrors`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviePostersSecurityTests.java#L51) | Kiểm tra không hợp lệ images và nhà cung cấp lỗi trả về useful lỗi. | `mvc.perform(multipart("/api/v1/admin/movies/posters").file(image).with(csrf())).andExpect(status().isBadR`<br>`mvc.perform(multipart("/api/v1/admin/movies/posters").file(image).with(csrf())).andExpect(status().isServ` |

### AdminMoviesSecurityTests (5 phương thức)

Quyền tạo/sửa/archived Movie và lỗi nhập qua API Admin.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`anonymousCannotListOrCreate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesSecurityTests.java#L37) | Kiểm tra khách chưa đăng nhập không thể danh sách hoặc tạo. | `mvc.perform(get("/api/v1/admin/movies")).andExpect(status().isUnauthorized());`<br>`mvc.perform(post("/api/v1/admin/movies").with(csrf()).contentType("application/json").content(payload)).a` |
| [`otherRolesCannotListOrCreate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesSecurityTests.java#L42) | Kiểm tra khác vai trò không thể danh sách hoặc tạo (nhiều bộ dữ liệu). | `mvc.perform(get("/api/v1/admin/movies").with(user("actor").roles(role))).andExpect(status().isForbidden()`<br>`.contentType("application/json").content(payload)).andExpect(status().isForbidden());` |
| [`csrfIsRequired`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesSecurityTests.java#L49) | Kiểm tra CSRF là bắt buộc. | `mvc.perform(post("/api/v1/admin/movies").contentType("application/json").content(payload)).andExpect(stat`<br>`verifyNoInteractions(movies);` |
| [`adminCreatesAndListsUncachedMovies`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesSecurityTests.java#L53) | Kiểm tra Admin tạo và lists chưa cache phim. | `.andExpect(status().isCreated()).andExpect(header().string("Cache-Control", "no-store"))`<br>`.andExpect(jsonPath("$.status").value("ACTIVE"));` |
| [`duplicateSlugAndInvalidInputHaveSanitizedErrors`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesSecurityTests.java#L62) | Kiểm tra trùng slug và không hợp lệ đầu vào có đã lọc lỗi. | `.andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("MOVIE_CONFLICT"));`<br>`.andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_MOVIE"));` |

### AdminMoviesTests (5 phương thức)

Validation tên, slug, thời lượng, poster và thể loại khi lưu Movie.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`createsMovieUsingNormalizedFieldsAndOneLinkPerGenre`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesTests.java#L22) | Kiểm tra tạo phim using đã chuẩn hóa trường dữ liệu và một liên kết per thể loại. | `assertEquals(stored, movies.create(input("movie", "120", stored.posterUrl(), List.of(" Drama ", "drama", `<br>`verify(repository).insert("Movie", "movie", "Description", 120, "T13", stored.posterUrl(), null);` |
| [`invalidDurationDoesNotWrite`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesTests.java#L31) | Kiểm tra không hợp lệ thời lượng có không ghi (nhiều bộ dữ liệu). | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(input("movie", duration, "https://exampl`<br>`verifyNoInteractions(repository);` |
| [`invalidPosterDoesNotWrite`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesTests.java#L36) | Kiểm tra không hợp lệ poster có không ghi (nhiều bộ dữ liệu). | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(input("movie", "120", poster, List.of("D`<br>`verifyNoInteractions(repository);` |
| [`missingGenresOrInvalidSlugDoesNotWrite`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesTests.java#L41) | Kiểm tra thiếu thể loại hoặc không hợp lệ slug có không ghi. | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(input("movie", "120", "https://example.t`<br>`assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(input("Bad Slug", "120", "https://exampl` |
| [`listsAllStatusesWithBoundedServerSearch`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/AdminMoviesTests.java#L46) | Kiểm tra lists tất cả statuses với có giới hạn server tìm kiếm. | `assertEquals(30, movies.list(1, 25, " Movie ").total());`<br>`verify(repository).list("movie", 25, 25);` |

### G3IntegrationTests (11 phương thức)

Catalog và Venue qua API/DB, gồm thêm, sửa, archive, sơ đồ ghế và phân quyền.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`editKeepsHistoricalSnapshotAndInvalidDurationRollsBack`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L59) | Kiểm tra sửa giữ historical snapshot và không hợp lệ thời lượng quay lại trở lại. | `.contentType("application/json").content(payload("Edited title", "100"))).andExpect(status().isOk());`<br>`assertEquals(before, jdbc.queryForObject("select ticket_details_snapshot::text from movie_app.tickets", S` |
| [`archiveRejectsFutureIncludingDraftAndKeepsPurchaseHistory`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L71) | Kiểm tra lưu trữ từ chối tương lai including draft và giữ giao dịch mua lịch sử. | `mvc.perform(post("/api/v1/admin/movies/"+movie+"/archive").with(user("admin").roles("ADMIN")).with(csrf()`<br>`mvc.perform(post("/api/v1/admin/movies/"+other+"/archive").with(user("admin").roles("ADMIN")).with(csrf()` |
| [`durationOverlapRejectsWholeEditAndRetainsCapturedBuffer`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L82) | Kiểm tra thời lượng overlap từ chối toàn bộ sửa và giữ đã chụp khoảng đệm. | `.contentType("application/json").content(payload("Overlap", "61"))).andExpect(status().isConflict());`<br>`assertEquals(before, jdbc.queryForList("select ends_at,buffer_ends_at,captured_movie_gap from movie_app.s` |
| [`adminAuthorizationCsrfAndMissingMovie`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L93) | Kiểm tra Admin authorization CSRF và thiếu phim. | `mvc.perform(put("/api/v1/admin/movies/"+movie).with(user("actor").roles(role)).with(csrf()).contentType("`<br>`mvc.perform(post("/api/v1/admin/movies/"+movie+"/archive").with(user("actor").roles(role)).with(csrf())).` |
| [`anonymousCatalogReadsAdminCreationSearchGenreAndArchive`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L101) | Kiểm tra khách chưa đăng nhập danh mục đọc Admin tạo mới tìm kiếm thể loại và lưu trữ. | `.contentType("application/json").content(payload("Public catalog film", "120"))).andExpect(status().isCre`<br>`mvc.perform(get("/api/v1/movies").param("search","PUBLIC catalog").param("genre","drama")).andExpect(stat` |
| [`adminManagesHierarchyAndMaterializesExactPredefinedSeats`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L133) | Kiểm tra Admin manages hierarchy và materializes chính xác predefined ghế. | `assertEquals(2,room.get("seatCount").asInt());`<br>`assertEquals(2,jdbc.queryForObject("select count(*) from movie_app.seats s join movie_app.seat_layout_pos` |
| [`adminsCreateSparseLayoutsAndMaterializeOnlySelectedSeats`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L157) | Kiểm tra admins tạo sparse layouts và materialize chỉ selected ghế. | `.contentType("application/json").content(input)).andExpect(status().isForbidden());`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.seat_layouts where name in ('Invalid'` |
| [`venueAuthorizationMissingParentsAndDuplicateNamesDoNotWrite`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L188) | Kiểm tra venue authorization thiếu parents và trùng names thực hiện không ghi. | `mvc.perform(get("/api/v1/admin/venues").with(user("actor").roles(role))).andExpect(status().isForbidden()`<br>`mvc.perform(post("/api/v1/admin/locations").with(user("actor").roles(role)).with(csrf()).contentType("app` |
| [`invalidCinemaOffsetsNeverCreateOrPartiallyUpdate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L204) | Kiểm tra không hợp lệ rạp offset không bao giờ tạo hoặc partially cập nhật (nhiều bộ dữ liệu). | `mvc.perform(put("/api/v1/admin/cinemas/"+cinema).with(user("admin").roles("ADMIN")).with(csrf()).contentT`<br>`assertEquals(before,jdbc.queryForMap("select * from movie_app.cinemas where id=?",cinema));` |
| [`offsetsAreRequiredPerCinemaAllowZeroAndRemainEditableAfterLayoutLock`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L219) | Kiểm tra offset là bắt buộc per rạp allow 0 và remain editable sau sơ đồ ghế khóa. | `.content(input.replace("\"closesAfterMinutes\":0","\"closesAfterMinutes\":2147483647"))).andExpect(status`<br>`assertEquals(0,reader.forHall(otherHall).opensBeforeMinutes());assertEquals(2147483647,reader.forHall(oth` |
| [`layoutApiRejectsAfterDeletingLastDraftAndSameLayoutReplayPreservesSeatIds`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3IntegrationTests.java#L239) | Kiểm tra sơ đồ ghế API từ chối sau deleting cuối cùng draft và cùng sơ đồ ghế chạy lại giữ nguyên ghế ids. | `.content("{\"cinemaId\":\""+cinema+"\",\"layoutId\":\""+replacement+"\"}")).andExpect(status().isConflict`<br>`.content("{\"cinemaId\":\""+cinema+"\",\"layoutId\":\""+template+"\"}")).andExpect(status().isOk());` |

### G3PersistenceTests (7 phương thức)

Constraint và transaction Catalog/Venue trực tiếp trên PostgreSQL test, gồm race.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`layoutAssignmentCommitsBeforeWaitingFirstShowtime`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L81) | Kiểm tra sơ đồ ghế assignment commit trước đang chờ đầu tiên suất chiếu. | `assertNotNull(waiting.get().get(10,TimeUnit.SECONDS));`<br>`assertEquals(replacement,jdbc.queryForObject("select seat_layout_id from movie_app.halls where id=?",UUID` |
| [`firstShowtimeCommitsBeforeWaitingLayoutChange`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L97) | Kiểm tra đầu tiên suất chiếu commit trước đang chờ sơ đồ ghế thay đổi. | `assertTrue(waiting.get().get(10,TimeUnit.SECONDS));`<br>`assertEquals(f.layout(),jdbc.queryForObject("select seat_layout_id from movie_app.halls where id=?",UUID.` |
| [`archiveSerializesAgainstConcurrentShowtimeCreation`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L115) | Kiểm tra lưu trữ serializes against đồng thời suất chiếu tạo mới. | `assertTrue(waiting.get().get(10,TimeUnit.SECONDS));`<br>`assertEquals(0,jdbc.queryForObject("select count(*) from movie_app.showtimes where movie_id=?",Integer.cl` |
| [`removedDeletedShowtimeNeverUnlocksHallTemplateOrPhysicalSeats`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L132) | Kiểm tra đã xóa deleted suất chiếu không bao giờ unlocks phòng chiếu mẫu hoặc vật lý ghế. | `assertThrows(VenueManagement.Conflict.class,()->tx.execute(s->venues.assign(f.hall(),new VenueManagement.`<br>`assertThrows(Exception.class,()->jdbc.update("update movie_app.halls set seat_layout_id=? where id=?",rep` |
| [`archivingAtShowtimeStartKeepsOriginalConfirmedTicket`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L144) | Kiểm tra archiving at suất chiếu start giữ gốc đã xác nhận Ticket. | `assertEquals("ARCHIVED",jdbc.queryForObject("select status from movie_app.movies where id=?",String.class`<br>`assertArrayEquals((byte[])stored.remove("qr_token_ciphertext"),(byte[])after.remove("qr_token_ciphertext"` |
| [`archivedMovieRejectsNewScreeningsInEveryStateWithoutLockingUnusedHall`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L161) | Kiểm tra đã archive phim từ chối mới screenings trong mọi trạng thái không có locking unused phòng chiếu. | `var failure=assertThrows(org.springframework.dao.DataAccessException.class,()->screening(f,state));`<br>`assertTrue(failure.getMostSpecificCause().getMessage().contains("Archived Movie"));` |
| [`crossingStartDuringTransactionDoesNotRewritePastScreeningOrBlockArchive`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/G3PersistenceTests.java#L170) | Kiểm tra crossing start during transaction có không rewrite past suất chiếu hoặc block lưu trữ. | `assertTrue(Boolean.TRUE.equals(jdbc.queryForObject("select starts_at>now() from movie_app.showtimes where`<br>`assertEquals(original,jdbc.queryForMap("select starts_at,ends_at,buffer_ends_at,captured_movie_gap from m` |

### Lab03CatalogTests (13 phương thức)

Bản test nằm trong backend; đối chiếu bộ Lab03 riêng ở mục 4. Không cộng hai vị trí thành hai bộ UTC độc lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`f02Utc01_createsMovieAndGenre`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L36) | Kiểm tra f02 utc01 tạo phim và thể loại. | `assertEquals(M1, actual.id());`<br>`assertEquals("ACTIVE", actual.status());` |
| [`f02Utc02_rejectsUppercaseSlugBeforeInsert`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L50) | Kiểm tra f02 utc02 từ chối uppercase slug trước chèn. | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("Phim-A", "120", "https://example.`<br>`verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());` |
| [`f02Utc03_rejectsZeroDurationBeforeInsert`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L55) | Kiểm tra f02 utc03 từ chối 0 thời lượng trước chèn. | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("phim-a", "0", "https://example.te`<br>`verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());` |
| [`f02Utc04_rejectsFilePosterBeforeInsert`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L60) | Kiểm tra f02 utc04 từ chối file poster trước chèn. | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("phim-a", "120", "file:///a.jpg", `<br>`verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());` |
| [`f02Utc05_rejectsEmptyGenresBeforeInsert`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L65) | Kiểm tra f02 utc05 từ chối rỗng thể loại trước chèn. | `assertThrows(AdminMovies.InvalidMovie.class, () -> movies.create(movie("phim-a", "120", "https://example.`<br>`verify(repository, never()).insert(any(), any(), any(), anyInt(), any(), any(), any());` |
| [`f03Utc01_archivesMovieWithoutFutureShowtime`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L70) | Kiểm tra f03 utc01 lưu trữ phim không có tương lai suất chiếu. | `assertEquals(archived, movies.archive(M1));`<br>`verify(repository).lock(M1);` |
| [`f03Utc02_futureShowtimePreventsArchive`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L79) | Kiểm tra f03 utc02 tương lai suất chiếu ngăn lưu trữ. | `assertThrows(AdminMovies.MovieConflict.class, () -> movies.archive(M2));`<br>`verify(repository).lock(M2);` |
| [`f03Utc03_missingMoviePreventsArchive`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L86) | Kiểm tra f03 utc03 thiếu phim ngăn lưu trữ. | `assertThrows(AdminMovies.MissingMovie.class, () -> movies.archive(M3));`<br>`verify(repository, never()).archive(any());` |
| [`f04Utc01_uploadsPng`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L93) | Kiểm tra f04 utc01 uploads png. | `assertEquals("https://cdn.test/poster.jpg", posters.upload(png, "image/png").posterUrl());`<br>`verify(storage).put(matches("[a-f0-9-]{36}\\.png"), same(png), eq("image/png"));` |
| [`f04Utc02_detectsJpegWithGenericMime`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L99) | Kiểm tra f04 utc02 detects jpeg với generic mime. | `assertEquals("https://cdn.test/poster.jpg", posters.upload(jpeg, "application/octet-stream").posterUrl())`<br>`verify(storage).put(matches("[a-f0-9-]{36}\\.jpg"), same(jpeg), eq("image/jpeg"));` |
| [`f04Utc03_rejectsEmptyImage`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L105) | Kiểm tra f04 utc03 từ chối rỗng image. | `assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(new byte[0], "image/png"));`<br>`verifyNoInteractions(storage);` |
| [`f04Utc04_rejectsUnsupportedContent`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L110) | Kiểm tra f04 utc04 từ chối không hỗ trợ content. | `assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(new byte[] {1, 2, 3}, "image/png"));`<br>`verifyNoInteractions(storage);` |
| [`f04Utc05_rejectsMimeMismatch`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/Lab03CatalogTests.java#L115) | Kiểm tra f04 utc05 từ chối mime mismatch. | `assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(png, "image/jpeg"));`<br>`verifyNoInteractions(storage);` |

### MoviePostersTests (3 phương thức)

Nhận diện byte ảnh và MIME trước khi gọi storage.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`uploadUsesGeneratedObjectNameAndReturnsStoredPublicUrl`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/MoviePostersTests.java#L15) | Kiểm tra tải lên dùng generated object tên và trả về stored công khai URL. | `assertEquals("https://project.example/poster.png", posters.upload(png, "image/png").posterUrl());`<br>`verify(storage).put(matches("[a-f0-9-]{36}\\.png"), same(png), eq("image/png"));` |
| [`supportsJpegAndWebpBySignatureWithoutTrustingTheFilename`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/MoviePostersTests.java#L20) | Kiểm tra supports jpeg và webp bởi signature không có trusting filename. | `verify(storage).put(matches("[a-f0-9-]{36}\\.jpg"), any(), eq("image/jpeg"));`<br>`verify(storage).put(matches("[a-f0-9-]{36}\\.webp"), any(), eq("image/webp"));` |
| [`rejectsEmptyOversizedSvgAndSpoofedImageContentWithoutUploading`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/MoviePostersTests.java#L26) | Kiểm tra từ chối rỗng oversized svg và spoofed image content không có uploading. | `assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(image, "image/png"));`<br>`assertThrows(MoviePosters.InvalidPoster.class, () -> posters.upload(png, "image/jpeg"));` |

### SupabasePosterStorageTests (5 phương thức)

Adapter upload poster: HTTP response, lỗi provider và URL trả về; không phải quyền DB browser.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`secretKeyStaysInApiKeyHeaderAndUploadReturnsStablePublicUrl`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/SupabasePosterStorageTests.java#L42) | Kiểm tra secret khóa stays trong API khóa header và tải lên trả về stable công khai URL. | `assertEquals(origin + "/storage/v1/object/public/movie-posters/" + object, storage("sb_secret_test", "").`<br>`assertEquals("sb_secret_test", apiKey.get()); assertNull(auth.get());` |
| [`legacyServiceRoleKeyUsesCompatibleAuthentication`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/SupabasePosterStorageTests.java#L48) | Kiểm tra cũ service vai trò khóa dùng compatible authentication. | `assertEquals("legacy-key", apiKey.get()); assertEquals("Bearer legacy-key", auth.get());` |
| [`providerErrorsAreSanitizedAndNeverAutomaticallyRetried`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/SupabasePosterStorageTests.java#L52) | Kiểm tra nhà cung cấp lỗi là đã lọc và không bao giờ automatically retried (nhiều bộ dữ liệu). | `var error = assertThrows(MoviePosters.StorageUnavailable.class, () -> storage("sb_secret_test", "").put(o`<br>`assertFalse(error.getMessage().contains("private-provider")); assertNull(error.getCause()); assertEquals(` |
| [`malformedSuccessDoesNotInventAnUploadedPoster`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/SupabasePosterStorageTests.java#L58) | Kiểm tra malformed thành công có không invent một uploaded poster (nhiều bộ dữ liệu). | `assertThrows(MoviePosters.StorageUnavailable.class, () -> storage("sb_secret_test", "").put(object, new b` |
| [`missingConfigurationAndUntrustedPathsNeverContactStorage`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/catalog/SupabasePosterStorageTests.java#L63) | Kiểm tra thiếu configuration và untrusted paths không bao giờ liên hệ lưu trữ. | `assertThrows(MoviePosters.StorageUnavailable.class, () -> storage("", "").put(object, new byte[] {1}, "im`<br>`assertThrows(MoviePosters.StorageUnavailable.class, () -> storage("sb_secret_test", "").put("../../other/` |

### AdminAccountStatusTests (8 phương thức)

Quy tắc tạm ngưng/khôi phục account và bất biến vai trò.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`adminSuspendsVerifiedCustomerAndCanRestoreTheSameIdentity`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L25) | Kiểm tra Admin suspends đã xác minh Customer và có thể restore cùng định danh. | `verify(accounts).status(target, "SUSPENSE");`<br>`verify(accounts).status(target, "ACTIVE");` |
| [`repeatedStatusIsANoOp`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L33) | Kiểm tra repeated trạng thái là ano op. | `verifyNoInteractions(accounts);` |
| [`selfSuspensionIsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L38) | Kiểm tra self suspension là bị từ chối. | `assertEquals("SELF_UPDATE", assertThrows(IdentityException.class, () -> service.update(actor, actor, "SUS`<br>`verifyNoInteractions(identities, accounts);` |
| [`unsupportedStatusNeverWrites`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L42) | Kiểm tra không hỗ trợ trạng thái không bao giờ ghi (nhiều bộ dữ liệu). | `assertEquals(400, assertThrows(IdentityException.class, () -> service.update(actor, target, status)).stat`<br>`verifyNoInteractions(identities, accounts);` |
| [`cannotBypassRegistrationVerification`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L47) | Kiểm tra không thể bypass đăng ký verification. | `assertEquals("EMAIL_NOT_VERIFIED", assertThrows(IdentityException.class, () -> service.update(actor, targ`<br>`assertThrows(IdentityException.class, () -> service.update(actor, target, "ACTIVE"));` |
| [`unknownAccountIsNotFound`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L55) | Kiểm tra không rõ tài khoản là không found. | `assertEquals(404, assertThrows(IdentityException.class, () -> service.update(actor, target, "SUSPENSE")).`<br>`verifyNoInteractions(accounts);` |
| [`suspenseBlocksPasswordGoogleAndCurrentSession`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L60) | Kiểm tra suspense chặn mật khẩu Google và hiện tại phiên. | `assertEquals("ACCOUNT_SUSPENDED", assertThrows(IdentityException.class, () -> identity.authenticate(suspe`<br>`assertEquals("ACCOUNT_UNAVAILABLE", assertThrows(IdentityException.class, () -> identity.google("google-s` |
| [`userListUsesBoundedPagesAndNormalizedServerSearch`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminAccountStatusTests.java#L73) | Kiểm tra user danh sách dùng có giới hạn trang và đã chuẩn hóa server tìm kiếm. | `assertEquals(51, result.total());`<br>`verify(accounts).list("customer", 25, 25);` |

### AdminManagementSecurityTests (6 phương thức)

Quyền quản lý Users/Staff, CSRF và giới hạn thao tác Admin.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`anonymousCannotReadEitherList`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminManagementSecurityTests.java#L39) | Kiểm tra khách chưa đăng nhập không thể đọc either danh sách. | `for (String path : List.of("users", "bookings")) mvc.perform(get("/api/v1/admin/" + path)).andExpect(stat`<br>`verifyNoInteractions(accounts, bookings);` |
| [`otherRolesCannotListOrUpdate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminManagementSecurityTests.java#L43) | Kiểm tra khác vai trò không thể danh sách hoặc cập nhật (nhiều bộ dữ liệu). | `mvc.perform(get("/api/v1/admin/" + path).with(user("actor").roles(role))).andExpect(status().isForbidden(`<br>`.contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"SUSPENSE\"}")).andExpect(status().isForbi` |
| [`adminReadsUncachedBoundedPages`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminManagementSecurityTests.java#L53) | Kiểm tra Admin đọc chưa cache có giới hạn trang. | `mvc.perform(get("/api/v1/admin/users?page=2&size=25&q=Alex")).andExpect(status().isOk()).andExpect(header`<br>`verify(accounts).list(2, 25, "Alex");` |
| [`statusChangesRequireCsrf`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminManagementSecurityTests.java#L60) | Kiểm tra trạng thái thay đổi require CSRF. | `.content("{\"status\":\"SUSPENSE\"}")).andExpect(status().isForbidden());`<br>`verifyNoInteractions(statuses);` |
| [`staffCreationRequiresAnAdminSessionAndCsrf`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminManagementSecurityTests.java#L65) | Kiểm tra Staff tạo mới yêu cầu một Admin phiên và CSRF. | `.contentType(MediaType.APPLICATION_JSON).content(staffInput())).andExpect(status().isUnauthorized());`<br>`.contentType(MediaType.APPLICATION_JSON).content(staffInput())).andExpect(status().isForbidden());` |
| [`statusUpdateUsesAuthenticatedActorAndOldSessionsAreRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/AdminManagementSecurityTests.java#L78) | Kiểm tra trạng thái cập nhật dùng đã xác thực vai trò và cũ phiên là bị từ chối. | `.contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"SUSPENSE\"}")).andExpect(status().isOk())`<br>`verify(statuses).update(actor, target, "SUSPENSE");` |

### EmailChangesIntegrationTests (15 phương thức)

Đổi email end-to-end với PostgreSQL test, mã xác minh, resend và giữ nguyên Customer ID.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`httpChangeKeepsCurrentSessionRevokesOthersAndResetTokensAndPreservesGoogle`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L91) | Kiểm tra HTTP thay đổi giữ hiện tại phiên thu hồi others và đặt lại token và giữ nguyên Google. | `assertEquals(201, request.getResponse().getStatus());`<br>`assertEquals("no-store", request.getResponse().getHeader("Cache-Control"));` |
| [`wrongAttemptsPersistAndIdenticalRetryDoesNotSpendAnotherAttempt`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L125) | Kiểm tra sai attempts persist và giống hệt thử lại có không spend khác lần thanh toán. | `for (int n = 0; n < 2; n++) assertThrows(IdentityException.InvalidCode.class, () -> changes.confirm(actor`<br>`assertEquals(1, jdbc.queryForObject("select failed_attempts from movie_app.email_verifications where id=?` |
| [`expiredCodeRejectsWithoutReplacingEmail`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L137) | Kiểm tra hết hạn mã từ chối không có replacing email. | `assertEquals("EXPIRED_VERIFICATION_CODE", assertThrows(IdentityException.class,`<br>`assertEquals("old@example.test", email(actor));` |
| [`resendCooldownSupersedesOnlyAfterMailSuccessAndReplaysOnce`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L146) | Kiểm tra gửi lại cooldown supersedes chỉ sau email thành công và chạy lại once. | `assertEquals(429, assertThrows(IdentityException.class, () -> changes.resend(actor, UUID.randomUUID(), c.`<br>`assertThrows(IdentityMail.DeliveryUnavailable.class, () -> changes.resend(actor, UUID.randomUUID(), c.cha` |
| [`failedNewRequestLeavesPriorCodeUsable`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L165) | Kiểm tra thất bại mới yêu cầu leaves prior mã usable. | `assertThrows(IdentityMail.DeliveryUnavailable.class, () -> changes.request(actor, UUID.randomUUID(), "sec`<br>`assertEquals("first@example.test", email(actor));` |
| [`purposeOwnershipConsumptionAndChangedPayloadAreRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L174) | Kiểm tra purpose quyền sở hữu consumption và đã thay đổi payload là bị từ chối. | `assertEquals(404, assertThrows(IdentityException.class, () -> changes.confirm(actor, UUID.randomUUID(), r`<br>`assertEquals(409, assertThrows(IdentityException.class, () -> changes.request(actor, key, "different@exam` |
| [`ineligibleAccountsCannotIssueChange`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L186) | Kiểm tra ineligible tài khoản không thể issue thay đổi (nhiều bộ dữ liệu). | `assertEquals(403, assertThrows(IdentityException.class, () -> changes.request(actor, UUID.randomUUID(), "`<br>`verifyNoInteractions(mail);` |
| [`csrfSessionAndKeyAreRequired`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L197) | Kiểm tra CSRF phiên và khóa là bắt buộc. | `.andExpect(status().isForbidden());`<br>`assertEquals(401, post("email-change", Map.of("newEmail", "new@example.test"), null, UUID.randomUUID()).g` |
| [`twoCustomersCompetingForSameEmailHaveOneAtomicWinner`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L207) | Kiểm tra hai Customer cạnh tranh cho cùng email có một nguyên tử bên thắng. | `assertEquals(1, (one.get(15, TimeUnit.SECONDS) ? 1 : 0) + (two.get(15, TimeUnit.SECONDS) ? 1 : 0));`<br>`assertEquals(1, jdbc.queryForObject("select count(*) from movie_app.users where email='target@example.tes` |
| [`databaseFailureRollsBackEmailConsumptionAndResetRevocation`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L229) | Kiểm tra database lỗi quay lại trở lại email consumption và đặt lại revocation. | `assertThrows(RuntimeException.class, () -> changes.confirm(actor, UUID.randomUUID(), c.challengeId(), cod`<br>`assertEquals("old@example.test", email(actor));` |
| [`emailChangePreservesPurchasedBookingTicketAndCapturesSessionVersionUnderLock`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L249) | Kiểm tra email thay đổi giữ nguyên purchased Booking Ticket và chụp lại phiên phiên bản under khóa. | `assertEquals("new@example.test", completion.account().email());`<br>`assertEquals(actor, completion.account().id());` |
| [`fullSchemaDeniesProvisionedRecoveryAndLegacyTokenWithoutMutatingSession`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L269) | Kiểm tra full schema denies được cấp sẵn recovery và cũ token không có mutating phiên (nhiều bộ dữ liệu). | `assertEquals(200, post("password-reset", Map.of("email", email(actor)), null, null).getResponse().getStat`<br>`assertEquals(400, denied.getResponse().getStatus());` |
| [`replacementCustomerRecoveryRevokesPreviousTokenAndUsesExactThirtyMinutes`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L293) | Kiểm tra replacement Customer recovery thu hồi previous token và dùng chính xác ba mươi minutes. | `assertNotEquals(first, second);`<br>`assertThrows(IdentityException.class, () -> identity.resetPassword(first, "ChangedPassword123"));` |
| [`concurrentResendAndConfirmLeaveOneCoherentChallengeAndEmail`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L310) | Kiểm tra đồng thời gửi lại và confirm leave một coherent mã xác minh và email. | `catch (IdentityException closed) { assertEquals("INVALID_VERIFICATION_CODE", closed.code()); return false`<br>`catch (IdentityException closed) { assertEquals("INVALID_VERIFICATION_CODE", closed.code()); return null;` |
| [`duplicateConcurrentRequestSendsOneMailAndStoresNoPlaintextCode`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesIntegrationTests.java#L340) | Kiểm tra trùng đồng thời yêu cầu sends một email và stores không có plaintext mã. | `assertEquals(first.get(15, TimeUnit.SECONDS), second.get(15, TimeUnit.SECONDS));`<br>`verify(mail, times(1)).verification(eq("new@example.test"), anyString());` |

### EmailChangesTests (3 phương thức)

Quy tắc thời gian và vai trò của email change ở mức cô lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`confirmationUsesStrictServerExpiry`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesTests.java#L31) | Kiểm tra confirmation dùng strict server hết hạn (nhiều bộ dữ liệu). | `assertEquals("new@example.test", service.confirm(actor, UUID.randomUUID(), challenge, "123456").email());`<br>`verify(repository).complete(any(), eq(created.plusSeconds(second)));` |
| [`resendUsesInclusiveSixtySecondBoundary`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesTests.java#L42) | Kiểm tra gửi lại dùng tính cả biên sixty second biên (nhiều bộ dữ liệu). | `assertEquals(429, assertThrows(IdentityException.class, () -> service.resend(actor, UUID.randomUUID(), ch`<br>`verifyNoInteractions(mail);` |
| [`roleChecksAlsoProtectConfirmAndResend`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/EmailChangesTests.java#L54) | Kiểm tra vai trò kiểm tra also protect confirm và gửi lại (nhiều bộ dữ liệu). | `assertEquals(403, assertThrows(IdentityException.class, () -> service.confirm(actor, UUID.randomUUID(), c`<br>`assertEquals(403, assertThrows(IdentityException.class, () -> service.resend(actor, UUID.randomUUID(), ch` |

### GoogleReturnNavigationTests (2 phương thức)

Chặn redirect ngoài origin và đường dẫn không được phép khi Google callback.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`customerAccountCanRetainQuery`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/GoogleReturnNavigationTests.java#L10) | Kiểm tra Customer tài khoản có thể giữ truy vấn. | `assertEquals("/account", GoogleAuthorizationRequests.safeReturnTo("/account"));`<br>`assertEquals("/account?from=login", GoogleAuthorizationRequests.safeReturnTo("/account?from=login"));` |
| [`unsafeOrUnapprovedRoutesStayRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/GoogleReturnNavigationTests.java#L14) | Kiểm tra unsafe hoặc unapproved routes stay bị từ chối (nhiều bộ dữ liệu). | `assertEquals("/", GoogleAuthorizationRequests.safeReturnTo(path));` |

### IdentityGoogleRoleTests (4 phương thức)

Admin/Staff không được đăng nhập/liên kết qua Google như Customer.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`existingGoogleLinkCannotSignInAsProvisionedRole`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityGoogleRoleTests.java#L23) | Kiểm tra đang có Google liên kết không thể sign trong như được cấp sẵn vai trò (nhiều bộ dữ liệu). | Xem assertion trong mã nguồn. |
| [`provisionedAccountCannotLinkGoogle`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityGoogleRoleTests.java#L29) | Kiểm tra được cấp sẵn tài khoản không thể liên kết Google (nhiều bộ dữ liệu). | Xem assertion trong mã nguồn. |
| [`matchingProvisionedEmailRejectsGoogleInsteadOfInvitingLink`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityGoogleRoleTests.java#L35) | Kiểm tra matching được cấp sẵn email từ chối Google instead of inviting liên kết (nhiều bộ dữ liệu). | Xem assertion trong mã nguồn. |
| [`provisionedLegacyLinkCannotBeUsedEvenWithExplicitLinkIntent`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityGoogleRoleTests.java#L41) | Kiểm tra được cấp sẵn cũ liên kết không thể be đã dùng ngay cả với explicit liên kết intent (nhiều bộ dữ liệu). | `assertEquals("ACCOUNT_UNAVAILABLE", assertThrows(IdentityException.class, action).code());`<br>`verify(accounts, never()).create(any(), any(), any(), anyBoolean(), any());` |

### IdentityIntegrationTests (33 phương thức)

Tích hợp Identity với session, role, OAuth/mail fixture và PostgreSQL test; kiểm tra cả lưu dữ liệu, từ chối và phiên cũ.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`adminMovieCreationPersistsGenresAndRejectsDuplicateOrInvalidRequests`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L182) | Kiểm tra Admin phim tạo mới lưu bền thể loại và từ chối trùng hoặc không hợp lệ requests. | `.contentType("application/json").content(JSON.writeValueAsString(payload))).andExpect(status().isForbidde`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.movies where slug = ?", Integer.class` |
| [`adminSuspensionPersistsAndBlocksPasswordGoogleAndOldSessionsUntilFreshSignIn`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L220) | Kiểm tra Admin suspension lưu bền và chặn mật khẩu Google và cũ phiên until fresh sign trong. | `identity.verify(challenge, sentCode);`<br>`.andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1));` |
| [`emailRegistrationRequiresCodeThenLoginPersistsAndLogoutEndsSession`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L276) | Kiểm tra email đăng ký yêu cầu mã sau đó đăng nhập lưu bền và logout ends phiên. | `assertEquals(200, result.getResponse().getStatus());`<br>`assertTrue(sentCode.matches("[0-9]{6}"));` |
| [`csrfMissingAndInvalidInputAreRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L303) | Kiểm tra CSRF thiếu và không hợp lệ đầu vào là bị từ chối. | `.andExpect(status().isForbidden());`<br>`assertEquals(400, postJson("register", Map.of("fullName", "Customer", "email", email, "password", "Passwo` |
| [`g11RegistrationAndResetNeverExposeCredentialMaterial`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L310) | Kiểm tra g11 đăng ký và đặt lại không bao giờ expose credential material. | `assertEquals(200, registration.getResponse().getStatus());`<br>`assertFalse(response.has("code"));` |
| [`duplicateEmailAndInvalidLoginAreRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L336) | Kiểm tra trùng email và không hợp lệ đăng nhập là bị từ chối. | `assertThrows(com.se113.movie_ticket_ms.modules.identity.application.IdentityException.class, () -> regist`<br>`assertEquals(401, result.getResponse().getStatus());` |
| [`verifiedCustomerWithWrongPasswordCannotLogin`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L343) | Kiểm tra đã xác minh Customer với sai mật khẩu không thể đăng nhập. | `identity.verify(customerId, sentCode);`<br>`assertEquals(401, result.getResponse().getStatus());` |
| [`codeFailuresCommitAndLockOutAndExpiredCodesDoNotActivate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L357) | Kiểm tra mã failures commit và khóa out và hết hạn codes thực hiện không activate. | `for (int i = 0; i < 5; i++) assertThrows(RuntimeException.class, () -> identity.verify(challenge, wrong))`<br>`assertEquals(5, jdbc.queryForObject("select failed_attempts from movie_app.email_verifications", Integer.` |
| [`resendSupersedesOldChallengeAndCode`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L368) | Kiểm tra gửi lại supersedes cũ mã xác minh và mã. | `assertThrows(RuntimeException.class, () -> identity.resend(old));`<br>`assertNotEquals(old, next);` |
| [`verifiedGoogleCreatesActiveCustomerWithoutCodeAndRestoresSession`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L381) | Kiểm tra đã xác minh Google tạo đang hoạt động Customer không có mã và restores phiên. | `assertEquals("http://localhost:5173/movie-list", callback.getResponse().getRedirectedUrl());`<br>`var me = mvc.perform(get("/api/v1/identity/me").session(session)).andExpect(status().isOk()).andReturn();` |
| [`unverifiedGoogleClaimCannotBeOverriddenByUserInfo`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L398) | Kiểm tra chưa xác minh Google claim không thể be overridden bởi user info (nhiều bộ dữ liệu). | `assertTrue(result.getResponse().getRedirectedUrl().contains("GOOGLE_EMAIL_NOT_VERIFIED"));`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.users", Integer.class));` |
| [`emailCollisionRequiresExplicitAuthenticatedLinkAndPreservesIdentity`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L408) | Kiểm tra email collision yêu cầu explicit đã xác thực liên kết và giữ nguyên định danh. | `assertTrue(collision.getResponse().getRedirectedUrl().contains("ACCOUNT_LINK_REQUIRED"));`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.user_identities", Integer.class));` |
| [`differentEmailCannotLinkAndTamperedCallbackCannotSupplyLinkIntent`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L420) | Kiểm tra khác email không thể liên kết và tampered callback không thể supply liên kết intent. | `assertTrue(mismatch.getResponse().getRedirectedUrl().contains("GOOGLE_EMAIL_MISMATCH"));`<br>`assertEquals("http://localhost:5173/account?googleLinkError=GOOGLE_EMAIL_MISMATCH", mismatch.getResponse(` |
| [`invalidStateRejectsCallbackAndExternalReturnPathFallsBackHome`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L431) | Kiểm tra không hợp lệ trạng thái từ chối callback và external trả về path falls trở lại home. | `.andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("http://localhost:5173/login?oauthError=G`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.users", Integer.class));` |
| [`invalidIdTokensNeverProvisionCustomer`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L441) | Kiểm tra không hợp lệ id token không bao giờ provision Customer (nhiều bộ dữ liệu). | `.andExpect(status().is3xxRedirection()).andExpect(redirectedUrl("http://localhost:5173/login?oauthError=G`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.users", Integer.class));` |
| [`concurrentGoogleCallbacksCreateOneCustomerAndOneLink`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L456) | Kiểm tra đồng thời Google callbacks tạo một Customer và một liên kết. | `assertEquals(results.get(0).get(), results.get(1).get());`<br>`assertEquals(1, jdbc.queryForObject("select count(*) from movie_app.users", Integer.class));` |
| [`customerCannotUseAdminOrStaffRoutesAndDisabledSessionExpires`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L466) | Kiểm tra Customer không thể dùng Admin hoặc Staff routes và disabled phiên expires. | `mvc.perform(get("/api/v1/admin/movies").session(session)).andExpect(status().isForbidden());`<br>`.with(org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf()))` |
| [`googleNeverGrantsProvisionedRolesOrReactivatesDisabledCustomers`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L475) | Kiểm tra Google không bao giờ grants được cấp sẵn vai trò hoặc reactivates disabled Customer. | `assertThrows(RuntimeException.class, () -> identity.google(subject, email, "Customer", true, null));`<br>`assertEquals("DISABLED", jdbc.queryForObject("select status from movie_app.users where id=?", String.clas` |
| [`provisionedStaffPasswordLoginRetainsRoleAndCannotManageAdmin`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L485) | Kiểm tra được cấp sẵn Staff mật khẩu đăng nhập giữ vai trò và không thể manage Admin. | `assertEquals("CINEMA_STAFF", body(login).get("user").get("role").asText());`<br>`mvc.perform(get("/api/v1/admin/movies").session((MockHttpSession) login.getRequest().getSession())).andEx` |
| [`workspacePasswordChangeRequiresOldPasswordAndRevokesOtherSessions`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L494) | Kiểm tra workspace mật khẩu thay đổi yêu cầu cũ mật khẩu và thu hồi khác phiên (nhiều bộ dữ liệu). | `assertEquals(403, postJson("password-change", change, customer).getResponse().getStatus());`<br>`assertEquals(401, postJson("password-change", change, null).getResponse().getStatus());` |
| [`concurrentWorkspacePasswordChangesCanUseTheOldPasswordOnlyOnce`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L531) | Kiểm tra đồng thời workspace mật khẩu thay đổi có thể dùng cũ mật khẩu chỉ once. | `assertEquals(List.of(200, 401), Stream.of(firstStatus, secondStatus).sorted().toList());`<br>`assertThrows(RuntimeException.class, () -> identity.authenticate(email, firstStatus == 200 ? "Second123" ` |
| [`adminCanResetStaffPasswordWithoutChangingAccountStatusOrGrantingAccess`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L548) | Kiểm tra Admin có thể đặt lại Staff mật khẩu không có changing tài khoản trạng thái hoặc granting access. | `.contentType("application/json").content("{\"newPassword\":\"Replacement123\"}")).andExpect(status().isFo`<br>`assertEquals(403, reissueStaffPassword(staffId, "Replacement123", staff).getResponse().getStatus());` |
| [`lab01ProfileCannotTargetAnotherCustomer`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L592) | Kiểm tra lab01 hồ sơ không thể target khác Customer. | `identity.verify(challenge, sentCode);`<br>`assertEquals(200, login.getResponse().getStatus());` |
| [`customerProfilePersistsAndKeepsTheCurrentSession`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L606) | Kiểm tra Customer hồ sơ lưu bền và giữ hiện tại phiên. | `assertEquals(200, changed.getResponse().getStatus());`<br>`assertEquals("PROFILE_UPDATED", body(changed).get("status").asText());` |
| [`provisionedRolesCannotEditProfile`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L631) | Kiểm tra được cấp sẵn vai trò không thể sửa hồ sơ (nhiều bộ dữ liệu). | `assertEquals(403, saved.getResponse().getStatus());`<br>`var profile = mvc.perform(get("/api/v1/identity/profile").session(session)).andExpect(status().isOk()).an` |
| [`passwordResetIsOneTimeAndRevokesExistingSession`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L653) | Kiểm tra mật khẩu đặt lại là một thời gian và thu hồi đang có phiên (nhiều bộ dữ liệu). | `assertThrows(RuntimeException.class, () -> identity.resetPassword(token, "AnotherPassword123"));`<br>`assertThrows(RuntimeException.class, () -> identity.authenticate(email, "Password123"));` |
| [`provisionedRolesCannotRequestResetOrRedeemAnEarlierCustomerToken`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L671) | Kiểm tra được cấp sẵn vai trò không thể yêu cầu đặt lại hoặc sử dụng một earlier Customer token (nhiều bộ dữ liệu). | `assertEquals(200, response.getResponse().getStatus());`<br>`assertEquals("REQUEST_ACCEPTED", body(response).get("status").asText());` |
| [`googleCustomerCanCreateFirstPasswordWithoutLosingGoogleIdentity`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L692) | Kiểm tra Google Customer có thể tạo đầu tiên mật khẩu không có losing Google định danh. | `assertNull(account.passwordHash());`<br>`assertThrows(RuntimeException.class, () -> identity.authenticate(email, "NewPassword123"));` |
| [`expiredResetTokenCannotChangePassword`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L716) | Kiểm tra hết hạn đặt lại token không thể thay đổi mật khẩu. | `assertEquals(400, result.getResponse().getStatus());`<br>`assertEquals("INVALID_RESET_TOKEN", body(result).get("code").asText());` |
| [`mailFailureRollsBackRegistration`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L726) | Kiểm tra email lỗi quay lại trở lại đăng ký. | `assertThrows(RuntimeException.class, () -> register());`<br>`assertEquals(0, jdbc.queryForObject("select count(*) from movie_app.users", Integer.class));` |
| [`mailFailureReturnsServiceUnavailableWithoutCreatingAccount`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L733) | Kiểm tra email lỗi trả về service không khả dụng không có creating tài khoản. | `assertEquals(503, result.getResponse().getStatus());`<br>`assertEquals("EMAIL_UNAVAILABLE", body(result).get("code").asText());` |
| [`failedResendPreservesPreviousChallenge`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L743) | Kiểm tra thất bại gửi lại giữ nguyên previous mã xác minh. | `assertThrows(IdentityMail.DeliveryUnavailable.class, () -> identity.resend(original));`<br>`assertEquals(1, jdbc.queryForObject("select count(*) from movie_app.email_verifications", Integer.class))` |
| [`unsafeReturnPathsAreRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityIntegrationTests.java#L754) | Kiểm tra unsafe trả về paths là bị từ chối (nhiều bộ dữ liệu). | `void unsafeReturnPathsAreRejected(String path) { assertEquals("/", GoogleAuthorizationRequests.safeReturn` |

### IdentityPasswordResetTests (12 phương thức)

Forgot password, token một lần/hết hạn và phạm vi Customer.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`missingAccountReportsNotFoundWithoutIssuingReset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L32) | Kiểm tra thiếu tài khoản báo cáo không found không có issuing đặt lại. | `var error = assertThrows(IdentityException.class, () -> identity.requestPasswordReset(EMAIL));`<br>`assertEquals(404, error.status());` |
| [`inactiveAccountMustContactAdministrator`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L44) | Kiểm tra inactive tài khoản must liên hệ administrator (nhiều bộ dữ liệu). | `var error = assertThrows(IdentityException.class, () -> identity.requestPasswordReset(EMAIL));`<br>`assertEquals(403, error.status());` |
| [`activeVerifiedCustomerWithoutPasswordStillReceivesReset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L57) | Kiểm tra đang hoạt động đã xác minh Customer không có mật khẩu still receives đặt lại. | `verify(accounts).resetToken(eq(account.id()), eq(EMAIL), anyString(), eq(Instant.EPOCH));`<br>`verify(mail).passwordReset(eq(EMAIL), anyString(), eq(account.fullName()));` |
| [`activeVerifiedAdminDoesNotReceiveResetTokenOrMail`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L69) | Kiểm tra đang hoạt động đã xác minh Admin có không nhận đặt lại token hoặc email. | Xem assertion trong mã nguồn. |
| [`unsupportedRolesDoNotReceiveResetEmail`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L81) | Kiểm tra không hỗ trợ vai trò thực hiện không nhận đặt lại email (nhiều bộ dữ liệu). | Xem assertion trong mã nguồn. |
| [`unverifiedAdminDoesNotReceiveResetEmail`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L90) | Kiểm tra chưa xác minh Admin có không nhận đặt lại email. | Xem assertion trong mã nguồn. |
| [`validResetChangesOnlyPasswordForTheSameVerifiedAccount`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L98) | Kiểm tra hợp lệ đặt lại thay đổi chỉ mật khẩu cho cùng đã xác minh tài khoản (nhiều bộ dữ liệu). | `verify(accounts).changePassword(account.id(), "new-bcrypt-hash", Instant.EPOCH);`<br>`verify(accounts, never()).updateProfile(any(), any(), any());` |
| [`customerResetUsesStrictThirtyMinuteExpiry`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L113) | Kiểm tra Customer đặt lại dùng strict ba mươi minute hết hạn (nhiều bộ dữ liệu). | `verify(accounts).changePassword(eq(customer.id()), any(), eq(Instant.EPOCH.plusSeconds(elapsedSeconds)));` |
| [`unsupportedRoleCannotRedeemEvenAnUnexpiredReset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L126) | Kiểm tra không hỗ trợ vai trò không thể sử dụng ngay cả một unexpired đặt lại (nhiều bộ dữ liệu). | Xem assertion trong mã nguồn. |
| [`unverifiedAdminCannotRedeemReset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L134) | Kiểm tra chưa xác minh Admin không thể sử dụng đặt lại. | Xem assertion trong mã nguồn. |
| [`inactiveAdminCannotRequestOrRedeemReset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L141) | Kiểm tra inactive Admin không thể yêu cầu hoặc sử dụng đặt lại (nhiều bộ dữ liệu). | `assertEquals("ACCOUNT_UNAVAILABLE", assertThrows(IdentityException.class,` |
| [`adminResetRejectsExpiredConsumedAndChangedEmailTokens`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityPasswordResetTests.java#L154) | Kiểm tra Admin đặt lại từ chối hết hạn consumed và đã thay đổi email token. | `assertEquals("INVALID_RESET_TOKEN", assertThrows(IdentityException.class,`<br>`verify(accounts, never()).changePassword(any(), any(), any());` |

### IdentityProfileTests (4 phương thức)

Customer sửa hồ sơ hợp lệ; role khác hoặc field cấm bị từ chối.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`updatesOnlyTheAuthenticatedAccountAndNormalizesFields`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityProfileTests.java#L22) | Kiểm tra cập nhật chỉ đã xác thực tài khoản và normalizes trường dữ liệu (nhiều bộ dữ liệu). | `assertEquals(id, updated.id());`<br>`assertEquals(role, updated.role());` |
| [`invalidNameOrPhoneDoesNotWrite`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityProfileTests.java#L34) | Kiểm tra không hợp lệ tên hoặc phone có không ghi (nhiều bộ dữ liệu). | `assertThrows(IdentityException.class, () -> identity.updateProfile(id, " ", ""));`<br>`assertThrows(IdentityException.class, () -> identity.updateProfile(id, "Customer", "not-a-phone"));` |
| [`provisionedOrUnknownRoleCannotEdit`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityProfileTests.java#L43) | Kiểm tra được cấp sẵn hoặc không rõ vai trò không thể sửa (nhiều bộ dữ liệu). | `assertEquals(403, assertThrows(IdentityException.class, () -> identity.updateProfile(id, "Customer", ""))`<br>`verify(repository, never()).updateProfile(any(), any(), any());` |
| [`suspendedAccountsCannotEdit`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityProfileTests.java#L50) | Kiểm tra suspended tài khoản không thể sửa (nhiều bộ dữ liệu). | `assertEquals(401, assertThrows(IdentityException.class, () -> identity.updateProfile(id, "Changed", "")).`<br>`verify(repository, never()).updateProfile(any(), any(), any());` |

### IdentityVerificationRoleTests (1 phương thức)

Vai trò được cấp sẵn không dùng luồng xác minh email Customer.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`provisionedRolesCannotRedeemOrResendRegistrationChallenges`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/IdentityVerificationRoleTests.java#L20) | Kiểm tra được cấp sẵn vai trò không thể sử dụng hoặc gửi lại đăng ký challenges (nhiều bộ dữ liệu). | `assertEquals("INVALID_VERIFICATION_CODE", assertThrows(IdentityException.class, () -> identity.verify(cha`<br>`assertEquals("INVALID_VERIFICATION_CODE", assertThrows(IdentityException.class, () -> identity.resend(cha` |

### Lab03IdentityTests (9 phương thức)

Bản test nằm trong backend; đối chiếu bộ Lab03 riêng ở mục 4. Không cộng hai vị trí thành hai bộ UTC độc lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`f05Utc01_registersNormalizedEmailAndSendsSixDigits`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L41) | Kiểm tra f05 utc01 registers đã chuẩn hóa email và sends six digits. | `assertEquals(CHALLENGE_ID, identity.register("An", " AN@EXAMPLE.TEST ", "Password1"));`<br>`verify(accounts).lockKeys("email:" + EMAIL);` |
| [`f05Utc02_existingEmailIsRejectedBeforeCreate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L50) | Kiểm tra f05 utc02 đang có email là bị từ chối trước tạo. | `var error = assertThrows(IdentityException.class, () -> identity.register("An", EMAIL, "Password1"));`<br>`assertEquals(409, error.status());` |
| [`f05Utc03_shortPasswordIsRejectedBeforeCreate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L59) | Kiểm tra f05 utc03 ngắn mật khẩu là bị từ chối trước tạo. | `var error = assertThrows(IdentityException.class, () -> identity.register("An", EMAIL, "short1"));`<br>`assertEquals(400, error.status());` |
| [`f05Utc04_mailFailurePropagates`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L67) | Kiểm tra f05 utc04 email lỗi propagates. | `assertThrows(IdentityMail.DeliveryUnavailable.class, () -> identity.register("An", EMAIL, "Password1"));`<br>`verify(accounts).create(EMAIL, "password-hash", "An", false, Instant.EPOCH);` |
| [`f06Utc01_returnsVerifiedActiveAccount`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L75) | Kiểm tra f06 utc01 trả về đã xác minh đang hoạt động tài khoản. | `assertEquals(active, identity.authenticate("AN@example.test", "Password1"));` |
| [`f06Utc02_missingEmailIsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L82) | Kiểm tra f06 utc02 thiếu email là bị từ chối. | `var error = assertThrows(IdentityException.class, () -> identity.authenticate("absent@example.test", "Pas`<br>`assertEquals(401, error.status());` |
| [`f06Utc03_suspendedAccountIsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L88) | Kiểm tra f06 utc03 suspended tài khoản là bị từ chối. | `var error = assertThrows(IdentityException.class, () -> identity.authenticate(EMAIL, "Password1"));`<br>`assertEquals(403, error.status());` |
| [`f06Utc04_unverifiedAccountIsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L96) | Kiểm tra f06 utc04 chưa xác minh tài khoản là bị từ chối. | `var error = assertThrows(IdentityException.class, () -> identity.authenticate(EMAIL, "Password1"));`<br>`assertEquals(403, error.status());` |
| [`f06Utc05_passwordAbove72BytesIsRejected`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/Lab03IdentityTests.java#L104) | Kiểm tra f06 utc05 mật khẩu above72 bytes là bị từ chối. | `var error = assertThrows(IdentityException.class, () -> identity.authenticate(EMAIL, "x".repeat(73)));`<br>`assertEquals(401, error.status());` |

### ResendIdentityMailTests (8 phương thức)

Adapter Resend: payload mẫu, xác thực, lỗi mạng/provider và mã sáu chữ số.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`verificationUsesServerCredentialsAndPreservesLeadingZeroes`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L56) | Kiểm tra verification dùng server credentials và giữ nguyên leading zeroes. | `assertEquals(1, requests.get());`<br>`assertEquals("Bearer test-key", authorization.get());` |
| [`passwordResetUsesPublishedTemplateWithCustomerNameAndResetUrl`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L70) | Kiểm tra mật khẩu đặt lại dùng published mẫu với Customer tên và đặt lại URL. | `assertEquals(1, requests.get());`<br>`assertEquals("Bearer test-key", authorization.get());` |
| [`rejectedTemplateIsDeliveryUnavailableWithoutRetrying`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L87) | Kiểm tra bị từ chối mẫu là gửi không khả dụng không có retrying. | `var error = assertThrows(IdentityMail.DeliveryUnavailable.class,`<br>`assertFalse(error.getMessage().contains("private-template-details"));` |
| [`providerFailureIsSanitizedWithoutRetrying`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L98) | Kiểm tra nhà cung cấp lỗi là đã lọc không có retrying (nhiều bộ dữ liệu). | `var error = assertThrows(IdentityMail.DeliveryUnavailable.class,`<br>`assertFalse(error.getMessage().contains("private-provider-details"));` |
| [`invalidSuccessResponseDoesNotReportDelivery`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L110) | Kiểm tra không hợp lệ thành công response có không báo cáo gửi (nhiều bộ dữ liệu). | `assertThrows(IdentityMail.DeliveryUnavailable.class,` |
| [`missingCredentialsOrSenderDoesNotContactProvider`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L118) | Kiểm tra thiếu credentials hoặc sender có không liên hệ nhà cung cấp. | `assertThrows(IdentityMail.DeliveryUnavailable.class,`<br>`assertEquals(0, requests.get());` |
| [`connectionFailureIsDeliveryUnavailable`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L128) | Kiểm tra connection lỗi là gửi không khả dụng. | `assertThrows(IdentityMail.DeliveryUnavailable.class,` |
| [`configurationSelectsExactlyOneMailAdapter`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/identity/ResendIdentityMailTests.java#L135) | Kiểm tra configuration selects exactly một email adapter. | Xem assertion trong mã nguồn. |

### Lab03PaymentMatchesTests (6 phương thức)

Bản test nằm trong backend; đối chiếu bộ Lab03 riêng ở mục 4. Không cộng hai vị trí thành hai bộ UTC độc lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`f07Utc01_acceptsCompleteSuccessEvidence`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/Lab03PaymentMatchesTests.java#L28) | Kiểm tra f07 utc01 chấp nhận complete thành công bằng chứng. | `assertTrue(operations.matches(attempt, evidence("SUCCESS", new BigDecimal("100000"), "CAP1", OCCURRED)));`<br>`verifyNoInteractions(jdbc);` |
| [`f07Utc02_acceptsFailedEvidenceWithoutCapture`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/Lab03PaymentMatchesTests.java#L33) | Kiểm tra f07 utc02 chấp nhận thất bại bằng chứng không có capture. | `assertTrue(operations.matches(attempt, evidence("FAILED", new BigDecimal("100000"), null, null)));`<br>`verifyNoInteractions(jdbc);` |
| [`f07Utc03_rejectsWrongAmount`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/Lab03PaymentMatchesTests.java#L38) | Kiểm tra f07 utc03 từ chối sai số tiền. | `assertFalse(operations.matches(attempt, evidence("SUCCESS", new BigDecimal("99999"), "CAP1", OCCURRED)));` |
| [`f07Utc04_rejectsSuccessWithoutOccurrenceTime`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/Lab03PaymentMatchesTests.java#L42) | Kiểm tra f07 utc04 từ chối thành công không có occurrence thời gian. | `assertFalse(operations.matches(attempt, evidence("SUCCESS", new BigDecimal("100000"), "CAP1", null)));` |
| [`f07Utc05_rejectsUnknownStatus`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/Lab03PaymentMatchesTests.java#L46) | Kiểm tra f07 utc05 từ chối không rõ trạng thái. | `assertFalse(operations.matches(attempt, evidence("UNKNOWN_CODE", new BigDecimal("100000"), null, null)));` |
| [`f07Utc06_rejectsMissingAmount`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/Lab03PaymentMatchesTests.java#L50) | Kiểm tra f07 utc06 từ chối thiếu số tiền. | `assertFalse(operations.matches(attempt, evidence("FAILED", null, null, null)));` |

### PaymentProvidersTests (2 phương thức)

Chọn adapter provider theo cấu hình; phân biệt fake/test và provider được khai báo.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`sepayCodePreservesFullUuidInExactly25UppercaseBase36Characters`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/PaymentProvidersTests.java#L11) | Kiểm tra sepay mã giữ nguyên full uuid trong exactly25 uppercase base36 characters. | `assertTrue(code.matches("MT[0-9A-Z]{25}"));assertEquals(27,code.length());assertTrue(codes.add(code));`<br>`assertEquals(new java.math.BigInteger(id.toString().replace("-",""),16),new java.math.BigInteger(code.sub` |
| [`environmentAndQuoteAreServerControlled`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/payment/PaymentProvidersTests.java#L30) | Kiểm tra environment và quote là server controlled. | `assertTrue(providers.methods().isEmpty());`<br>`assertThrows(IllegalArgumentException.class,()->providers.get("PAYPAL","LIVE"));` |

### G4IntegrationTests (11 phương thức)

Tạo/sửa suất chiếu, khoảng đệm, tồn kho ghế và lọc lịch chiếu.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`createEditMoveRemovePreservesCapturedPolicyAndPhysicalHistory`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L62) | Kiểm tra tạo sửa move remove giữ nguyên đã chụp policy và vật lý lịch sử. | `assertEquals("2035-03-01T12:00:00Z",first.get("startsAt").asText());assertEquals(15,first.get("capturedBu`<br>`assertEquals(2,jdbc.queryForObject("select count(*) from movie_app.showtime_seats where showtime_id=?::uu` |
| [`invalidInputsAndArchivedMovieDoNotWrite`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L78) | Kiểm tra không hợp lệ inputs và đã archive phim thực hiện không ghi. | `for(String price:List.of("0","-1","0.001","1000000000000"))mvc.perform(post("/api/v1/admin/showtimes").wi`<br>`mvc.perform(post("/api/v1/admin/showtimes").with(user("admin").roles("ADMIN")).with(csrf()).contentType("` |
| [`anonymousRolesAndCsrfCannotManageShowtimes`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L86) | Kiểm tra khách chưa đăng nhập vai trò và CSRF không thể manage suất chiếu. | `mvc.perform(get("/api/v1/admin/showtimes")).andExpect(status().isUnauthorized());`<br>`mvc.perform(get("/api/v1/admin/showtimes").with(user("actor").roles(role))).andExpect(status().isForbidde` |
| [`precedingCapturedBuffersAndApplicationConflictDetailsAreExact`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L94) | Kiểm tra trước đó đã chụp buffers và application conflict details là chính xác. | `.andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("SCHEDULE_CONFLICT")).andExpect(json`<br>`.andExpect(jsonPath("$.conflicts[0].bufferEndsAt").value("2035-05-01T14:15:00Z"));` |
| [`concurrentDifferentMoviesInOneHallHaveOneWinner`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L107) | Kiểm tra đồng thời khác phim trong một phòng chiếu có một bên thắng. | `assertEquals(List.of(201,409),statuses);`<br>`assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.showtimes",Integer.class));` |
| [`archivedMovieCannotReactivateRemovedScreening`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L123) | Kiểm tra đã archive phim không thể reactivate đã xóa suất chiếu. | `mvc.perform(post("/api/v1/admin/showtimes/"+id+"/remove").with(user("admin").roles("ADMIN")).with(csrf())`<br>`for(String state:List.of("DRAFT","PUBLISHED"))mvc.perform(put("/api/v1/admin/showtimes/"+id).with(user("a` |
| [`publicQueryUsesVietnamBoundariesHierarchyPaginationAndPublication`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L130) | Kiểm tra công khai truy vấn dùng Việt Nam các biên hierarchy pagination và công bố. | `mvc.perform(query).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store"))`<br>`.andExpect(jsonPath("$.total").value(2)).andExpect(jsonPath("$.items.length()").value(1))` |
| [`publicAvailabilityDistinguishesBookedHeldMixedAndUnallocatedWithoutWrites`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L151) | Kiểm tra công khai availability distinguishes booked held hỗn hợp và unallocated không có ghi. | `var detail=body(mvc.perform(get("/api/v1/showtimes/"+ids[n])).andExpect(status().isOk()).andExpect(header`<br>`assertEquals(states[n],detail.get("screening").get("availability").get("status").asText());` |
| [`malformedPublicQueriesFailAndArchivedMoviesStayPrivate`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L173) | Kiểm tra malformed công khai queries fail và đã archive phim stay private. | `mvc.perform(get("/api/v1/showtimes"+suffix)).andExpect(status().isBadRequest()).andExpect(jsonPath("$.req`<br>`mvc.perform(get("/api/v1/showtimes/"+UUID.randomUUID())).andExpect(status().isNotFound());` |
| [`activeHoldAndConfirmedPurchaseRejectEveryMutationPath`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L203) | Kiểm tra đang hoạt động giữ ghế và đã xác nhận giao dịch mua từ chối mọi thay đổi path. | `mvc.perform(put("/api/v1/admin/showtimes/"+id).with(user("admin").roles("ADMIN")).with(csrf()).contentTyp`<br>`mvc.perform(post("/api/v1/admin/showtimes/"+id+"/remove").with(user("admin").roles("ADMIN")).with(csrf())` |
| [`expiredHoldsPendingAttemptsAndStaleTransactionClocksAreDistinguished`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4IntegrationTests.java#L216) | Kiểm tra hết hạn holds đang chờ attempts và cũ transaction clocks là distinguished. | `var beginning=jdbc.queryForObject("select now()",java.sql.Timestamp.class);assertTrue(beginning.before((j`<br>`try{assertTrue(expired.await(75,java.util.concurrent.TimeUnit.SECONDS));}catch(InterruptedException ex){T` |

### G4PersistenceTests (6 phương thức)

Constraint/race Showtime trong PostgreSQL test, không chỉ validation ở Java.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`databaseExclusionRejectsConcurrentDifferentMoviesEvenWithoutApplicationChecks`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4PersistenceTests.java#L91) | Kiểm tra database exclusion từ chối đồng thời khác phim ngay cả không có application kiểm tra. | `assertEquals("23P01",waiting.get().get(10,TimeUnit.SECONDS));`<br>`assertEquals(1,jdbc.queryForObject("select count(*) from movie_app.showtimes where hall_id=?",Integer.cla` |
| [`purchaseGateWinsAndWaitingMutationSeesCommittedHold`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4PersistenceTests.java#L117) | Kiểm tra giao dịch mua điều kiện chặn thắng và đang chờ thay đổi sees committed giữ ghế. | `assertTrue(waiting.get().get(10,TimeUnit.SECONDS));`<br>`assertEquals("PUBLISHED",screenings.find(id,false).orElseThrow().status());` |
| [`removalGateWinsAndWaitingPurchaseCannotAcquireRemovedScreening`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4PersistenceTests.java#L134) | Kiểm tra removal điều kiện chặn thắng và đang chờ giao dịch mua không thể acquire đã xóa suất chiếu. | `assertTrue(waiting.get().get(10,TimeUnit.SECONDS));`<br>`assertEquals(0,jdbc.queryForObject("select count(*) from movie_app.bookings where showtime_id=?",Integer.` |
| [`editGateWinsAndWaitingHoldCapturesTheNewCommittedScreening`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4PersistenceTests.java#L152) | Kiểm tra sửa điều kiện chặn thắng và đang chờ giữ ghế chụp lại mới committed suất chiếu. | `assertEquals(2,jdbc.queryForObject("select version from movie_app.booking_screening_revisions where booki`<br>`assertEquals(original.startsAt().plusSeconds(300),screenings.find(id,false).orElseThrow().startsAt());` |
| [`snapshotsAreImmutableAndDirectRepeatableReadCannotBypassMutationChecks`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4PersistenceTests.java#L167) | Kiểm tra snapshot là immutable và direct lặp lại được đọc không thể bypass thay đổi kiểm tra. | `assertThrows(Exception.class,()->jdbc.update("update movie_app.booking_screening_revisions set provenance`<br>`assertThrows(Exception.class,()->jdbc.update("update movie_app.showtime_revisions set definition='{}'::js` |
| [`olderRevisionRetainsItsRequiredMovieReferenceAfterAnUnusedScheduleEdit`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/scheduling/G4PersistenceTests.java#L175) | Kiểm tra older revision giữ its bắt buộc phim reference sau một unused schedule sửa. | `var failure=assertThrows(org.springframework.dao.DataAccessException.class,()->jdbc.update("delete from m`<br>`assertTrue(failure.getMostSpecificCause().getMessage().contains("showtime_revisions"));` |

### Lab03TicketQrTokensTests (9 phương thức)

Bản test nằm trong backend; đối chiếu bộ Lab03 riêng ở mục 4. Không cộng hai vị trí thành hai bộ UTC độc lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`f08Utc01_issuesRecoverableVersionedToken`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L16) | Kiểm tra f08 utc01 issues recoverable versioned token. | `assertEquals("v1", issued.keyVersion());`<br>`assertNotNull(issued.ciphertext());` |
| [`f08Utc02_rejectsMissingVersion`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L28) | Kiểm tra f08 utc02 từ chối thiếu phiên bản. | `assertEquals("Ticket issuance key unavailable", assertThrows(IllegalStateException.class,` |
| [`f08Utc03_rejectsShortKey`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L33) | Kiểm tra f08 utc03 từ chối ngắn khóa. | `assertThrows(IllegalStateException.class, () -> shortKey.issue("v1"));` |
| [`f08Utc04_rejectsMissingVersionInput`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L38) | Kiểm tra f08 utc04 từ chối thiếu phiên bản đầu vào. | `assertThrows(IllegalStateException.class, () -> qr.issue(null));` |
| [`f09Utc01_recoversOriginalToken`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L42) | Kiểm tra f09 utc01 recovers gốc token. | `assertNotNull(qr.recover(issued.ciphertext(), "v1", issued.hash()));` |
| [`f09Utc02_missingKeyReturnsNull`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L47) | Kiểm tra f09 utc02 thiếu khóa trả về null. | `assertNull(new TicketQrTokens("{}").recover(issued.ciphertext(), "v1", issued.hash()));` |
| [`f09Utc03_tamperedCiphertextReturnsNull`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L52) | Kiểm tra f09 utc03 tampered ciphertext trả về null. | `assertNull(qr.recover(tampered, "v1", issued.hash()));` |
| [`f09Utc04_wrongHashReturnsNull`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L59) | Kiểm tra f09 utc04 sai hash trả về null. | `assertNull(qr.recover(issued.ciphertext(), "v1", "00".repeat(32)));` |
| [`f09Utc05_shortCiphertextReturnsNull`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/Lab03TicketQrTokensTests.java#L64) | Kiểm tra f09 utc05 ngắn ciphertext trả về null. | `assertNull(qr.recover(new byte[28], "v1", issued.hash()));` |

### MyTicketsTests (6 phương thức)

Lịch sử Ticket theo mốc Showtime, trạng thái QR và quyền vào còn lại.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`partialCheckInStaysUsableAndClosingBoundaryIsInclusive`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/MyTicketsTests.java#L39) | Kiểm tra partial kiểm tra trong stays usable và closing biên là tính cả biên. | `assertEquals("PARTIALLY_USED", ticket.status());`<br>`assertEquals(2, ticket.remainingAdmissions());` |
| [`fullyAdmittedTicketIsUsed`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/MyTicketsTests.java#L49) | Kiểm tra fully admitted Ticket là đã dùng. | `assertEquals("USED", ticket.status());`<br>`assertEquals(0, ticket.remainingAdmissions());` |
| [`historyUsesInclusiveShowtimeCutoff`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/MyTicketsTests.java#L55) | Kiểm tra lịch sử dùng tính cả biên suất chiếu cutoff. | `assertEquals(1, service.forCustomer(customer).tickets().size());`<br>`assertTrue(service.forCustomer(customer).tickets().isEmpty());` |
| [`pendingRefundDoesNotTurnAZeroAllowanceIntoUsed`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/MyTicketsTests.java#L62) | Kiểm tra đang chờ hoàn tiền có không turn azero allowance into đã dùng. | `assertEquals("AWAITING_REFUND", ticket.status());`<br>`assertEquals(2, ticket.blockedCount());` |
| [`openCinemaWindowCanExtendBeyondRecentHistoryCutoff`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/MyTicketsTests.java#L73) | Kiểm tra mở rạp window có thể extend beyond gần đây lịch sử cutoff. | `assertEquals(1, service.forCustomer(customer).tickets().size());`<br>`assertTrue(service.forCustomer(customer).tickets().isEmpty());` |
| [`emptyConfirmedBookingsDoNotReadOtherCustomersTickets`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/MyTicketsTests.java#L79) | Kiểm tra rỗng đã xác nhận Booking thực hiện không đọc khác Customer Ticket. | `assertTrue(service.forCustomer(customer).tickets().isEmpty());`<br>`verify(repository, never()).forBooking(any());` |

### TicketQrTokensTests (1 phương thức)

Phát hành/khôi phục token QR và từ chối dữ liệu không hợp lệ.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`recoversOriginalTokenAndRejectsMissingKeyTamperingAndHashMismatch`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/tickets/TicketQrTokensTests.java#L16) | Kiểm tra recovers gốc token và từ chối thiếu khóa tampering và hash mismatch. | `assertEquals("test-ticket-secret", qr.recover(packed, "v1", hash));`<br>`assertNull(qr.recover(packed, "v2", hash));` |

### Lab03VenueManagementTests (17 phương thức)

Bản test nằm trong backend; đối chiếu bộ Lab03 riêng ở mục 4. Không cộng hai vị trí thành hai bộ UTC độc lập.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`f10Utc01_assignsNewLayoutToUnlockedHall`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L32) | Kiểm tra f10 utc01 assigns mới sơ đồ ghế đến unlocked phòng chiếu. | `assertEquals(H1, actual.id());`<br>`assertEquals(L2, actual.layoutId());` |
| [`f10Utc02_sameLayoutRetryWorksEvenAfterLock`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L42) | Kiểm tra f10 utc02 cùng sơ đồ ghế thử lại works ngay cả sau khóa. | `assertEquals(H1, actual.id());`<br>`assertEquals(L1, actual.layoutId());` |
| [`f10Utc03_rejectsWrongCinema`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L50) | Kiểm tra f10 utc03 từ chối sai rạp. | `assertEquals("Hall does not belong to the selected Cinema.", assertThrows(VenueManagement.Conflict.class,`<br>`verify(repository, never()).assign(any(), any());` |
| [`f10Utc04_rejectsChangedLayoutAfterLock`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L57) | Kiểm tra f10 utc04 từ chối đã thay đổi sơ đồ ghế sau khóa. | `assertEquals("Hall layout is permanently locked after its first Showtime.", assertThrows(VenueManagement.`<br>`verify(repository, never()).assign(any(), any());` |
| [`f10Utc05_rejectsMissingLayout`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L64) | Kiểm tra f10 utc05 từ chối thiếu sơ đồ ghế. | `assertThrows(VenueManagement.Missing.class, () -> venue.assign(H1, new VenueManagement.LayoutInput(C1, L2`<br>`verify(repository, never()).assign(any(), any());` |
| [`f11Utc01_savesCinemaWithPositiveOffsets`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L71) | Kiểm tra f11 utc01 lưu rạp với dương offset. | `assertEquals(C1, actual.id());`<br>`assertEquals(30, actual.opensBeforeMinutes());` |
| [`f11Utc02_acceptsZeroOffsets`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L82) | Kiểm tra f11 utc02 chấp nhận 0 offset. | `assertEquals(0, actual.opensBeforeMinutes());`<br>`assertEquals(0, actual.closesAfterMinutes());` |
| [`f11Utc03_rejectsNegativeOffset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L91) | Kiểm tra f11 utc03 từ chối negative offset. | `assertThrows(VenueManagement.Invalid.class, () -> venue.saveCinema(C1, cinema("Cinema A", "-1", "15")));`<br>`verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());` |
| [`f11Utc04_rejectsFractionalOffset`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L96) | Kiểm tra f11 utc04 từ chối fractional offset. | `assertThrows(VenueManagement.Invalid.class, () -> venue.saveCinema(C1, cinema("Cinema A", "30.5", "15")))`<br>`verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());` |
| [`f11Utc05_rejectsMissingLocation`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L101) | Kiểm tra f11 utc05 từ chối thiếu địa điểm. | `assertThrows(VenueManagement.Missing.class, () -> venue.saveCinema(C1, cinema("Cinema A", "30", "15")));`<br>`verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());` |
| [`f11Utc06_rejectsBlankCinemaName`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L107) | Kiểm tra f11 utc06 từ chối blank rạp tên. | `assertThrows(VenueManagement.Invalid.class, () -> venue.saveCinema(C1, input));`<br>`verify(repository, never()).saveCinema(any(), any(), any(), any(), anyInt(), anyInt());` |
| [`f12Utc01_createsTrimmedTwoSeatLayout`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L117) | Kiểm tra f12 utc01 tạo trimmed hai ghế sơ đồ ghế. | `assertEquals("Layout A", actual.name());`<br>`assertEquals(List.of("A1", "M13"), actual.positions().stream().map(VenueManagement.Position::seatCode).to` |
| [`f12Utc02_createsSingleSeatBoundary`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L127) | Kiểm tra f12 utc02 tạo single ghế biên. | `assertEquals("Layout A", actual.name());`<br>`assertEquals(List.of("A1"), actual.positions().stream().map(VenueManagement.Position::seatCode).toList())` |
| [`f12Utc03_rejectsEmptySeatList`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L135) | Kiểm tra f12 utc03 từ chối rỗng ghế danh sách. | `assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInpu`<br>`verify(repository, never()).createLayout(any(), anyList());` |
| [`f12Utc04_rejectsDuplicateSeat`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L140) | Kiểm tra f12 utc04 từ chối trùng ghế. | `assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInpu`<br>`verify(repository, never()).createLayout(any(), anyList());` |
| [`f12Utc05_rejectsRowOutsideGrid`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L145) | Kiểm tra f12 utc05 từ chối row ngoài grid. | `assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInpu`<br>`verify(repository, never()).createLayout(any(), anyList());` |
| [`f12Utc06_rejectsColumnOutsideGrid`](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/venue/Lab03VenueManagementTests.java#L150) | Kiểm tra f12 utc06 từ chối column ngoài grid. | `assertThrows(VenueManagement.Invalid.class, () -> venue.createLayout(new VenueManagement.CreateLayoutInpu`<br>`verify(repository, never()).createLayout(any(), anyList());` |

### RecoveryReadOnlyTests (1 phương thức)

Chế độ phục hồi cho phép đọc cần thiết và chặn mutation.

| Method / nguồn | Tình huống cần kiểm tra | Assertion/verify tiêu biểu |
|---|---|---|
| [`forwardsReadsAndLocalSessionActionsToExistingSecurity`](../../backend/src/test/java/com/se113/movie_ticket_ms/shared/api/RecoveryReadOnlyTests.java#L34) | Kiểm tra forwards đọc và local phiên actions đến đang có security (nhiều bộ dữ liệu). | `assertSame(request, chain.getRequest());` |

## 6. TestCafe và browser startup

Mỗi dòng là một khai báo `test(...)` trong nguồn. Các file dùng vòng lặp hoặc tên động có thể tạo **nhiều ca thực thi** từ một khai báo; xem vòng lặp trong file. `lab01-live.test.js` sinh 46 test theo ID, đã được giải thích ở mục 3, nên không nhân đôi 46 dòng ở đây. Suite có `RequestMock` chỉ kiểm tra UI với API giả; suite `g*-live` dùng backend/DB test qua runner tương ứng. Browser startup chỉ kiểm tra Chrome kết nối, không kiểm tra nghiệp vụ.

Chạy qua `rtk npm.cmd run test:e2e:browser`, `test:e2e:pages`, `test:e2e:identity`, hoặc các runner `tests/test-data/run-g3-e2e.mjs` đến `run-g6-e2e.mjs`. Chạy TestCafe trực tiếp chỉ khi Vite/backend/fixture của suite đã sẵn sàng; xem [setup](../setup/running-tests.md) và README trong `tests/e2e/testcafe/`.

### connection.test.js (smoke kết nối browser)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`A fresh browser connects to TestCafe and reads a loopback page`](../../tests/e2e/browser-startup/connection.test.js#L5) | `await t.expect(Selector('h1').innerText).eql('Browser connection OK');` |

### account-session.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`${...}: clicking profile while Identity is pending never opens login — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/account-session.test.js#L17) | `await t.expect(path()).eql('/', 'An unresolved Identity request must not send a signed-in user to login.'`<br>`.expect(Selector('nav[aria-label="Account options"]').visible).ok()` |
| [`Identity ${...} offers retry instead of login — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/account-session.test.js#L36) | `await t.expect(retry.exists).ok()`<br>`.expect(Selector('a.profile[href^="/login"]').exists).notOk()` |
| [`Only confirmed absence of Identity makes the icon link to login`](../../tests/e2e/testcafe/account-session.test.js#L49) | `.expect(path()).eql('/login')`<br>`.expect(Selector('nav[aria-label="Account options"]').exists).notOk();` |
| [`Successful logout clears the role menu and shows login`](../../tests/e2e/testcafe/account-session.test.js#L67) | `.expect(path()).eql('/login')`<br>`.expect(Selector('a[aria-label="Sign in to your account"]').exists).ok()` |

### account.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`User icon opens profile; edits save and verified email stays read-only`](../../tests/e2e/testcafe/account.test.js#L25) | `.expect(Selector('.account-page').exists).ok()`<br>`.expect(Selector('#profile-email').value).eql(user.email)` |
| [`Used and expired QR codes are gray; partial admission retains a usable QR`](../../tests/e2e/testcafe/account.test.js#L37) | `await t.resizeWindow(1440, 1000).navigateTo('${base}/account').expect(Selector('.account-ticket').count).`<br>`await t.expect(Selector('[data-ticket-id="${id}"] .ticket-qr').hasClass('grayscale')).ok();` |
| [`Opening account without a session returns to sign-in`](../../tests/e2e/testcafe/account.test.js#L55) | `.expect(ClientFunction(() => location.pathname)()).eql('/login');` |
| [`${...} dropdown omits edit; direct profile has no editable form — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/account.test.js#L78) | `.click(trigger).expect(options.visible).ok()`<br>`.expect(options.find('a[href="/account"]').exists).notOk();` |
| [`Customer profile displays Google link outcomes and retry action`](../../tests/e2e/testcafe/account.test.js#L122) | `.expect(Selector('[role="status"]').withText('Google linked successfully').exists).ok()`<br>`.expect(Selector('button').withText('Link Google').visible).ok()` |
| [`TC-02-01`](../../tests/e2e/testcafe/account.test.js#L134) | `await t.expect(input.visible).ok().expect(input.value).eql(value)`<br>`.expect(input.getBoundingClientRectProperty('left')).gte(0).expect(input.getBoundingClientRectProperty('r` |
| [`TC-02-03`](../../tests/e2e/testcafe/account.test.js#L147) | `await t.navigateTo(base + '/account').expect(name.value).eql(user.fullName)`<br>`.selectText(name).pressKey('delete').expect(name.value).eql('')` |

### admin-dashboard.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Admin can reset a Staff password from Users`](../../tests/e2e/testcafe/admin-dashboard.test.js#L34) | `.expect(Selector('aside button').withExactText('Change password').visible).ok()`<br>`.expect(Selector('#users-panel th').withExactText('Assigned Cinema').exists).ok()` |
| [`Short admin sidebar keeps navigation and sign out reachable (${...}px) — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/admin-dashboard.test.js#L78) | `await t.expect(sidebarLogout.exists).ok()`<br>`.expect(sidebarCanClick('aside button[aria-label="Sign out"]')).ok()` |
| [`User data preloads before navigation and is visible while its slow refresh is pending`](../../tests/e2e/testcafe/admin-dashboard.test.js#L103) | `await t.navigateTo(base + '/admin').expect(Selector('.admin-dashboard-data').exists).ok()`<br>`.expect(warmRequests.contains(record => record.response?.statusCode === 200)).ok();` |
| [`A denied refresh clears protected data that was already prefetched`](../../tests/e2e/testcafe/admin-dashboard.test.js#L132) | `await t.navigateTo(base + '/admin').expect(Selector('.admin-dashboard-data').exists).ok()`<br>`.expect(cachedRequests.contains(record => record.response?.statusCode === 200)).ok();` |
| [`User tab suspends and restores access, with verification and self guards`](../../tests/e2e/testcafe/admin-dashboard.test.js#L142) | `.expect(Selector('h1').innerText).eql('User management')`<br>`.expect(Selector('nav a[href="/admin/reports"]').innerText).eql('Reports')` |
| [`Pagination and server search reach accounts beyond the first page`](../../tests/e2e/testcafe/admin-dashboard.test.js#L170) | `await t.resizeWindow(1440, 1000).navigateTo(base + '/admin/users').expect(Selector('#users-panel').exists`<br>`.click(Selector('button').withExactText('Next')).expect(Selector('#users-panel tbody').innerText).contain` |
| [`Booking shows old and cancelled records without update controls; mobile tabs work`](../../tests/e2e/testcafe/admin-dashboard.test.js#L178) | `await t.navigateTo(base + '/admin?tab=bookings').expect(Selector('h1').innerText).eql('All bookings')`<br>`.expect(Selector('#bookings-panel tbody').innerText).contains('Archived movie')` |
| [`role + ' cannot enter admin or fetch lists' — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/admin-dashboard.test.js#L192) | `await t.navigateTo(base + '/admin/users').expect(Selector('.error-page-code').innerText).eql('403')`<br>`.expect(Selector('.admin-dashboard').exists).notOk().expect(requests.count(() => true)).eql(0);` |
| [`Anonymous admin visit returns to login`](../../tests/e2e/testcafe/admin-dashboard.test.js#L197) | `await t.navigateTo(base + '/admin').expect(url()).eql('/login?returnTo=%2Fadmin');` |
| [`'List API ' + status + ' removes protected data'`](../../tests/e2e/testcafe/admin-dashboard.test.js#L202) | `if (status === 401) await t.expect(url()).eql('/login?returnTo=%2Fadmin');`<br>`else await t.expect(Selector('.error-page-code').innerText).eql('403');` |
| [`Empty lists show honest empty states`](../../tests/e2e/testcafe/admin-dashboard.test.js#L210) | `await t.resizeWindow(1440, 1000).navigateTo(base + '/admin/users').expect(Selector('#users-panel').innerT`<br>`.click(Selector('nav[aria-label="Workspace sections"] a').withExactText('Booking')).expect(Selector('#boo` |
| [`List failures offer retry without fabricated data`](../../tests/e2e/testcafe/admin-dashboard.test.js#L215) | `await t.navigateTo(base + '/admin/users').expect(Selector('[role="alert"]').exists).ok().expect(Selector(`<br>`.expect(Selector('#users-panel').exists).ok();` |
| [`Failed status update keeps original data and shows the error`](../../tests/e2e/testcafe/admin-dashboard.test.js#L222) | `.click(Selector('button').withText('Save changes')).expect(Selector('dialog [role="alert"]').innerText).c`<br>`.expect(Selector('#users-panel tbody tr').withText('one@example.test').innerText).contains('ACTIVE')` |
| [`Admin adds Staff and can assign the new account to a Cinema`](../../tests/e2e/testcafe/admin-dashboard.test.js#L232) | `.expect(modal.find('[role="alert"]').innerText).contains('already registered')`<br>`.expect(modal.find('input[name="fullName"]').value).eql(newStaff.fullName)` |
| [`Overview stays available and all admin routes preserve the sidebar and browser document`](../../tests/e2e/testcafe/admin-dashboard.test.js#L275) | `.expect(Selector('h1').innerText).eql('The big picture')`<br>`.expect(Selector('.admin-dashboard-data').exists).ok()` |
| [`A real render failure shows 500 and client navigation resets the error boundary`](../../tests/e2e/testcafe/admin-dashboard.test.js#L301) | `await t.navigateTo(base + '/admin').expect(Selector('.error-page-code').innerText).eql('500');`<br>`await t.click(Selector('.recovery-secondary')).expect(url()).eql('/')` |

### admin-movies.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Add movie dialog shows all borders and keeps fields inside the panel`](../../tests/e2e/testcafe/admin-movies.test.js#L36) | `await t.expect(panel.borders).ok('The Add movie panel needs a visible border on every side.')`<br>`.expect(panel.overflowing).eql([], 'Form fields must not clip the right border.')` |
| [`Movie route preserves layout, validates form, creates a movie and refreshes Overview`](../../tests/e2e/testcafe/admin-movies.test.js#L65) | `await t.resizeWindow(1440, 1050).navigateTo(base + '/admin').expect(Selector('.admin-dashboard-data').exi`<br>`await t.click(Selector('nav a').withExactText('Movie')).expect(Selector('h1').innerText).eql('Movie manag` |
| [`Uploaded poster previews on the right and its Storage URL is saved with the Movie`](../../tests/e2e/testcafe/admin-movies.test.js#L89) | `.expect(Selector('#movie-poster').value).eql(posterUrl)`<br>`.expect(Selector('img[alt="Movie poster preview"]').getAttribute('src')).eql(posterUrl)` |
| [`Failed upload preserves Movie fields and an existing poster URL`](../../tests/e2e/testcafe/admin-movies.test.js#L106) | `.expect(Selector('dialog [role="alert"]').innerText).contains('Poster upload is unavailable')`<br>`.expect(Selector('#movie-title').value).eql('A New Movie')` |
| [`Unsupported upload is rejected without calling Storage`](../../tests/e2e/testcafe/admin-movies.test.js#L116) | `.expect(Selector('dialog [role="alert"]').innerText).contains('JPEG, PNG or WebP')`<br>`.expect(uploads.count(() => true)).eql(0);` |
| [`Duplicate slug preserves form values and can be corrected`](../../tests/e2e/testcafe/admin-movies.test.js#L124) | `await t.click(Selector('dialog button[type="submit"]')).expect(Selector('dialog [role="alert"]').innerTex`<br>`.expect(Selector('#movie-title').value).eql('A New Movie').expect(Selector('#movie-description').value).c` |
| [`Mobile form fits, and Cancel does not send a creation request`](../../tests/e2e/testcafe/admin-movies.test.js#L135) | `.expect(ClientFunction(() => { const dialog = document.querySelector('dialog'); return dialog.scrollWidth`<br>`.expect(Selector('dialog').exists).notOk().expect(requests.count(record => record.request.method === 'pos` |
| [`role + ' cannot open the Movie form or prefetch the catalog' — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/admin-movies.test.js#L143) | `await t.navigateTo(base + '/admin/movies').expect(Selector('.error-page-code').innerText).eql('403')`<br>`.expect(Selector('#movies-panel').exists).notOk().expect(requests.count(() => true)).eql(0);` |

### admin-reports.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Narrow revenue view keeps refund-only amounts, source context and export version`](../../tests/e2e/testcafe/admin-reports.test.js#L46) | `await t.expect(method.find('option').count).eql(4).click(method).click(method.find('option').withText('Ba`<br>`await t.click(button('Run report')).expect(Selector('table').innerText).contains('evidence-id')` |
| [`Local Revenue includes verified test payments by default`](../../tests/e2e/testcafe/admin-reports.test.js#L59) | `.expect(Selector('input[type=checkbox]').exists).notOk().click(button('Run report'))`<br>`.expect(Selector('dt').withExactText('Net revenue').parent().find('dd').innerText).contains('265.000')` |
| [`Profit input shortcut leads to the Cinema report and its input form`](../../tests/e2e/testcafe/admin-reports.test.js#L66) | `await t.expect(Selector('input[name=reference]').visible).ok();`<br>`.expect(Selector('dt').withText('Concessions net revenue').parent().find('dd').innerText).contains('0')` |
| [`Admin saves a profit input before running a report`](../../tests/e2e/testcafe/admin-reports.test.js#L82) | `.expect(Selector('[role=status]').withExactText('Input saved.').exists).ok()`<br>`.expect(savedInput.contains(entry => JSON.parse(entry.request.body).sourceKey === 'external-demo-1')).ok(` |

### admin-settings-live.test.js (backend/DB test)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Admin signs in, publishes a version, refreshes and reads the same selection policy`](../../tests/e2e/testcafe/admin-settings-live.test.js#L6) | `.expect(Selector('#settings-refundMinutes').exists).ok();`<br>`.expect(Selector('[role="status"]').withText('Settings saved as version').exists).ok();` |

### admin-settings.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Primary Save settings label stays readable on hover`](../../tests/e2e/testcafe/admin-settings.test.js#L39) | `.expect(save.visible).ok()`<br>`.expect(save.getStyleProperty('color')).eql('rgb(255, 255, 255)')` |
| [`Direct load shows four settings and saves with CSRF and expected version`](../../tests/e2e/testcafe/admin-settings.test.js#L49) | `await t.navigateTo(base + '/admin/settings').expect(field('refundMinutes').value).eql('180')`<br>`.expect(field('maxSeats').value).eql('10').expect(field('holdMinutes').value).eql('10').expect(field('buf` |
| [`Invalid values never submit a partial configuration`](../../tests/e2e/testcafe/admin-settings.test.js#L60) | `await t.navigateTo(base + '/admin/settings').expect(field('maxSeats').value).eql('10');`<br>`await t.click(save).expect(Selector('[role="alert"]').innerText).contains('positive whole number');` |
| [`Concurrent change keeps the draft and requires explicit reload`](../../tests/e2e/testcafe/admin-settings.test.js#L71) | `await t.navigateTo(base + '/admin/settings').expect(field('maxSeats').value).eql('10');`<br>`await t.click(save).expect(Selector('[role="alert"]').innerText).contains('Another administrator')` |
| [`Settings navigation preserves the Admin layout and no root alias exists`](../../tests/e2e/testcafe/admin-settings.test.js#L82) | `await t.navigateTo(base + '/admin/users').expect(Selector('h1').innerText).eql('User management');`<br>`await t.click(Selector('a[href="/admin/settings"]')).expect(field('maxSeats').value).eql('10')` |
| [`Failed settings read offers retry`](../../tests/e2e/testcafe/admin-settings.test.js#L90) | `await t.navigateTo(base + '/admin/settings').expect(Selector('[role="alert"]').innerText).contains('unava`<br>`await t.click(Selector('button').withExactText('Try again')).expect(field('maxSeats').value).eql('10');` |
| [`${...} cannot open settings — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/admin-settings.test.js#L97) | `await t.navigateTo(base + '/admin/settings').expect(Selector('.error-page-code').innerText).eql('403')`<br>`.expect(writes.count(() => true)).eql(0);` |
| [`TC-3.12-01`](../../tests/e2e/testcafe/admin-settings.test.js#L102) | `await t.expect(field(key).visible).ok().expect(field(key).getBoundingClientRectProperty('left')).gte(0)`<br>`.expect(field(key).getBoundingClientRectProperty('right')).lte(width);` |
| [`id — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/admin-settings.test.js#L119) | `await t.click(save).expect(Selector('[role="alert"]').innerText).contains('positive whole number')`<br>`.expect(field(key).value).eql(value).expect(writes.count(() => true)).eql(0);` |

### booking-layout.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`name+' loads its styles, clears the fixed header and scrolls on mobile' — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/booking-layout.test.js#L39) | `await t.resizeWindow(1440,1000).navigateTo(base+path).expect(Selector('h1').innerText).contains(name==='c`<br>`await t.expect(summaryCard.innerText).contains(screening.movieTitle.toUpperCase())` |
| [`TC-3.7-01`](../../tests/e2e/testcafe/booking-layout.test.js#L113) | `await t.expect(panel.innerText).contains('A1, A2')`<br>`.expect(Selector('.live-checkout-total dd').innerText).match(/200[., ]?000/)` |

### booking-settings.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Above-ten limit permits twelve, then prevents additions and keeps deselection`](../../tests/e2e/testcafe/booking-settings.test.js#L25) | `await t.expect(Selector('#seat-selection-limit').innerText).contains('Maximum 12');`<br>`await t.expect(selected.count).eql(12).expect(seat.nth(12).hasAttribute('disabled')).ok()` |
| [`Refocusing refreshes a lowered limit without silently removing chosen seats`](../../tests/e2e/testcafe/booking-settings.test.js#L33) | `await t.expect(Selector('#seat-selection-limit').innerText).contains('Maximum 12');`<br>`await t.expect(Selector('#seat-selection-limit').innerText).contains('5/4')` |
| [`Unavailable policy blocks selection and offers retry without a fixed fallback`](../../tests/e2e/testcafe/booking-settings.test.js#L45) | `await t.expect(Selector('#seat-selection-limit').innerText).contains('could not be loaded')`<br>`.expect(seat.nth(0).hasAttribute('disabled')).ok();` |
| [`TC-3.6-05`](../../tests/e2e/testcafe/booking-settings.test.js#L55) | `await t.expect(Selector('#seat-selection-limit').innerText).contains('Maximum 10');`<br>`await t.expect(selected.count).eql(10).expect(seat.nth(10).hasAttribute('disabled')).ok()` |

### email-change.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Failed dispatch keeps the old email and offers a retry without claiming sent success`](../../tests/e2e/testcafe/email-change.test.js#L49) | `.expect(section.find('[role="alert"]').innerText).contains('unavailable')`<br>`.expect(section.find('[role="status"]').exists).notOk()` |
| [`Wrong, expired and resend errors preserve identity; confirmation retry keeps its operation key`](../../tests/e2e/testcafe/email-change.test.js#L63) | `await t.click(button('Verify new email')).expect(section.find('[role="alert"]').innerText).contains('inco`<br>`await t.click(button('Verify new email')).expect(section.find('[role="alert"]').innerText).contains('expi` |
| [`id — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/email-change.test.js#L87) | `await t.click(button('Verify new email')).expect(section.find('[role="alert"]').innerText).contains(error`<br>`.expect(Selector('#profile-email').value).eql(user.email);` |

### g11-archive.test.js (backend/DB test)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Admin looks up an archive across dates and keeps the request identity on refresh`](../../tests/e2e/testcafe/g11-archive.test.js#L21) | `.expect(card.innerText).contains('VERIFIED')`<br>`.expect(card.innerText).contains(request)` |

### g3-live.test.js (backend/DB test)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Admin creates and edits Movie, public catalog reads it, archive removes active details`](../../tests/e2e/testcafe/g3-live.test.js#L6) | `.expect(Selector('#movies-panel').withText(title).exists).ok();`<br>`.expect(Selector('#movies-panel').withText(title+' edited').exists).ok();` |
| [`Admin configures Location, Cinema and Hall with exact predefined seats`](../../tests/e2e/testcafe/g3-live.test.js#L40) | `.expect(Selector('h1').innerText).eql('Venue management')`<br>`.expect(Selector('#venue-cinema-location option').withText(location).exists).ok()` |
| [`Admin uses the screen and sparse 13 by 13 grid to create a Hall layout`](../../tests/e2e/testcafe/g3-live.test.js#L76) | `.expect(form.find('button[aria-pressed]').count).eql(169)`<br>`.expect(form.withText('Screen').exists).ok()` |
| [`Cinema zero offsets persist and a Hall stays locked after its last Showtime is deleted`](../../tests/e2e/testcafe/g3-live.test.js#L105) | `.expect(Selector('h1').innerText).eql('Venue management');`<br>`.expect(Selector('#venue-replacement-layout').hasAttribute('disabled')).ok()` |

### g4-live.test.js (backend/DB test)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Admin creates, edits and removes a real Showtime with Vietnam time, captured buffer and physical inventory`](../../tests/e2e/testcafe/g4-live.test.js#L14) | `.expect(Selector('[role="status"]').withText('Showtime draft saved.').exists).ok();`<br>`await t.expect(created.startsAt).eql('2035-04-01T12:00:00Z').expect(created.capturedBufferMinutes).eql(15` |
| [`Overlap shows the conflicting buffered interval and permits correction at the exact boundary`](../../tests/e2e/testcafe/g4-live.test.js#L36) | `.click(Selector('#showtime-form button[type="submit"]')).expect(Selector('[role="status"]').withText('Sho`<br>`.expect(Selector('[role="alert"]').innerText).contains('Conflict:').expect(Selector('[role="alert"]').inn` |
| [`Anonymous buyer filters real screenings, distinguishes booked and held, and follows a real ID without reserving`](../../tests/e2e/testcafe/g4-live.test.js#L52) | `.expect(Selector('.showtime-hero h1').innerText).eql('G4 public film')`<br>`.expect(Selector('[data-public-showtime-id]').count).eql(3);` |
| [`A missing real Showtime never falls back to demo inventory`](../../tests/e2e/testcafe/g4-live.test.js#L81) | `.expect(Selector('a').withExactText('Sign in to select seats').exists).ok()`<br>`.expect(Selector('.seat-selection-seat').exists).notOk()` |

### g5-live.test.js (backend/DB test)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Real hold respects max/deselect, reloads original deadline and explicitly ends once`](../../tests/e2e/testcafe/g5-live.test.js#L20) | `await t.click(seat('E1')).click(seat('E2')).expect(seat('E3').hasAttribute('disabled')).ok()`<br>`.click(seat('E1')).click(seat('E3')).expect(Selector('.seat-selection-seat.selected').count).eql(2)` |
| [`Anonymous seat map offers sign in and URL seat/price cannot manufacture a hold`](../../tests/e2e/testcafe/g5-live.test.js#L38) | `.expect(button('Sign in to select seats').exists).ok()`<br>`.expect(continueToPayment.exists).notOk()` |
| [`Concurrent conflict refreshes availability and permits a fresh selection`](../../tests/e2e/testcafe/g5-live.test.js#L46) | `await t.expect(competing.hold.status).eql('HELD').click(continueToPayment)`<br>`.expect(Selector('[role="alert"]').innerText).contains('no longer available')` |
| [`Lost response survives reload and retries the original request without another Booking`](../../tests/e2e/testcafe/g5-live.test.js#L62) | `await t.click(seat('E1')).click(continueToPayment).expect(Selector('[role="alert"]').innerText).contains(`<br>`.expect(retry.exists).ok();` |

### g6-live.test.js (backend/DB test)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Payment with concessions survives reload and the first check-in displays pickup`](../../tests/e2e/testcafe/g6-live.test.js#L23) | `await t.expect(hold.total).eql('200000.00').expect(Selector('input[autocomplete="cc-number"]').exists).no`<br>`.expect(button('End Booking').hasAttribute('disabled')).notOk()` |
| [`FAILED retries a new Attempt on the same hold; UNKNOWN protects and later recovers`](../../tests/e2e/testcafe/g6-live.test.js#L75) | `await t.click(purchase).click(button('Check payment status')).expect(purchase.innerText).match(/retry pay`<br>`await t.expect(retry).notEql(failed).expect(Selector('h2').withText('Payment UNKNOWN').exists).ok();` |
| [`Lost Pay response and reload recover the single persisted Attempt`](../../tests/e2e/testcafe/g6-live.test.js#L86) | `await t.click(purchase).expect(Selector('[role="alert"]').exists).ok();`<br>`await reload();await t.expect(Selector('[data-testid="attempt-id"]').innerText).eql(order.attemptId);` |
| [`Staff cash sale prints the same paid Ticket and separately admits the whole group`](../../tests/e2e/testcafe/g6-live.test.js#L96) | `.expect(Selector('h1').innerText).eql('Create counter Booking')`<br>`.expect(Selector('h1').innerText).eql('Counter Booking')` |
| [`Admin records a manual refund only after approving the Customer request`](../../tests/e2e/testcafe/g6-live.test.js#L141) | `.expect(Selector('[role="status"]').withText('submitted for review').exists).ok()`<br>`.expect(target.getAttribute('data-status')).eql('AWAITING_REFUND')` |

### identity.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Pending Customer can return from home to the existing verification code`](../../tests/e2e/testcafe/identity.test.js#L65) | `.expect(Selector('#verification-digit-1').exists).ok();`<br>`await t.expect((await sessionUser()).status).eql(401);` |
| [`Email registration verifies code, logs in, survives reload and logs out`](../../tests/e2e/testcafe/identity.test.js#L90) | `.click(submit).expect(location()).eql('${base}/');`<br>`await t.expect(first.status).eql(200).expect(first.body.user.role).eql('CUSTOMER');` |
| [`Invalid credentials display an error without creating a session`](../../tests/e2e/testcafe/identity.test.js#L108) | `.expect(error.innerText).contains('email or password is incorrect');`<br>`await t.expect((await sessionUser()).status).eql(401);` |
| [`Verified Google creates an active Customer without email code`](../../tests/e2e/testcafe/identity.test.js#L114) | `await t.expect(location()).eql('${base}/');`<br>`await t.expect(user.status).eql(200).expect(user.body.user.email).eql(email).expect(user.body.user.role).` |
| [`Google registration creates a Customer and later Google sign-in restores the same account`](../../tests/e2e/testcafe/identity.test.js#L125) | `.expect(error.innerText).contains('Please agree');`<br>`await t.expect(location()).eql('${base}/');` |
| [`Reset email link opens password form with token, changes password and cannot be reused`](../../tests/e2e/testcafe/identity.test.js#L142) | `.expect(Selector('.auth-completed').exists).ok();`<br>`await t.expect(link).match(/^http:\/\/127\.0\.0\.1:15173\/reset-password#token=[A-Za-z0-9_-]+$/);` |
| [`Google Customer creates a password through reset email and keeps both sign-in methods`](../../tests/e2e/testcafe/identity.test.js#L166) | `await t.expect(location()).eql('${base}/');`<br>`await t.expect(original.status).eql(200);` |
| [`Missing or invalid reset token offers a new reset link`](../../tests/e2e/testcafe/identity.test.js#L194) | `.expect(error.innerText).contains('missing its token').expect(submit.hasAttribute('disabled')).ok();`<br>`.expect(error.innerText).contains('invalid or has expired')` |
| [`Unverified Google email is rejected and the error is visible`](../../tests/e2e/testcafe/identity.test.js#L204) | `await t.expect(error.innerText).contains('Google has not verified your email')`<br>`.expect((await sessionUser()).status).eql(401);` |
| [`Email collision requires password sign-in and explicit Google link`](../../tests/e2e/testcafe/identity.test.js#L211) | `await t.expect(error.innerText).contains('Sign in with your password to link Google')`<br>`.expect(submit.innerText).contains('SIGN IN AND LINK GOOGLE')` |
| [`Profile links Google then verifies a new email while keeping Customer identity`](../../tests/e2e/testcafe/identity.test.js#L224) | `.expect(location()).eql('${base}/');`<br>`await t.expect(location()).eql('${base}/account?googleLink=success')` |
| [`Profile recovers Google email mismatch, cancellation and invalid state`](../../tests/e2e/testcafe/identity.test.js#L254) | `.expect(location()).eql('${base}/');`<br>`await t.expect(location()).eql('${base}/account?googleLinkError=GOOGLE_EMAIL_MISMATCH')` |
| [`${...} password workspace works while profile, email change, recovery and Google remain denied — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/identity.test.js#L275) | `await t.expect(location()).eql(role === 'ADMIN' ? '${base}/admin' : '${base}/staff');`<br>`await t.expect((await sessionUser()).body.user.role).eql(role);` |

### lab01-catalog.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`TC-3.3-05 search with no matching movie`](../../tests/e2e/testcafe/lab01-catalog.test.js#L26) | `.expect(Selector('.movie-list-card').count).eql(1)`<br>`.expect(Selector('.movie-list-card').withText(movie.title).exists).ok();` |

### lab01-live.test.js

Một khai báo động `test(id, ...)` tạo 46 ca có ID trong `lab01-live.json`; xem bảng 99 ca Lab01 ở mục 3 và [mã live](../../tests/e2e/testcafe/lab01-live.test.js).

### page-recovery.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Unknown URL displays 404 with the cinema background and a working recovery link`](../../tests/e2e/testcafe/page-recovery.test.js#L30) | `.expect(Selector('.error-page-code').innerText).eql('404')`<br>`.expect(background()).contains('/images/cinema_stage.jpg')` |
| [`4xx and 5xx use their respective backgrounds`](../../tests/e2e/testcafe/page-recovery.test.js#L38) | `.expect(Selector('.error-page-code').innerText).eql('403')`<br>`.expect(background()).contains('/images/cinema_stage.jpg')` |
| [`Skipping required booking steps offers movie selection`](../../tests/e2e/testcafe/page-recovery.test.js#L51) | `.expect(Selector('#booking-recovery-title').innerText).eql('Your movie night starts here')`<br>`.expect(primary.getAttribute('href')).eql('/movie-list')` |
| [`A valid movie is preserved when recovering a missing showtime`](../../tests/e2e/testcafe/page-recovery.test.js#L61) | `.expect(Selector('#booking-recovery-title').innerText).eql('First, choose your showtime')`<br>`.expect(Selector('.booking-recovery-movie').innerText).contains('CHRONICLES OF DUST')` |
| [`Invalid checkout seats return to the same screening without retaining bad seats`](../../tests/e2e/testcafe/page-recovery.test.js#L70) | `.expect(Selector('#booking-recovery-title').innerText).eql('Your perfect seat is waiting')`<br>`.expect(primary.getAttribute('href')).eql('/seat-selection?${params}')` |
| [`A render failure shows the 500 recovery page and navigation resets it`](../../tests/e2e/testcafe/page-recovery.test.js#L86) | `.expect(Selector('.error-page-code').innerText).eql('500')`<br>`.expect(Selector('.error-page').exists).notOk()` |
| [`Workspace deep links require sign-in and standalone paths resolve to 404`](../../tests/e2e/testcafe/page-recovery.test.js#L94) | `.expect(pageUrl()).contains('/login?returnTo=${encodeURIComponent('/' + path)}');`<br>`await t.navigateTo('${baseUrl}/${alias}').expect(Selector('.error-page-code').innerText).eql('404');` |
| [`Unknown movie displays 404; mobile recovery content fits the viewport`](../../tests/e2e/testcafe/page-recovery.test.js#L106) | `.expect(Selector('.error-page-code').innerText).eql('404')`<br>`.expect(ClientFunction(() => document.querySelector('.booking-recovery').scrollWidth <= window.innerWidth` |

### public-showtimes.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`Only Cinema remains in filters; past and invalid date links use today in Vietnam`](../../tests/e2e/testcafe/public-showtimes.test.js#L27) | `.expect(Selector('[data-public-showtime-id]').count).eql(1)`<br>`.expect(Selector('.date-options button').nth(0).getAttribute('aria-label')).eql('Showtimes on 2037-08-01'` |
| [`Future dates cross year boundaries and keep Cinema when changing day`](../../tests/e2e/testcafe/public-showtimes.test.js#L41) | `.expect(Selector('.date-options button').nth(1).getAttribute('aria-label')).eql('Showtimes on 2038-01-01'`<br>`.expect(Selector('.date-options button').nth(1).getAttribute('aria-pressed')).eql('true');` |
| [`Grouped Hall times retain separate availability and real Showtime IDs`](../../tests/e2e/testcafe/public-showtimes.test.js#L50) | `.expect(Selector('[data-public-showtime-id]').count).eql(3)`<br>`.expect(Selector('.cinema-showtimes').count).eql(1);` |
| [`Query failure shows retry and recovers without stale links`](../../tests/e2e/testcafe/public-showtimes.test.js#L63) | `.expect(Selector('section[aria-label="Showtimes"] [role="alert"]').innerText).contains('could not be load`<br>`.expect(Selector('[data-public-showtime-id]').count).eql(0);` |
| [`Pagination and Location changes preserve Movie/date and reset Cinema/page`](../../tests/e2e/testcafe/public-showtimes.test.js#L74) | `.expect(Selector('nav[aria-label="Showtime pages"]').innerText).contains('Page 2')`<br>`.expect(Selector('nav[aria-label="Showtime pages"]').innerText).contains('Page 3')` |
| [`id — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/public-showtimes.test.js#L93) | `.expect(slot.innerText).contains(label)`<br>`.expect(slot.find('button').hasAttribute('disabled')).ok()` |

### staff-check-in.test.js (mock API / UI)

| Ca / mã | Assertion/quan sát tiêu biểu |
|---|---|
| [`A QR image previews the ticket without confirming admission`](../../tests/e2e/testcafe/staff-check-in.test.js#L57) | `.expect(Selector('#staff-qr-image').exists).ok();`<br>`await t.setFilesToUpload('#staff-qr-image', path).expect(Selector('#staff-qr').value).eql(code)` |
| [`Staff changes their password from the mobile dashboard with the current password`](../../tests/e2e/testcafe/staff-check-in.test.js#L88) | `.expect(dialog.visible).ok()`<br>`.expect(current.hasAttribute('required')).ok()` |
| [`Staff workspace keeps its routes and sign out accessible across screen sizes`](../../tests/e2e/testcafe/staff-check-in.test.js#L123) | `.expect(nav.find('a').count).eql(4)`<br>`.expect(active.innerText).eql('Overview')` |
| [`Preview, confirm 3+2, and retry a lost response using the original key`](../../tests/e2e/testcafe/staff-check-in.test.js#L168) | `.expect(Selector('h1').innerText).eql('Staff overview')`<br>`.expect(Selector('h1').innerText).eql('Ticket check-in')` |
| [`role + ' cannot open a Staff route' — tên tạo từ vòng lặp; xem dữ liệu trong file`](../../tests/e2e/testcafe/staff-check-in.test.js#L201) | `.expect(Selector('main').innerText).contains('403')`<br>`.expect(Selector('#staff-qr').exists).notOk();` |
| [`Anonymous visitors sign in with their selected-showtime return URL`](../../tests/e2e/testcafe/staff-check-in.test.js#L208) | `.expect(visit()).eql({ path: '/login', search: '?returnTo=%2Fstaff%2Fcheckin%3Fshowtime%3Dshow-1' });` |
| [`TC-3.1-19`](../../tests/e2e/testcafe/staff-check-in.test.js#L215) | `.expect(dialog.find('[role="alert"]').innerText).contains('do not match')`<br>`.expect(passwordWrites.count(() => true)).eql(0);` |

## 7. Frontend, Node, SQL, tải và phục hồi

### Vitest frontend

Chạy `rtk npm.cmd run test:frontend` từ gốc; dùng `rtk npm.cmd run test --workspace frontend -- -t "tên ca"` để lọc theo tên. Test React Testing Library kiểm tra DOM/hành vi component với fixture, không đi qua backend thật.

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`allows deselection at the limit and blocks additional seats until one is deselected`](../../frontend/tests/live-seat-selection.test.tsx#L61) | `expect(holdButton().disabled).toBe(true);`<br>`expect(seatButton("A3 available").disabled).toBe(true);` |
| [`refreshes the seat map after a conflict and allows a new selection`](../../frontend/tests/live-seat-selection.test.tsx#L77) | `expect((await screen.findByRole("alert")).textContent).toContain("Seat is no longer available.");`<br>`expect(seatButton("A1 held").disabled).toBe(true);` |
| [`locks the selection during confirmation and retries the original operation after connection loss`](../../frontend/tests/live-seat-selection.test.tsx#L95) | `expect(seatButton("Holding seats…").disabled).toBe(true);`<br>`expect(seatButton("A2 available").disabled).toBe(true);` |

### Node test và kiểm tra frontend cache

`g11-retention-slots.test.mjs` chạy với `rtk node --test tests/test-data/g11-retention-slots.test.mjs`. `check-admin-prefetch.mjs` là script kiểm tra nhiều tình huống cache/prefetch; chạy qua `rtk node tests/test-data/check-admin-prefetch.mjs` sau khi đã cài dependency. Các test này không thay thế E2E backend.

#### check-admin-prefetch.mjs

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`movie creation invalidates cached catalog pages and Overview counts`](../../tests/test-data/check-admin-prefetch.mjs#L15) | `assert.equal(store.movies(0, '').getSnapshot().data.total, 0);`<br>`assert.equal(store.movies(0, 'search').getSnapshot().data, undefined);` |
| [`prefetch and a visible reader share the same pending request`](../../tests/test-data/check-admin-prefetch.mjs#L32) | `assert.equal(resource.load(true), prefetch);`<br>`assert.equal(calls, 1);` |
| [`Movie changes reload the observed search without requiring focus or navigation`](../../tests/test-data/check-admin-prefetch.mjs#L43) | `assert.equal(search.getSnapshot().loading,true);`<br>`assert.equal(search.getSnapshot().data.total,2);` |
| [`cached data stays visible during a fresh background read`](../../tests/test-data/check-admin-prefetch.mjs#L57) | `assert.equal(resource.getSnapshot().data, 'cached');`<br>`assert.equal(resource.getSnapshot().loading, true);` |
| [`a late response cannot undo a successful status mutation`](../../tests/test-data/check-admin-prefetch.mjs#L68) | `assert.equal(resource.getSnapshot().data, 'SUSPENSE');` |
| [`leaving Admin aborts reads and late results cannot repopulate its cache`](../../tests/test-data/check-admin-prefetch.mjs#L78) | `assert.equal(signal.aborted, true);`<br>`assert.equal(resource.getSnapshot().data, undefined);` |
| [`a temporary refresh failure keeps only the last successful result and can retry`](../../tests/test-data/check-admin-prefetch.mjs#L87) | `assert.equal(resource.getSnapshot().data, 'valid');`<br>`assert.equal(resource.getSnapshot().error.message, 'offline');` |
| [`'HTTP ' + status + ' clears all Admin data including background pages'`](../../tests/test-data/check-admin-prefetch.mjs#L97) | `assert.equal(denial instanceof AdminAccessError, true);`<br>`assert.equal(denial.status, status);` |
| [`cached user pages/searches are isolated and status writes update every cached occurrence`](../../tests/test-data/check-admin-prefetch.mjs#L111) | `for (const resource of [first, search, next]) assert.equal(resource.getSnapshot().data.items[0].status, '`<br>`assert.equal(otherSession.users(0, '').getSnapshot().data, undefined);` |

#### g11-retention-slots.test.mjs

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`retain eight weekly and twelve monthly references, sharing objects across policies`](../../tests/test-data/g11-retention-slots.test.mjs#L5) | `assert.equal(Object.keys(slots.weekly).length, 8);`<br>`assert.equal(Object.keys(slots.monthly).length, 12);` |
| [`weekly and monthly boundaries follow Vietnam time with newest verified object selected`](../../tests/test-data/g11-retention-slots.test.mjs#L21) | `assert.deepEqual(retentionSlots([` |

### Node test cho runner Lab04 và chọn một test

Đây là test cho công cụ thực thi/báo cáo, không chứng minh chức năng đặt vé. Từ gốc chạy từng file bằng `rtk node --test <đường-dẫn-file>`; chúng chỉ tạo fixture ở `artifacts/` khi cần. Đọc assertion ở mã nguồn để phân biệt kiểm tra bộ lọc, trạng thái báo cáo và test chức năng.

#### lab-runtime.test.mjs

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`Surefire preserves XML names and disambiguates skipped, error and failure`](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab-runtime.test.mjs#L8) | `assert.equal(cases[0].test, 'A & B');`<br>`assert.deepEqual(cases.map(item => item.status), ['Pass', 'Fail', 'Fail', 'Skipped']);` |
| [`invalid Lab04 selections fail before launching a phase`](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab-runtime.test.mjs#L24) | `assert.equal(result.status, 1);` |

#### runner.test.mjs

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`list preserves all Lab01 IDs and warns only on workbook drift`](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/runner.test.mjs#L16) | `assert.equal(result.status, 0, result.stderr);`<br>`assert.equal(result.stderr.includes('SHA-256 differs'), mismatch);` |
| [`manual runner reaches the interactive prompt guard even on workbook drift`](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/runner.test.mjs#L26) | `assert.equal(result.stderr.includes('SHA-256 differs'), mismatch);`<br>`assert.match(result.stderr, /Manual execution requires an interactive terminal/);` |
| [`missing or invalid filters cannot launch the full suite`](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/runner.test.mjs#L32) | `assert.equal(result.status, 1);`<br>`assert.match(result.stderr, /requires a value\\|Unknown Lab01 case/);` |
| [`live procedures never pass on backend success alone or incomplete browser evidence`](../../docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/runner.test.mjs#L40) | `assert.equal(liveResult(id, [], 'Pass'), 'Blocked');`<br>`assert.equal(liveResult(id, [pass, pass], 'Pass'), 'Blocked');` |

#### run-junit-selection.test.mjs

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`relocated Lab03 classes use the Lab03 Maven project`](../../scripts/run-junit-selection.test.mjs#L8) | `assert.deepEqual(selectJava(file), { cwd: lab03, selector: 'Lab03BookingSettingsTests' });` |
| [`selected Lab03 methods resolve beside the relocated source`](../../scripts/run-junit-selection.test.mjs#L13) | `assert.deepEqual(selectJava(join(lab03, 'src/booking/tempCodeRunnerFile.java'), declaration.trim()),` |
| [`backend classes retain their Maven project`](../../scripts/run-junit-selection.test.mjs#L21) | `assert.deepEqual(selectJava(file), { cwd: backend, selector: 'Lab03BookingSettingsTests' });` |
| [`files outside test source roots are rejected`](../../scripts/run-junit-selection.test.mjs#L26) | `assert.throws(() => selectJava(join(root, 'scripts/OtherTests.java')), /Chỉ hỗ trợ/);` |

#### run-testcafe-selection.test.mjs

| Ca | Assertion/quan sát tiêu biểu |
|---|---|
| [`selects the exact account test and preserves hooks`](../../scripts/run-testcafe-selection.test.mjs#L9) | `assert.equal(result.suite, 'account');`<br>`assert.match(name, new RegExp(result.filter));` |
| [`identifies parameterized tests without selecting unrelated cases`](../../scripts/run-testcafe-selection.test.mjs#L19) | `assert.equal(result.suite, 'admin-settings');`<br>`assert.match('TC-3.12-02', new RegExp(result.filter));` |
| [`whole file uses its own runner and ambiguous selections fail closed`](../../scripts/run-testcafe-selection.test.mjs#L27) | `assert.deepEqual(select(file('account.test.js')), { suite: 'account', runner: 'run-page-recovery-e2e', fi`<br>`assert.equal(select(file('g5-live.test.js')).runner, 'run-g5-e2e');` |

### SQL alignment và runner hệ thống

`check-database-alignment.mjs` kiểm tra migration, constraint, snapshot, quyền và các chuyển trạng thái trên PostgreSQL test riêng; mỗi `check(name, action)` là một phép kiểm. Các script `check-g0-database-recovery.mjs`, `check-live-database-upgrade.mjs`, `run-g11-backup-drill.mjs`, `run-g11-recovery-http.mjs` kiểm tra restore/upgrade/backup có điều kiện môi trường; không chạy trên database phát triển hoặc Supabase live khi chưa theo runbook. Xem [database guide](../database/README.md) và [G11 traceability](../../tests/traceability/g11.md).

| Phép kiểm SQL | Điều kiểm |
|---|---|
| [`apply `](../../tests/test-data/check-database-alignment.mjs#L80) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G3 archived Movie rejects new REMOVED Showtime without Hall side effects`](../../tests/test-data/check-database-alignment.mjs#L86) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`initial settings 10/10/15/180`](../../tests/test-data/check-database-alignment.mjs#L94) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`fractional settings rejected atomically`](../../tests/test-data/check-database-alignment.mjs#L98) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`Customer cannot change settings`](../../tests/test-data/check-database-alignment.mjs#L99) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`composite foreign keys retained`](../../tests/test-data/check-database-alignment.mjs#L100) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G1 time overflow rolls back the entire Showtime creation`](../../tests/test-data/check-database-alignment.mjs#L104) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G1 settings timestamp rejects infinity`](../../tests/test-data/check-database-alignment.mjs#L110) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`captured purchase and Ticket are consistent`](../../tests/test-data/check-database-alignment.mjs#L114) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G7 partial entry, excess, final entry and immutable replay receipt`](../../tests/test-data/check-database-alignment.mjs#L115) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G7 Cinema-specific close rejects a new group while the old receipt replays`](../../tests/test-data/check-database-alignment.mjs#L140) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`partial refund blocks admissions but keeps seats BOOKED`](../../tests/test-data/check-database-alignment.mjs#L160) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`refund replay returns same request`](../../tests/test-data/check-database-alignment.mjs#L164) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`refund key conflict rejected`](../../tests/test-data/check-database-alignment.mjs#L165) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`overlapping refund seat reservation rejected`](../../tests/test-data/check-database-alignment.mjs#L166) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`approval does not release seats`](../../tests/test-data/check-database-alignment.mjs#L167) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`completion without provider proof rejected`](../../tests/test-data/check-database-alignment.mjs#L171) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`unblocked group enters once`](../../tests/test-data/check-database-alignment.mjs#L173) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`no new refund after first admission`](../../tests/test-data/check-database-alignment.mjs#L179) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`zero available due to block is awaiting refund`](../../tests/test-data/check-database-alignment.mjs#L180) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`uncertain refund keeps rights blocked`](../../tests/test-data/check-database-alignment.mjs#L185) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`empty safe-closure evidence rejected`](../../tests/test-data/check-database-alignment.mjs#L189) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`verified completion releases exactly refunded seats`](../../tests/test-data/check-database-alignment.mjs#L192) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`refund completion replay does not release new owner`](../../tests/test-data/check-database-alignment.mjs#L203) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`counter creation denied without Cinema assignment`](../../tests/test-data/check-database-alignment.mjs#L207) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`counter cash uses separate receipt, no fake payment`](../../tests/test-data/check-database-alignment.mjs#L210) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G9 disjoint refunds allocate exactly the captured provider minor units`](../../tests/test-data/check-database-alignment.mjs#L215) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`G8 Counter cash and audit cannot commit partial completion`](../../tests/test-data/check-database-alignment.mjs#L229) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`Admin profile mutation rejected`](../../tests/test-data/check-database-alignment.mjs#L245) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`Admin password-reset token rejected`](../../tests/test-data/check-database-alignment.mjs#L246) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`Customer password-reset token permitted`](../../tests/test-data/check-database-alignment.mjs#L248) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`old snapshots unchanged after config update`](../../tests/test-data/check-database-alignment.mjs#L250) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`setting version stale update rejected`](../../tests/test-data/check-database-alignment.mjs#L257) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`BM22 allocates trusted provider date, not receipt date`](../../tests/test-data/check-database-alignment.mjs#L265) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`test sources excluded from actual report allocations`](../../tests/test-data/check-database-alignment.mjs#L269) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`actual popularity counts accepted people and excludes test admissions`](../../tests/test-data/check-database-alignment.mjs#L273) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`BM23 missing required inputs cannot close`](../../tests/test-data/check-database-alignment.mjs#L282) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`one explicit zero does not fill missing costs`](../../tests/test-data/check-database-alignment.mjs#L285) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`BM22 final snapshot has source totals`](../../tests/test-data/check-database-alignment.mjs#L289) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`closed snapshot mutation rejected`](../../tests/test-data/check-database-alignment.mjs#L290) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`complete explicit-zero BM23 can close`](../../tests/test-data/check-database-alignment.mjs#L291) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`closed-month external revision posts next-open adjustment once`](../../tests/test-data/check-database-alignment.mjs#L292) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`cash collection and sandbox card keep their source scopes`](../../tests/test-data/check-database-alignment.mjs#L298) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`completed refunds use their own BM22 date and the original BM23 screening month`](../../tests/test-data/check-database-alignment.mjs#L323) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`concessions lock at payment and refund only with the last seats`](../../tests/test-data/check-database-alignment.mjs#L352) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`retention migration baseline does not invent inactivity`](../../tests/test-data/check-database-alignment.mjs#L393) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`intentional access increments retention version`](../../tests/test-data/check-database-alignment.mjs#L394) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`new backend tables all have RLS`](../../tests/test-data/check-database-alignment.mjs#L399) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`old check-in overload cannot bypass refund rights`](../../tests/test-data/check-database-alignment.mjs#L401) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`closed report period cannot reopen`](../../tests/test-data/check-database-alignment.mjs#L402) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`configured 12-seat purchase and 12-person admission pass`](../../tests/test-data/check-database-alignment.mjs#L404) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`new refund past captured 60-minute cutoff is denied`](../../tests/test-data/check-database-alignment.mjs#L417) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`Admin rejection restores only blocked rights without resale`](../../tests/test-data/check-database-alignment.mjs#L420) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`full refund preserves zero actual admissions and is REFUNDED, not USED`](../../tests/test-data/check-database-alignment.mjs#L428) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`system completion audit does not impersonate approving Admin`](../../tests/test-data/check-database-alignment.mjs#L440) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`late provider collection keeps original date and posts at next-open month start`](../../tests/test-data/check-database-alignment.mjs#L446) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`outstanding reversal prevents unsafe block removal`](../../tests/test-data/check-database-alignment.mjs#L460) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`safe failure restores same QR rights, never makes seats available`](../../tests/test-data/check-database-alignment.mjs#L462) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`current_db.sql runs independently on an empty database`](../../tests/test-data/check-database-alignment.mjs#L472) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |
| [`populated V1+V2 upgrades preserve historic rules and revoke Admin reset`](../../tests/test-data/check-database-alignment.mjs#L480) | Kiểm tra SQL/constraint theo tên; `assert` hoặc `rejects` trong callback quyết định Pass. |

| Runner | Mục đích / giới hạn |
|---|---|
| [check-g0-database-recovery.mjs](../../tests/test-data/check-g0-database-recovery.mjs) | Backup → migration → restore → rollback; đối chiếu fingerprint và transaction. |
| [check-live-database-upgrade.mjs](../../tests/test-data/check-live-database-upgrade.mjs) | Đối chiếu schema/trigger/dữ liệu sau upgrade live đã được thiết kế kiểm soát. |
| [run-g11-backup-drill.mjs](../../tests/test-data/run-g11-backup-drill.mjs) | Diễn tập backup, kiểm tra bản sao, restore, archive và truy xuất. |
| [run-g11-recovery-http.mjs](../../tests/test-data/run-g11-recovery-http.mjs) | HTTP sau restore: đọc được, write bị chặn khi recovery read-only. |
| [run-g3-checks.mjs](../../tests/test-data/run-g3-checks.mjs) | G3 Catalog/Venue với dữ liệu và database test riêng. |
| [run-g4-checks.mjs](../../tests/test-data/run-g4-checks.mjs) | G4 Scheduling và constraint thời gian/ghế. |
| [run-g5-checks.mjs](../../tests/test-data/run-g5-checks.mjs) | G5 Booking, giữ ghế và race. |
| [run-g6-checks.mjs](../../tests/test-data/run-g6-checks.mjs) | G6 Payment/Refund/Ticket/Counter. |
| [run-g11-booking-load.mjs](../../tests/test-data/run-g11-booking-load.mjs) | Tạo fixture tải và đo seat availability; `--k6` chọn k6. |

### Tải k6

Chạy `rtk npm.cmd run test:load:seats` từ gốc khi có k6 và môi trường test cô lập. Runner mặc định 50 phiên và có thể nhận `-- --count 500`. Kịch bản [seat-availability.js](../../tests/load/seat-availability.js) đo HTTP duration p50/p95/p99 và kiểm tra trạng thái/tồn kho; report ở `artifacts/g11-load-k6/`. Chỉ kết luận mục tiêu p95 ≤ 2 giây khi có số đo của môi trường và workload cụ thể; không suy từ việc file k6 tồn tại.

## 8. 320 test case đặc tả của ứng dụng

22 file trong `tests/test-cases/` chứa **320 ID đặc tả** ở snapshot này. Bảng giữ nguyên tình huống và expected gốc để không làm lệch tiêu chí; cột "Trạng thái" là **đặc tả, chưa chạy lại trong lượt soạn hướng dẫn**, không phủ nhận kết quả lịch sử ở báo cáo khác. Để biết kết quả từng lớp, mở bảng [traceability](../../tests/traceability/README.md) và bằng chứng của đúng run ID. Với ca chưa có lệnh tự động: đọc điều kiện trước trong file nguồn, chuẩn bị dữ liệu trên môi trường test cô lập, thực hiện thao tác ở cột tình huống, đối chiếu kết quả thực tế với expected, rồi lưu bằng chứng và ghi Pass/Fail/Blocked/Not Run. Nếu file chỉ nêu acceptance mà thiếu thao tác cụ thể, cần bổ sung kịch bản trước khi kết luận Pass.

### admin-dashboard (10 ca)

Overview Admin: số liệu, bộ lọc kỳ, lỗi tải và quyền truy cập.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`ADM-01`](../../tests/test-cases/admin-dashboard.md#L21) | ID-02/04 | Only ADMIN sees header dashboard entry; following it opens the overview | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-02`](../../tests/test-cases/admin-dashboard.md#L22) | ID-04 | Anonymous direct visit redirects to login with safe admin return destination and does not request reports | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-03`](../../tests/test-cases/admin-dashboard.md#L23) | ID-04 | CUSTOMER and CINEMA_STAFF receive 403 at both admin URLs; report component never mounts | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-04`](../../tests/test-cases/admin-dashboard.md#L24) | ID-04 | Real report API returns 401 to anonymous and 403 to CUSTOMER/CINEMA_STAFF without invoking reporting | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-05`](../../tests/test-cases/admin-dashboard.md#L25) | ID-04 | ADMIN can read the uncached report; default period is 30 days; unsupported periods are rejected | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-06`](../../tests/test-cases/admin-dashboard.md#L26) | ID-04 | Report handles Vietnam midnight/month boundary and compares the immediately preceding equal-length period | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-07`](../../tests/test-cases/admin-dashboard.md#L27) | ID-04 | Confirmed purchased seats aggregate across Showtimes of the same Movie; recent status/currency are preserved | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-08`](../../tests/test-cases/admin-dashboard.md#L28) | ID-04 | Daily/Weekly selection, recent booking search, period request and mobile navigation work. On short desktop and mobile viewports, the sidebar scrolls to Showtimes, Sign out remains reachable and a successful sign-out opens login. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-09`](../../tests/test-cases/admin-dashboard.md#L29) | ID-04 | API 401/403 does not display report content; API unavailable offers working retry without sample data | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-10`](../../tests/test-cases/admin-dashboard.md#L30) | ID-04 | Empty database returns empty series/rankings, zero totals and clear empty states | Đặc tả; chưa chạy lại trong lượt soạn |

### admin-management (13 ca)

Quản lý Users, Staff và Booking từ workspace Admin.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`ADM-M01`](../../tests/test-cases/admin-management.md#L13) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Original sidebar groups/brand/footer remain; Overview is default; Movie/User/Booking are child routes; old section anchors are removed; navigation preserves the sidebar node and document without additional session checks; a render failure still recovers through client navigation | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M02`](../../tests/test-cases/admin-management.md#L14) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | User list shows all roles/statuses through server pages; search filters name/email, including beyond first page | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M03`](../../tests/test-cases/admin-management.md#L15) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Update to SUSPENSE is CSRF protected and persists on the same account; repeated status is a no-op | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M04`](../../tests/test-cases/admin-management.md#L16) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Suspended accounts cannot use password or Google login, current sessions fail on next request; restoring ACTIVE requires a fresh login | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M05`](../../tests/test-cases/admin-management.md#L17) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Admin cannot update their own status or activate an unverified Customer; unknown account, invalid status and pending verification fail without writes | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M06`](../../tests/test-cases/admin-management.md#L18) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Anonymous and Customer/Staff cannot list or update; missing CSRF fails; 401/403 removes browser content | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M07`](../../tests/test-cases/admin-management.md#L19) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Booking list includes old and unconfirmed/cancelled records, preserves original currency/amount, supports all pages; no cancellation control exists | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M08`](../../tests/test-cases/admin-management.md#L20) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Lists handle empty responses, errors/retry, status-write failure without fake success, and mobile navigation | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M09`](../../tests/test-cases/admin-management.md#L21) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Authorized Admin preloads default sections only; a cached User list renders while a simulated 2.5-second refresh is pending; prefetch and the visible reader share in-flight requests | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M10`](../../tests/test-cases/admin-management.md#L22) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Late reads cannot undo successful status changes; page/search keys are isolated; leaving Admin and 401/403 clear cached data, and another Admin visit starts with an empty store | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M11`](../../tests/test-cases/admin-management.md#L23) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | A transient background refresh failure retains the last successful result with an explicit retry notice; retry can replace it with fresh data | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M12`](../../tests/test-cases/admin-management.md#L24) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Only a signed-in Admin with CSRF can create Staff. Two concurrent submissions of the same email create one active Staff account, even when the request supplies an Admin role. Staff can sign in and receives no Cinema assignment until authorized separately. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ADM-M13`](../../tests/test-cases/admin-management.md#L25) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Add Staff retains inputs after an email conflict, refreshes the list after success and shows Assign Cinema for the new account. | Đặc tả; chưa chạy lại trong lượt soạn |

### admin-movies (12 ca)

Tạo/sửa/archived Movie, poster, validation và UI Admin.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`CAT-A01`](../../tests/test-cases/admin-movies.md#L7) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Movie opens its child route while preserving the sidebar and browser document | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A02`](../../tests/test-cases/admin-movies.md#L8) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Valid form creates one ACTIVE Movie with supplied details and genre links; list and Overview refresh | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A03`](../../tests/test-cases/admin-movies.md#L9) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Missing fields, nonpositive/fractional duration, bad slug and non-HTTP(S) poster are rejected without a Movie | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A04`](../../tests/test-cases/admin-movies.md#L10) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Duplicate slug rejects another Movie; form retains inputs and permits correction | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A05`](../../tests/test-cases/admin-movies.md#L11) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Anonymous/Customer/Staff cannot list/create; ADMIN mutation needs CSRF | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A06`](../../tests/test-cases/admin-movies.md#L12) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Existing genres are reused and new links commit with the Movie | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A07`](../../tests/test-cases/admin-movies.md#L13) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | List supports both states and bounded server search/pages; Cancel/mobile navigation makes no creation request | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A08`](../../tests/test-cases/admin-movies.md#L14) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Creation invalidates cached catalog pages and Overview counts, with existing protection against late reads | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A09`](../../tests/test-cases/admin-movies.md#L15) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | ADMIN/CSRF upload returns a public Supabase poster URL; anonymous/Customer/Staff and missing CSRF cannot upload | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A10`](../../tests/test-cases/admin-movies.md#L16) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Empty, oversized, unsupported and MIME-spoofed uploads do not reach Storage; provider failure is sanitized and not retried automatically | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A11`](../../tests/test-cases/admin-movies.md#L17) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Add movie has all borders visible; poster URL/upload/preview are on the right on desktop and stack without clipping on mobile | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-A12`](../../tests/test-cases/admin-movies.md#L18) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Successful upload fills the URL, displays the image and saves that URL with the Movie; failure retains fields/previous poster and allows retry | Đặc tả; chưa chạy lại trong lượt soạn |

### backup-and-long-term-retention (20 ca)

Backup, restore, lưu trữ giao dịch dài hạn và kiểm tra RPO/RTO; nhiều ca là mục tiêu vận hành.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`BTR-01`](../../tests/test-cases/backup-and-long-term-retention.md#L7) | Both activity/access timestamps approach their one-calendar-year anniversaries. | Exactly one year is ineligible; only strictly later with all other conditions passes. Vietnam local calendar-year arithmetic, including documented leap-day handling, not fixed 365 days. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-02`](../../tests/test-cases/backup-and-long-term-retention.md#L8) | Old concluded purchase was deliberately viewed/exported recently; repeat using automated aggregate/backup/maintenance reads. | Intentional detail access/export postpones eligibility; automated operations and index listing do not. Authorized user detail export records access. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-03`](../../tests/test-cases/backup-and-long-term-retention.md#L9) | Old purchase has missing access history, future Showtime, active hold/attempt or uncertain refund/reversal. | Exclude each group; missing evidence is not fabricated non-access. Active rights/unresolved evidence stay recoverable in primary workflows. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-04`](../../tests/test-cases/backup-and-long-term-retention.md#L10) | Detail retrieval or business update races transfer's final removal. | Recheck source version/timestamps consistently; changed group is not removed under stale eligibility. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-05`](../../tests/test-cases/backup-and-long-term-retention.md#L11) | Export a completed group with partial refunds/check-ins, quotes/captured settings and source references. | Package preserves full dependent facts, original IDs/snapshots/audit; master and historical reference meanings stay valid. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-06`](../../tests/test-cases/backup-and-long-term-retention.md#L12) | Missing child/snapshot, truncated upload, bad integrity check or unavailable recovery key. | Fail verification, retain original primary details, expose error; no success/index state that hides missing data. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-07`](../../tests/test-cases/backup-and-long-term-retention.md#L13) | Package is readable but isolated restoration fails; then repeat a verified successful transfer. | Readability alone never permits removal. Remove eligible primary details only after verified complete restore; preserve dependency-safe index/reference resolution. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-08`](../../tests/test-cases/backup-and-long-term-retention.md#L14) | Crash/retry at upload, verification, index publication and removal boundaries. | Recover one source identity/transfer without duplication, lost sole copy, dangling FK or stale-state deletion. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-09`](../../tests/test-cases/backup-and-long-term-retention.md#L15) | Admin searches all dates after transfer; Customer/Staff attempts index/detail infrastructure access. | Admin finds archived source/status and can request details; authorization prevents unrelated Customer/Staff data or storage access. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-10`](../../tests/test-cases/backup-and-long-term-retention.md#L16) | Operator fulfills indexed Admin request, then inspect Ticket/seat/report data. | Read-only details within 24 hours from recorded request; actor/time/result audited. No new Ticket/QR, admissions, seat release or changed closed snapshot. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-11`](../../tests/test-cases/backup-and-long-term-retention.md#L17) | Weekly scheduler succeeds; monthly slot references verified weekly copy; daily job absent. | Full weekly backup with consistent cutoff/inventory; 8 weekly/12 monthly retained. No unapproved daily requirement; recovery gap target ≤7 days. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-12`](../../tests/test-cases/backup-and-long-term-retention.md#L18) | Replacement backup fails or is corrupt while old copies reach rotation threshold. | Preserve last recoverable copies/chain, alert operator, record gap; do not rotate merely on schedule or count an unverified copy. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-13`](../../tests/test-cases/backup-and-long-term-retention.md#L19) | Weekly/monthly references share a physical copy; one retention slot expires. | Keep physical data while any retention reference needs it; archive packages never expire with backup slots. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-14`](../../tests/test-cases/backup-and-long-term-retention.md#L20) | Archive exceeds one year and backup retention windows; run lifecycle job. | Long-term packages remain indefinitely in project scope; no automatic permanent deletion or 30-day purge. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-15`](../../tests/test-cases/backup-and-long-term-retention.md#L21) | Recover database index from older cutoff with newer archive inventory/packages present. | Reconcile manifests/IDs safely; every referenced package resolves, no missing only copy or duplicated transaction. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-16`](../../tests/test-cases/backup-and-long-term-retention.md#L22) | Recover original QR ciphertext and required versioned keys/assets/config through separate secured mechanism. | Original history remains interpretable; no plaintext key/credential disclosure. Missing keys fail readiness instead of claiming recovery. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-17`](../../tests/test-cases/backup-and-long-term-retention.md#L23) | Declare isolated recovery incident with timed cutoff and recovery steps. | Measure RPO gap ≤7 days and RTO through validated usable service ≤24h; store dataset/build/schema/inventory/check evidence. Do not infer pass from file download. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-18`](../../tests/test-cases/backup-and-long-term-retention.md#L24) | Provider captured/refunded or Staff admitted a group after restored backup cutoff; replay evidence, then repeat with missing evidence. | Reconcile original operation identity and safe seat/admission/refund rights before affected writes resume; no duplicate charge/refund/Ticket/admission, resurrected used QR or fabricated resolution. Missing evidence remains an explicit recovery gap with affected writes blocked. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-19`](../../tests/test-cases/backup-and-long-term-retention.md#L25) | Restore after archive and closed reports exist; retrieve historical Movie/Hall/seat relationships. | Original immutable snapshots and reference meanings preserved; catalog archive distinct from transaction archive, no deleted master/cascade loss. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BTR-20`](../../tests/test-cases/backup-and-long-term-retention.md#L26) | Application Admin tries to rotate/delete backup or restore live DB; designated operator runs isolated drill. | App role grants no infrastructure authority. Isolated drill sends no live payments/mail and overwrites no production target; audit records operation and evidence. | Đặc tả; chưa chạy lại trong lượt soạn |

### booking-scheduling-settings (16 ca)

Cấu hình seat limit/hold/buffer/refund và snapshot áp dụng cho Booking/Showtime.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`CFG-01`](../../tests/test-cases/booking-scheduling-settings.md#L13) | Initialize configuration for the first time. | One applicable system-wide configuration has values 10/10/15; initializing does not rewrite existing records. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-02`](../../tests/test-cases/booking-scheduling-settings.md#L14) | Admin changes settings; read them from workflows for two Cinemas. | Both use the same updated system-wide settings for newly created records; Cinema check-in offsets remain separate. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-03`](../../tests/test-cases/booking-scheduling-settings.md#L15) | Anonymous, Customer or Staff attempts a settings mutation; Admin submits without CSRF. | Server rejects the mutation; configuration and its audit remain unchanged. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-04`](../../tests/test-cases/booking-scheduling-settings.md#L16) | Submit a missing, zero or negative value for any setting. | Whole update is rejected, including otherwise valid fields; no partial configuration is published. D09 additionally rejects fractions/unrepresentable values; no approved business ceiling. See SRH-01-03. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-05`](../../tests/test-cases/booking-scheduling-settings.md#L17) | Create Booking A at 10:00 with a captured 10-minute hold. At 10:01 Admin changes hold to 5 minutes; create Booking B at 10:02. | A expires at 10:10, B at 10:07. Reading A or running expiry uses its captured deadline. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-06`](../../tests/test-cases/booking-scheduling-settings.md#L18) | Change duration, then reload Booking A or retry payment after a FAILED attempt before its deadline. | Same Booking, seats, captured limit/duration and original deadline; no extension or shortening. FAILED does not immediately release seats. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-07`](../../tests/test-cases/booking-scheduling-settings.md#L19) | Confirm a 10-seat Booking under limit 10, then lower the global limit to 4. | Existing Booking retains its purchased seats/limit; a new 5-seat hold is rejected atomically. Tickets preserve all 10 purchased admissions. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-08`](../../tests/test-cases/booking-scheduling-settings.md#L20) | Start selection under limit 10; lower limit to 4 before the server creates the hold; submit 5 seats. | Server enforces the configuration applicable at creation, rejects all 5 and creates no partial hold. UI refreshes the applicable limit. Browser preview is not authoritative. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-09`](../../tests/test-cases/booking-scheduling-settings.md#L21) | Raise limit to a valid fixture above 10, e.g. 12; create a 12-seat Booking after the change. | No obsolete fixed-10 application/SQL/check-in constraint rejects the valid purchase. Configuration validity follows the accepted positive-integer domain in ADR 0016. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-10`](../../tests/test-cases/booking-scheduling-settings.md#L22) | Select the applicable maximum in the UI, then remove one seat and choose another. | Additional selection is prevented at the limit; deselection remains available; displayed count/limit match the server-supplied policy. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-11`](../../tests/test-cases/booking-scheduling-settings.md#L23) | Create a 19:00, 120-minute Showtime A with buffer 15; update buffer to 7. Test a following Showtime at 21:14 and 21:15 in A's Hall. | A retains its buffer; 21:14 conflicts, 21:15 is permitted if no other conflict exists. New Showtimes capture 7. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-12`](../../tests/test-cases/booking-scheduling-settings.md#L24) | After the buffer update, edit an existing Showtime's allowed fields/time. | Existing Showtime keeps its captured buffer; the edited schedule is validated using that buffer and all mutation restrictions. It does not silently capture the latest configuration. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-13`](../../tests/test-cases/booking-scheduling-settings.md#L25) | Create a Showtime under buffer 7 after the update, with duration 120 and start 19:00; test following starts 21:06/21:07 in its Hall. | 21:06 conflicts, 21:07 meets that Showtime's retained buffer, subject to other conflicts. Other Halls remain independent. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-14`](../../tests/test-cases/booking-scheduling-settings.md#L26) | Synchronize a settings update with Booking/Showtime creation. | Each new record uses one coherent applicable configuration version; no mixture of old/new fields or later retroactive changes. Persisted values identify which configuration was applied. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-15`](../../tests/test-cases/booking-scheduling-settings.md#L27) | Backfill a test database containing records created under fixed 10/10/15 rules while the new current configuration has different values. | Historical records retain 10/10/15 semantics, original deadlines and relationships. Migration does not assign the new current values to them. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CFG-16`](../../tests/test-cases/booking-scheduling-settings.md#L28) | Lower global maximum after a Ticket is issued, then admit groups using that Ticket. | Remaining admissions follow purchased-seat count minus admitted count, independent of the newer maximum. Existing idempotency, concurrency and Cinema-window rules still apply. | Đặc tả; chưa chạy lại trong lượt soạn |

### counter-bookings (16 ca)

Bán tại quầy theo Cinema, tiền mặt/chuyển khoản, in Ticket và check-in riêng.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`CTR-01`](../../tests/test-cases/counter-bookings.md#L9) | Staff A creates a counter hold for a buyer without a Customer account, with name/contact details. | Record buyer/channel/actor/Cinema separately; create no fake/shared Customer or Staff-owned Customer purchase. No Ticket or admission before valid payment. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-02`](../../tests/test-cases/counter-bookings.md#L10) | Anonymous/Customer/Admin or unassigned Staff tries a counter sale; authorized Staff omits CSRF. | Server rejects the unauthorized mutation; no hold, cash receipt or Ticket. Admin role alone does not grant Staff counter-sale rights. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-03`](../../tests/test-cases/counter-bookings.md#L11) | Staff A selects a Showtime of Cinema B or sends Staff B's identity/Cinema in the payload. | Server derives actor from authentication and checks the assigned Cinema; forged fields cannot authorize another Cinema or Staff actor. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-04`](../../tests/test-cases/counter-bookings.md#L12) | Create separate Counter Bookings at 18:29:59, 18:30:00, 19:05, 19:15:00 and just after 19:15. | Before opening/after closing are rejected; opening, post-start inside the window and exact closing are allowed if all other creation conditions pass. Server time is authoritative. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-05`](../../tests/test-cases/counter-bookings.md#L13) | A different Cinema has different offsets; try outside its window, or a DRAFT/REMOVED Showtime. | Use that Cinema's own window; invalid status/out-of-window creation is rejected. No fixed 30/15 fallback. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-06`](../../tests/test-cases/counter-bookings.md#L14) | Race an online request and counter request for the same AVAILABLE seat. | Exactly one acquires it; loser receives conflict. A multi-seat request with one conflicting seat acquires none. HELD/BOOKED seats cannot be taken because a buyer has not arrived. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-07`](../../tests/test-cases/counter-bookings.md#L15) | Staff confirms actual cash collected for a valid hold; repeat after a lost response. | Exactly one auditable cash receipt, one confirmed Booking, its seats BOOKED and one Ticket/QR. Actor/amount/time/Booking agree. No fabricated provider event or duplicate receipt. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-08`](../../tests/test-cases/counter-bookings.md#L16) | Select bank transfer; Staff sends a success flag while provider is PENDING/FAILED, then provide a verified SUCCESS. | Browser/Staff flag does not confirm transfer. Use the electronic Payment rules; only valid authoritative success and fulfilment conditions permit consistent confirmation/issuance. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-09`](../../tests/test-cases/counter-bookings.md#L17) | Request max+1 seats, duplicate/foreign seats, missing buyer details, or alter the browser price. | Server validates the recorded buyer data and applicable limit/hierarchy; rejects invalid hold data atomically and derives price from Showtime. UI still allows deselection at the limit. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-10`](../../tests/test-cases/counter-bookings.md#L18) | Create a hold, update settings, reload/retry; stop before payment or let hold expire. | Captured limit/duration/deadline follow ADR 0008. Explicit stop/expiry release the unpaid hold under normal rules; no Ticket. Received money needing resolution stays auditable rather than being silently discarded. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-11`](../../tests/test-cases/counter-bookings.md#L19) | Print a paid Counter Ticket; simulate print failure and reprint. | Same Ticket ID, QR, seats, quantity, Booking, price, buyer details/walk-in designation and screening data. No second charge/Ticket or admission increment. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-12`](../../tests/test-cases/counter-bookings.md#L20) | Staff B or Customer accesses/prints/reprints Cinema A's counter Ticket by guessed ID. | Backend denies access; counter-print permission does not expose another Cinema's Ticket or Customer My Tickets. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-13`](../../tests/test-cases/counter-bookings.md#L21) | After valid payment and printing, Staff A confirms the entire present group without rescanning the QR; retry the request. | Printing alone leaves admitted count zero. A separate valid confirmation admits the purchased group exactly once, writes audit and marks Ticket USED when all admissions are consumed. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-14`](../../tests/test-cases/counter-bookings.md#L22) | Try direct admission before payment, for a wrong Showtime, with a changed request payload/key, or concurrently from two requests. | Existing authoritative admission/idempotency rules apply; no unpaid admission, payload substitution or overcount. No check-in bypass because Staff created the Ticket. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-15`](../../tests/test-cases/counter-bookings.md#L23) | A counter hold was created within the window; attempt admission using a valid paid Ticket just after closing. | Recheck server time; reject admission without consuming people. Hold/payment/printing does not extend the window. Preserve valid purchase/Ticket and any necessary resolution instead of inventing admission. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CTR-16`](../../tests/test-cases/counter-bookings.md#L24) | Admin reassigns Staff A to Cinema B, then Staff A starts a new sale or prints in Cinema A. | Enforce current assignment; old Cinema A is not authorized by prior sales. Previously recorded Staff/Cinema sale/receipt/audit data is unchanged. Unrelated Admin privileges are not granted. | Đặc tả; chưa chạy lại trong lượt soạn |

### customer-account (14 ca)

Hồ sơ Customer, Ticket, QR và quyền xem theo chủ sở hữu.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`ACC-01`](../../tests/test-cases/customer-account.md#L10) | ID-02/05 | User icon opens `/account`; anonymous access returns to login | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-02`](../../tests/test-cases/customer-account.md#L11) | ID-05 | Customer edits name/phone; trimmed fields persist; verified email remains read-only | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-03`](../../tests/test-cases/customer-account.md#L12) | ID-04/05 | Only active authenticated Customer edits their own name/phone; Admin/Staff direct mutations, invalid fields, suspended accounts, missing CSRF and unauthenticated requests cannot change profile; role/email stay unchanged | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-04`](../../tests/test-cases/customer-account.md#L13) | ID-02/05 | Saving refreshes current session version; same Customer ID/email/provider links preserved | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-05`](../../tests/test-cases/customer-account.md#L14) | TCK-01/02 | Only principal's confirmed Booking tickets returned; no ID selection from client | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-06`](../../tests/test-cases/customer-account.md#L15) | TCK-01/03 | Partial QR uses authoritative E=N-A-R-B; pending blocks with E=0 show awaiting refund rather than USED, full refund is distinguished from real usage, and ordinary expired/USED labels remain accurate | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-07`](../../tests/test-cases/customer-account.md#L16) | TCK-02 | Upcoming/open-window Tickets remain visible regardless of purchase age; after check-in closes, history includes through Showtime start+30×24h inclusive, then omits without deletion. ADR 0016 replaces issuance-date filtering; G7 alignment pending | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-08`](../../tests/test-cases/customer-account.md#L17) | TCK-03 | Closing instant inclusive; after closing expired using Cinema-specific configuration/server time | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-09`](../../tests/test-cases/customer-account.md#L18) | TCK-01 | QR recovery preserves original token; missing/wrong key, changed ciphertext or hash do not expose a QR | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-10`](../../tests/test-cases/customer-account.md#L19) | ID-05/TCK-02 | Profile/ticket layout fits mobile; All/Upcoming/Used & expired filters select matching cards | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-11`](../../tests/test-cases/customer-account.md#L20) | ID-02/04/05 | Admin/Staff menus have no Edit profile action; Admin retains authorized dashboard navigation, Staff dashboard follows its separate G8 implementation status. Customer retains account navigation/editing | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-12`](../../tests/test-cases/customer-account.md#L21) | ID-02/05 | Admin/Staff direct account navigation offers no editable profile form or Customer tickets/requests; identity/workspace menu still closes after navigation, outside click, leaving focus and Escape, and fits mobile | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-13`](../../tests/test-cases/customer-account.md#L22) | ID-02/04 | Clicking profile while the session lookup is pending cannot open login; after a valid Identity response, Admin/Staff get the role dropdown | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ACC-14`](../../tests/test-cases/customer-account.md#L23) | ID-02 | Identity errors or malformed responses offer retry without login navigation; confirmed 401 makes the icon a sign-in link; successful logout clears the role menu and opens login | Đặc tả; chưa chạy lại trong lượt soạn |

### customer-refunds (12 ca)

Yêu cầu hoàn, Admin duyệt/từ chối, chuyển tiền và thu hồi quyền.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`REF-01`](../../tests/test-cases/customer-refunds.md#L16) | Customer submits a full refund request for their own eligible five-seat Booking with a reason. | Request is recorded for Admin review; no automatic approval or completed refund is reported. Purchase/payment/Ticket history remains. Submission alone does not make seats AVAILABLE. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-02`](../../tests/test-cases/customer-refunds.md#L17) | Customer requests a refund for two distinct seats from the five-seat purchase. Repeat with a one-seat Booking. | Eligible subset is a partial request. A one-seat Booking only supports a full request; invalid/duplicate/out-of-Booking seat IDs are rejected without reserving money. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-03`](../../tests/test-cases/customer-refunds.md#L18) | Another Customer submits for the fixture Booking, or anonymous/Staff caller submits or reviews; an authorized mutation omits CSRF. | Backend denies unauthorized operations without changing request, funds, Booking, Ticket or seats. Customer may not approve their own request by supplying a role/decision. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-04`](../../tests/test-cases/customer-refunds.md#L19) | New request concerns an unpaid/unverified payment, a Booking with A>0, fails cutoff, or client forges payment/QR/time/amount. | Backend rejects ineligible new requests without refund command/budget reservation. A request already recorded validly before first admission is not newly rejected solely for later A>0 under D06. D09 cutoff/version is specified in ADR 0016 and SRH-05-10/17-18. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-05`](../../tests/test-cases/customer-refunds.md#L20) | Admin opens an eligible Customer request, approves it with a reason, then the provider has no verified final result. | Revalidation and approval are auditable, with request/decision references, actor and time. UI reports approved/processing/uncertain as appropriate, not completed. Exact persisted enum names are G9 design. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-06`](../../tests/test-cases/customer-refunds.md#L21) | Admin rejects a pending Customer request with a reason. | Decision is auditable; no provider refund is sent. Reservations and blocks owned by the rejected request are removed consistently without changing unrelated requests or original purchase history. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-07`](../../tests/test-cases/customer-refunds.md#L22) | Admin tries to initiate cancellation/refund of a confirmed Booking with no Customer-originated request. | No arbitrary Admin cancellation/refund permission exists. The attempt does not modify the purchase or initiate a refund. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-08`](../../tests/test-cases/customer-refunds.md#L23) | With captured amount 500 and a completed refund of 100, one pending request reserves 150. Submit another request for 251, zero or a negative amount; synchronize competing requests over the remaining 250. | Budget checks use captured minus completed minus reserved funds and server-calculated amounts. Invalid/excess requests are rejected; concurrent successful reservations never exceed available funds. Currency matches the authoritative capture/quote model. Values are fixtures. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-09`](../../tests/test-cases/customer-refunds.md#L24) | Repeat submission/approval/provider callback for the same operation, including after a lost response; race two Admin approvals. | One business effect per operation, no duplicate refund command or completed refund. Payload/key conflicts cannot change the original operation. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-10`](../../tests/test-cases/customer-refunds.md#L25) | Provider returns pending/unknown/error or a forged/mismatched completion, followed later by a verified final result. | No premature completion or blind duplicate refund command. Keep BOOKED/block/reserved budget during uncertainty. Verify reference/amount/currency/authenticity; after approval plus verified success commit completion, affected Ticket-right revocation and exact seat release consistently under D05. D06 still governs detailed admission eligibility/model. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-11`](../../tests/test-cases/customer-refunds.md#L26) | A late successful payment cannot acquire its seats and requires a Payment reversal, without any Customer request or UC-18 Admin approval. | Existing Payment reconciliation initiates/tracks the required resolution independently; D02's Admin-review requirement does not block it. No Ticket or duplicate payment/refund effect is invented. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REF-12`](../../tests/test-cases/customer-refunds.md#L27) | Inspect UI/API/history through submission, approval/rejection and verified completion; compare original purchase and audit records. | Distinguish request, decision, processing/uncertainty and completion. Preserve original purchase/payment/Ticket meaning and audit. No direct “cancel confirmed Ticket” shortcut or implied email-delivery success. | Đặc tả; chưa chạy lại trong lượt soạn |

### email-change (12 ca)

Đổi email cùng Customer ID với challenge, resend và biên thời gian.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`ECH-01`](../../tests/test-cases/email-change.md#L11) | Active verified Customer requests unused target email | Six-digit code sent to target only; purpose/principal/target-bound hash, expiry +10 min, five wrong attempts; old verified email remains active | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-02`](../../tests/test-cases/email-change.md#L12) | Anonymous/Admin/Staff/suspended/unverified Customer, missing CSRF, forged principal | Deny without challenge/email/profile/ownership changes | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-03`](../../tests/test-cases/email-change.md#L13) | Wrong code then fifth wrong attempt; expired code just before/equal/after deadline | Wrong attempts bounded and persisted; fifth exhausts; equality/after expiry rejects; no email replacement | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-04`](../../tests/test-cases/email-change.md#L14) | Resend at 59 seconds then at 60 seconds | First rejected, second issues fresh code/expiry/five-attempt allowance; old code invalid; old verified email remains active | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-05`](../../tests/test-cases/email-change.md#L15) | Mail delivery/dispatch fails for request or resend | No sent-success claim; no replacement of active email; previous usable challenge not invalidated by failed resend | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-06`](../../tests/test-cases/email-change.md#L16) | Confirm valid target code | One-time atomic replacement; Customer ID, Google provider subject/link, Bookings/Tickets unchanged | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-07`](../../tests/test-cases/email-change.md#L17) | Use registration/reset code, another Customer's challenge, altered target, or consumed code | Reject purpose/principal/target mismatch or reuse; no changes | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-08`](../../tests/test-cases/email-change.md#L18) | Two Customers verify same target concurrently, or target becomes occupied after request | Exactly one uniqueness commit; loser retains old email/identity; no partial challenge/profile/session success | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-09`](../../tests/test-cases/email-change.md#L19) | Complete email change while two sessions and old reset tokens exist | Initiating session refreshed/preserved; other sessions revoked; old reset tokens cannot redeem; recovery uses new email | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-10`](../../tests/test-cases/email-change.md#L20) | Google Customer changes email then signs in via existing Google subject | Same Customer identity/Bookings/Tickets; no implicit email-based provider merge or duplicate account | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-11`](../../tests/test-cases/email-change.md#L21) | Retry identical request/confirm/resend after lost response; changed payload under same key | Original authenticated result; no second mail or second mutation; payload mismatch conflicts | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ECH-12`](../../tests/test-cases/email-change.md#L22) | Concurrent resend/confirm, local failure before commit, inspect logs/responses | One coherent winning challenge/version; no partial replacement or plaintext code/reset/QR/credential logging | Đặc tả; chưa chạy lại trong lượt soạn |

### g3-catalog-venue (16 ca)

Catalog/Venue G3: dữ liệu phim, rạp, sơ đồ ghế và phân quyền.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`G3-01`](../../tests/test-cases/g3-catalog-venue.md#L9) | Admin edits metadata, then submits fractional duration | Valid metadata persists; invalid edit writes nothing | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-02`](../../tests/test-cases/g3-catalog-venue.md#L10) | Change duration with adjacent screenings or confirmed purchase | Entire edit rolls back on conflict, exact adjacency allowed, captured buffer retained | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-03`](../../tests/test-cases/g3-catalog-venue.md#L11) | Archive with future published/draft screening; remove unused draft and retry | Future blocks archive, archive after removal succeeds | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-04`](../../tests/test-cases/g3-catalog-venue.md#L12) | Edit/archive a Movie referenced by issued Ticket | Original snapshot, QR bytes and purchase relationships unchanged | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-05`](../../tests/test-cases/g3-catalog-venue.md#L13) | Customer/Staff mutation, Admin without CSRF, missing Movie | 403/403/404, no changes | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-06`](../../tests/test-cases/g3-catalog-venue.md#L14) | Admin creates Movie; anonymous searches by title/genre and reads ID/slug | Stored metadata and active genres; missing/archived 404; bounded pages | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-07`](../../tests/test-cases/g3-catalog-venue.md#L15) | Archive from an observed Admin search | Visible search refreshes, active details become 404 | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-08`](../../tests/test-cases/g3-catalog-venue.md#L16) | Create Location/Cinema/Hall, assign template, rename Hall | Correct parents and exact physical-seat mapping/counts | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-09`](../../tests/test-cases/g3-catalog-venue.md#L17) | Duplicate code/name, missing parent/layout, wrong Hall-Cinema, wrong role/CSRF | 409/404/409/403 respectively; no partial writes | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-10`](../../tests/test-cases/g3-catalog-venue.md#L18) | Catalog at new Location before/after adding Showtime | Empty before, derived Movie membership afterward | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-11`](../../tests/test-cases/g3-catalog-venue.md#L19) | Create/edit Cinema with missing, null, negative, fractional, overflow, zero and maximum offsets | Invalid input leaves every field unchanged; 0 and int32 maximum allowed; other Cinema unchanged; no fallback | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-12`](../../tests/test-cases/g3-catalog-venue.md#L20) | Use Hall in DRAFT/REMOVED Showtime then delete last Showtime | API, physical-seat/template guards and lifetime marker prevent layout changes/unlock; same-layout retry preserves seat IDs | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-13`](../../tests/test-cases/g3-catalog-venue.md#L21) | Assign layout versus first Showtime; archive versus new Showtime on independent connections | Observed row-lock contention serializes effects; winning layout has complete seats; archived Movie gets no new screening | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-14`](../../tests/test-cases/g3-catalog-venue.md#L22) | Insert DRAFT/PUBLISHED/REMOVED Showtime for archived Movie | Every state rejected; failed preparation leaves unused Hall unlocked | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-15`](../../tests/test-cases/g3-catalog-venue.md#L23) | Admin creates a named layout with A1, A3 and M13 using the 13-by-13 editor, then creates a Hall | Screen above row A, toggle seats, preserve gaps, assign the saved template and materialize exactly three seats. Empty, invalid and duplicate positions, duplicate names, non-Admin access and missing CSRF are rejected | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G3-15`](../../tests/test-cases/g3-catalog-venue.md#L24) | Transaction begins before Showtime start and edits/archives after exact recorded boundary | Current server time governs; past screening timing/snapshots unchanged | Đặc tả; chưa chạy lại trong lượt soạn |

### g4-scheduling (10 ca)

Scheduling G4: tạo/sửa suất, buffer, chồng lấn và tồn kho.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`G4-01`](../../tests/test-cases/g4-scheduling.md#L7) | Create DRAFT, edit/publish/move unused Hall, then remove | Complete hierarchy, exact inventory, Vietnam time, logical removal, permanent old Hall lock | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-02`](../../tests/test-cases/g4-scheduling.md#L8) | Change global buffer then edit old/create new Showtime; stale version | Old snapshot retained, new captures current, stale edit 409 | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-03`](../../tests/test-cases/g4-scheduling.md#L9) | Invalid price/offset/hierarchy, archived Movie, other roles/missing CSRF | Atomic rejection without a Showtime; 400/409/403/401 as applicable | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-04`](../../tests/test-cases/g4-scheduling.md#L10) | 120-minute film at 19:00 with retained 15/7-minute buffers | 21:14/21:06 conflict; 21:15/21:07 allowed, conflict details identify the screening | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-05`](../../tests/test-cases/g4-scheduling.md#L11) | Concurrent same-Hall create; independent Halls | Same Hall cannot overlap in application or DB; other Halls can share time | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-06`](../../tests/test-cases/g4-scheduling.md#L12) | Edit/remove with confirmed, live HELD or unresolved payment | Contract and DB guards reject all mutation paths | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-07`](../../tests/test-cases/g4-scheduling.md#L13) | Race mutation against hold/payment creation or transition | One serialized result; no protected purchase can appear between check/write | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-08`](../../tests/test-cases/g4-scheduling.md#L14) | Public Movie/Location/Cinema/Vietnam-date query | Only applicable published upcoming screenings, real IDs, no independent location flag | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-09`](../../tests/test-cases/g4-scheduling.md#L15) | All BOOKED versus all HELD, then real Showtime navigation | Sold Out stays visible/disabled only for all BOOKED; all HELD temporary; no fake hold | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G4-10`](../../tests/test-cases/g4-scheduling.md#L16) | Header Location change; Cinema/day change; past/invalid date link at Vietnam midnight; future year rollover | Only Cinema selector in filters; no labels/Date/Refresh duplicates. Header updates query and Cinema choices, resets Cinema/page; day changes retain Cinema. No past-day query; invalid/past links use today; future tiles cross year boundary | Đặc tả; chưa chạy lại trong lượt soạn |

### g5-booking (8 ca)

Booking G5: giữ ghế nguyên tử, replay, hết hạn và ownership.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`G5-01`](../../tests/test-cases/g5-booking.md#L8) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Real physical seats, current states, only principal's live hold restored; no buyer leaks | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-02`](../../tests/test-cases/g5-booking.md#L9) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Atomic selection, duplicate/foreign/over-limit rejected; no partial hold | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-03`](../../tests/test-cases/g5-booking.md#L10) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Same-seat and overlapping multi-seat races have one winner | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-04`](../../tests/test-cases/g5-booking.md#L11) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Identical request replays same Booking; changed payload conflicts | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-05`](../../tests/test-cases/g5-booking.md#L12) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Server deadline, price and policy snapshots survive changes and reload. Owned checkout returns assigned seat labels and keeps the captured start time after a permitted Showtime edit. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-06`](../../tests/test-cases/g5-booking.md#L13) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Worker expires unattended holds; repeats/restarts safe; unresolved payments retained for reconciliation | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-07`](../../tests/test-cases/g5-booking.md#L14) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | Explicit end checks ownership, replay safe; no release of paid/uncertain purchase | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G5-08`](../../tests/test-cases/g5-booking.md#L15) | File nguồn chỉ nêu tiêu chí; cần xác định thao tác kiểm tra từ tiêu chí này. | FAILED keeps seats/deadline; UI recovers 401/conflict/network loss using original operation and Booking | Đặc tả; chưa chạy lại trong lượt soạn |

### g6-payments (15 ca)

Payment G6: attempt, provider evidence, callback, reversal và Ticket.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`G6-01`](../../tests/test-cases/g6-payments.md#L10) | Methods disabled; enable FAKE in test, then prod; request PAYPAL LIVE | No client environment choice; fake unavailable in prod; live rejected; unit | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-02`](../../tests/test-cases/g6-payments.md#L11) | Configure server USD quote; purchase 250000 VND | Original VND retained, 10.00 USD at fixture rate 0.00004; source/time retained; unit/native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-03`](../../tests/test-cases/g6-payments.md#L12) | Live owned hold; two concurrent Pay requests and repeated key | One Attempt/dispatch, immutable amount/key/reference, same deadline; native two-session | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-04`](../../tests/test-cases/g6-payments.md#L13) | Other Customer/anonymous/Staff or missing CSRF; forged totals/environment | Server authorization, ownership and CSRF; browser fields never set quote; API | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-05`](../../tests/test-cases/g6-payments.md#L14) | FAILED then retry before/at deadline; replay old request | New Attempt only before deadline; same hold; old key returns original failure; API/native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-06`](../../tests/test-cases/g6-payments.md#L15) | Fake result with incorrect amount/currency/Booking/Attempt/order/environment/capture; invalid authentication | Rejected audited event, no confirmation/Ticket; API/native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-07`](../../tests/test-cases/g6-payments.md#L16) | Verified SUCCESS, concurrent callback/query/replay | One inactive successful Attempt, one collection, all seats BOOKED, one encrypted recoverable QR and complete purchase snapshot; native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-08`](../../tests/test-cases/g6-payments.md#L17) | Ticket key unavailable or injected local write failure during confirmation | Whole confirmation rolls back; reconcile same captured operation later, no new charge; native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-09`](../../tests/test-cases/g6-payments.md#L18) | FAILED/CANCELLED/UNKNOWN/PENDING and expired hold | FAILED retains original hold; authoritative cancel releases; UNKNOWN protects; timeout queries/cancels by capability; no refund without capture; native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-10`](../../tests/test-cases/g6-payments.md#L19) | Expire and release; late SUCCESS with all seats available / one held or booked elsewhere | All-or-none reacquire or durable reversal, no seat stealing or partial Ticket; native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-11`](../../tests/test-cases/g6-payments.md#L20) | Late SUCCESS, changed/removed captured screening, concurrent workers | No amended-screening purchase; one system reversal intent/key; UNKNOWN queries same operation; native | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-12`](../../tests/test-cases/g6-payments.md#L21) | Browser opens checkout, Pay/reload, failure/retry, confirmed Ticket | Seat-only price; server method/QR/hosted checkout; no raw card fields; recover same Attempt; TestCafe | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-13`](../../tests/test-cases/g6-payments.md#L22) | Configured SePay Test Mode and PayPal Sandbox credentials | Credentialed create/query/callback/capture/refund smoke, separately reported; never inferred from fake | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-14`](../../tests/test-cases/g6-payments.md#L23) | Encode minimum/maximum and random Attempt UUIDs; replay code; create SePay Test Mode incoming transaction with transfer content containing `MT` plus 25 uppercase base36 characters and no explicit provider `code` | 27 total characters, reversible full UUID, QR/order reference agree; provider extracts exact code and returns expected test account/amount; unit plus credentialed Sandbox query | Đặc tả; chưa chạy lại trong lượt soạn |
| [`G6-15`](../../tests/test-cases/g6-payments.md#L24) | Deliver an authenticated payment webhook with matching provider evidence while the active Ticket QR key is missing, then restore the key and replay twice | Failed issuance rolls back local state, including the capture, Booking confirmation and Ticket. Replay reconciles the same Attempt and commits one collection and one Ticket | Đặc tả; chưa chạy lại trong lượt soạn |

### identity-role-boundaries (15 ca)

Ranh giới vai trò Customer/Admin/Staff và phiên xác thực.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`IAR-01`](../../tests/test-cases/identity-role-boundaries.md#L14) | An active authenticated Customer saves valid trimmed name/optional phone. | Own fields persist on the same ID; session identity reflects the save; verified email, role/status, password, provider links and Booking/Ticket ownership are unchanged. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-02`](../../tests/test-cases/identity-role-boundaries.md#L15) | ACTIVE Admin and Staff directly POST profile updates using valid sessions and CSRF. | Server denies the mutations with no writes. A trusted UI or verified email does not authorize profile editing for these roles. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-03`](../../tests/test-cases/identity-role-boundaries.md#L16) | Admin/Staff opens the account menu and navigates directly to the account page. | No Edit profile action, editable profile form or Customer ticket content/request. Existing role/session display and authorized workspace access remain usable. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-04`](../../tests/test-cases/identity-role-boundaries.md#L17) | Customer spoofs another account ID, role/status/email/password or submits invalid fields; anonymous/suspended caller or missing-CSRF request attempts a profile save. | No unauthorized account/field write. Server derives identity/eligibility from authentication; invalid mutations fail without partial updates. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-05`](../../tests/test-cases/identity-role-boundaries.md#L18) | An ACTIVE verified Customer requests recovery and redeems a valid token. | Email goes to current verified email; token is hashed, one-time and expires after 30 minutes. Same identity/role retained, new BCrypt password works and old sessions are invalidated. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-06`](../../tests/test-cases/identity-role-boundaries.md#L19) | An ACTIVE Google Customer without password completes recovery, then uses Google and password login. | First password is added to the same Customer with Google link and purchases preserved; both sign-in methods work; no new account. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-07`](../../tests/test-cases/identity-role-boundaries.md#L20) | ACTIVE verified Admin or Staff requests Forgot password. | No reset token is created and no reset email is sent; account/password/sessions are unchanged. Generic request acknowledgement is not evidence of eligibility; no new response code is mandated by D04. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-08`](../../tests/test-cases/identity-role-boundaries.md#L21) | Redeem an unexpired, unused token previously issued to an Admin under the former policy; exercise a Staff token fixture. | Current role eligibility rejects redemption; password/session/account identity is unchanged. Token possession does not bypass the role check. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-09`](../../tests/test-cases/identity-role-boundaries.md#L22) | A Customer token is issued, then the account becomes ineligible before redemption. | Redemption rechecks current role/status/verified email; it cannot change password on an account now ineligible. Test setup changes eligibility through trusted fixtures, not a new product role-change endpoint. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-10`](../../tests/test-cases/identity-role-boundaries.md#L23) | Customer token is expired, consumed, unknown or bound to an email that is no longer current. Open a valid link without submitting it. | Invalid redemption fails without password change; simply opening a valid link does not consume it. Repeated successful redemption cannot reset twice. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-11`](../../tests/test-cases/identity-role-boundaries.md#L24) | Request reset for a missing account, non-ACTIVE account or unverified Customer. | Preserve established behavior: missing account reports ACCOUNT_NOT_FOUND; non-ACTIVE reports ACCOUNT_UNAVAILABLE; no token/mail for ineligible cases. Do not activate/verify/promote the account to make recovery work. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-12`](../../tests/test-cases/identity-role-boundaries.md#L25) | Remove Admin/Staff edit actions while exercising pending/error session lookups, menu dismissal, logout, Admin navigation and Customer profile navigation on mobile. | No role/identity regression or unauthorized profile write; Customer editing still works. Existing Staff dashboard availability follows G8, not a new D04 entitlement. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-13`](../../tests/test-cases/identity-role-boundaries.md#L33) | Admin or Staff opens Change password in the dashboard and tries an incorrect current password, then submits the correct one. | No write on failure. Success changes the BCrypt credential, preserves identity and status, refreshes the initiating session and expires other sessions. The old password stops working. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-14`](../../tests/test-cases/identity-role-boundaries.md#L34) | Send a self-change without CSRF/as Customer/anonymous. Race two valid changes using the same old password from separate sessions. | Unauthorized calls are denied. Exactly one concurrent change succeeds. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`IAR-15`](../../tests/test-cases/identity-role-boundaries.md#L35) | Admin resets a Staff password from Users. Try the operation as Staff and target a Customer or Admin as Admin. Repeat for a suspended Staff member. | Only a Staff target is eligible for Admin reset. Existing target sessions expire and a suspended account stays suspended. Customer recovery never sends mail for these workspace operations. | Đặc tả; chưa chạy lại trong lượt soạn |

### identity (24 ca)

Đăng ký, xác minh, Google, đăng nhập, reset mật khẩu và bảo mật Identity.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`ID-T01`](../../tests/test-cases/identity.md#L11) | ID-01 | Email registration creates pending Customer, sends six digits, correct code activates | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T02`](../../tests/test-cases/identity.md#L12) | ID-01 | Duplicate/invalid input and missing terms do not create another account | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T03`](../../tests/test-cases/identity.md#L13) | ID-01 | Invalid/expired code does not activate; five bad attempts lock challenge; resend supersedes old challenge after cooldown | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T04`](../../tests/test-cases/identity.md#L14) | ID-02 | Valid password login rotates/persists session; reload retains identity; logout ends it | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T05`](../../tests/test-cases/identity.md#L15) | ID-02 | Invalid password or unverified/disabled account does not authenticate | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T06`](../../tests/test-cases/identity.md#L16) | ID-01/02, ADR 0006 | Verified Google creates active Customer without sending code; subsequent Google login preserves Customer ID and current email | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T07`](../../tests/test-cases/identity.md#L17) | ID-01/02 | False/missing Google verification cannot activate; userinfo cannot override unverified ID token | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T08`](../../tests/test-cases/identity.md#L18) | ID-02/04 | Forged token signature, wrong issuer/audience/nonce or invalid state does not create account/session | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T09`](../../tests/test-cases/identity.md#L19) | ID-02 | Email collision requires password sign-in and explicit linking; mismatched email cannot link | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T10`](../../tests/test-cases/identity.md#L20) | ID-02 | Concurrent callbacks for same subject create one Customer and one link | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T11`](../../tests/test-cases/identity.md#L21) | ID-04 | Customer cannot use Admin/staff routes; unauthenticated protected request rejected; mutation needs CSRF | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T12`](../../tests/test-cases/identity.md#L22) | ID-03 | Reset token is hashed, expires, is one-time and changes password; old sessions cease working | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T13`](../../tests/test-cases/identity.md#L23) | ID-01 | Mail failure rolls back pending account/challenge | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T14`](../../tests/test-cases/identity.md#L24) | ID-02 | External/encoded redirect destinations fall back to frontend home | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T15`](../../tests/test-cases/identity.md#L25) | ID-01/03 | Resend sends server-authenticated email; missing key/sender, provider rejection, malformed response and connection errors fail safely without leaking provider details | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T16`](../../tests/test-cases/identity.md#L26) | ID-02 | Default same-origin frontend API signs in; header restores account after navigation and signs out using backend session/CSRF | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T17`](../../tests/test-cases/identity.md#L27) | ID-03 | Reset email link opens password form with token supplied automatically; mismatched passwords are rejected; valid submission changes password; old password and reused/invalid/missing token are rejected; UI offers requesting a new link | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T18`](../../tests/test-cases/identity.md#L28) | ID-01/02 | Default Google endpoint works without frontend env override; registration requires terms, creates Customer and later sign-in restores same Customer | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T19`](../../tests/test-cases/identity.md#L29) | ID-01/02/03 | Active Google Customer without password receives reset email; valid token creates first password; Google and password sign-in resolve the same Customer; token remains one-time and prior sessions are revoked | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T20`](../../tests/test-cases/identity.md#L30) | ID-03 | Missing reset account returns `404 ACCOUNT_NOT_FOUND`; non-`ACTIVE` status returns `403 ACCOUNT_UNAVAILABLE` with administrator contact guidance; neither creates a token nor sends reset email | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T21`](../../tests/test-cases/identity.md#L31) | ID-03 | Resend reset uses published alias `password-reset` with the trusted frontend reset link in `RESET_URL` and stored account name in `USER_NAME`, without inline text/HTML; template rejection reports delivery unavailable without retrying | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T22`](../../tests/test-cases/identity.md#L32) | ID-03 | Admin and Cinema Staff cannot receive or redeem recovery tokens even when ACTIVE/verified; previously issued Admin tokens are rejected under the current policy. ACTIVE verified Customers retain one-time/30-minute/current-email-bound recovery and old-session revocation | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T23`](../../tests/test-cases/identity.md#L33) | ID-01 | Leave verification for the homepage, sign in with the registration credentials, resume the current challenge without an authenticated session, verify and sign in. Wrong credentials reveal no challenge. Resuming after resend returns the replacement challenge. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`ID-T24`](../../tests/test-cases/identity.md#L34) | ID-01/05 | Verification mail contains the same six-digit code, including a leading zero, in text and HTML. | Đặc tả; chưa chạy lại trong lượt soạn |

### page-recovery (11 ca)

Điều hướng, trang lỗi, deep link và phục hồi checkout.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`UI-ERR-01`](../../tests/test-cases/page-recovery.md#L12) | Open an unknown page URL; click Explore movies | 404 uses cinema_stage.jpg; catalog opens | Đặc tả; chưa chạy lại trong lượt soạn |
| [`UI-ERR-02`](../../tests/test-cases/page-recovery.md#L13) | Open /error/403 and /error/503; use Try again and Back to home | Status-specific copy; cinema background for 4xx, maintenance background for 5xx; actions work | Đặc tả; chưa chạy lại trong lượt soạn |
| [`UI-ERR-03`](../../tests/test-cases/page-recovery.md#L14) | Open a Movie with a fixture response that causes a React render failure; return home | The error boundary displays 500 and resets on navigation. The flow sends no purchase mutation. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BKG-NAV-01`](../../tests/test-cases/page-recovery.md#L15) | Open showtimes, seats or checkout without query parameters | Styled recovery card directs to movie selection; no booking, hold or payment is created | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BKG-NAV-02`](../../tests/test-cases/page-recovery.md#L16) | Open seats with a valid movie but no valid screening; follow recovery link | Movie is retained and its showtimes open | Đặc tả; chưa chạy lại trong lượt soạn |
| [`PAY-NAV-01`](../../tests/test-cases/page-recovery.md#L17) | Open checkout with a valid screening and invalid seats; follow recovery link | Same screening opens for seat selection; invalid seats are removed | Đặc tả; chưa chạy lại trong lượt soạn |
| [`CAT-NAV-01`](../../tests/test-cases/page-recovery.md#L18) | Open showtimes with an unknown movie | 404 screen appears | Đặc tả; chưa chạy lại trong lượt soạn |
| [`UI-NAV-01`](../../tests/test-cases/page-recovery.md#L20) | Open booking recovery at 375px width | Content fits; required-step action remains accessible | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BKG-UI-01`](../../tests/test-cases/page-recovery.md#L21) | Open a real Movie's showtimes at 1440px and 375px with several results; choose another date | Figma 2:125 banner, poster/details columns and five date shortcuts; date/query update together, real-ID actions, title below header, results and pagination reachable by scrolling | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BKG-UI-02`](../../tests/test-cases/page-recovery.md#L22) | Open real seat selection with a wide Hall at both widths; select/deselect the last column on mobile | Title clears header, legend/actions styled, map scrolls horizontally, selection still works and page end remains reachable | Đặc tả; chưa chạy lại trong lượt soạn |
| [`BKG-UI-03`](../../tests/test-cases/page-recovery.md#L23) | Open owned Booking checkout with server-enabled methods at both widths | Figma 2:565 payment and Booking Summary columns align on desktop and stack on mobile. Summary shows the captured screening, seat labels and VND price. The enabled method and purchase action are accessible. End, refresh and navigation remain reachable. No card fields, service fee or browser payment confirmation. | Đặc tả; chưa chạy lại trong lượt soạn |

### refund-admission-rights (16 ca)

Quyền vào khi refund đang chờ, tính admissions và idempotency.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`RAD-01`](../../tests/test-cases/refund-admission-rights.md#L12) | Admit two people, then submit a new request to refund any of the five seats. | Reject the new request because A>0, even for apparently unused seats. No new block, budget reservation or refund operation. Staff does not need to map the two people to seat IDs. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-02`](../../tests/test-cases/refund-admission-rights.md#L13) | Before entry request refund of two seats; scan and admit the other three. | Initially N=5,A=0,R=0,B=2,E=3; after check-in A=3,E=0. Pending refund remains processable and is not rejected solely because three unblocked admissions were consumed. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-03`](../../tests/test-cases/refund-admission-rights.md#L14) | At A=3,B=2,R=0 inspect QR and try to admit another person. | Report zero immediately usable rights and awaiting-refund restriction, not permanently USED. Reject extra entry without changing A; same Ticket/QR identity remains. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-04`](../../tests/test-cases/refund-admission-rights.md#L15) | From RAD-03 reject before provider dispatch, or close unsuccessfully under D05's safe-evidence requirements. | B decreases by two, E becomes two, seats remain BOOKED for original buyer. Same QR can admit two more within the window; then A=5 and Ticket is USED. No duplicate admission or refund. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-05`](../../tests/test-cases/refund-admission-rights.md#L16) | Instead complete the approved two-seat refund from RAD-03 with verified provider success. | B changes 2→0 and R 0→2 consistently with D05; A stays three and E stays zero. All retained three admissions are consumed, so Ticket is USED without inventing two check-ins. Original N/seat-price snapshots and real Staff audit remain. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-06`](../../tests/test-cases/refund-admission-rights.md#L17) | Before any admission request and complete a full five-seat refund. | N=5,A=0,R=5,B=0,E=0. No admission rights; show refunded state rather than five fictitious admissions/USED event. Replay/old QR cannot admit anyone. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-07`](../../tests/test-cases/refund-admission-rights.md#L18) | Race the first accepted admission and a new refund request. | If admission commits first, reject new request. If refund commits first, entry uses only E after blocks. Both cannot consume/reserve the same allowance; no partial transaction writes. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-08`](../../tests/test-cases/refund-admission-rights.md#L19) | With B=2 and E=3 submit admission counts four, zero, negative, fractional or invalid; then count three. | Invalid/excess counts consume nothing; valid three succeeds atomically with one audit, under normal authentication/Showtime/window checks. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-09`](../../tests/test-cases/refund-admission-rights.md#L20) | Before any entry create disjoint pending requests for two and one seats, then attempt an overlapping request. | B counts three distinct seats, E=2; overlap is rejected with no duplicate seat/budget reservation. Resolving one request changes only its B/R contribution. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-10`](../../tests/test-cases/refund-admission-rights.md#L21) | Read the Customer Ticket, Staff preview and confirmation responses as refunds/entries change. | All use authoritative N/A/R/B/E, consistent status and original Ticket/QR, not a stale N-A-only formula. Historical purchase remains distinguishable from current rights. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-11`](../../tests/test-cases/refund-admission-rights.md#L22) | Replay an accepted pre-entry refund request after A becomes three; change payload with the same key; submit another new key. | Identical authenticated retry returns original request without new effects. Changed payload conflicts; genuinely new request is rejected by A>0. Request idempotency is not defeated by the fresh-request eligibility check. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-12`](../../tests/test-cases/refund-admission-rights.md#L23) | Safely remove a block after the Cinema check-in window has closed; replay a previously accepted check-in separately. | Remaining rights are restored mathematically, but new entry is still too late; A unchanged. An already processed check-in retry returns its original result without consuming more. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-13`](../../tests/test-cases/refund-admission-rights.md#L24) | Provider timeout/UNKNOWN occurs while the unblocked group enters. | Keep that refund's B and money reservation per D05; allow only unblocked E. No new refund request after entry, no automatic block expiry or premature USED due to B alone. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-14`](../../tests/test-cases/refund-admission-rights.md#L25) | Replay refund completion/block removal and race with another admission or a new owner of released seats. | Maintain N=A+R+B+E, all counts nonnegative; no double-subtraction/restoration and no effect on another Booking's seats. Completed rights cannot be restored by stale failure events. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-15`](../../tests/test-cases/refund-admission-rights.md#L26) | Race two Staff admissions, or admission with safe block removal/refund completion; inject failure before commit. | Check-in never exceeds E; rights/accounting/audit transitions commit consistently or roll back locally. Actual A and accepted admission audit agree; errors are not hidden by clamping a negative E to zero. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RAD-16`](../../tests/test-cases/refund-admission-rights.md#L27) | Exercise no-refund five-seat check-in 3+2 and the separate counter whole-group flow. | Without R/B, E=N-A and existing VAL behavior is unchanged. No per-seat QR/entry mapping is added. D03 counter-sale constraints remain; these tests grant no counter/cash refund permission. | Đặc tả; chưa chạy lại trong lượt soạn |

### refund-seat-release (12 ca)

Hoàn tiền, khóa/quyền ghế và giải phóng sau bằng chứng hoàn tất.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`RSL-01`](../../tests/test-cases/refund-seat-release.md#L12) | Submit the eligible request and inspect seat availability before review. | Requested seats remain BOOKED, are blocked from admission and are not available for resale. Refund budget is reserved. Request creation is not refund completion. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-02`](../../tests/test-cases/refund-seat-release.md#L13) | Admin approves; provider only acknowledges receipt or reports processing. | Still BOOKED/blocked with reserved budget; no resale availability or completed-refund claim. Approval/reversal row alone is insufficient. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-03`](../../tests/test-cases/refund-seat-release.md#L14) | After approval, provider success is authenticated and matched to the request/reference, expected amount and currency. | Completion/refund accounting, revocation of the two original Ticket rights and release of those exact seats commit consistently. B decreases by two and R increases by two; A and unrelated rights remain unchanged under D06. Original purchase/payment/Ticket/audit history remains. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-04`](../../tests/test-cases/refund-seat-release.md#L15) | Complete an approved full refund with verified success. | All refunded seats are released consistently and the original purchase has no remaining admission rights. Historical Ticket/purchase is preserved; no stale QR permits refunded admissions. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-05`](../../tests/test-cases/refund-seat-release.md#L16) | Browser claims success, provider signature/reference/amount/currency is invalid, or no Admin approval exists. | Do not release seats or record the approved Customer refund as completed. Preserve evidence for rejection/reconciliation; an external success without required approval is an anomaly, not an automatic approval bypass. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-06`](../../tests/test-cases/refund-seat-release.md#L17) | Provider reports FAILED/error/PENDING/UNKNOWN, timeout or network loss; advance time. | Do not auto-close or auto-release. Seats remain BOOKED/blocked and budget reserved while the original operation is reconciled. An error label alone is not safe proof that no refund can still succeed. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-07`](../../tests/test-cases/refund-seat-release.md#L18) | Close unsuccessfully with authoritative proof that no money was refunded and no outstanding operation can still succeed; separately try closure without that proof. | Safe closure removes only its admission block and budget reservation, retaining seats BOOKED for the original purchase with audit/evidence. Unsafe closure cannot restore rights or free budget. Neither path releases seats for resale. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-08`](../../tests/test-cases/refund-seat-release.md#L19) | Reject a request before any refund operation is sent, with another unrelated request present. | Remove only the rejected request's block/reservation; retain original BOOKED seats and unrelated request restrictions. No provider refund or resale release. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-09`](../../tests/test-cases/refund-seat-release.md#L20) | Repeat approval, timeout recovery and reconciliation for one uncertain operation. | No new potentially duplicate refund command; query/reconcile the original operation/reference. No duplicate refunded amount or released rights/seat effect. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-10`](../../tests/test-cases/refund-seat-release.md#L21) | Successfully release refunded seats; another Booking acquires them; replay the old success or a stale failure result. | Return/retain the recorded completion without changing the new owner's HELD/BOOKED seats, restoring old rights or refunding twice. Final completion is not undone by a stale event. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-11`](../../tests/test-cases/refund-seat-release.md#L22) | Inject a local DB failure after external success is verified, before the completion transaction commits; restart/reconcile. | Local partial completion does not publish resale availability with old admission rights intact. Recover the same operation idempotently and commit consistent local effects exactly once; never send another refund because the local commit failed. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RSL-12`](../../tests/test-cases/refund-seat-release.md#L23) | A request stays uncertain beyond hold/refund/check-in timing; separately restore rights after safe unsuccessful closure once check-in has closed. | No Seat Hold expiry or generic timeout releases these paid BOOKED seats. Uncertainty stays reconciled; safe closure retains BOOKED seats and ordinary admission checks still reject late arrival. Restoration extends no check-in window. | Đặc tả; chưa chạy lại trong lượt soạn |

### reporting-price-sources (12 ca)

Nguồn giá ghế/đồ ăn, giao dịch hợp lệ và số tiền VND.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`RPS-01`](../../tests/test-cases/reporting-price-sources.md#L9) | Admin opens revenue/profit reporting and authorized input/view/export workflows; Customer/Staff/anonymous attempts them or an authorized mutation lacks CSRF. | BM22/BM23 are in product scope; backend enforces Admin authorization/input rights and CSRF. Merely showing a dashboard or hiding links is not proof of these workflows. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-02`](../../tests/test-cases/reporting-price-sources.md#L10) | Admin records concession revenue for Cinema A/period P from external documents; try missing source/date/Cinema/period and forged recorder identity. | Source is recorded with its evidence references, dates, amount, Cinema/period and authenticated recorder. Missing required source data cannot yield a complete input; browser cannot impersonate the recorder. No demo amount supplies B. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-03`](../../tests/test-cases/reporting-price-sources.md#L11) | Record BM23 costs D/E/G1–G4 from documented inputs; submit a negative cost, malformed amount or missing source data. | Valid nonnegative costs are report inputs with trace; invalid input is rejected without a partial update. This creates no payroll/inventory process. Input authorization follows QD63. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-04`](../../tests/test-cases/reporting-price-sources.md#L12) | B or a required cost is missing while Ticket receipts are present; view a profit draft and try to finalize. | Show incomplete data, not a silent zero/complete profit result. Finalization is blocked until required inputs and the ADR 0015 closing conditions are satisfied. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-05`](../../tests/test-cases/reporting-price-sources.md#L13) | Explicitly record a zero external concession amount/cost with the appropriate source context; compare with missing input. | Zero is a recorded value distinct from missing; it may satisfy that input requirement but does not bypass other closing conditions. Existing empty Ticket metrics do not implicitly populate it. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-06`](../../tests/test-cases/reporting-price-sources.md#L14) | Create an actual online/counter purchase for two seats at a fixture price of 125,000 VND each; browser submits 10,000 fee/60,000 extra or a forged total. | Authoritative Booking total is 250,000 VND; no service fee/demo concession charge. UI summary, payment base amount, cash receipt and Ticket agree; provider currency quote remains separately authoritative. Invalid client data cannot change the amount. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-07`](../../tests/test-cases/reporting-price-sources.md#L15) | Refund an eligible purchased seat after the current Showtime price changes. | Use its historical seat price under refund eligibility/budget rules, not the new price and not an added/refunded service fee or demo extra. Original purchase/quote history is unchanged; provider-currency handling follows its actual contract. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-08`](../../tests/test-cases/reporting-price-sources.md#L16) | Record external concession B, then inspect Booking/payment/cash/Ticket/seat/admission state; attempt to treat that input as a purchase/refund. | External input is reporting data only: no fake Booking/Payment Attempt/capture, no Ticket/QR/admission and no in-app concession refund permission. Ticket-revenue A is not replaced by a manual B record. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-09`](../../tests/test-cases/reporting-price-sources.md#L17) | Repeat an input submission/import or revise a recorded total and generate a report for one version; use inputs from two Cinemas/periods. | A source amount is counted once for the applicable report/version, with source/change history. Revisions do not become duplicate revenue; filters do not mix Cinema/period inputs. Version/cutoff policy follows accepted ADR 0015. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-10`](../../tests/test-cases/reporting-price-sources.md#L18) | Supply complete trusted source amounts under the agreed D08 fixture basis: A=1,000, B=200, D=300, E=50, G1=100,G2=80,G3=20,G4=10. | Arithmetic C=1,200, F=850, G=210, I=640 is correct for those inputs, with trace to each source. This is a formula test, not a decision about whether A/B is gross/net or how a transaction enters a period. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-11`](../../tests/test-cases/reporting-price-sources.md#L19) | Include Sandbox/fake payment records, demo extras/fee values, and real source records in a dataset; view/export report. | Test/demo data is not actual income, demo fee/extras are not priced charges. No fabricated transaction fills a missing input. Precise real-data recognition/VND basis follows ADR 0015 rather than a mixed-currency sum. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`RPS-12`](../../tests/test-cases/reporting-price-sources.md#L20) | View/export a report with the same source/filter/version fixture, then inspect all source transactions and inputs. | Viewing/exporting does not mutate purchases/payments/refunds/cost inputs. Completeness/source context remains visible and consistent; ADR 0015 defines final close/late-adjustment semantics. No live fee/concession UI is claimed implemented by this specification. | Đặc tả; chưa chạy lại trong lượt soạn |

### reporting-recognition-and-closing (20 ca)

Ghi nhận kỳ, đóng báo cáo và điều chỉnh sau kỳ.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`REP-01`](../../tests/test-cases/reporting-recognition-and-closing.md#L7) | Provider collected Nov 30; authenticated evidence is verified Dec 2; November remains open. | BM22 uses November provider occurrence, not December verification/arrival; both timestamps remain auditable. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-02`](../../tests/test-cases/reporting-recognition-and-closing.md#L8) | Events straddle Vietnam midnight/month end while stored timestamps are UTC. | Local-day start is inclusive and next-day start exclusive; each operation is allocated once. UI/export filters agree. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-03`](../../tests/test-cases/reporting-recognition-and-closing.md#L9) | Authorized Staff confirms counter cash receipt; client supplies another timestamp; receipt retry follows. | Use server-recorded collection time; one receipt/collection, distinct cash source, no fabricated provider callback. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-04`](../../tests/test-cases/reporting-recognition-and-closing.md#L10) | Collect 500,000 VND in November; complete 200,000 refund in December. | BM22 November gross/net 500,000; December refunds 200,000/net −200,000. Approval alone changes neither completed-refund total. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-05`](../../tests/test-cases/reporting-recognition-and-closing.md#L11) | Two paid Bookings of 100,000 and 300,000; repeated attempts/callbacks; separate refund-only and truly empty periods. | Count 2, average gross 200,000; replay adds nothing. Refund-only count/average 0 with negative net; empty period zero totals. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-06`](../../tests/test-cases/reporting-recognition-and-closing.md#L12) | November payment buys a December Showtime. | BM22 November collection; BM23 December A. No November ticket profit from this purchase. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-07`](../../tests/test-cases/reporting-recognition-and-closing.md#L13) | December Showtime has 500,000 collection and a verified 100,000 seat refund; source month open. | BM23 December A=400,000 regardless of payment/refund arrival month; pending requests do not reduce A. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-08`](../../tests/test-cases/reporting-recognition-and-closing.md#L14) | Documented net B already includes an external refund; costs incurred in a different month from entry. | Use documented occurrence/incurred month, no double subtraction of B refund; input evidence trace retained. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-09`](../../tests/test-cases/reporting-recognition-and-closing.md#L15) | Missing B/cost input, then explicit zero; unresolved collection/refund/reversal; current month. | Distinguish missing/zero; reject close for incomplete/unresolved/current-month conditions. Permit only ended, complete, reconciled month. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-10`](../../tests/test-cases/reporting-recognition-and-closing.md#L16) | Admin closes an eligible month; Customer/Staff attempt the same action. | Admin snapshot records filters/cutoff/version/sources/actor/time; other roles denied with no mutation. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-11`](../../tests/test-cases/reporting-recognition-and-closing.md#L17) | Input correction or provider evidence races finalization. | Consistent cutoff and source set; no mixed totals/detail or ignored known unresolved item. Late evidence follows correction rules. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-12`](../../tests/test-cases/reporting-recognition-and-closing.md#L18) | Late verified source belongs to an open month; replay ingestion. | Allocate to source month once; preserve actual date and verification date; no next-period duplicate adjustment. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-13`](../../tests/test-cases/reporting-recognition-and-closing.md#L19) | Same late source belongs to a closed month; retry correction. | Original snapshot unchanged; one sourced adjustment in next open period, linked to original month/source. Never count both source and correction twice. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-14`](../../tests/test-cases/reporting-recognition-and-closing.md#L20) | Refund arrives after Showtime month's profit snapshot closed; BM22 transaction month still open. | BM22 uses refund occurrence month; BM23 uses next-open adjustment linked to closed Showtime month. Bases remain independently traceable. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-15`](../../tests/test-cases/reporting-recognition-and-closing.md#L21) | Re-export closed report after late correction and changes to current prices. | Original saved results/version unchanged; corrected open-period report shows separate trace. Views/exports create no adjustment or transaction mutation. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-16`](../../tests/test-cases/reporting-recognition-and-closing.md#L22) | Provider date missing/untrusted, or captured late payment is unfulfilled with uncertain reversal. | Reconcile; do not invent dates, discard real capture based on Booking status, or close related unresolved report. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-17`](../../tests/test-cases/reporting-recognition-and-closing.md#L23) | VND purchase with foreign-currency attempt quote; exchange rate later changes; historical seat refund. | Report original VND purchase/refund values; no current-rate revaluation or mixed currency sum. B/cost inputs require VND. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-18`](../../tests/test-cases/reporting-recognition-and-closing.md#L24) | Actual fixtures mixed with Sandbox/Test Mode/fake/demo amounts and admissions. | Actual monetary and attendance reports exclude test/demo sources; no manufactured income or live-card enablement. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-19`](../../tests/test-cases/reporting-recognition-and-closing.md#L25) | Ticket buys 5 seats; groups of 2 and 1 accepted in different report intervals; retries/rejected scans/prints and counter admissions included. | Popularity counts 2 then 1 by accepted check-in time, not 5 sold seats; retries/rejections/prints add zero. Include authorized counter actual admissions. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`REP-20`](../../tests/test-cases/reporting-recognition-and-closing.md#L26) | Filter Cinemas/methods, archived Movie references, net loss, and export same report version. | Preserve source Cinema/method; CARD not relabeled cash/transfer. Historical Movie retained, losses not clamped; UI/export totals and source/version context match. | Đặc tả; chưa chạy lại trong lượt soạn |

### settings-refund-history-and-routes (18 ca)

Thiết lập toàn cục, cutoff hoàn tiền, lịch sử Ticket và route.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`SRH-01`](../../tests/test-cases/settings-refund-history-and-routes.md#L11) | Submit zero, negative, fractional or missing required settings, including a mixed valid/invalid update. | Reject invalid update atomically; no partial version/audit publication, truncation or rounding. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-02`](../../tests/test-cases/settings-refund-history-and-routes.md#L12) | Submit positive integer fixture values above the discarded proposed business ceilings, within documented technical representation. | No obsolete 50/60/180/10,080 business ceiling rejects them. Technical range/time arithmetic is separately validated; no overflow/clamping. This is a test fixture, not recommended operational configuration. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-03`](../../tests/test-cases/settings-refund-history-and-routes.md#L13) | Submit unrepresentable counts/durations or arithmetic that cannot produce a representable deadline. | Explicit validation error with no partial update/hold; checked arithmetic never wraps or silently changes value. API/UI/database agree on technical limits. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-04`](../../tests/test-cases/settings-refund-history-and-routes.md#L14) | Race an Admin update against successful hold creation. | Booking captures one coherent version with max seats, hold duration and refund duration; Showtime separately captures applicable buffer. No mixed fields. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-05`](../../tests/test-cases/settings-refund-history-and-routes.md#L15) | Create Booking under m_refund=60, then set global m_refund=120; retry payment/reload original and create another Booking. | Original retains 60, new uses 120; retries preserve original hold deadline and policy. Values here are fixtures. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-06`](../../tests/test-cases/settings-refund-history-and-routes.md#L16) | Customer submits refund just before, exactly at and after Showtime.start minus captured duration. | Accept only before, subject to all other checks; equality/later rejects without new request/block/budget. Server clock governs. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-07`](../../tests/test-cases/settings-refund-history-and-routes.md#L17) | Browser clicks before deadline but server creation is after; forged client time/duration is supplied. | Reject late creation; client does not reserve eligibility or override captured policy. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-08`](../../tests/test-cases/settings-refund-history-and-routes.md#L18) | Valid request exists before cutoff; Admin reviews after cutoff/Showtime, with unblocked admissions since submission. | Continue existing request without rejection solely for time/later admissions. Approval still not completion; keep D05/D06 conditions. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-09`](../../tests/test-cases/settings-refund-history-and-routes.md#L19) | Retry original accepted request after cutoff; submit a fresh request with a new key after cutoff. | Original retry returns original result without new effects; fresh request is ineligible. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-10`](../../tests/test-cases/settings-refund-history-and-routes.md#L20) | Payment requires reversal because seats cannot be fulfilled, after refund cutoff. | Customer cutoff does not block separate Payment reconciliation; no Customer/Admin-review dependency introduced. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-11`](../../tests/test-cases/settings-refund-history-and-routes.md#L21) | Ticket was purchased over 30 days ago for a future Showtime or a currently open check-in window. | Still retrievable regardless of issuance date; page/QR retrieval consumes no admission. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-12`](../../tests/test-cases/settings-refund-history-and-routes.md#L22) | Past Ticket purchased long before screening; compare just before/equal/after Showtime.start+30×24h once check-in is closed. | Include through exact boundary; omit only after. No issuance-date filtering or database deletion. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-13`](../../tests/test-cases/settings-refund-history-and-routes.md#L23) | Showtime near Vietnam midnight; compare start+720 hours with calendar labels/check-in close+30 days. | Use elapsed 720 hours from Showtime start; do not substitute calendar-month math, issuance or closing time. API/server-time UI agree. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-14`](../../tests/test-cases/settings-refund-history-and-routes.md#L24) | Used/expired/refund-blocked Ticket within history range; archived Movie; record outside normal display range. | Display eligibility does not grant admissions or erase refund state. Preserve history/relations even when omitted from normal list. No access to another Customer's purchase. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-15`](../../tests/test-cases/settings-refund-history-and-routes.md#L25) | Direct-load and navigate canonical Admin/Staff child routes; refresh while authenticated. | Keep Admin layout and existing URLs; new targets use /admin/showtimes, /admin/settings and /staff/bookings, /staff/checkin, /staff/create-booking. No root workspace aliases; public routes remain intact. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-16`](../../tests/test-cases/settings-refund-history-and-routes.md#L26) | Customer/Staff attempts Admin child route/API, Customer attempts Staff route/API; unauthenticated navigation; wrong Cinema counter operation. | Correct sign-in/denial and server authorization; no mutation or data exposure through direct URLs. Routing does not bypass Staff assignment. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-17`](../../tests/test-cases/settings-refund-history-and-routes.md#L27) | Initialize settings; create new Booking with Showtime at 20:00, no other disqualifier. | Initial 10/10/15/180 for seats/hold/buffer/refund. Captured refund cutoff is 17:00, equality ineligible; no unintended 60-minute default. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`SRH-18`](../../tests/test-cases/settings-refund-history-and-routes.md#L28) | Legacy Bookings lack refund snapshot, another has a genuine snapshot; run backfill, change global value and rerun. | Missing ones get one-time 180-minute transition policy with migration provenance. Preserve genuine/existing snapshots and history; no retroactive current-value assignment, no reopening elapsed cutoffs or counter-refund permission. | Đặc tả; chưa chạy lại trong lượt soạn |

### ticket-validation (18 ca)

Quét QR, preview, nhập nhiều nhóm, thời gian và quyền Staff.

| ID / nguồn | Tình huống / thao tác | Kết quả / tiêu chí | Trạng thái của hướng dẫn |
|---|---|---|---|
| [`VAL-01`](../../tests/test-cases/ticket-validation.md#L22) | Scan the QR without confirming admission. | Display five purchased seats, zero admitted, five remaining; the scan alone consumes nothing. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-02`](../../tests/test-cases/ticket-validation.md#L23) | Confirm three people; later confirm two people with the same QR. | First result: three admitted, two remaining, QR usable. Second result: five admitted, zero remaining, Ticket USED and QR locked. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-03`](../../tests/test-cases/ticket-validation.md#L24) | Confirm all five people in one action. | Five admitted, zero remaining; Ticket USED and QR locked. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-04`](../../tests/test-cases/ticket-validation.md#L25) | After three people enter, request three more admissions. Then staff confirms only two. | Count three is rejected with no change. Count two succeeds; the extra person is refused entry. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-05`](../../tests/test-cases/ticket-validation.md#L26) | Scan a fully used QR and attempt to confirm one more person. | Report fully used; reject entry without changing the count. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-06`](../../tests/test-cases/ticket-validation.md#L27) | Scan an invalid or unknown QR. | Reject; no Ticket count changes. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-07`](../../tests/test-cases/ticket-validation.md#L28) | Scan a valid QR while validating another Showtime. | Reject wrong Showtime; no admissions consumed. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-08`](../../tests/test-cases/ticket-validation.md#L29) | Request zero, negative, fractional, missing, or nonnumeric admission counts. | Reject each request without consuming admissions. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-09`](../../tests/test-cases/ticket-validation.md#L30) | With two admissions remaining, two staff concurrently confirm two people each. | Exactly one succeeds, the other is rejected; final admitted count is five, with one accepted check-in record. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-10`](../../tests/test-cases/ticket-validation.md#L31) | Retry an accepted three-person check-in using the same request ID and payload, including after a lost response. | Return the original result; count remains three and only one accepted check-in is recorded. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-11`](../../tests/test-cases/ticket-validation.md#L32) | Reuse an accepted request ID with a different count, Ticket, or Showtime. | Reject without changing admissions or the original record. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-12`](../../tests/test-cases/ticket-validation.md#L33) | Customer or unauthenticated caller attempts check-in. | Server denies access without consuming admissions. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-13`](../../tests/test-cases/ticket-validation.md#L34) | Inspect records after three-person and two-person check-ins by different staff. | Each accepted check-in records its own staff, count, time, and request ID. `used_at`/`used_by` identify the final check-in; they are empty after the first partial check-in. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-14`](../../tests/test-cases/ticket-validation.md#L35) | Configure opening 30 minutes before start and closing 15 minutes after start. Use a 19:00 Showtime and attempt check-in just before 18:30, exactly 18:30, exactly 19:15, and just after 19:15 with isolated Tickets. | Before opening/after closing are rejected without consuming admissions; both boundaries are accepted. Values are test data, not application defaults. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-15`](../../tests/test-cases/ticket-validation.md#L36) | Two Cinemas use different opening/closing offsets for Showtimes with the same start time; attempt check-in at a time valid for only one Cinema. | Only that Cinema's Ticket is accepted. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-16`](../../tests/test-cases/ticket-validation.md#L37) | A group partially checks in before closing; a second group arrives after closing with the same QR and a new request ID. | Reject late arrival; preserve the previously admitted count and unused allowance. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-17`](../../tests/test-cases/ticket-validation.md#L38) | Retry a previously accepted request after the window closes using the same ID and payload. | Return the original accepted result without admitting additional people or adding a log. | Đặc tả; chưa chạy lại trong lượt soạn |
| [`VAL-18`](../../tests/test-cases/ticket-validation.md#L39) | Admin submits missing or negative opening/closing offsets for a Cinema. | Reject configuration; no implicit global values are supplied. | Đặc tả; chưa chạy lại trong lượt soạn |

## 9. Bằng chứng, giới hạn và cách cập nhật

- **Đã chạy trong lượt soạn 28/12/2026 trên working tree này:** `rtk npm.cmd run test:unit` = 58 Pass, 0 Fail/Error/Skipped; `rtk npm.cmd run test:unit -- "Lab03BookingSettingsTests#f01Utc01_addsTenMinutes"` = 1 Pass; `rtk npm.cmd run test:frontend` = 3 Pass; `rtk node --test tests/test-data/g11-retention-slots.test.mjs` = 2 Pass; bốn file Node test cho runner Lab04 và selector ở mục 7 = 13 Pass. Đây là kết quả của đúng các lệnh này, không đại diện các suite còn lại. Surefire Lab03 nằm trong `artifacts/lab03-maven/surefire-reports/`.
- Danh mục trên dựa vào **source hiện tại** và tài liệu truy vết. Lượt Lab01 99 Pass là lịch sử của run ID đã nêu, với `workbookInSync=false`; không tự áp dụng cho các sửa đổi chưa commit sau đó.
- Những bảng ở mục 5–8 là mô tả test **có mã** hoặc **có đặc tả**. Trừ các lệnh đã chạy nêu trên và lượt Lab01 lịch sử, chúng không tuyên bố đã Pass trong lượt viết hướng dẫn này. Mock API, PGlite/SQL cô lập, PostgreSQL test và provider cục bộ có mức chứng minh khác nhau.
- Khi chạy lại: ghi commit/SHA, branch, worktree dirty/clean, môi trường, command, `run.json`, báo cáo Surefire/Allure/TestCafe/k6 và kết quả Fail/Blocked/Not Run. Chỉ cập nhật workbook/report sau khi đối chiếu đúng điều kiện và expected của từng ca.
- Nếu thêm test mới, cập nhật danh mục theo source, bổ sung đường dẫn test case/truy vết và kiểm tra lại lệnh chạy. Không xóa kết quả lịch sử hoặc đổi `Not Run` thành Pass chỉ vì có mã test mới.
