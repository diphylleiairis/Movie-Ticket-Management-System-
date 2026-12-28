# Hướng dẫn Lab02: hiểu, đối chiếu và chạy unit test

Tài liệu này hướng dẫn đọc bộ unit test case Movie Ticket trong [MTMS_Lab02_Unit_Test_Cases_v1.xls](MTMS_Lab02_Unit_Test_Cases_v1.xls), đối chiếu với mã Java và tự chạy test. Phạm vi là **12 hàm F01–F12, 58 ca**, được triển khai trong 6 lớp test Lab03. Đây không phải toàn bộ tests của dự án và không phải báo cáo kết quả của một lần chạy mới.

## 1. Lab02 liên quan gì đến Lab03 và Lab04?

| Thành phần | Vai trò |
|---|---|
| Lab02 | Thiết kế ca kiểm thử: điều kiện, dữ liệu, kết quả mong đợi và phân loại |
| Lab03 | Chuyển các ca thành mã JUnit 5/Mockito để thực thi tự động |
| Lab04 | Tổng hợp thực thi, kết quả, lỗi và bằng chứng cho báo cáo |
| Backend | Chứa mã nghiệp vụ thật được gọi trong các bài test |

Luồng truy vết một ca:

```text
Function01 / UTCID01 trong workbook
    → F01-UTC01
    → f01Utc01_addsTenMinutes() trong Lab03BookingSettingsTests
    → BookingSettings.addMinutes() trong backend
    → assertion JUnit
    → kết quả Maven Surefire
```

Đề gốc [Lab2-WritingUnitTestCase.docx](Lab2-WritingUnitTestCase.docx) dùng DayInMonth và CheckDate làm bài tập mẫu. Workbook Movie Ticket hiện tại áp dụng cách thiết kế unit test cho các hàm của dự án; nó không chứa hai hàm của bài mẫu đó.

## 2. Cách đọc workbook v1

### 2.1. Các sheet

| Sheet | Cách sử dụng |
|---|---|
| `Guidleline` | Hướng dẫn gốc của biểu mẫu; tên sheet hiện được viết như vậy |
| `Cover` | Thông tin chung |
| `FunctionList` | Danh sách hàm, mã F01–F12, yêu cầu và tiền điều kiện |
| `Test Report` | Bảng tổng hợp theo công thức của workbook; cần kiểm tra nguồn và công thức trước khi sử dụng |
| `Function01`–`Function12` | 12 sheet ca kiểm thử Movie Ticket cần đối chiếu |
| `Function3` | Sheet còn nội dung mẫu, placeholder và ngày năm 2007; không dùng để tính bộ 58 ca Movie Ticket |

Một **cột UTCID** là một ca. Đọc cột đó từ trên xuống, lấy các điều kiện và giá trị được đánh dấu `O`, sau đó đối chiếu phần `Confirm`. Dấu `O` là lựa chọn dữ liệu/điều kiện, không phải kết quả Pass.

### 2.2. Các vùng trong một sheet

| Vùng | Ý nghĩa |
|---|---|
| Function Code / Function Name | Hàm đang được kiểm thử |
| Precondition | Điều kiện và trạng thái mock trước khi gọi hàm |
| Condition | Các giá trị đầu vào của ca |
| Confirm / Return | Kết quả trả về mong đợi |
| Confirm / Exception | Ngoại lệ mong đợi; ngoại lệ đúng có thể là kết quả Pass |
| State/Interaction | Hành động phải được gọi hoặc phải không được gọi |
| Type | `N`: Normal; `A`: Abnormal; `B`: Boundary |
| Passed/Failed | Kết quả thực thi sau khi đối chiếu actual với expected |
| Executed Date / Defect ID | Ngày chạy và lỗi liên quan nếu có |

`N/A/B` là phân loại dữ liệu, khác với Pass/Fail. Số ca trên KLOC hoặc “Lack of test cases” của template không phải phần trăm bao phủ câu lệnh/nhánh và không chứng minh bộ test đã đầy đủ.

### 2.3. Các chênh lệch cần biết khi đọc

Các điểm sau được quan sát khi đọc workbook ngày 28/12/2026. Hướng dẫn này không sửa workbook.

| Điểm | Cách đọc đúng trong lúc đối chiếu |
|---|---|
| F01 có dòng đầu vào Time là `2026-12-20T10:10:00Z`, nhưng expected UTC01/UTC02 là `10:10`/`10:01` | Mã test dùng đầu vào `2026-12-20T10:00:00Z`. Dòng đầu vào trong workbook chưa khớp; không khẳng định toàn bộ dữ liệu hai bên giống nhau |
| Workbook còn `Function3` có dữ liệu mẫu | Phân biệt với `Function03`, là sheet F03 trong bộ Movie Ticket |
| `FunctionList` còn tên dạng `Function1`, `Function2` | Mở sheet thực tế `Function01`, `Function02` và đối chiếu mã hàm; kiểm tra hyperlink riêng nếu cần |
| Một số địa chỉ “Ô Result” trong ma trận trỏ vào hàng Type | F01 có Type ở hàng 32 và Passed/Failed ở hàng 33; F02 tương ứng hàng 58 và 59. Không điền P/F vào hàng Type |

