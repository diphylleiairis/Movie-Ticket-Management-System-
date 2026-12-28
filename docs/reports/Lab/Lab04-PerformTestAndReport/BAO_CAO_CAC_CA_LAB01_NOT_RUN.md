# Báo cáo các ca Lab01 chưa được kiểm chứng đầy đủ

Ngày lập: 28/12/2026.

Phạm vi: 48 mã Lab01 có trạng thái `Not Run` tại lần chạy tham chiếu `20261228T023601367Z`, sau khi khắc phục các trở ngại môi trường. Các mục 1–7 giữ lại phân tích trước triển khai; mục 8 cập nhật phần bổ sung sau đó. Báo cáo phục vụ theo dõi mức bao phủ và giải thích giới hạn kết quả; không thay thế Defect Log hoặc xác nhận nghiệm thu hệ thống.

## 1. Cơ sở báo cáo

| Nguồn | Mục đích |
|---|---|
| [Workbook Lab01](../Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls) | Đối chiếu tiền điều kiện, thao tác và kết quả mong đợi |
| [Bản trích 99 ca](lab01-system-tests/lab01-cases.json) | Baseline mà runner đang sử dụng |
| [Mapping backend](lab01-system-tests/lab01-backend.json) | Xác định lớp, phương thức và mức `backend-support` của từng mã |
| [Runner Lab01](lab01-system-tests/run-lab01.mjs) | Xác định quy tắc ghi `Status` và `CheckStatus` |
| [Kết quả từng ca](../../../../artifacts/lab04/evidence/lab01/20261228T023601367Z/results.csv) | Kết quả lần chạy làm căn cứ báo cáo |
| [Manifest lần chạy](../../../../artifacts/lab04/evidence/lab01/20261228T023601367Z/run.json) | Run ID, commit, danh sách ca và số lượng trạng thái |

Lần chạy tham chiếu có Run ID `20261228T023601367Z`, tương ứng thời điểm bắt đầu khoảng 09:36 ngày 28/12/2026 theo giờ Việt Nam. Commit nền là `ebb5e2986684ac43bce6c0424a00cfec86115574`, working tree có thay đổi chưa commit. Việc lập báo cáo này không thực hiện thêm một lần chạy test mới.

Thư mục `artifacts/` chứa bằng chứng cục bộ và được Git bỏ qua. Khi bàn giao báo cáo, cần gửi kèm bản sao bằng chứng đã loại dữ liệu nhạy cảm hoặc cung cấp hướng dẫn tái lập; liên kết có thể không mở được trên máy chưa có các artifact đó.

## 2. Kết quả và ý nghĩa trạng thái

| Trạng thái theo runner | Số mã Lab01 | Diễn giải |
|---|---:|---|
| Pass | 51 | Các kiểm tra đã ánh xạ chạy đạt theo phạm vi và cách phân loại hiện tại |
| Fail | 0 | Runner chưa ghi nhận mã Lab01 Fail trong lần chạy tham chiếu |
| Blocked | 0 | Đã giải quyết các trở ngại môi trường gây chặn thực thi |
| Not Run | 48 | Kiểm tra hỗ trợ đã Pass, nhưng chưa đủ căn cứ kết luận toàn bộ thủ tục và expected của ca |
| Tổng | 99 | Số mã Lab01, không phải số phương thức JUnit độc lập |

Trong 48 ca được phân tích, `CheckStatus = Pass` và mức mapping là `backend-support`. Runner giữ `Status = Not Run` theo quy tắc:

```text
Kiểm tra hỗ trợ chạy đạt
    + mức mapping backend-support
    → CheckStatus = Pass
    → Status Lab01 = Not Run
```

`Not Run` trong báo cáo này được hiểu là **chưa được kiểm chứng trọn vẹn theo thủ tục Lab01**, không phải chưa có đoạn mã kiểm tra nào chạy. Nhãn `backend-support` do cấu hình mapping xác định; runner không tự đánh giá mức đầy đủ của các assertion.