Workbook không tự nhận kết quả từ JUnit khi chạy lệnh. Test Pass trên terminal không tự điền ngày chạy hoặc P/F vào Excel.

## 3. Các hàm và nơi đọc mã

Các liên kết backend dưới đây dẫn tới mã được kiểm thử. Liên kết test dẫn tới bộ mã Lab03 được lệnh `test:unit` sử dụng.

| Mã | Hàm | Số ca | Mã nghiệp vụ | Mã test |
|---|---|---:|---|---|
| F01 | `BookingSettings.addMinutes` | 4 | [BookingSettings.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/booking/application/BookingSettings.java) | [Lab03BookingSettingsTests.java](../Lab03-AutomationTest/src/booking/Lab03BookingSettingsTests.java) |
| F02 | `AdminMovies.create` | 5 | [AdminMovies.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/catalog/application/AdminMovies.java) | [Lab03CatalogTests.java](../Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java) |
| F03 | `AdminMovies.archive` | 3 | [AdminMovies.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/catalog/application/AdminMovies.java) | [Lab03CatalogTests.java](../Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java) |
| F04 | `MoviePosters.upload` | 5 | [MoviePosters.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/catalog/application/MoviePosters.java) | [Lab03CatalogTests.java](../Lab03-AutomationTest/src/catalog/Lab03CatalogTests.java) |
| F05 | `IdentityService.register` | 4 | [IdentityService.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/identity/application/IdentityService.java) | [Lab03IdentityTests.java](../Lab03-AutomationTest/src/identity/Lab03IdentityTests.java) |
| F06 | `IdentityService.authenticate` | 5 | [IdentityService.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/identity/application/IdentityService.java) | [Lab03IdentityTests.java](../Lab03-AutomationTest/src/identity/Lab03IdentityTests.java) |
| F07 | `PaymentOperations.matches` | 6 | [PaymentOperations.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/payment/application/PaymentOperations.java) | [Lab03PaymentMatchesTests.java](../Lab03-AutomationTest/src/payment/Lab03PaymentMatchesTests.java) |
| F08 | `TicketQrTokens.issue` | 4 | [TicketQrTokens.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/tickets/infrastructure/TicketQrTokens.java) | [Lab03TicketQrTokensTests.java](../Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java) |
| F09 | `TicketQrTokens.recover` | 5 | [TicketQrTokens.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/tickets/infrastructure/TicketQrTokens.java) | [Lab03TicketQrTokensTests.java](../Lab03-AutomationTest/src/tickets/Lab03TicketQrTokensTests.java) |
| F10 | `VenueManagement.assign` | 5 | [VenueManagement.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/venue/application/VenueManagement.java) | [Lab03VenueManagementTests.java](../Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java) |
| F11 | `VenueManagement.saveCinema` | 6 | [VenueManagement.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/venue/application/VenueManagement.java) | [Lab03VenueManagementTests.java](../Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java) |
| F12 | `VenueManagement.createLayout` | 6 | [VenueManagement.java](../../../../backend/src/main/java/com/se113/movie_ticket_ms/modules/venue/application/VenueManagement.java) | [Lab03VenueManagementTests.java](../Lab03-AutomationTest/src/venue/Lab03VenueManagementTests.java) |
| Tổng | 12 hàm, 6 lớp test | 58 | | |

Backend cũng có các lớp `Lab03*Tests` cùng tên. Khi chạy hướng dẫn này, Maven Lab03 lấy test từ `Lab03-AutomationTest/src/` và mã nghiệp vụ từ `backend/src/main/java/`; không cộng hai bản thành hai bộ ca độc lập.

## 4. Cách thiết kế và đọc một unit test

### 4.1. Từ yêu cầu đến test case

```text
Yêu cầu / hợp đồng của hàm
    → xác định đầu vào, đầu ra và phụ thuộc
    → liệt kê điều kiện, nhánh hợp lệ và nhánh lỗi
    → chọn dữ liệu thường, biên và bất thường
    → xác định expected độc lập với actual
    → chuẩn bị mock nếu cần
    → gọi hàm thật và kiểm tra assertion
```

Đọc mã nguồn giúp tìm nhánh bị bỏ sót, nhưng không mặc định hành vi hiện có luôn đúng yêu cầu. Với bộ đang có, cần đối chiếu cả workbook và mã test; không sửa expected chỉ để làm test Pass.

### 4.2. Arrange – Act – Assert

Ví dụ diễn giải lại F01-UTC01:

```java
// Arrange: chuẩn bị dữ liệu
Instant time = Instant.parse("2026-12-20T10:00:00Z");
Instant expected = Instant.parse("2026-12-20T10:10:00Z");

// Act: gọi hàm thật
Instant actual = BookingSettings.addMinutes(time, 10);

// Assert: đối chiếu
assertEquals(expected, actual);
```

### 4.3. Những cú pháp cần hiểu

| Cú pháp | Cách đọc |
|---|---|
| `@Test` | Phương thức được JUnit thực thi như một test |
| `assertEquals(expected, actual)` | Hai giá trị phải bằng nhau |
| `assertTrue(...)` / `assertFalse(...)` | Biểu thức phải đúng / sai |
| `assertNotNull(...)` / `assertNull(...)` | Có giá trị / không có giá trị |
| `assertThrows(Type.class, ...)` | Phải phát sinh ngoại lệ thuộc loại được chỉ định |
| `mock(Type.class)` | Tạo đối tượng thay thế thành phần phụ thuộc |
| `when(...).thenReturn(value)` | Chuẩn bị kết quả cho một lời gọi trên mock |
| `doThrow(error).when(mock)...` | Giả lập lời gọi phụ thuộc bị lỗi |
| `thenAnswer(...)` | Tạo kết quả giả theo tham số thực tế được truyền vào |
| `verify(mock).method(...)` | Phương thức được gọi đúng một lần với tham số phù hợp |
| `verify(mock, never()).method(...)` | Phương thức không được gọi |
| `verifyNoInteractions(mock)` | Không có tương tác với mock đó |
| `any()` / `eq(value)` / `same(object)` | Khớp giá trị bất kỳ / giá trị bằng nhau / đúng đối tượng |
| `matches(regex)` | Tham số chuỗi phải đúng mẫu |

Mock không thay thế hàm cần kiểm thử. Ví dụ F02 chạy `AdminMovies.create()` thật, nhưng thay repository bằng mock. Dữ liệu trả từ mock là fixture được chuẩn bị, không phải bản ghi quan sát từ database thật.

## 5. Giải thích 58 ca theo từng hàm

Mã đầy đủ của ca được ghép từ mã hàm và UTC, ví dụ `F02-UTC01`. Trong từng bảng dưới đây, “kiểm tra” chỉ mô tả assertion/interaction hiện có; không ngụ ý đã bao phủ toàn bộ yêu cầu của chức năng.

### 5.1. F01 — BookingSettings.addMinutes: 4 ca

Hàm cộng thời gian theo phút, từ chối số phút không dương và kết quả ngoài miền timestamp PostgreSQL được mã Java áp dụng. `Showtimes` dùng hàm này để tính giờ kết thúc và kết thúc khoảng đệm khi kiểm tra lịch. Không có mock hoặc kết nối database.

| Ca | Dữ liệu trong mã test | Kiểm tra và lý do |
|---|---|---|
| F01-UTC01 | `2026-12-20T10:00:00Z`, 10 phút | Kết quả bằng `10:10`; dữ liệu hợp lệ thông thường |
| F01-UTC02 | Cùng thời điểm, 1 phút | Kết quả bằng `10:01`; biên dương nhỏ nhất |
| F01-UTC03 | Cùng thời điểm, 0 phút | `IllegalArgumentException`, thông báo `Duration must be a positive int32 integer.` |
| F01-UTC04 | `+294276-12-31T23:59:00Z`, 1 phút | `IllegalArgumentException`, thông báo `The resulting time cannot be represented.` |

UTC04 kiểm tra guard trong Java, không thử ghi timestamp vào PostgreSQL. Lưu ý chênh lệch đầu vào workbook tại mục 2.3.

### 5.2. F02 — AdminMovies.create: 5 ca

Luồng mã: `create(input)` → `save(null, input)` → kiểm tra trường văn bản, slug, thời lượng, URL và thể loại → `insert` → `attachGenre` → `find`. `null` là ID hiện có chưa tồn tại, tức tạo mới. Nhánh `save(existingId, input)` phục vụ sửa phim, không phải trọng tâm F02.

`repository` và `schedules` là mock. Dữ liệu chung: tên `Phim A`, mô tả `Mô tả phim`, độ tuổi `P`, ngày phát hành `2026-12-20`. Thay từng trường để cô lập lỗi.