51 mã Pass cũng không tự chứng minh toàn hệ thống đã đạt hoặc toàn bộ 99 thủ tục đã được thực hiện qua giao diện thật. Cần giữ rõ lớp kiểm tra, fixture, thành phần mô phỏng và phạm vi kết luận của từng mã.

## 3. Tổng hợp theo nhóm

| Nhóm Lab01 | Số Not Run | Phần đã có | Nội dung cần đối chiếu hoặc bổ sung |
|---|---:|---|---|
| 3.1. Tài khoản | 11 | Backend đăng ký, đăng nhập, Google, mật khẩu và tạo Staff | Thao tác form, desktop/mobile, đúng vai trò và bảo toàn giao dịch liên quan |
| 3.2. Hồ sơ | 5 | API profile/email change, quyền và bảo toàn ID | UI/reload, Booking/Ticket và fixture email đích đã tồn tại |
| 3.3. Phim | 4 | Tạo phim, validation, catalog và missing ID | Form, catalog/detail, mobile và thao tác phục hồi |
| 3.4. Rạp và ghế | 1 | Lưu hierarchy và materialize ghế | Lưu/reload qua UI, đủ form desktop/mobile |
| 3.5. Suất chiếu | 1 | Tạo/sửa suất chiếu qua backend | Form desktop/mobile và danh sách sau khi lưu |
| 3.6. Chọn và giữ ghế | 5 | Query, seat map, atomicity, cạnh tranh và expiry | Fixture đủ trạng thái ghế, đúng E5/E6, hai phiên và đóng browser |
| 3.7. Thanh toán | 4 | Callback verification, replay, mismatch và reversal | Assertion sau từng tình huống, đủ Booking/ghế/Ticket/collection và đọc trạng thái reversal |
| 3.8. Vé và lịch sử | 5 | Issuing, ownership, archive và cutoff | Đăng nhập lại, mobile, truy cập Ticket cụ thể và bảo toàn dữ liệu giao dịch |
| 3.9. Check-in | 1 | Preview và kiểm tra quyền Staff | Ticket 5 lượt, desktop/mobile, quét chưa tiêu lượt |
| 3.10. Tại quầy | 3 | Cinema scope, cash, Ticket, print/reprint | Thao tác UI, lỗi in và đối chiếu vé/tiền/lượt vào |
| 3.11. Hoàn tiền | 3 | Request, ownership, review và completion | UI gửi/từ chối và trạng thái sau từng bước |
| 3.12. Thông số | 1 | Booking giữ snapshot/deadline | Đủ Booking và Showtime cũ/mới |
| 3.13. Báo cáo | 4 | Calculation, inputs, export, closing và adjustment | UI/mobile, fixture đúng kỳ, môi trường và nguồn dữ liệu |
| Tổng | 48 | | |

## 4. Phân tích chi tiết 48 ca

Các mô tả “cần bổ sung” áp dụng cho nguồn đang được mapping tới ca đó. Trước khi viết test mới, phải rà các suite khác để tái sử dụng. Bảng không khẳng định toàn repository chưa có phần kiểm chứng tương ứng, cũng không mặc định mọi ca đều phải có test UI nếu thủ tục chỉ yêu cầu API.

### 4.1. Tài khoản — 11 ca