| Ca | Đầu vào / fixture | Kiểm tra và nhánh |
|---|---|---|
| F02-UTC01 | Slug `phim-a`, 120 phút, URL HTTPS, `[Drama]`; insert trả M1, find trả Movie đã chuẩn bị | Đúng ID, `ACTIVE`, slug, duration; gọi insert đúng tham số và gắn `Genre("Drama", "drama")` |
| F02-UTC02 | Slug `Phim-A`, các trường khác hợp lệ | `InvalidMovie`; không gọi insert vì slug chứa chữ hoa |
| F02-UTC03 | Thời lượng 0 | `InvalidMovie`; không gọi insert vì thời lượng phải dương |
| F02-UTC04 | Poster `file:///a.jpg` | `InvalidMovie`; không gọi insert vì URL không phải HTTP(S) |
| F02-UTC05 | Danh sách thể loại rỗng | `InvalidMovie`; không gọi insert vì cần 1–10 thể loại |

`text()` loại null, blank, ký tự null và chuỗi quá dài, rồi bỏ khoảng trắng hai đầu. `intValueExact()` từ chối thời lượng không biểu diễn chính xác bằng int; kiểm tra tiếp từ chối giá trị ≤0. URL được kiểm tra cấu trúc, không tải ảnh thật. Thể loại được chuẩn hóa slug và loại trùng bằng `TreeMap.putIfAbsent()`.

Trạng thái `ACTIVE` ở UTC01 đến từ Movie mock trả về. Ca này kiểm tra service gửi lệnh đúng và trả dữ liệu tương ứng; chưa chứng minh default/constraint của database. Bốn ca lỗi chỉ kiểm tra loại ngoại lệ và việc không insert, không assert nội dung thông báo lỗi.

### 5.3. F03 — AdminMovies.archive: 3 ca

Luồng mã: `repository.lock(id)` → hỏi Scheduling có suất tương lai → nếu không có thì archive → đọc lại phim. Repository và hợp đồng Scheduling đều được mock.

| Ca | Fixture | Kiểm tra và nhánh |
|---|---|---|
| F03-UTC01 | Không có suất tương lai; find trả Movie `ARCHIVED` | Trả đúng Movie; gọi lock và archive. `hasFutureScreenings` không được stub riêng nên mock boolean trả false |
| F03-UTC02 | `hasFutureScreenings(M2)` trả true | `MovieConflict`; đã gọi lock nhưng không gọi archive |
| F03-UTC03 | `lock(M3)` ném `MissingMovie` | Truyền ngoại lệ ra ngoài; không gọi archive và không tương tác Scheduling |

Việc gọi mock `lock()` không chứng minh khóa database hoạt động hoặc ngăn race; cần integration/native PostgreSQL cho kết luận đó.

### 5.4. F04 — MoviePosters.upload: 5 ca

Hàm kiểm tra byte ảnh, nhận diện định dạng bằng phần đầu dữ liệu, đối chiếu MIME khai báo rồi gọi storage với tên object mới. Storage là mock. Các byte PNG/JPEG trong test là dữ liệu tối thiểu để đi qua nhánh nhận diện, không phải ảnh đầy đủ đã được trình duyệt giải mã.

| Ca | Đầu vào / mock | Kiểm tra và nhánh |
|---|---|---|
| F04-UTC01 | Byte có đầu PNG, MIME `image/png`; storage trả URL fixture | Trả đúng URL; storage nhận cùng byte, MIME PNG, tên có mẫu UUID và đuôi `.png` |
| F04-UTC02 | Byte có đầu JPEG, MIME `application/octet-stream` | Nhận diện thành JPEG; gọi storage với MIME `image/jpeg`, đuôi `.jpg` |
| F04-UTC03 | Mảng byte rỗng | `InvalidPoster`; không tương tác storage |
| F04-UTC04 | Byte `{1,2,3}`, khai báo PNG | `InvalidPoster`; không tương tác storage vì nội dung không được hỗ trợ |
| F04-UTC05 | Nội dung PNG nhưng MIME JPEG | `InvalidPoster`; không tương tác storage vì khai báo không khớp |

Bộ 5 ca chưa kiểm tra mọi nhánh như WebP, giới hạn 5 MB hoặc lỗi storage. Không có upload Supabase thật trong các ca này.

### 5.5. F05 — IdentityService.register: 4 ca

Luồng mã: kiểm tra mật khẩu → chuẩn hóa email → khóa khóa nghiệp vụ email → kiểm tra tồn tại → lấy giờ → tạo Customer chờ xác minh → tạo challenge từ mã 6 chữ số → gọi gửi mail → trả challenge ID.

Mock gồm repository tài khoản, `PasswordEncoder` và mail. Fixture cố định giờ `Instant.EPOCH`, email `an@example.test`, account/challenge ID; encoder trả chuỗi giả cho mật khẩu và mã xác minh. Không thực hiện BCrypt hay gửi email thật trong nhóm này.

| Ca | Đầu vào / fixture | Kiểm tra và nhánh |
|---|---|---|
| F05-UTC01 | Tên An, email ` AN@EXAMPLE.TEST `, mật khẩu `Password1` | Trả challenge ID; khóa và tạo với email chuẩn hóa; tạo challenge; gọi mail tới đúng email với chuỗi 6 chữ số |
| F05-UTC02 | Repository trả tài khoản đã có email | `IdentityException`: status 409, code `EMAIL_EXISTS`; không create, không gọi mail |
| F05-UTC03 | Mật khẩu `short1` | `IdentityException`: status 400, code `INVALID_PASSWORD`; không create, không gọi mail |
| F05-UTC04 | Dữ liệu hợp lệ; mail ném `DeliveryUnavailable` | Ngoại lệ truyền ra ngoài; xác nhận đã gọi create và gửi mã 6 chữ số |

UTC01 kiểm tra mẫu 6 chữ số, không đòi một mã ngẫu nhiên cố định. UTC04 không chứng minh rollback tài khoản/challenge: repository là mock và service được tạo trực tiếp, không có Spring transaction thật.

### 5.6. F06 — IdentityService.authenticate: 5 ca

Hàm chuẩn hóa email, tìm account, chọn hash, kiểm tra mật khẩu rồi kiểm tra trạng thái. Nếu hợp lệ thì trả account. Các số 401/403 dưới đây là thuộc tính của `IdentityException`, không phải HTTP response đã đi qua controller.

| Ca | Đầu vào / mock | Kiểm tra và nhánh |
|---|---|---|
| F06-UTC01 | Email viết hoa; account ACTIVE đã xác minh; encoder.matches trả true | Trả đúng account đã chuẩn bị |
| F06-UTC02 | Email không tồn tại; mock trả Optional rỗng | Status 401, code `INVALID_CREDENTIALS` |
| F06-UTC03 | Account `SUSPENSE`; mật khẩu khớp | Status 403, code `ACCOUNT_SUSPENDED` |
| F06-UTC04 | Account `PENDING_VERIFICATION`, chưa xác minh; mật khẩu khớp; không có pending challenge được mock trả về | Status 403, code `EMAIL_NOT_VERIFIED` |
| F06-UTC05 | Account ACTIVE; mật khẩu gồm 73 ký tự ASCII `x` | Status 401, code `INVALID_CREDENTIALS`; gọi `matches("invalid-password", "hash")` |

UTC05 dùng 73 ký tự ASCII nên tương ứng 73 UTF-8 byte. Quy tắc trong mã là số byte, không phải mọi chuỗi 73 ký tự đều có cùng cách tính. F06 chưa kiểm tra tất cả nhánh như sai mật khẩu ở account ACTIVE hay account DISABLED. F06 cũng không kiểm tra tạo session hoặc cookie đăng nhập.

### 5.7. F07 — PaymentOperations.matches: 6 ca

Hàm đối chiếu một Evidence với Attempt theo tham chiếu, Booking/Attempt ID, môi trường, tiền và trạng thái. Attempt fixture dùng 100.000 VND, môi trường TEST, provider FAKE, order reference O1. Hàm trả boolean; nó không xác nhận Booking, thu tiền hoặc tự chứng minh Evidence đã được provider xác thực.

| Ca | Evidence | Kiểm tra và lý do |
|---|---|---|
| F07-UTC01 | SUCCESS, 100000 VND, capture CAP1, có thời điểm xảy ra, các ID/ref khớp | true; không tương tác JDBC |
| F07-UTC02 | FAILED, 100000 VND, không capture/time | true; dữ liệu khớp và điều kiện capture/time chỉ bắt buộc với SUCCESS; không tương tác JDBC |
| F07-UTC03 | SUCCESS nhưng amount 99999 | false vì sai số tiền |
| F07-UTC04 | SUCCESS, đúng amount/capture nhưng thiếu occurrence time | false |
| F07-UTC05 | Status `UNKNOWN_CODE` | false vì ngoài tập trạng thái được chấp nhận |
| F07-UTC06 | FAILED nhưng amount null | false vì không có số tiền để đối chiếu |

`matches == true` không đồng nghĩa “thanh toán thành công”: UTC02 trả true cho một kết quả FAILED khớp giao dịch. Trạng thái `UNKNOWN` hợp lệ trong hợp đồng khác với chuỗi `UNKNOWN_CODE` của UTC05. Các ca này chưa kiểm tra toàn bộ tổ hợp ID, currency, reference hoặc callback thật.

### 5.8. F08 — TicketQrTokens.issue: 4 ca

Nhóm này kiểm tra chức năng tạo gói token với key version, ciphertext và hash. Chỉ dùng khóa tổng hợp dành cho test; không dùng khóa vận hành. Đây là kiểm tra hợp đồng đầu vào/đầu ra và round-trip, không phải đánh giá độ an toàn của thuật toán mật mã.