Nguồn chính: `IdentityIntegrationTests`, `G6IntegrationTests`, `AdminManagementSecurityTests`. Có thể tái sử dụng thêm `identity.test.js`, `staff-check-in.test.js` và UI quản lý Users.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.1-01 | Tạo Customer chờ xác minh, mã 6 chữ số và chặn đăng nhập trước xác minh | Thực hiện form đăng ký trên desktop/375 px, kiểm tra không che/cắt, đúng email nhận mã và trạng thái sau gửi form |
| TC-3.1-02 | Backend từ chối email trùng | Thực hiện gửi form đăng ký với email đã có, kiểm tra lỗi UI và số account không tăng |
| TC-3.1-04 | Backend thử mã sai, đếm lỗi và giữ trạng thái chờ xác minh | Kiểm tra nhập một mã sai qua màn hình, thông báo và đăng nhập bị từ chối sau đó |
| TC-3.1-07 | Backend tạo phiên, đọc user và logout | Kiểm tra form desktop/mobile, reload thực tế vẫn cùng Customer và mở trang được bảo vệ sau logout |
| TC-3.1-08 | Backend dùng Customer đã xác minh với mật khẩu sai và từ chối phiên | Kết hợp lỗi UI với đúng Customer ACTIVE. Browser test dùng email chưa tồn tại không thay thế được tiền điều kiện này |
| TC-3.1-09 | Backend Google tạo Customer ACTIVE và khôi phục danh tính | Đối chiếu browser callback, logout/login lại cùng Google và số account/ID. Fixture Google cục bộ được phép theo tiền điều kiện, không suy thành kiểm chứng Google production |
| TC-3.1-11 | Backend chặn Customer ở API Admin | Kiểm tra mở trực tiếp trang Admin và dữ liệu không đổi sau request bị từ chối |
| TC-3.1-14 | Tạo mật khẩu đầu tiên cho Google Customer, giữ cùng ID và provider link | Fixture cần có Booking/Ticket trước thao tác, rồi kiểm tra cả hai cách đăng nhập và các giao dịch được giữ nguyên |
| TC-3.1-18 | Backend từ chối mật khẩu hiện tại sai, kiểm tra mật khẩu cũ và phiên liên quan | Kiểm tra dashboard form, thông báo, phiên đang thao tác và đăng nhập bằng mật khẩu mới ngay sau lần đổi thất bại |
| TC-3.1-20 | API tạo Staff ACTIVE/CINEMA_STAFF, password login và race trùng email | Kiểm tra form tạo Staff desktop/375 px, danh sách Users và đăng nhập bằng Staff vừa tạo qua UI |
| TC-3.1-22 | Method đang mapping kiểm tra anonymous và Admin thiếu CSRF | Chưa đúng tình huống Customer/Staff đã đăng nhập. Cần request có CSRF hợp lệ bằng hai vai trò đó, phản hồi từ chối và xác nhận account mới không được tạo |

Điểm cần lưu ý: `staffCreationRequiresAnAdminSessionAndCsrf()` không có nghĩa đã kiểm tra mọi vai trò thiếu quyền. Phải đọc principal và assertion thật của từng request, không suy từ tên phương thức.

### 4.2. Hồ sơ — 5 ca

Nguồn chính: `IdentityIntegrationTests`, `EmailChangesIntegrationTests`. Có thể tái sử dụng `identity.test.js`, `account.test.js`, `account-session.test.js`, `email-change.test.js` và test profile/email ở lớp khác.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-02-02 | API lưu tên/phone trên cùng ID và email; đọc lại PostgreSQL | Thực hiện form và reload. Cần fixture có Booking/Ticket để kiểm tra yêu cầu bảo toàn giao dịch, không chỉ account không có vé |
| TC-02-05 | API từ chối Admin/Staff cập nhật profile và kiểm tra dữ liệu giữ nguyên | Kiểm tra trực tiếp `/account` bằng cả hai vai trò không có form sửa. Có UI mock kiểm tra tương ứng; cần đối chiếu cách kết hợp và phạm vi kết luận |
| TC-02-06 | API gửi mã đến email mới, email cũ còn hiệu lực trước confirm | Thực hiện chức năng trên `/account`, quan sát thông báo và mở lại thông tin trước xác minh |
| TC-02-07 | Native test bảo toàn Booking/Ticket/seat snapshot sau đổi email | Kiểm tra bước xác minh/reload/mở lại vé qua UI và bảo toàn liên kết Google nếu có; không chỉ một nguồn riêng lẻ |
| TC-02-10 | Method đang mapping kiểm tra hai Customer cạnh tranh một email mới | Cần fixture email đích đã thuộc tài khoản khác ngay từ đầu và kiểm tra request đổi email bị từ chối, email hiện hành không đổi |

Hai Customer cạnh tranh email còn trống và một Customer yêu cầu email đã được sử dụng là hai tình huống khác nhau về tiền điều kiện và thời điểm bị từ chối.