| Ca | Cấu hình / thao tác | Assertion hiện có |
|---|---|---|
| F08-UTC01 | Map có v1 với khóa tổng hợp 32 byte; issue v1 | Version v1; ciphertext không null, dài ít nhất 29 byte; hash đúng mẫu 64 ký tự hex; recover không null và hash của token khớp hash phát hành |
| F08-UTC02 | Map chỉ có v1 nhưng issue v2 | `IllegalStateException`, đúng thông báo `Ticket issuance key unavailable` |
| F08-UTC03 | Khóa tổng hợp chỉ 16 byte | `IllegalStateException` |
| F08-UTC04 | Version đầu vào null | `IllegalStateException` |

Nhóm này chưa chứng minh một Booking chỉ phát hành một Ticket hoặc QR hiển thị/quét được trên giao diện.

### 5.9. F09 — TicketQrTokens.recover: 5 ca

Hàm thử khôi phục token từ gói đã lưu theo key version và hash mong đợi. Cả năm ca dùng dữ liệu tổng hợp hoặc đầu ra từ `issue()` trong cùng bài test.

| Ca | Thiết lập | Assertion hiện có |
|---|---|---|
| F09-UTC01 | Gói vừa issue, đúng version và hash | Kết quả không null; riêng ca này không so sánh với một token gốc được lưu độc lập |
| F09-UTC02 | Gói hợp lệ nhưng map khôi phục không có khóa | null |
| F09-UTC03 | Gói đầu vào đã bị thay đổi so với gói vừa phát hành | null |
| F09-UTC04 | Gói hợp lệ nhưng hash mong đợi không khớp | null |
| F09-UTC05 | Đầu vào ciphertext chỉ 28 byte | null |

null là kết quả từ chối theo hợp đồng hàm, vì vậy các ca từ chối Pass khi `assertNull` đạt. Quyền sở hữu Ticket, cửa sổ check-in và số người vào rạp thuộc test khác.

### 5.10. F10 — VenueManagement.assign: 5 ca

Hàm gán layout cho Hall. Thứ tự: đọc Hall theo chế độ khóa → kiểm tra Cinema → nếu layout không đổi thì trả luôn → nếu đã khóa layout thì từ chối → kiểm tra layout tồn tại → assign → đọc lại Hall. Repository là mock.

| Ca | Fixture / yêu cầu | Kiểm tra và nhánh |
|---|---|---|
| F10-UTC01 | H1 thuộc C1, layout L1 chưa khóa; đổi sang L2; lần đọc sau trả Hall L2 | Đúng Hall ID và layout L2; gọi requireLayout và assign |
| F10-UTC02 | Hall đã khóa nhưng yêu cầu lại chính L1 | Trả Hall hiện có; không gọi assign. Đây là retry không thay đổi dữ liệu |
| F10-UTC03 | Hall thuộc C1 nhưng input chọn C2 | `Conflict`, đúng thông báo sai Cinema; không assign |
| F10-UTC04 | Hall đã khóa L1, yêu cầu đổi L2 | `Conflict`, đúng thông báo layout khóa vĩnh viễn sau Showtime đầu tiên; không assign |
| F10-UTC05 | Hall chưa khóa; requireLayout(L2) ném Missing | Truyền `Missing`; không assign |

Các ID H1/C1/L1/L2 là alias của UUID fixture. UTC02 không cho đổi layout sau khóa: nó chỉ chấp nhận yêu cầu giữ nguyên layout. Không suy từ mock `hall(id, true)` rằng khóa SQL đã được kiểm chứng.

### 5.11. F11 — VenueManagement.saveCinema: 6 ca

Hàm chuẩn hóa tên/địa chỉ, kiểm tra hai offset check-in, kiểm tra Location tồn tại rồi yêu cầu lưu Cinema. Offset là số phút mở trước/đóng sau mốc suất chiếu; không phải bốn thông số cấu hình Booking toàn hệ thống.

| Ca | Đầu vào / mock | Kiểm tra và nhánh |
|---|---|---|
| F11-UTC01 | Cinema A, opens=30, closes=15; repository trả Cinema tương ứng | ID và offset đúng; gọi requireLocation và saveCinema đúng tham số |
| F11-UTC02 | opens=0, closes=0 | Trả hai offset 0; gọi saveCinema với 0,0 |
| F11-UTC03 | opens=-1, closes=15 | `Invalid`; không gọi saveCinema |
| F11-UTC04 | opens=30.5, closes=15 | `Invalid`; không gọi saveCinema |
| F11-UTC05 | requireLocation ném Missing | `Missing`; không gọi saveCinema |
| F11-UTC06 | Tên Cinema chỉ có khoảng trắng | `Invalid`; không gọi saveCinema |