### 4.3. Phim — 4 ca

Nguồn chính: `IdentityIntegrationTests`, `G3IntegrationTests`. Có thể tái sử dụng `g3-live.test.js`, `admin-movies.test.js`, các test validation/security và page recovery.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.3-01 | Backend tạo phim, genre và đọc dữ liệu đã lưu | Thực hiện form thêm phim, mở lại phim và kiểm tra cùng dữ liệu ở Admin lẫn catalog ACTIVE |
| TC-3.3-02 | Backend từ chối duration không hợp lệ | Qua form nhập duration 0, kiểm tra lỗi và tra danh sách không có phim mới |
| TC-3.3-04 | Backend catalog tìm kiếm/genre/archive | Thực hiện tìm và mở detail ở desktop/375 px; kiểm tra layout và phim ARCHIVED không xuất hiện như ACTIVE |
| TC-3.3-06 | Backend trả lỗi với phim không tồn tại | Mở URL detail thiếu phim, kiểm tra thông báo và thao tác quay về catalog |

### 4.4. Rạp và ghế — 1 ca

Nguồn chính: `G3IntegrationTests`; có thể tái sử dụng `g3-live.test.js`.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.4-01 | API quản lý Location–Cinema–Hall, layout và ghế vật lý | Thao tác chọn/sửa/lưu rồi reload danh sách qua UI; đối chiếu quan hệ và thông số, kiểm tra đủ form desktop/mobile |

### 4.5. Suất chiếu — 1 ca

Nguồn chính: `G4IntegrationTests`; có thể tái sử dụng `g4-live.test.js`.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.5-01 | API tạo/sửa/chuyển trạng thái suất và kiểm tra dữ liệu | Form `/admin/showtimes` ở desktop/375 px, chọn phim/Hall/giờ, lưu rồi mở lại danh sách đúng dữ liệu |

### 4.6. Chọn và giữ ghế — 5 ca

Nguồn chính: `G4IntegrationTests`, `G5IntegrationTests`; có thể tái sử dụng `g4-live.test.js`, `g5-live.test.js` và component/UI tests.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.6-01 | Backend query theo hierarchy, ngày, pagination và publication | Chọn Location A/Cinema A rồi đổi Location B qua giao diện, kiểm tra các lựa chọn và kết quả đúng phim |
| TC-3.6-04 | Method mapped kiểm tra map vật lý, nhãn A1/A2 và giới hạn; fixture đều AVAILABLE | Chuẩn bị cả AVAILABLE/HELD/BOOKED, thử chọn ghế không khả dụng và kiểm tra sơ đồ desktop/375 px |
| TC-3.6-06 | Hai transaction cùng tranh một tập gồm hai ghế, chỉ một thắng | Đối chiếu đúng fixture E5 và hai phiên Customer như thủ tục; chưa tự coi race hai ghế là cùng một ca |
| TC-3.6-07 | Race nhiều ghế có một Booking thành công | Cần kiểm tra riêng E5 đã HELD bởi A, E6 còn AVAILABLE; B yêu cầu E5+E6 thất bại và E6 vẫn AVAILABLE |
| TC-3.6-08 | Service/worker làm hold hết hạn, chạy lặp an toàn và nhả ghế | Thực hiện tạo hold rồi đóng browser; kiểm tra deadline server không bị kéo dài và ghế AVAILABLE sau hết hạn |

Backend test về concurrency là bằng chứng có giá trị; phần còn thiếu là thủ tục/fixture/assertion cụ thể, không phải kết luận toàn bộ tính nguyên tử chưa được kiểm tra.

### 4.7. Thanh toán — 4 ca

Nguồn chính: `G6IntegrationTests`. Các ca callback có thể kiểm tra qua API/native PostgreSQL; không bắt buộc thêm UI nếu thủ tục không yêu cầu UI.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.7-05 | Webhook thiếu Authorization trả 401 trong method tổng hợp | Đối chiếu trạng thái Booking, ghế, Ticket và tiền ngay sau request không xác thực để chứng minh đầy đủ expected của riêng ca |
| TC-3.7-06 | Nhiều evidence sai trường bị REJECTED, Booking còn HELD và không có Ticket | Đối chiếu đúng callback đã xác thực nhưng amount sai; kiểm tra không ghi collection sai và không đổi ghế. Method hiện còn dùng luồng reconcile cho nhóm evidence mismatch |
| TC-3.7-07 | Callback SUCCESS được gửi lặp, có một verified event và QR khôi phục được | Assert đủ Booking CONFIRMED, ghế BOOKED, một collection và một Ticket/QR sau replay; không chỉ một event VERIFIED |
| TC-3.7-09 | Service tạo REVERSAL_PENDING/UNKNOWN rồi reconcile cùng operation | Đọc trạng thái qua API/UI khi reversal chưa kết luận và kiểm tra không hiển thị đã hoàn tiền trước bằng chứng |

Các ca này cần rà assertion chi tiết trước khi quyết định thêm method mới. Có thể tái sử dụng fixture và giữ phần đã kiểm tra đúng, không nhất thiết viết lại toàn bộ luồng.

### 4.8. Vé và lịch sử — 5 ca

Nguồn chính: `G6IntegrationTests`, `G3IntegrationTests`, `MyTicketsTests`; có thể tái sử dụng `g6-live.test.js` và `account.test.js`.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.8-01 | API lấy Ticket/QR của owner sau purchase | Đăng xuất, đóng/mở phiên browser, đăng nhập lại rồi kiểm tra đúng phim/suất/ghế/QR ở mobile |
| TC-3.8-02 | Customer khác có danh sách Ticket rỗng | Đối chiếu request vào Ticket cụ thể/đường dẫn của A bằng B, kiểm tra không lộ QR hoặc giao dịch; danh sách rỗng chưa thay thế đầy đủ tình huống đó |
| TC-3.8-03 | Native archive giữ purchase history | Thao tác archive hợp lệ rồi Customer mở lại vé/lịch sử; kiểm tra thông tin phim và dữ liệu mua còn nguyên |
| TC-3.8-04 | Service mock kiểm tra đúng mốc Showtime.start +30 ngày vẫn hiện | Kiểm tra qua lớp thích hợp với thủ tục lịch sử, có clock kiểm soát; ghi rõ nếu vẫn chỉ là service mock |
| TC-3.8-05 | Service mock kiểm tra sau cutoff 1ns thì ẩn khỏi danh sách | Ngoài kiểm tra lịch sử, cần xác nhận transaction/Booking/Ticket gốc vẫn tồn tại; không chỉ list rỗng |

### 4.9. Check-in — 1 ca

Nguồn chính: `G6IntegrationTests`; có thể tái sử dụng `staff-check-in.test.js` và `g6-live.test.js`.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.9-01 | API preview, giới hạn quyền/phạm vi Staff và admission | Dùng Ticket 5 ghế/5 lượt, quét hoặc nhập qua form desktop/375 px; kiểm tra preview chưa tiêu lượt và chưa tạo accepted admission |

### 4.10. Tại quầy — 3 ca

Nguồn chính: `G6IntegrationTests`; có thể tái sử dụng `g6-live.test.js`.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.10-01 | Native kiểm tra Cinema scope và thay đổi phân công | Qua `/staff/create-booking` chọn suất ở Cinema A, gửi request cho B bằng cùng phiên và kiểm tra bị từ chối |
| TC-3.10-02 | Native cash receipt/Booking/Ticket và kiểm tra invariant | Thực hiện form tại quầy với khách không có account, xác nhận cash và đối chiếu ghế/Booking/Ticket cùng việc không tạo Customer giả |
| TC-3.10-04 | Native/browser có print/reprint cùng Ticket | Mô phỏng lỗi in rồi retry; kiểm tra cùng Ticket/QR, không thêm thu tiền, vé hoặc lượt vào. Đếm hai lời gọi window.print chưa chứng minh nhánh lỗi in |

Mô phỏng lỗi tại giao diện/callback in khác với kiểm thử phần cứng máy in thật; báo cáo phải ghi đúng giới hạn.