Offset Cinema cho phép 0. Không áp dụng quy tắc minutes >0 của F01 sang F11. Hai ca đầu kiểm tra giá trị trả về từ mock và lời gọi lưu, chưa xác nhận dữ liệu thật trong PostgreSQL.

### 5.12. F12 — VenueManagement.createLayout: 6 ca

Hàm nhận tên và mã ghế, kiểm tra danh sách không rỗng/trùng, giới hạn lưới A–M và 1–13, tạo tọa độ rồi sắp xếp theo hàng/cột trước khi gọi repository. Giới hạn lưới trong mã là 13×13, tối đa 169 vị trí; mỗi layout chỉ chọn các ghế cần có trong lưới đó.

| Ca | Đầu vào | Kiểm tra và nhánh |
|---|---|---|
| F12-UTC01 | Tên `  Layout A   `; ghế `[M13, A1]` | Tên thành `Layout A`; danh sách trả về `[A1, M13]`; M13 có tọa độ x=12,y=12; có gọi createLayout |
| F12-UTC02 | Tên hợp lệ; một ghế `[A1]` | Chấp nhận biên một ghế; đúng tên, danh sách và có gọi createLayout |
| F12-UTC03 | Danh sách rỗng | `Invalid`; không gọi createLayout |
| F12-UTC04 | `[A1, A1]` | `Invalid`; không gọi createLayout vì trùng |
| F12-UTC05 | `[N1]` | `Invalid`; không gọi createLayout vì hàng vượt M |
| F12-UTC06 | `[A14]` | `Invalid`; không gọi createLayout vì cột vượt 13 |

Mock dùng `thenAnswer` để trả Layout từ tên và positions mà service truyền vào. Vì vậy việc trim, sắp xếp và tính tọa độ được kiểm tra trên dữ liệu service thực sự tạo ra, nhưng thao tác lưu database vẫn là giả lập.

## 6. Tự chạy trên terminal

### 6.1. Điều kiện

Chạy từ thư mục gốc repository. Chuẩn bị Node/npm và JDK 21 cho Maven Wrapper; lần đầu có thể cần tải dependency Maven. Bộ 58 ca không cần khởi động frontend, Docker, PostgreSQL hoặc provider thật. `java -version` chỉ cho biết Java trên PATH; Maven còn có thể dùng `JAVA_HOME`, nên cần kiểm tra cả môi trường Maven khi có khác biệt phiên bản.

Trên PowerShell, thay `npm` bằng `npm.cmd` nếu execution policy chặn `npm.ps1`.

### 6.2. Toàn bộ, một lớp và một ca

```powershell
# Toàn bộ 58 ca Lab03
npm run test:unit

# Một lớp: 4 ca F01
npm run test:unit -- Lab03BookingSettingsTests

# Một ca: F02-UTC01
npm run test:unit -- "Lab03CatalogTests#f02Utc01_createsMovieAndGenre"
```

Sau `--` là selector chuyển cho runner. `#` tách tên lớp và tên phương thức. Lấy đúng tên phương thức trong file Java; ví dụ `F02-UTC01` không phải selector Maven.

Runner hiện nhận một tên lớp hoặc một cặp `Class#method`; không nhận trực tiếp mã F02, wildcard hay danh sách nhiều selector. Khi cần chỉ chạy F02 mà không chạy F03/F04, chạy lần lượt năm phương thức F02 trong cùng lớp.

### 6.3. Chọn lớp theo nhóm

| Nhóm cần chạy | Selector sau `npm run test:unit --` | Số ca |
|---|---|---:|
| F01 | `Lab03BookingSettingsTests` | 4 |
| F02–F04 | `Lab03CatalogTests` | 13 |
| F05–F06 | `Lab03IdentityTests` | 9 |
| F07 | `Lab03PaymentMatchesTests` | 6 |
| F08–F09 | `Lab03TicketQrTokensTests` | 9 |
| F10–F12 | `Lab03VenueManagementTests` | 17 |

### 6.4. Luồng script và nơi lưu kết quả

```text
package.json: test:unit
    → Lab03-AutomationTest/run-lab03.mjs test [selector]
    → lab-runtime.mjs lấy đường dẫn Maven Wrapper
    → Maven chạy test với -DfailIfNoTests=true
    → JUnit thực thi các @Test được chọn
    → Maven in tổng kết và sinh Surefire report
```