### 4.11. Hoàn tiền — 3 ca

Nguồn chính: `G6IntegrationTests`; có thể tái sử dụng `g6-live.test.js` và các bài SQL về quyền vé/refund.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.11-01 | Backend tạo request và tiếp tục review/manual confirmation | Thao tác chọn ghế/lý do trên vé, mở request pending, kiểm tra chưa báo trả tiền và ghế chưa AVAILABLE chỉ vì request |
| TC-3.11-02 | Backend có kiểm soát owner trong luồng refund | Thực hiện truy cập Booking A bằng B và request hoàn tương ứng; đối chiếu Booking/Ticket A không đổi |
| TC-3.11-07 | Method tổng hợp có review/rollback/completion và xử lý quyền | Kiểm tra nhánh từ chối riêng với lý do trên `/admin/refunds`; đọc lại request/Ticket, quyền và không có refund fact giả |

Việc một method kiểm tra luồng hoàn thành không tự chứng minh mọi nhánh pending/rejected và mọi thao tác UI trong các ca được ánh xạ chung.

### 4.12. Thông số — 1 ca

Nguồn đang mapping: `G5IntegrationTests.snapshotAndDeadlineSurvivePolicyChangeAndRead()`. Có thể bổ sung bằng chứng từ `BookingSettingsPersistenceTests`, G4 và các test khác liên quan.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.12-04 | Booking cũ giữ hold/deadline sau đổi settings; replay giữ giá trị cũ | Phải đối chiếu đủ Booking và Showtime cũ/mới: bản cũ giữ hạn/buffer, bản mới áp dụng cấu hình mới. Chỉ method G5 hiện tại chưa đủ toàn bộ tổ hợp |

### 4.13. Báo cáo — 4 ca

Nguồn chính: hai method reporting/profitClosing trong `G6IntegrationTests`. Có thể tái sử dụng `admin-reports.test.js`, `ReportWorkbookTests` và SQL report/closing.

| ID | Phần kiểm tra hỗ trợ hiện tại | Phần chưa đủ / việc cần làm |
|---|---|---|
| TC-3.13-01 | API tính doanh thu theo ngày/method/Cinema từ verified occurrence | Qua Reports desktop/375 px, chọn kỳ, kiểm tra số hiển thị và đối chiếu tổng VND fixture |
| TC-3.13-02 | Có các kiểm tra report/source và filter ở các suite | Dựng đúng kỳ có verified real, test và unverified; chọn chế độ báo cáo doanh thu thực và assert chỉ nguồn hợp lệ được cộng |
| TC-3.13-03 | API ghi nguồn, tính profit và export snapshot | Qua giao diện nhập/chọn nguồn chi phí rồi đối chiếu lợi nhuận và khả năng truy vết nguồn |
| TC-3.13-04 | Backend giữ snapshot/export và tạo adjustment khi input đến sau đóng kỳ | Thực hiện mở lại kỳ, thử thay đổi theo UI/API được cung cấp; kiểm tra snapshot không bị ghi đè và late evidence theo kỳ mở |

UI Revenue local có test mặc định gồm test payments. Đây là điểm cần xác định rõ chế độ/filter trước khi đánh giá TC-3.13-02, không tự coi UI local đó là bằng chứng loại test data hoặc tự đổi expected của Lab01.

## 5. Phân loại nguyên nhân và hướng xử lý

| Loại khoảng trống | Cách xử lý |
|---|---|
| Đã có backend, thiếu bước giao diện | Tái sử dụng browser suite với backend thật; thêm đúng thao tác, viewport và assertion còn thiếu |
| Thiếu tiền điều kiện hoặc fixture khác ca | Dựng đúng dữ liệu trước test; không suy tương đương chỉ từ tên chức năng |
| Assertion chưa đủ expected | Bổ sung đọc trạng thái, số lượng và tương tác phù hợp ở đúng thời điểm |
| Mapping chưa đúng tình huống | Sửa mapping sau khi xác nhận phương thức phù hợp, hoặc bổ sung test mới đúng ca |
| Đã có đủ kiểm tra ở nguồn khác | Đối chiếu bằng chứng và phạm vi trước khi cập nhật mapping; không đổi nhãn chỉ để tăng Pass |
| Ca phụ thuộc thời gian, concurrency hoặc lỗi bên ngoài | Dùng clock/điểm đồng bộ/fixture lỗi có kiểm soát trên môi trường test, giữ log và trạng thái cuối |

Không yêu cầu mỗi ca phải là một phương thức riêng nếu một method kiểm tra đầy đủ, rõ ràng và kết quả có thể truy vết. Ngược lại, nhiều method Pass không tự chứng minh một thủ tục Lab01 hoàn tất khi thiếu tiền điều kiện hoặc expected quan trọng.

## 6. Cách ghi nhận trong báo cáo Lab04

Nội dung có thể dùng trong phần giới hạn/phạm vi chưa hoàn thành:

> Sau khi khắc phục môi trường, 99 mã Lab01 đều có kiểm tra hỗ trợ chạy đạt. Runner ghi nhận 51 Pass, 0 Fail, 0 Blocked và 48 Not Run. Các ca Not Run đã có kiểm tra backend hỗ trợ nhưng chưa đủ căn cứ xác nhận toàn bộ tiền điều kiện, thao tác và kết quả mong đợi theo Lab01. Nhóm cần đối chiếu lại mapping, tái sử dụng các suite hiện có và bổ sung phần kiểm chứng còn thiếu trước khi cập nhật kết quả.

48 ca này được theo dõi trong kết quả thực thi và kế hoạch bổ sung kiểm thử, không tự ghi thành 48 lỗi ứng dụng trong Defect Log. Chỉ tạo defect ứng dụng khi có điều kiện chạy hợp lệ, actual khác expected, bước tái hiện và bằng chứng. Sai mapping/fixture là vấn đề chất lượng test artifact cần quản lý riêng; không tự kết luận lỗi nghiệp vụ.

## 7. Công việc tiếp theo

| Bước | Đầu ra cần có |
|---|---|
| Đối chiếu từng ID | Checklist tiền điều kiện, thao tác, expected và nguồn assertion |
| Xác định phần tái sử dụng | Suite hiện có phù hợp, môi trường và giới hạn |
| Bổ sung phần thiếu sau khi chốt phạm vi | Test/fixture/mapping được cập nhật có căn cứ |
| Chạy lại ca và hồi quy liên quan | Kết quả mới gắn commit, môi trường, thời gian và bằng chứng |
| Cập nhật Lab04 | Pass/Fail/Blocked/Not Run theo kiểm chứng thực tế, không tự sửa workbook bằng kết quả tổng hợp thiếu đối chiếu |

Tại thời điểm lập các mục 1–7, chưa sửa test, mapping hoặc expected để xử lý 48 ca. Phần này ghi nhận phân tích trước khi triển khai.

## 8. Phần kiểm thử đã bổ sung ngày 28/12/2026

| Nhóm bổ sung | Số mã | Nội dung thực hiện |
|---|---:|---|
| TestCafe dùng backend thật | 46 | Đăng nhập/CSRF thật, thao tác UI hoặc gọi API theo tình huống, đối chiếu PostgreSQL riêng; bao gồm tranh chấp ghế, callback, quyền sở hữu, in lại, hoàn tiền và báo cáo |
| API lịch sử vé tại biên | 2 | `TC-3.8-04/05`: mua vé qua service thật trên PostgreSQL, gọi API qua MockMvc tại đúng Showtime + 30 ngày và sau đó 1 ns; kiểm tra dữ liệu giao dịch không bị xóa |
| Quy tắc tổng hợp kết quả | 48 | 46 ca cần cả thủ tục live và kiểm tra backend hỗ trợ đạt; 2 ca lịch sử dùng phương thức tích hợp mới. Không chuyển Pass chỉ vì kiểm tra hỗ trợ đạt |