| Lệnh | Phạm vi và đầu ra |
|---|---|
| `npm run test:unit` | 58 ca Lab03; hiện Maven trực tiếp trên terminal; không tạo thư mục evidence Lab04 |
| `npm run test:backend` | Bộ unit backend rộng hơn, có cả các lớp Lab03; loại nhóm Integration/Persistence và một số lớp theo runner |
| `npm run test:lab02` hoặc `npm run test:lab03` | Cùng gọi runner Lab04 với `--only Unit`; chạy 58 ca và tạo manifest/log/CSV trong `artifacts/lab04/evidence/<run-id>/` |
| `npm run test:lab03:reports` | Chạy lại Lab03 và tạo Allure; có bước clean đầu ra Lab03 |
| `npm run test:lab03:serve` | Mở báo cáo Allure qua server cục bộ |
| `npm run test:lab03:mutation` | Chạy PIT trong phạm vi cấu hình; không đại diện toàn bộ backend |

Báo cáo gốc Lab03 nằm ở `artifacts/lab03-maven/surefire-reports/`. Chạy chọn một lớp/phương thức không tự xóa tất cả XML cũ của lớp khác; chỉ dùng báo cáo đúng selector và thời gian vừa chạy để kết luận. Không chạy đồng thời các lệnh cùng sử dụng đầu ra Maven Lab03.

### 6.5. Đọc terminal

Ví dụ kết quả mong đợi khi toàn bộ bộ test chạy đạt, không phải bản ghi chạy mới của tài liệu:

```text
Tests run: 58, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

| Trường hợp | Cách hiểu |
|---|---|
| Failures | Assertion không đạt |
| Errors | Có lỗi thực thi được test framework ghi nhận |
| Skipped | Ca bị bỏ qua; không tính là Pass |
| `assertThrows` nhận đúng ngoại lệ | Có thể Pass; đây là expected của ca dữ liệu sai |
| Tên lớp/phương thức không tồn tại, không ca nào chạy | Lệnh test:unit báo thất bại nhờ `failIfNoTests=true` |
| Cảnh báo Lombok / Mockito / Java agent | Không tự đồng nghĩa test Fail; đọc tổng kết và exit code. Dùng đúng JDK dự án, xử lý tương thích công cụ riêng khi cần |

Maven mặc định in tổng kết theo lớp, không in một dòng PASS cho từng phương thức. Xem tên phương thức và kết quả chi tiết trong Surefire XML hoặc báo cáo phù hợp.

## 7. Cách tự giải thích một ca khi học hoặc trình bày

| Câu hỏi | Nội dung cần chỉ ra |
|---|---|
| Đang kiểm tra hàm nào, dùng để làm gì? | Tên lớp/hàm, đầu vào, đầu ra, trách nhiệm |
| Vì sao chọn dữ liệu này? | Dữ liệu thường, biên hoặc nhánh từ chối cụ thể |
| Cần chuẩn bị gì? | Trạng thái và giá trị mock, thời gian cố định, ID fixture |
| Dòng nào gọi mã thật? | Lời gọi trong phần Act |
| Code đi vào nhánh nào? | Điều kiện if/exception/return liên quan |
| Điều gì quyết định Pass? | Từng assertion và verify; không chỉ nói “BUILD SUCCESS” |
| Có thể kết luận tới đâu? | Phân biệt logic trong bộ nhớ với DB, API, giao diện và provider thật |

Ví dụ F02-UTC03: “Tôi truyền thời lượng 0, giữ các trường khác hợp lệ. Hàm create gọi save và bị từ chối ở điều kiện duration <= 0. Ca Pass khi nhận InvalidMovie và repository.insert không được gọi. Ca này không kiểm tra HTTP 400 hoặc transaction PostgreSQL.”

## 8. Giới hạn và cách sử dụng kết quả

58 ca Pass chỉ xác nhận các assertion trong bộ này đã đạt trên lần chạy đó. Không tự suy ra 100% branch coverage, không có lỗi, đạt tải 50 phiên hoặc hoàn thành Test Plan.

`@Transactional` không tự hoạt động khi unit test khởi tạo service bằng `new`. Test mock repository không chứng minh SQL constraint, commit/rollback hay khóa đồng thời. F07 không thay thế kiểm tra xác thực callback; F08/F09 không thay thế kiểm tra quyền sở hữu và check-in; F04 không thay thế upload thật.

Khi cần ghi kết quả vào workbook hoặc báo cáo, đối chiếu mã Fxx-UTCyy, selector đã chạy, expected/actual, ngày thực thi và nguồn bằng chứng. Giải quyết chênh lệch tại mục 2.3 trước khi khẳng định workbook và script khớp đầy đủ. Không sử dụng sheet mẫu hoặc kết quả cũ như bằng chứng của lần chạy mới.

Các tài liệu liên quan: [hướng dẫn Lab03](../Lab03-AutomationTest/README.md), [hướng dẫn chạy tests](../../../setup/running-tests.md), [ma trận truy vết](../../../../tests/traceability/lab-test-matrix.md). Địa chỉ ô Result trong ma trận cần được đối chiếu với nhãn hàng thực tế như lưu ý ở mục 2.3.