Mã chính: [46 thủ tục TestCafe](../../../../tests/e2e/testcafe/lab01-live.test.js), [fixture riêng](../../../../tests/test-data/lab01-live-fixture.cjs), [mapping live](lab01-system-tests/lab01-live.json), [G6IntegrationTests](../../../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java). Runner, dữ liệu ánh xạ và hướng dẫn thực thi phục vụ Lab04 vẫn đặt trong `lab01-system-tests/`; mã TestCafe và fixture được dùng từ cây `tests/` chung.

Database `lab01_live_tests` được tạo trong container test cục bộ và reset trước mỗi ca, có kiểm tra tên database. Backend hiện tại phải được đóng gói thành công trước khi chạy live. Runner từ chối cổng đang bị chiếm và dọn các tiến trình do chính nó tạo. Không sửa expected hoặc kết quả trong workbook Lab01/Lab04.

Giới hạn bằng chứng: email, Google OIDC và thanh toán dùng dịch vụ giả lập cục bộ. Báo cáo dùng chứng từ tài chính tổng hợp, không phải giao dịch LIVE thật. Biên lịch sử điều khiển clock của repository; ca hết hạn hold dịch chuyển thời điểm fixture để worker thật xử lý. Lỗi in được mô phỏng bằng `window.print`; không xác nhận máy in vật lý. 13 ca UI mock và 11 ca SQL cô lập có sẵn vẫn giữ mức bằng chứng riêng. Các ca SQL check-in dùng offsets 600/60 chưa tự chứng minh chính xác fixture 30/15 của Lab01.

Hướng dẫn chạy cả bộ, một ca và từng nhóm: [README runner Lab01](lab01-system-tests/README.md). Thư mục bằng chứng mới được ghi dưới `artifacts/lab04/evidence/lab01/`; không cần chép artifact vào Git để chạy lại chủ động.

### Kết quả chạy lại sau bổ sung

Lệnh đã chạy từ gốc repository: `npm.cmd run test:lab01`. Lượt tổng hợp `20261228T032938507Z` bắt đầu lúc 10:29 ngày 28/12/2026 theo giờ Việt Nam, working tree chưa commit.

| Phạm vi | Kết quả |
|---|---|
| 48 mã trước đó Not Run | 48 Pass: 46 thủ tục TestCafe dùng backend thật và 2 phương thức biên lịch sử mới |
| Tổng 99 mã theo runner | 99 Pass, 0 Fail, 0 Blocked, 0 Not Run |
| Maven được chọn trong lượt tổng hợp | 58 lượt test đạt; một số phương thức/dữ liệu tham số hóa hỗ trợ nhiều mã Lab01 |
| TestCafe mới | 46/46 đạt, 0 skipped; thời gian khoảng 8 phút 17 giây |
| TestCafe UI mock có sẵn | 13/13 đạt; thời gian khoảng 43 giây |
| Hồi quy riêng toàn lớp G6 | 30/30 đạt; log cục bộ `artifacts/lab01-g6-regression.log` |
| Kiểm tra runner | 4/4 đạt qua `node --test .../lab01-system-tests/runner.test.mjs` |

Bằng chứng cùng lượt: [manifest và trạng thái từng mã](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/run.json), [CSV](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/results.csv), [46 kết quả TestCafe mới](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/live-testcafe.json), [13 kết quả UI mock](../../../../artifacts/lab04/evidence/lab01/20261228T032938507Z/testcafe.json). Manifest của lệnh Lab04 bên ngoài nằm tại `artifacts/lab04/evidence/20261228T032938335Z/run.json`.

Runner vẫn cảnh báo SHA-256 workbook khác bản JSON đã trích và ghi `workbookInSync=false`; lượt chạy sử dụng baseline `lab01-cases.json`, không tự đồng bộ hay sửa workbook. Log có cảnh báo Mockito/JDK và cảnh báo DOM snapshot của TestCafe, không có test thất bại trong lượt tổng hợp. Số 99 Pass là kết quả theo mapping và mức bằng chứng nêu trên, không phải xác nhận tất cả ca đã được kiểm thử qua trình duyệt với nhà cung cấp thật hoặc toàn bộ Test Plan đã hoàn thành.
