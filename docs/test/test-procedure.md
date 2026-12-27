# Quy trình kiểm thử Online Movie Ticket Booking

Tài liệu hướng dẫn chuẩn bị, thực hiện, ghi bằng chứng và đánh giá kiểm thử. Phần cuối giữ nguyên điều kiện, bước và kết quả mong đợi của 99 ca Lab 1. Các hướng dẫn bổ sung trong tài liệu là đề xuất thực hiện, chưa phải kết quả chạy.

## 1. Giới thiệu

### 1.1. Mục đích

Kiểm chứng ứng dụng đáp ứng SRS và quy tắc nghiệp vụ, đặc biệt là quyền truy cập, tính nguyên tử khi giữ ghế, xác minh thanh toán, phát hành vé và giới hạn lượt vào.

### 1.2. Tổng quan dự án

Frontend React/TypeScript giao tiếp với backend Spring Boot qua REST. PostgreSQL lưu dữ liệu. Có 8 module nghiệp vụ gồm Identity, Catalog, Venue, Scheduling, Booking, Payment, Tickets và Ticket Validation. Lab 1 tổ chức kiểm thử theo 13 nhóm chức năng.

### 1.3. Tài liệu tham khảo

- [Test Plan](test-plan.md)
- [SRS](../reports/Software_Requirements_Specification.docx)
- [Quy tắc nghiệp vụ](../requirements/business-rules.md)
- [Kiến trúc](../design/software-structure.md)
- [Hướng dẫn chạy test](../setup/running-tests.md)
- [Lab 1 và truy vết](../../tests/traceability/lab01.md)
- [Ca Lab 1 gốc](../reports/Lab/Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls)
- [Bộ ca Lab 1 dạng JSON](../reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json)

### 1.4. Phạm vi

Kiểm tra 13 nhóm Lab 1, các nhánh xử lý backend, giao diện desktop/mobile, tích hợp API và PostgreSQL, quyền truy cập và hiệu năng theo môi trường đã thống nhất. Phạm vi nghiệm thu cụ thể cần ghi theo phiên bản phát hành.

### 1.5. Ràng buộc

Chỉ dùng dữ liệu tổng hợp và PostgreSQL cô lập cho test có ghi dữ liệu. Dùng fake provider cho tự động hóa. SePay Test Mode và PayPal Sandbox cần cấu hình và bằng chứng riêng. Dùng thời gian server để kiểm tra hạn. Giới hạn ban đầu là 10 ghế, 10 phút giữ, 15 phút đệm và 180 phút báo trước hoàn tiền. Khi chạy phải đọc cấu hình thực tế và snapshot liên quan.

### 1.6. Rủi ro

Ưu tiên lỗi trùng ghế, thanh toán trùng, vượt quyền, vượt lượt vào và mất lịch sử. Các rủi ro khác gồm đồng hồ lệch, fixture dùng chung, API giả che lỗi tích hợp, browser không khởi động và provider không sẵn sàng. Ghi Blocked hoặc Not Run kèm lý do khi chưa có bằng chứng.

## 2. Yêu cầu kiểm thử

### 2.1. Chức năng

| Nhóm | Nội dung |
|---|---|
| 3.1 | Tài khoản, xác minh, đăng nhập, khôi phục, phân quyền |
| 3.2 | Hồ sơ, đổi email, vé cá nhân |
| 3.3 | Phim, tìm kiếm, poster, lưu trữ |
| 3.4 | Địa điểm, rạp, phòng, layout và cửa sổ check-in |
| 3.5 | Suất chiếu, xung đột và thời gian đệm |
| 3.6 | Chọn ghế, giữ ghế, hết hạn và tranh chấp |
| 3.7 | Thanh toán, retry, đối soát và phát hành vé |
| 3.8 | Vé, QR và lịch sử |
| 3.9 | Xem trước QR, xác nhận nhóm và audit |
| 3.10 | Bán tại quầy, thu tiền, in vé |
| 3.11 | Yêu cầu hoàn tiền, duyệt và xác nhận chuyển tiền |
| 3.12 | Cấu hình và phiên bản thông số |
| 3.13 | Báo cáo doanh thu, lợi nhuận, chốt và xuất Excel |

### 2.2. Phi chức năng

Đo p95 API đọc sơ đồ ghế không quá 2 giây trong workload đã thống nhất với ít nhất 50 phiên đồng thời. Kiểm tra phân quyền phía server, xác thực bằng chứng thanh toán, chống lặp, bảo toàn dữ liệu lịch sử, khả năng phục hồi và các mục tiêu sao lưu theo ADR 0017. Đánh giá giao diện desktop và viewport 375 px.

### 2.3. Ngoài phạm vi mặc định

Thanh toán thẻ LIVE, hủy Booking đã xác nhận tùy ý bởi Admin và tự hủy vé đã mua không thuộc luồng được duyệt. Stress và Volume cần chốt workload riêng trước khi chạy. Kiểm thử khôi phục và vận hành thực tế cần người phụ trách hạ tầng và bằng chứng riêng.

## 3. Chiến lược và cách thực hiện

### 3.1. Kiểm thử chức năng

**Mục tiêu** kiểm tra luồng đúng, sai và biên theo yêu cầu.

**Kỹ thuật** chọn ca từ SRS, phân vùng tương đương, giá trị biên và chuyển trạng thái. Tạo fixture riêng, chạy qua UI hoặc API, đối chiếu kết quả và trạng thái lưu.

**Tiêu chí hoàn thành** mỗi ca trong phạm vi có kết quả, bằng chứng và liên kết yêu cầu. Luồng P0/P1 được thực thi và đạt theo tiêu chí nghiệm thu.

**Lưu ý** cấu hình và deadline lấy từ server. Các ca Lab 1 bên dưới giữ mã gốc.

### 3.2. Kiểm thử giao diện

**Mục tiêu** bảo đảm người dùng đọc và thao tác được trên desktop/mobile.

**Kỹ thuật** mở trang ở desktop và 375 px, dùng Tab/Enter, thử loading, dữ liệu rỗng, lỗi mạng và reload. Ghi ảnh trước/sau ở cùng trạng thái.

**Tiêu chí hoàn thành** trường và nút không bị che, focus rõ, lỗi có hướng phục hồi, không mất dữ liệu đã lưu.

**Lưu ý** đánh dấu rõ API giả hay backend thật trong bằng chứng.

### 3.3. Kiểm thử toàn vẹn dữ liệu và cơ sở dữ liệu

**Mục tiêu** bảo vệ quan hệ Booking, ghế, Payment và Ticket.

**Kỹ thuật** tạo Booking hai ghế, xác nhận bằng bằng chứng hợp lệ, đọc trạng thái qua API và truy vấn chỉ đọc trên DB test. Mô phỏng lỗi phát hành vé, kiểm tra rollback, đối soát lại cùng Attempt. Chạy hai transaction tranh cùng ghế.

**Tiêu chí hoàn thành** chỉ một chủ ghế, một Ticket mỗi Booking, không có xác nhận dở dang hoặc hiệu ứng lặp.

**Lưu ý** dùng kết nối độc lập cho tranh chấp; không sửa dữ liệu thật.

### 3.4. Kiểm thử chu kỳ nghiệp vụ

**Mục tiêu** kiểm tra các module phối hợp đúng xuyên suốt.

**Kỹ thuật** Admin tạo phim, rạp và suất; Customer xác minh, đăng nhập, chọn ghế, giữ và thanh toán; mở vé, Staff xác nhận lượt vào, Admin đối chiếu báo cáo. Chạy thêm chu kỳ thanh toán thất bại rồi retry, bán tại quầy và hoàn tiền.

**Tiêu chí hoàn thành** mọi bước liên kết cùng ID, đúng quyền, đúng giá và số lượt.

**Lưu ý** dùng provider giả có kiểm soát hoặc sandbox được cấu hình; ghi rõ loại bằng chứng.

### 3.5. Đo hiệu năng

**Mục tiêu** đo độ trễ và xác định điểm chậm.

**Kỹ thuật** ghi cấu hình máy, số suất/ghế, pool DB và workload. Chạy k6, ghi p50/p95/p99, lỗi, timeout, CPU/RAM và kết nối. Lặp trên cùng cấu hình.

**Tiêu chí hoàn thành** p95 API đọc ghế ≤2 giây ở tải đã thống nhất, có số liệu và tỷ lệ lỗi.

**Lưu ý** lưu cả request lỗi và điều kiện đo.

### 3.6. Kiểm thử tải

**Mục tiêu** xác minh hệ thống phục vụ ít nhất 50 phiên đặt vé đồng thời.

**Kỹ thuật** chuẩn bị DB test và JAR, chạy `npm.cmd run test:load:seats` theo hướng dẫn. Kiểm tra kết quả k6 và kiểm tra giữ ghế đồng thời sau tải.

**Tiêu chí hoàn thành** đủ phiên, đạt p95 và không trùng ghế hoặc mất tính nhất quán.

**Lưu ý** chỉ chạy trên môi trường cô lập. Lệnh yêu cầu k6 và container test.

### 3.7. Kiểm thử quá tải

**Mục tiêu** tìm dấu hiệu bão hòa và khả năng phục hồi khi vượt tải dự kiến.

**Kỹ thuật** nếu được đưa vào đợt chạy, tăng dần 50, 100, 200, 500 phiên theo kế hoạch được duyệt. Ghi độ trễ, lỗi, tài nguyên từng mức, giảm tải và kiểm tra phục hồi.

**Tiêu chí hoàn thành** có đường cong tải và giới hạn quan sát được, không hỏng dữ liệu. Chốt ngưỡng dừng trước khi chạy.

**Lưu ý** các mức trên là đề xuất, chưa phải kết quả đo.

### 3.8. Kiểm thử khối lượng dữ liệu

**Mục tiêu** đánh giá tìm kiếm, phân trang và báo cáo khi dữ liệu lớn.

**Kỹ thuật** nếu trong phạm vi, sinh dữ liệu tổng hợp theo quan hệ hợp lệ ở nhiều mức. Đo thời gian tìm phim, lịch sử, báo cáo và kích thước DB từng mức.

**Tiêu chí hoàn thành** có số liệu theo mức, kết quả đúng và không mất quan hệ. Ngưỡng thời gian được thống nhất trước.

**Lưu ý** chưa có quy mô bắt buộc cho Volume; ghi rõ ngoài phạm vi nếu chưa thực hiện.

### 3.9. Kiểm thử bảo mật và phân quyền

**Mục tiêu** xác nhận quyền được kiểm tra tại backend.

**Kỹ thuật** dùng phiên Guest, Customer A/B, Admin, Staff hai Cinema. Thử gọi API sai vai trò, sai chủ sở hữu, ngoài Cinema, thiếu CSRF khi thay đổi dữ liệu. Kiểm tra callback sai xác thực và log đã che thông tin nhạy cảm.

**Tiêu chí hoàn thành** yêu cầu trái quyền bị từ chối, không lộ dữ liệu và không thay đổi giao dịch.

**Lưu ý** dùng tài khoản test, giữ cookie và token ngoài báo cáo.

### 3.10. Kiểm thử hồi quy

**Mục tiêu** xác nhận lỗi đã sửa và các luồng liên quan vẫn đúng.

**Kỹ thuật** chạy lại ca tái hiện trên build mới, chạy nhóm phụ thuộc. Khi sửa Booking, chạy thêm Payment, Tickets, Refund và Check-in. Ghi build và bằng chứng mới.

**Tiêu chí hoàn thành** ca sửa đạt và không xuất hiện lỗi mới trong phạm vi đã chọn.

**Lưu ý** lỗi chỉ đóng khi đã có kết quả retest.

### 3.11. Công cụ

JUnit/Mockito kiểm tra logic và nhánh xử lý. Spring Boot Test và PostgreSQL kiểm tra API, phân quyền, transaction. TestCafe chạy trình duyệt. Vitest kiểm tra component. k6 đo tải. Coverage Java cần cấu hình công cụ đo trước khi công bố số liệu.

## 4. Nguồn lực và trách nhiệm

Test Lead quản lý phạm vi, rủi ro và duyệt báo cáo. QA chuẩn bị ca, chạy UI/API và ghi lỗi. Developer chạy unit/integration và sửa lỗi. Người quản lý môi trường chuẩn bị DB, fixture và giám sát tải. Chủ dự án quyết định nghiệm thu. Nhóm nhỏ có thể kiêm nhiệm và cần ghi người thực hiện thực tế.

Chuẩn bị JDK 21, Node/npm, Maven Wrapper, Docker, PostgreSQL test, Chrome và k6 khi đo tải. Xem [hướng dẫn cài đặt](../setup/frameworks.md) và [hướng dẫn chạy](../setup/running-tests.md). Không đưa secrets vào log hoặc báo cáo.

## 5. Các mốc kiểm thử

Lịch dưới đây là mẫu lập kế hoạch, cần điền ngày và người phụ trách theo lịch nhóm.

| Mốc | Công sức dự kiến | Bắt đầu | Kết thúc |
|---|---:|---|---|
| Lập kế hoạch | 4 người-ngày | Chưa chốt | Chưa chốt |
| Thiết kế kiểm thử | 4 người-ngày | Chưa chốt | Chưa chốt |
| Thực hiện và hồi quy | 20 người-ngày | Chưa chốt | Chưa chốt |
| Đánh giá và báo cáo | 2 người-ngày | Chưa chốt | Chưa chốt |

## 6. Sản phẩm bàn giao

| Sản phẩm | Nguồn | Ngày bàn giao | Người giao | Người nhận |
|---|---|---|---|---|
| Test Plan | [test-plan.md](test-plan.md) | Chưa chốt | Chưa phân công | Chưa phân công |
| Test Cases | [tests/test-cases](../../tests/test-cases/) và Lab 1 | Chưa chốt | Chưa phân công | Chưa phân công |
| Test Report | Báo cáo theo lần chạy và bằng chứng | Chưa chốt | Chưa phân công | Chưa phân công |

## 7. Quy trình thực thi từng bước

1. Ghi commit/build, ngày chạy, người chạy, phạm vi và môi trường. Chọn ca theo mã và đọc điều kiện trước.
2. Kiểm tra Java bằng `java -version`, Node bằng `node --version`, Docker bằng `docker --version`. Chọn JDK 21 và cài dependency theo hướng dẫn dự án.
3. Chuẩn bị PostgreSQL test riêng. Với runner G1–G6, dùng container được nêu trong hướng dẫn. Kiểm tra DB đích trước khi chạy ca ghi dữ liệu.
4. Tạo dữ liệu qua fixture hoặc luồng hợp lệ. Chuẩn bị tài khoản hai vai trò, phim, Cinema, Hall, Showtime, ghế và trạng thái giao dịch theo ca. Ghi ID để đối chiếu.
5. Chạy lint/build và smoke môi trường. Nếu ứng dụng hoặc DB test không sẵn sàng, ghi Blocked cho ca bị ảnh hưởng.
6. Chạy unit và security, kiểm tra nhánh validation, lỗi và trạng thái. Chạy integration với DB test để xác minh commit, rollback và tranh chấp.
7. Thực hiện từng bước Lab 1 theo thứ tự. Ghi kết quả quan sát, so với expected, lưu ảnh/log đã che dữ liệu nhạy cảm. Kiểm tra API/DB khi ca yêu cầu.
8. Với ca đồng thời, dùng hai phiên độc lập hoặc runner native có đồng bộ request. Kiểm tra kết quả cuối của cả hai và dữ liệu lưu.
9. Ghi Pass khi toàn bộ bước và expected đạt, Fail khi sai, Blocked khi điều kiện ngăn chạy, Not Run khi chưa chạy. Không suy Pass từ tên suite tương tự.
10. Với Fail, lập defect gồm mã ca, build, dữ liệu, bước tái hiện, expected/actual, severity và bằng chứng. Sau sửa, chạy retest và hồi quy nhóm liên quan.
11. Tổng hợp số ca từng trạng thái, lỗi còn mở, phạm vi mock/DB/provider và rủi ro. Chỉ nghiệm thu theo tiêu chí đã thống nhất.

### 7.1. Lệnh tham khảo trên PowerShell

Chạy từ thư mục gốc. Các lệnh có thao tác DB cần môi trường test theo hướng dẫn.

```powershell
npm.cmd run lint:frontend
npm.cmd run test:frontend
npm.cmd run build:frontend
npm.cmd run test:e2e:browser
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --list
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01-manual.mjs TC-3.1-01
```

Để chạy tích hợp Booking, Payment và browser, xem các runner G5/G6 trong [hướng dẫn chạy](../setup/running-tests.md). Lệnh Lab 1 tự động chỉ chạy các ca đã ánh xạ. Phần còn lại cần thực hiện thủ công hoặc ghi Not Run.

### 7.2. Ghi kết quả

| Trường | Giá trị cần ghi |
|---|---|
| Case ID, Requirement | Mã ca và yêu cầu |
| Build, môi trường | Commit, DB test, browser, loại provider |
| Tester, thời gian | Người chạy và thời điểm |
| Actual | Quan sát thực tế từng bước |
| Status | Pass, Fail, Blocked hoặc Not Run |
| Evidence, Defect | Đường dẫn ảnh/log và mã lỗi nếu có |

Lưu bằng chứng sinh ra trong `artifacts/`. Tỷ lệ thực thi bằng (Pass + Fail) / tổng ca. Tỷ lệ đạt trên ca đã thực thi bằng Pass / (Pass + Fail). Ghi chưa xác định nếu mẫu số bằng 0.

## 8. Các bước chi tiết theo 99 ca Lab 1

Các mục dưới đây trích từ bộ ca Lab 1 qua bản JSON. Đọc điều kiện trước khi chạy và ghi kết quả riêng cho từng mã. Các bước cần API hoặc DB phải được thực hiện trên môi trường test được cấp quyền. Đây là đặc tả, chưa xác nhận kết quả thực thi.

### 8.1. Tài khoản

#### TC-3.1-01 — Đăng ký bằng email hợp lệ

**Yêu cầu** SRS BM01; ID-01; GUI + API

**Điều kiện trước** Khách chưa đăng nhập; new.customer@example.test chưa được sử dụng; email test hoạt động.

**Các bước thực hiện**

1. Mở /register trên desktop và màn hình rộng 375 px; kiểm tra các trường và nút không bị che hoặc cắt.
2. Nhập tên, email mới, mật khẩu hợp lệ và xác nhận điều khoản.
3. Gửi form, kiểm tra màn hình xác minh và thử đăng nhập trước khi nhập mã.

**Kết quả mong đợi** Form hiển thị đầy đủ; tạo một Customer chờ xác minh và gửi mã tới đúng email; chưa đăng nhập bình thường được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-02 — Đăng ký bằng email đã tồn tại

**Yêu cầu** SRS BM01; ID-01; GUI + API

**Điều kiện trước** Email test đã thuộc một tài khoản.

**Các bước thực hiện**

1. Chuẩn bị một email đã thuộc tài khoản trong dữ liệu test.
2. Mở /register, nhập email đó cùng các thông tin hợp lệ khác.
3. Gửi form và tra cứu số tài khoản sử dụng email này.

**Kết quả mong đợi** Form báo lỗi phù hợp; không tạo Customer thứ hai.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-03 — Xác minh bằng mã đúng còn hạn

**Yêu cầu** SRS BM02; ID-01; GUI + API

**Điều kiện trước** Customer mới đang chờ xác minh; email test cung cấp mã sáu chữ số còn hạn.

**Các bước thực hiện**

1. Đăng ký một Customer mới và lấy mã xác minh còn hạn từ dịch vụ email test.
2. Nhập mã vào màn hình xác minh rồi xác nhận.
3. Đăng nhập bằng tài khoản vừa xác minh.

**Kết quả mong đợi** Tài khoản được kích hoạt một lần và đăng nhập được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-04 — Nhập mã xác minh sai

**Yêu cầu** SRS BM02; ID-01; GUI + API

**Điều kiện trước** Customer mới đang chờ xác minh; biết mã hợp lệ để chọn một mã khác.

**Các bước thực hiện**

1. Đăng ký một Customer mới và giữ tài khoản ở trạng thái chờ xác minh.
2. Nhập một mã sáu chữ số khác mã hợp lệ rồi xác nhận.
3. Thử đăng nhập bằng tài khoản đó.

**Kết quả mong đợi** Báo mã không hợp lệ; tài khoản vẫn chờ xác minh và không đăng nhập được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-05 — Nhập mã xác minh hết hạn

**Yêu cầu** SRS BM02; ID-01; API

**Điều kiện trước** Có mã xác minh và đồng hồ test điều khiển được.

**Các bước thực hiện**

1. Đăng ký một Customer mới và lấy mã xác minh.
2. Dùng đồng hồ test đưa thời điểm hiện tại qua hạn của mã.
3. Nhập mã đã hết hạn, xác nhận và kiểm tra trạng thái tài khoản.

**Kết quả mong đợi** Mã bị từ chối; tài khoản không được kích hoạt.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-06 — Gửi lại mã xác minh

**Yêu cầu** SRS BM02; ID-01; GUI + API

**Điều kiện trước** Customer đang chờ xác minh và đã qua thời gian chờ gửi lại.

**Các bước thực hiện**

1. Đăng ký một Customer mới và lưu mã xác minh đầu tiên.
2. Chọn Gửi lại mã khi đã đủ thời gian cho phép; lấy mã mới từ dịch vụ email test.
3. Thử xác minh bằng mã cũ, sau đó xác minh bằng mã mới.

**Kết quả mong đợi** Mã cũ không còn hiệu lực; mã mới còn hạn kích hoạt được tài khoản.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-07 — Đăng nhập bằng mật khẩu, tải lại và đăng xuất

**Yêu cầu** SRS BM03; ID-02; GUI + API

**Điều kiện trước** Customer ACTIVE có mật khẩu hợp lệ.

**Các bước thực hiện**

1. Mở /login trên desktop và màn hình rộng 375 px; kiểm tra form không bị che hoặc cắt.
2. Đăng nhập bằng Customer ACTIVE, sau đó tải lại trang.
3. Chọn Đăng xuất rồi thử mở lại trang yêu cầu đăng nhập.

**Kết quả mong đợi** Form hiển thị đầy đủ; đăng nhập tạo phiên, tải lại vẫn đúng Customer; đăng xuất kết thúc phiên cũ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-08 — Đăng nhập bằng mật khẩu sai

**Yêu cầu** SRS BM03; ID-02; GUI + API

**Điều kiện trước** Customer ACTIVE có email và mật khẩu xác định.

**Các bước thực hiện**

1. Mở /login và nhập email của Customer ACTIVE.
2. Nhập mật khẩu sai rồi gửi form.
3. Kiểm tra thông báo và gọi API xem phiên hiện tại.

**Kết quả mong đợi** Hiển thị lỗi đăng nhập; không tạo phiên.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-09 — Đăng nhập Google với email đã xác minh

**Yêu cầu** SRS BM03; ID-02; GUI + API/OIDC

**Điều kiện trước** Fixture Google hợp lệ có email_verified=true và email mới.

**Các bước thực hiện**

1. Cấu hình fixture Google trả danh tính hợp lệ với email_verified=true và email mới.
2. Chọn đăng nhập Google và hoàn tất callback test.
3. Đăng xuất, đăng nhập lại bằng cùng danh tính Google và đối chiếu Customer ID.

**Kết quả mong đợi** Tạo Customer ACTIVE không cần mã email; lần sau giữ cùng Customer ID, không tạo tài khoản thứ hai.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-10 — Google trả email chưa xác minh

**Yêu cầu** SRS BM03; ID-02; API/OIDC

**Điều kiện trước** Fixture Google có email_verified=false.

**Các bước thực hiện**

1. Cấu hình fixture Google trả email_verified=false.
2. Chọn đăng nhập Google và hoàn tất callback test.
3. Kiểm tra phiên đăng nhập và tra cứu tài khoản theo email vừa dùng.

**Kết quả mong đợi** Không kích hoạt Customer và không tạo phiên đăng nhập.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-11 — Customer truy cập chức năng Admin

**Yêu cầu** SRS BM03; ID-04; GUI + API

**Điều kiện trước** Customer ACTIVE đã đăng nhập.

**Các bước thực hiện**

1. Đăng nhập bằng một tài khoản Customer ACTIVE.
2. Mở trực tiếp đường dẫn trang Admin.
3. Gọi một API Admin được bảo vệ bằng cùng phiên Customer và kiểm tra dữ liệu sau yêu cầu.

**Kết quả mong đợi** Giao diện không cấp chức năng Admin; server từ chối API và không đổi dữ liệu.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-12 — Đặt lại mật khẩu bằng token hợp lệ

**Yêu cầu** SRS BM04; ID-03; GUI + API

**Điều kiện trước** Customer ACTIVE có email hiện hành đã xác minh; email test cấp token còn hạn.

**Các bước thực hiện**

1. Yêu cầu đặt lại mật khẩu cho Customer và lấy liên kết còn hạn từ dịch vụ email test.
2. Mở liên kết, nhập và xác nhận mật khẩu mới hợp lệ rồi gửi form.
3. Đăng nhập bằng mật khẩu mới, kiểm tra phiên cũ và thử dùng lại liên kết.

**Kết quả mong đợi** Mật khẩu mới hoạt động trên cùng Customer ID; phiên cũ mất hiệu lực; token dùng lại không đổi mật khẩu.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-13 — Token đặt lại mật khẩu hết hạn

**Yêu cầu** SRS BM04; ID-03; API

**Điều kiện trước** Customer đủ điều kiện có token; điều khiển được đồng hồ test.

**Các bước thực hiện**

1. Yêu cầu đặt lại mật khẩu cho Customer đủ điều kiện và lấy token.
2. Dùng đồng hồ test đưa thời điểm hiện tại qua hạn của token.
3. Gửi mật khẩu mới bằng token đó rồi thử đăng nhập bằng mật khẩu mới.

**Kết quả mong đợi** Yêu cầu bị từ chối; mật khẩu và Customer ID không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-14 — Customer Google tạo mật khẩu đầu tiên

**Yêu cầu** SRS BM04; ID-03; GUI + API

**Điều kiện trước** Customer ACTIVE tạo bằng Google, chưa có mật khẩu; email hiện hành đã xác minh.

**Các bước thực hiện**

1. Chuẩn bị Customer Google và yêu cầu liên kết đặt lại mật khẩu.
2. Mở liên kết và đặt mật khẩu đầu tiên hợp lệ.
3. Đăng nhập lần lượt bằng mật khẩu mới và Google; đối chiếu Customer ID và vé đã có.

**Kết quả mong đợi** Hai cách đăng nhập trỏ về cùng Customer ID và giữ Booking/Ticket; không tạo Customer mới.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-15 — Admin và Staff không dùng Quên mật khẩu

**Yêu cầu** SRS BM04; ID-03; API

**Điều kiện trước** Có email của Admin ACTIVE và Staff ACTIVE.

**Các bước thực hiện**

1. Chuẩn bị email của một Admin ACTIVE và một Staff ACTIVE.
2. Lần lượt gửi yêu cầu Quên mật khẩu cho từng email.
3. Kiểm tra token, email khôi phục và trạng thái mật khẩu của hai tài khoản.

**Kết quả mong đợi** Không cấp token hoặc gửi email khôi phục cho hai vai trò; mật khẩu không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-16 — Admin tự đổi mật khẩu thành công

**Yêu cầu** SRS BM24; ID-24; GUI + API

**Điều kiện trước** Admin đăng nhập ở hai phiên độc lập; biết mật khẩu hiện tại.

**Các bước thực hiện**

1. Đăng nhập Admin ở hai phiên độc lập và mở Đổi mật khẩu trong dashboard.
2. Ở phiên thứ nhất, nhập mật khẩu hiện tại đúng, mật khẩu mới hợp lệ và xác nhận khớp; gửi form.
3. Kiểm tra hai phiên; đăng xuất rồi thử đăng nhập bằng mật khẩu cũ và mới.

**Kết quả mong đợi** Phiên đang thao tác tiếp tục dùng được; phiên kia và mật khẩu cũ hết hiệu lực; mật khẩu mới đăng nhập được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-17 — Staff tự đổi mật khẩu thành công

**Yêu cầu** SRS BM24; ID-24; GUI + API

**Điều kiện trước** Staff đăng nhập ở hai phiên độc lập; biết mật khẩu hiện tại.

**Các bước thực hiện**

1. Đăng nhập Staff ở hai phiên độc lập và mở Đổi mật khẩu trong dashboard.
2. Ở phiên thứ nhất, nhập mật khẩu hiện tại đúng, mật khẩu mới hợp lệ và xác nhận khớp; gửi form.
3. Kiểm tra hai phiên; đăng xuất rồi thử đăng nhập bằng mật khẩu cũ và mới.

**Kết quả mong đợi** Phiên đang thao tác tiếp tục dùng được; phiên kia và mật khẩu cũ hết hiệu lực; mật khẩu mới đăng nhập được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-18 — Sai mật khẩu hiện tại

**Yêu cầu** SRS BM24; ID-24; GUI + API

**Điều kiện trước** Admin hoặc Staff đã đăng nhập.

**Các bước thực hiện**

1. Đăng nhập Admin hoặc Staff và mở Đổi mật khẩu.
2. Nhập sai mật khẩu hiện tại, nhập mật khẩu mới hợp lệ và xác nhận khớp; gửi form.
3. Kiểm tra thông báo, phiên hiện tại và thử đăng nhập bằng mật khẩu mới.

**Kết quả mong đợi** Báo lỗi; mật khẩu không đổi; phiên hiện tại vẫn hợp lệ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-19 — Xác nhận mật khẩu mới không khớp

**Yêu cầu** SRS BM24; ID-24; GUI + API

**Điều kiện trước** Admin hoặc Staff đã đăng nhập.

**Các bước thực hiện**

1. Đăng nhập Admin hoặc Staff và mở Đổi mật khẩu.
2. Nhập đúng mật khẩu hiện tại nhưng hai giá trị mật khẩu mới và xác nhận khác nhau.
3. Gửi form; kiểm tra thông báo và thử đăng nhập bằng giá trị mật khẩu mới.

**Kết quả mong đợi** Form báo lỗi; mật khẩu không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-20 — Admin tạo Staff hợp lệ

**Yêu cầu** SRS BM25; ID-25; GUI + API

**Điều kiện trước** Admin đã đăng nhập; email Staff mới chưa được sử dụng.

**Các bước thực hiện**

1. Mở /admin/users trên desktop và màn hình rộng 375 px; kiểm tra form tạo Staff hiển thị đầy đủ.
2. Nhập email mới, thông tin bắt buộc và mật khẩu ban đầu hợp lệ; gửi form.
3. Kiểm tra tài khoản trong Users, sau đó đăng nhập bằng tài khoản Staff vừa tạo.

**Kết quả mong đợi** Tài khoản có vai trò CINEMA_STAFF, trạng thái ACTIVE và đăng nhập được; form hiển thị đầy đủ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-21 — Hai yêu cầu tạo Staff cùng email

**Yêu cầu** SRS BM25; ID-25; API

**Điều kiện trước** Email mới chưa tồn tại; có hai phiên Admin độc lập.

**Các bước thực hiện**

1. Chuẩn bị một email mới và hai phiên Admin độc lập.
2. Gửi yêu cầu tạo Staff cùng email gần đồng thời từ hai phiên.
3. Tra cứu tài khoản theo email đó và kiểm tra kết quả của cả hai yêu cầu.

**Kết quả mong đợi** Chỉ một tài khoản được tạo; yêu cầu còn lại bị từ chối do trùng email.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.1-22 — Tài khoản thiếu quyền tạo Staff

**Yêu cầu** SRS BM25; ID-25; API

**Điều kiện trước** Customer hoặc Staff đã đăng nhập.

**Các bước thực hiện**

1. Đăng nhập bằng Customer hoặc Staff trong dữ liệu test.
2. Dùng phiên đó gọi API tạo Staff với thông tin hợp lệ.
3. Kiểm tra phản hồi và tra cứu xem tài khoản mới có được tạo hay không.

**Kết quả mong đợi** Server từ chối; không tạo tài khoản mới.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.2. Hồ sơ

#### TC-02-01 — Hiển thị hồ sơ Customer

**Yêu cầu** SRS 3.2: BM05; GUI-I04; GUI/API

**Điều kiện trước** Customer ACTIVE đã đăng nhập.

**Các bước thực hiện**

1. Mở /account.
2. Xem phần hồ sơ trên desktop.
3. Chuyển trình duyệt sang chiều rộng 375 px và xem lại phần hồ sơ.

**Kết quả mong đợi** Tên, số điện thoại và email hiển thị rõ; form không bị che hoặc cắt; email không thể sửa trong form tên/số điện thoại.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-02 — Cập nhật tên và số điện thoại hợp lệ

**Yêu cầu** SRS 3.2: BM05; API

**Điều kiện trước** Customer ACTIVE đã đăng nhập.

**Các bước thực hiện**

1. Mở /account và chọn sửa hồ sơ.
2. Nhập tên và số điện thoại hợp lệ.
3. Chọn Lưu.
4. Tải lại trang hồ sơ.

**Kết quả mong đợi** Tên và số điện thoại mới được lưu trên cùng Customer ID; email, vai trò và Booking/Ticket không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-03 — Tên để trống

**Yêu cầu** SRS 3.2: BM05; GUI/API

**Điều kiện trước** Customer ACTIVE đã đăng nhập.

**Các bước thực hiện**

1. Mở form sửa hồ sơ.
2. Xóa nội dung ô tên.
3. Chọn Lưu.

**Kết quả mong đợi** Form báo lỗi; tên đã lưu trước đó không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-04 — Customer sửa hồ sơ của người khác

**Yêu cầu** SRS 3.2: BM05; GUI/API

**Điều kiện trước** Có Customer A và B; A đã đăng nhập

**Các bước thực hiện**

1. Gửi yêu cầu cập nhật hồ sơ bằng phiên của A, kèm ID của B trong dữ liệu yêu cầu.
2. Gọi API đọc hồ sơ của B bằng tài khoản test có quyền kiểm tra.

**Kết quả mong đợi** Yêu cầu không cập nhật B; hồ sơ B giữ nguyên.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-05 — Admin/Staff tự sửa hồ sơ Customer

**Yêu cầu** SRS 3.2: BM05; GUI/API

**Điều kiện trước** Có tài khoản Admin và Staff.

**Các bước thực hiện**

1. Đăng nhập Admin và mở trực tiếp /account.
2. Gửi yêu cầu cập nhật tên/số điện thoại bằng phiên Admin.
3. Lặp lại hai thao tác trên bằng phiên Staff.

**Kết quả mong đợi** Cả hai vai trò không thấy form sửa hồ sơ Customer; server từ chối cập nhật và không đổi dữ liệu.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-06 — Yêu cầu đổi sang email mới

**Yêu cầu** SRS 3.2: BM06; GUI/API

**Điều kiện trước** Customer ACTIVE đã đăng nhập; email mới chưa được dùng.

**Các bước thực hiện**

1. Mở chức năng đổi email trên /account.
2. Nhập email mới và chọn gửi yêu cầu.
3. Mở lại thông tin tài khoản trước khi nhập mã xác minh.

**Kết quả mong đợi** Mã được gửi đến email mới; email cũ vẫn là email hiện hành cho đến khi xác minh thành công.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-07 — Xác minh email mới bằng mã đúng

**Yêu cầu** SRS 3.2: BM06; GUI/API

**Điều kiện trước** Customer đã yêu cầu đổi email; có mã còn hạn.

**Các bước thực hiện**

1. Mở bước xác minh email mới.
2. Nhập mã đúng và chọn Xác nhận.
3. Tải lại /account.
4. Mở lại Booking/Ticket hiện có của Customer.

**Kết quả mong đợi** Email mới trở thành email hiện hành; Customer ID, Booking/Ticket và liên kết Google nếu có vẫn được giữ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-08 — Nhập mã đổi email sai

**Yêu cầu** SRS 3.2: BM06; GUI/API

**Điều kiện trước** Customer đã yêu cầu đổi email; có mã còn hạn.

**Các bước thực hiện**

1. Mở bước xác minh email mới.
2. Nhập mã khác mã hợp lệ.
3. Chọn Xác nhận.

**Kết quả mong đợi** Mã bị từ chối; email cũ vẫn là email hiện hành.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-09 — Nhập mã đổi email hết hạn

**Yêu cầu** SRS 3.2: BM06; GUI/API

**Điều kiện trước** Có mã đổi email đã hết hạn theo đồng hồ test.

**Các bước thực hiện**

1. Mở bước xác minh email mới.
2. Nhập mã đã hết hạn.
3. Chọn Xác nhận.

**Kết quả mong đợi** Mã bị từ chối; email cũ không thay đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-10 — Yêu cầu email đã được sử dụng

**Yêu cầu** SRS 3.2: BM06; GUI/API

**Điều kiện trước** Email đích đã thuộc tài khoản khác.

**Các bước thực hiện**

1. Mở chức năng đổi email.
2. Nhập email đã được sử dụng.
3. Chọn gửi yêu cầu.

**Kết quả mong đợi** Yêu cầu bị từ chối; không thay email hiện hành.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-02-11 — Gửi lại mã đổi email

**Yêu cầu** SRS 3.2: BM06; GUI/API

**Điều kiện trước** Customer đã yêu cầu đổi email và đã đủ thời gian gửi lại mã.

**Các bước thực hiện**

1. Chọn Gửi lại mã.
2. Nhập mã cũ và chọn Xác nhận.
3. Nhập mã mới và chọn Xác nhận.

**Kết quả mong đợi** Mã cũ bị từ chối; mã mới còn hạn xác minh được email mới.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.3. Phim

#### TC-3.3-01 — Tạo phim hợp lệ

**Yêu cầu** SRS BM07; GUI + API

**Điều kiện trước** Admin đã đăng nhập; mã phim mới chưa tồn tại.

**Các bước thực hiện**

1. Mở /admin/movies và chọn thêm phim.
2. Nhập các trường bắt buộc, thời lượng hợp lệ và lưu.
3. Mở lại phim vừa tạo.

**Kết quả mong đợi** Phim được lưu đúng dữ liệu, hiển thị trong danh sách quản trị và catalog ACTIVE.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.3-02 — Từ chối thời lượng phim không hợp lệ

**Yêu cầu** SRS BM07; GUI + API

**Điều kiện trước** Admin đã đăng nhập.

**Các bước thực hiện**

1. Mở form thêm phim.
2. Nhập thời lượng 0 cùng các trường khác hợp lệ.
3. Chọn lưu và tra cứu danh sách phim.

**Kết quả mong đợi** Báo lỗi thời lượng; không tạo phim.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.3-03 — Từ chối archive phim còn suất tương lai

**Yêu cầu** SRS BM07; GUI + API

**Điều kiện trước** Phim ACTIVE đã có Showtime tương lai.

**Các bước thực hiện**

1. Mở phim trong /admin/movies.
2. Chọn archive.
3. Tra cứu lại phim và Showtime.

**Kết quả mong đợi** Archive bị từ chối; phim và Showtime còn nguyên.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.3-04 — Tìm và mở phim ACTIVE

**Yêu cầu** SRS BM08; GUI

**Điều kiện trước** Có phim ACTIVE và ARCHIVED trong dữ liệu test.

**Các bước thực hiện**

1. Mở /movie-list trên desktop và chiều rộng 375 px.
2. Nhập từ khóa của phim ACTIVE và áp dụng tìm kiếm.
3. Mở trang chi tiết của phim tìm được.

**Kết quả mong đợi** Bố cục không cắt nội dung; kết quả và chi tiết đúng phim; phim ARCHIVED không hiện như ACTIVE.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.3-05 — Tìm phim không có kết quả

**Yêu cầu** SRS BM08; GUI

**Điều kiện trước** Catalog có dữ liệu.

**Các bước thực hiện**

1. Mở /movie-list.
2. Nhập từ khóa không khớp phim nào.
3. Chọn tìm kiếm.

**Kết quả mong đợi** Hiển thị trạng thái không có kết quả rõ ràng; không hiện phim sai.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.3-06 — Mở chi tiết phim không tồn tại

**Yêu cầu** SRS BM08; GUI + API

**Điều kiện trước** ID phim test không tồn tại.

**Các bước thực hiện**

1. Mở trực tiếp URL chi tiết với ID không tồn tại.
2. Quan sát thông báo và thao tác phục hồi.

**Kết quả mong đợi** Hiển thị lỗi/không tìm thấy phù hợp; có đường quay về catalog.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.4. Rạp và ghế

#### TC-3.4-01 — Lưu cấu hình địa điểm và phòng hợp lệ

**Yêu cầu** SRS BM09; GUI + API

**Điều kiện trước** Admin đã đăng nhập; dữ liệu Location/Cinema test sẵn có.

**Các bước thực hiện**

1. Mở /admin/venues.
2. Chọn Location, Cinema và Hall; nhập thông số hợp lệ.
3. Lưu rồi tải lại danh sách.

**Kết quả mong đợi** Quan hệ Location–Cinema–Hall và thông số mới được lưu đúng; form hiển thị đủ ở desktop/mobile.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.4-02 — Từ chối phút check-in âm

**Yêu cầu** SRS BM09; GUI + API

**Điều kiện trước** Admin đã đăng nhập; Cinema có cấu hình hợp lệ.

**Các bước thực hiện**

1. Mở cấu hình Cinema.
2. Nhập phút mở check-in = -1.
3. Chọn lưu và đọc lại cấu hình.

**Kết quả mong đợi** Báo lỗi; cấu hình cũ không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.4-03 — Gán layout cho Hall chưa dùng

**Yêu cầu** SRS BM10; GUI + API

**Điều kiện trước** Hall chưa từng có Showtime; có mẫu layout hợp lệ.

**Các bước thực hiện**

1. Mở Hall trong /admin/venues.
2. Chọn mẫu layout và lưu.
3. Mở lại sơ đồ ghế của Hall.

**Kết quả mong đợi** Layout được gán đúng số hàng, ghế và nhãn.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.4-04 — Từ chối đổi layout Hall đã dùng

**Yêu cầu** SRS BM10; GUI + API

**Điều kiện trước** Hall đã từng có Showtime và có vé lịch sử.

**Các bước thực hiện**

1. Mở Hall đã dùng.
2. Chọn layout khác và lưu.
3. Mở lại Hall và vé lịch sử.

**Kết quả mong đợi** Server từ chối; layout và thông tin ghế trên vé cũ giữ nguyên.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.5. Suất chiếu

#### TC-3.5-01 — Tạo Showtime hợp lệ

**Yêu cầu** SRS BM11; GUI + API

**Điều kiện trước** Admin; phim ACTIVE, Hall hợp lệ và khoảng giờ trống.

**Các bước thực hiện**

1. Mở /admin/showtimes trên desktop và chiều rộng 375 px.
2. Chọn phim, Hall, ngày giờ hợp lệ.
3. Lưu và mở lại danh sách.

**Kết quả mong đợi** Form không bị cắt; Showtime mới xuất hiện đúng phim, Hall và giờ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.5-02 — Từ chối Showtime trước khoảng đệm

**Yêu cầu** SRS BM11; GUI + API

**Điều kiện trước** Phim dài 120 phút; suất trước bắt đầu 19:00; buffer chốt 15 phút.

**Các bước thực hiện**

1. Mở form tạo Showtime cùng Hall.
2. Nhập giờ bắt đầu 21:14.
3. Chọn lưu.

**Kết quả mong đợi** Yêu cầu bị từ chối vì chồng lịch; không tạo Showtime.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.5-03 — Chấp nhận Showtime đúng biên khoảng đệm

**Yêu cầu** SRS BM11; GUI + API

**Điều kiện trước** Phim dài 120 phút; suất trước 19:00; buffer chốt 15 phút.

**Các bước thực hiện**

1. Mở form tạo Showtime cùng Hall.
2. Nhập giờ bắt đầu 21:15.
3. Chọn lưu.

**Kết quả mong đợi** Showtime được tạo nếu các ràng buộc khác hợp lệ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.5-04 — Hai Hall chiếu cùng giờ

**Yêu cầu** SRS BM11; API

**Điều kiện trước** Có hai Hall hợp lệ riêng biệt.

**Các bước thực hiện**

1. Tạo suất 19:00 ở Hall A.
2. Tạo suất 19:00 ở Hall B.
3. Mở danh sách của hai Hall.

**Kết quả mong đợi** Cả hai suất được chấp nhận và gắn đúng Hall.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.5-05 — Từ chối xóa suất có Booking confirmed

**Yêu cầu** SRS BM11; GUI + API

**Điều kiện trước** Showtime có ít nhất một Booking CONFIRMED.

**Các bước thực hiện**

1. Mở Showtime trong trang Admin.
2. Chọn xóa và xác nhận.
3. Đọc lại Showtime và Ticket liên quan.

**Kết quả mong đợi** Xóa bị từ chối; Showtime và Ticket còn nguyên.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.6. Chọn và giữ ghế

#### TC-3.6-01 — Lọc suất theo Location và Cinema

**Yêu cầu** SRS BM12; GUI + API

**Điều kiện trước** Phim có suất ở hai Location/Cinema.

**Các bước thực hiện**

1. Mở chi tiết phim.
2. Chọn Location A rồi Cinema A.
3. Đổi sang Location B và xem danh sách suất.

**Kết quả mong đợi** Chỉ hiện Cinema/Showtime thuộc Location đang chọn và đúng phim.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-02 — Suất toàn BOOKED hiển thị Sold Out

**Yêu cầu** SRS BM12; GUI + API

**Điều kiện trước** Suất A có toàn bộ ghế BOOKED.

**Các bước thực hiện**

1. Mở danh sách Showtime của phim.
2. Xem trạng thái suất A.

**Kết quả mong đợi** Suất bị vô hiệu và ghi Sold Out.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-03 — Suất toàn HELD chưa Sold Out

**Yêu cầu** SRS BM12; GUI + API

**Điều kiện trước** Suất B có toàn bộ ghế HELD nhưng chưa ghế nào BOOKED.

**Các bước thực hiện**

1. Mở danh sách Showtime của phim.
2. Xem trạng thái suất B.

**Kết quả mong đợi** Suất không ghi Sold Out chỉ vì ghế tạm giữ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-04 — Hiển thị đúng sơ đồ và trạng thái ghế

**Yêu cầu** SRS BM13; GUI + API

**Điều kiện trước** Showtime có ghế AVAILABLE, HELD bởi người khác và BOOKED.

**Các bước thực hiện**

1. Mở /seat-selection trên desktop và chiều rộng 375 px.
2. Xem hàng, nhãn và trạng thái ghế.
3. Thử chọn ghế HELD và BOOKED.

**Kết quả mong đợi** Sơ đồ đúng Hall, không bị cắt; chỉ ghế AVAILABLE chọn được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-05 — Giới hạn chọn ghế và bỏ chọn

**Yêu cầu** SRS BM13; GUI + API

**Điều kiện trước** max_seats của Booking mới là 10; có ít nhất 11 ghế AVAILABLE.

**Các bước thực hiện**

1. Chọn 10 ghế AVAILABLE.
2. Thử chọn ghế thứ 11.
3. Bỏ chọn một ghế.

**Kết quả mong đợi** Không thêm được ghế thứ 11; vẫn bỏ chọn ghế đã chọn được.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-06 — Hai Customer cùng giữ một ghế

**Yêu cầu** SRS BM14; API

**Điều kiện trước** E5 AVAILABLE; hai Customer đã xác minh.

**Các bước thực hiện**

1. Mở cùng suất ở hai phiên.
2. Gửi giữ E5 gần đồng thời.
3. Đọc kết quả hai yêu cầu và trạng thái E5.

**Kết quả mong đợi** Chỉ một Booking giữ E5; phiên kia bị từ chối.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-07 — Một ghế xung đột làm hủy toàn bộ hold

**Yêu cầu** SRS BM14; API

**Điều kiện trước** E5 HELD bởi A; E6 AVAILABLE.

**Các bước thực hiện**

1. Đăng nhập Customer B.
2. Gửi yêu cầu giữ E5 và E6.
3. Đọc trạng thái cả hai ghế.

**Kết quả mong đợi** Yêu cầu B bị từ chối; E6 không bị giữ một phần.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.6-08 — Hold hết hạn khi browser đóng

**Yêu cầu** SRS BM14; API

**Điều kiện trước** Booking HELD có hạn do server chốt; đồng hồ test điều khiển được.

**Các bước thực hiện**

1. Tạo hold rồi đóng browser.
2. Đưa đồng hồ test tới thời điểm hết hạn.
3. Đọc Booking và trạng thái ghế.

**Kết quả mong đợi** Hold hết hạn theo giờ server; ghế trở lại AVAILABLE; browser đóng không kéo dài hạn.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.7. Thanh toán

#### TC-3.7-01 — Checkout hiển thị giá và Booking đã giữ

**Yêu cầu** SRS BM15; GUI + API

**Điều kiện trước** Customer sở hữu Booking HELD còn hạn.

**Các bước thực hiện**

1. Mở /ticket-checkout trên desktop và chiều rộng 375 px.
2. Xem ghế, giá và phương thức thanh toán.
3. Tải lại trang checkout.

**Kết quả mong đợi** Cùng Booking/ghế/giá do server cung cấp được khôi phục; nội dung không bị cắt.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-02 — Pay lặp không tạo hai Attempt active

**Yêu cầu** SRS BM15; API

**Điều kiện trước** Booking HELD còn hạn; provider test sẵn sàng.

**Các bước thực hiện**

1. Gửi Pay hai lần với cùng khóa thao tác.
2. Đọc Payment Attempt và yêu cầu provider.

**Kết quả mong đợi** Chỉ một Attempt active và một thao tác provider cho cùng yêu cầu.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-03 — FAILED rồi retry trước hạn hold

**Yêu cầu** SRS BM15; GUI + API

**Điều kiện trước** Attempt đầu FAILED; hold còn hạn.

**Các bước thực hiện**

1. Mở checkout sau kết quả FAILED.
2. Chọn thử lại thanh toán.
3. Đọc Attempt mới và Booking.

**Kết quả mong đợi** Retry tạo Attempt mới cùng Booking; ghế và hạn hold gốc không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-04 — Retry khi hold đã hết hạn

**Yêu cầu** SRS BM15; GUI + API

**Điều kiện trước** Attempt FAILED và hạn hold đã qua.

**Các bước thực hiện**

1. Mở checkout của Booking cũ.
2. Chọn thử lại thanh toán.
3. Đọc Booking và Attempt.

**Kết quả mong đợi** Yêu cầu bị từ chối; không tạo Attempt active mới.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-05 — Callback thiếu xác thực

**Yêu cầu** SRS BM16; API

**Điều kiện trước** Booking HELD; Attempt có quote đã chốt.

**Các bước thực hiện**

1. Gửi callback thiếu xác thực bằng provider fixture.
2. Đọc Booking, ghế và Ticket.

**Kết quả mong đợi** Không xác nhận Booking, không tạo Ticket và không ghi nhận tiền hợp lệ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-06 — Callback sai số tiền

**Yêu cầu** SRS BM16; API

**Điều kiện trước** Booking HELD; Attempt có quote đã chốt.

**Các bước thực hiện**

1. Gửi callback đã xác thực nhưng amount khác quote đã chốt.
2. Đọc Booking, ghế và Ticket.

**Kết quả mong đợi** Không xác nhận Booking, không tạo Ticket hoặc ghi nhận khoản tiền sai.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-07 — SUCCESS hợp lệ và callback lặp

**Yêu cầu** SRS BM16; API

**Điều kiện trước** Provider fixture trả SUCCESS xác thực; Booking còn quyền ghế.

**Các bước thực hiện**

1. Gửi SUCCESS hợp lệ.
2. Gửi lại cùng kết quả.
3. Đọc Booking, collection và Ticket.

**Kết quả mong đợi** Booking CONFIRMED, ghế BOOKED; đúng một collection và một Ticket/QR.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-08 — SUCCESS muộn khi ghế đã bán cho người khác

**Yêu cầu** SRS BM16; API

**Điều kiện trước** Hold cũ hết hạn; một ghế đã BOOKED bởi Booking khác.

**Các bước thực hiện**

1. Gửi SUCCESS muộn cho Attempt cũ.
2. Đọc hai Booking, ghế và Ticket.

**Kết quả mong đợi** Không chiếm ghế hoặc cấp Ticket cho Booking cũ; ghi nhận xử lý đảo giao dịch.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.7-09 — Reversal chưa hoàn tất

**Yêu cầu** SRS BM16; GUI + API

**Điều kiện trước** SUCCESS muộn cần reversal; provider chưa xác nhận trả tiền.

**Các bước thực hiện**

1. Mở trạng thái Booking/Attempt cần đối soát.
2. Truy vấn trạng thái reversal qua API.

**Kết quả mong đợi** Hiển thị đang xử lý/không chắc chắn; không báo đã hoàn tiền khi chưa có bằng chứng.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.8. Vé và lịch sử

#### TC-3.8-01 — Lấy lại vé sau đăng nhập

**Yêu cầu** SRS BM17; GUI + API

**Điều kiện trước** Customer có Booking CONFIRMED và Ticket/QR.

**Các bước thực hiện**

1. Đăng xuất và đóng browser.
2. Đăng nhập lại bằng cùng Customer.
3. Mở /account và vé sắp tới.

**Kết quả mong đợi** Lấy lại đúng Ticket/QR, phim, suất và ghế; QR hiển thị đủ trên mobile.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.8-02 — Khách khác không đọc được Ticket

**Yêu cầu** SRS BM17; GUI + API

**Điều kiện trước** Ticket thuộc Customer A; Customer B đã đăng nhập.

**Các bước thực hiện**

1. Dùng phiên B mở đường dẫn Ticket của A.
2. Dùng phiên B gọi API chi tiết Ticket A.

**Kết quả mong đợi** Server từ chối và không lộ QR hoặc giao dịch của A.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.8-03 — Vé cũ vẫn chỉ phim đã archive

**Yêu cầu** SRS BM17; GUI + API

**Điều kiện trước** Customer có Ticket confirmed của phim có thể archive hợp lệ.

**Các bước thực hiện**

1. Admin archive phim sau khi không còn Showtime tương lai.
2. Customer mở lại vé/lịch sử.

**Kết quả mong đợi** Vé cũ giữ tên phim và thông tin mua; archive không xóa Ticket.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.8-04 — Ticket hiện đúng ranh giới lịch sử 30 x 24 giờ

**Yêu cầu** SRS BM17; API

**Điều kiện trước** Ticket đã qua cửa sổ check-in; điều khiển được giờ server.

**Các bước thực hiện**

1. Đặt giờ server đúng Showtime.start + 30 x 24 giờ.
2. Mở lịch sử của Customer.

**Kết quả mong đợi** Ticket vẫn hiện tại ranh giới bao gồm.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.8-05 — Ticket qua ranh giới lịch sử

**Yêu cầu** SRS BM17; API

**Điều kiện trước** Ticket đã qua cửa sổ check-in; điều khiển được giờ server.

**Các bước thực hiện**

1. Đặt giờ server sau Showtime.start + 30 x 24 giờ một đơn vị nhỏ.
2. Mở lịch sử và tra cứu dữ liệu giao dịch gốc.

**Kết quả mong đợi** Ticket không hiện trong lịch sử gần đây; giao dịch gốc không bị xóa.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.9. Check-in

#### TC-3.9-01 — Quét QR chỉ để xem trước

**Yêu cầu** SRS BM18; GUI + API

**Điều kiện trước** Staff thuộc Cinema; Ticket 5 ghế còn 5 lượt trong cửa sổ check-in.

**Các bước thực hiện**

1. Mở /staff/checkin trên desktop và chiều rộng 375 px.
2. Quét hoặc nhập QR.
3. Xem thông tin mà chưa chọn xác nhận vào.

**Kết quả mong đợi** Hiện đúng Ticket, suất và 5 lượt; quét chưa tiêu lượt; form không bị cắt.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-02 — Nhận nhóm 3 rồi nhóm 2

**Yêu cầu** SRS BM18; GUI + API

**Điều kiện trước** Ticket 5 ghế, chưa ai vào, trong cửa sổ check-in.

**Các bước thực hiện**

1. Quét QR và xác nhận 3 người.
2. Quét lại cùng QR và xác nhận 2 người.
3. Mở trạng thái Ticket.

**Kết quả mong đợi** Sau lần đầu còn 2; sau lần hai đủ 5 và USED; có hai lần ghi nhận.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-03 — Từ chối số người vượt phần còn lại

**Yêu cầu** SRS BM18; GUI + API

**Điều kiện trước** Ticket 5 ghế đã nhận 3 người.

**Các bước thực hiện**

1. Quét lại QR.
2. Nhập số người vào = 3 và xác nhận.
3. Mở lại Ticket.

**Kết quả mong đợi** Yêu cầu bị từ chối; số đã vào vẫn là 3.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-04 — Hai yêu cầu đồng thời không vượt số ghế

**Yêu cầu** SRS BM18; API

**Điều kiện trước** Ticket còn 2 lượt; hai phiên Staff độc lập.

**Các bước thực hiện**

1. Gửi đồng thời hai yêu cầu nhận 2 người với request ID khác nhau.
2. Đọc số lượt đã vào và log.

**Kết quả mong đợi** Chỉ một yêu cầu thành công; tổng lượt không vượt số ghế.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-05 — Retry check-in không cộng đôi

**Yêu cầu** SRS BM18; API

**Điều kiện trước** Đã xác nhận 3 người bằng request ID X.

**Các bước thực hiện**

1. Gửi lại request ID X với cùng payload.
2. Đọc số lượt và log check-in.

**Kết quả mong đợi** Trả kết quả cũ; số lượt vẫn là 3 và chỉ một log được chấp nhận.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-06 — Trước cửa sổ check-in bị từ chối

**Yêu cầu** SRS BM18; API

**Điều kiện trước** Cinema mở trước 30 phút; Showtime 19:00.

**Các bước thực hiện**

1. Đặt giờ server 18:29:59.
2. Gửi check-in cho Ticket hợp lệ.

**Kết quả mong đợi** Bị từ chối; không tiêu lượt.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-07 — Biên mở check-in được chấp nhận

**Yêu cầu** SRS BM18; API

**Điều kiện trước** Cinema mở trước 30 phút; Showtime 19:00.

**Các bước thực hiện**

1. Đặt giờ server 18:30:00.
2. Gửi check-in cho Ticket hợp lệ.

**Kết quả mong đợi** Yêu cầu được chấp nhận.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-08 — Biên đóng check-in được chấp nhận

**Yêu cầu** SRS BM18; API

**Điều kiện trước** Cinema đóng sau 15 phút; Showtime 19:00.

**Các bước thực hiện**

1. Đặt giờ server 19:15:00.
2. Gửi check-in cho Ticket hợp lệ.

**Kết quả mong đợi** Yêu cầu được chấp nhận.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.9-09 — Sau cửa sổ check-in bị từ chối

**Yêu cầu** SRS BM18; API

**Điều kiện trước** Cinema đóng sau 15 phút; Showtime 19:00.

**Các bước thực hiện**

1. Đặt giờ server 19:15:01.
2. Gửi check-in cho Ticket hợp lệ.

**Kết quả mong đợi** Bị từ chối; không tiêu lượt.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.10. Tại quầy

#### TC-3.10-01 — Staff chỉ bán trong Cinema được phân công

**Yêu cầu** SRS BM19; GUI + API

**Điều kiện trước** Staff được gán Cinema A; có Showtime ở Cinema A và B.

**Các bước thực hiện**

1. Mở /staff/create-booking.
2. Chọn suất ở Cinema A.
3. Gửi yêu cầu tạo Booking cho suất ở Cinema B.

**Kết quả mong đợi** Chỉ Cinema A được bán; server từ chối yêu cầu cho Cinema B.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.10-02 — Khách vãng lai mua vé bằng tiền mặt

**Yêu cầu** SRS BM19; GUI + API

**Điều kiện trước** Staff thuộc Cinema; suất bán hợp lệ, ghế AVAILABLE; khách không có tài khoản.

**Các bước thực hiện**

1. Mở form tạo Booking tại quầy.
2. Chọn suất và ghế, nhập tên/liên hệ khách.
3. Xác nhận đã nhận tiền mặt theo luồng test.

**Kết quả mong đợi** Booking CONFIRMED, ghế BOOKED, đúng một Ticket/QR; không tạo Customer giả.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.10-03 — Chuyển khoản chưa xác minh không cấp vé

**Yêu cầu** SRS BM19; GUI + API

**Điều kiện trước** Counter Booking chờ chuyển khoản; provider chưa xác minh tiền.

**Các bước thực hiện**

1. Chọn thanh toán chuyển khoản.
2. Gửi thông tin chuyển khoản chưa có kết quả xác minh.
3. Mở trạng thái Booking và Ticket.

**Kết quả mong đợi** Không tự xác nhận Booking hoặc phát hành Ticket chỉ từ thao tác trình duyệt.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.10-04 — In lỗi rồi in lại cùng Ticket

**Yêu cầu** SRS BM19; GUI + API

**Điều kiện trước** Counter Booking đã confirmed, có một Ticket/QR.

**Các bước thực hiện**

1. Chọn in và mô phỏng máy in lỗi.
2. Chọn in lại Ticket.
3. Đọc Ticket, thu tiền và lượt check-in.

**Kết quả mong đợi** In lại đúng Ticket/QR cũ; không thu tiền hoặc tạo vé/lượt vào mới.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.10-05 — Xác nhận nhóm vào là thao tác riêng

**Yêu cầu** SRS BM19; GUI + API

**Điều kiện trước** Counter Ticket hợp lệ; nhóm hiện diện trong cửa sổ check-in.

**Các bước thực hiện**

1. Hoàn tất thanh toán và phát hành Ticket.
2. Mở thao tác xác nhận vào rạp.
3. Nhập số người hiện diện và xác nhận.

**Kết quả mong đợi** Phát hành/in vé chưa tiêu lượt; xác nhận riêng mới ghi lượt vào hợp lệ.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.11. Hoàn tiền

#### TC-3.11-01 — Customer gửi yêu cầu hoàn hợp lệ

**Yêu cầu** SRS BM20; GUI + API

**Điều kiện trước** Customer sở hữu Booking paid, chưa check-in, trước hạn refund.

**Các bước thực hiện**

1. Mở vé/Booking của mình.
2. Chọn ghế cần hoàn, nhập lý do và gửi yêu cầu.
3. Mở trạng thái yêu cầu.

**Kết quả mong đợi** Tạo yêu cầu chờ Admin; không báo đã trả tiền; ghế chưa AVAILABLE chỉ vì gửi yêu cầu.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.11-02 — Khách khác không yêu cầu hoàn Booking

**Yêu cầu** SRS BM20; API

**Điều kiện trước** Booking thuộc A; B đã đăng nhập.

**Các bước thực hiện**

1. Dùng phiên B mở Booking của A.
2. Gửi yêu cầu hoàn cho Booking A.

**Kết quả mong đợi** Server từ chối; Booking/Ticket của A không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.11-03 — Yêu cầu hoàn sau check-in bị từ chối

**Yêu cầu** SRS BM20; GUI + API

**Điều kiện trước** Ticket đã ghi ít nhất một lượt vào.

**Các bước thực hiện**

1. Mở Booking.
2. Gửi yêu cầu hoàn mới.
3. Đọc Ticket và danh sách yêu cầu.

**Kết quả mong đợi** Không tạo yêu cầu mới; lượt đã vào và vé giữ nguyên.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.11-04 — Yêu cầu đúng hạn cutoff bị từ chối

**Yêu cầu** SRS BM20; API

**Điều kiện trước** Booking có m_refund đã chốt; điều khiển giờ server.

**Các bước thực hiện**

1. Đặt giờ server đúng Showtime.start - m_refund.
2. Gửi yêu cầu hoàn mới.

**Kết quả mong đợi** Bị từ chối vì yêu cầu mới phải trước cutoff.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.11-05 — Yêu cầu sau hạn cutoff bị từ chối

**Yêu cầu** SRS BM20; API

**Điều kiện trước** Booking có m_refund đã chốt; điều khiển giờ server.

**Các bước thực hiện**

1. Đặt giờ server sau Showtime.start - m_refund.
2. Gửi yêu cầu hoàn mới.

**Kết quả mong đợi** Bị từ chối; không tạo yêu cầu hoàn.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.11-06 — Admin duyệt yêu cầu đủ điều kiện

**Yêu cầu** SRS BM20; GUI + API

**Điều kiện trước** Có yêu cầu hợp lệ đang chờ; Admin đăng nhập.

**Các bước thực hiện**

1. Mở /admin/refunds và chọn yêu cầu.
2. Chọn duyệt.
3. Đọc trạng thái yêu cầu, ghế và tiền hoàn.

**Kết quả mong đợi** Quyết định được lưu; chưa báo hoàn tiền hoặc nhả ghế trước khi chuyển tiền được xác nhận.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.11-07 — Admin từ chối yêu cầu

**Yêu cầu** SRS BM20; GUI + API

**Điều kiện trước** Có yêu cầu đang chờ; Admin đăng nhập.

**Các bước thực hiện**

1. Mở /admin/refunds và chọn yêu cầu.
2. Nhập lý do từ chối và xác nhận.
3. Mở lại trạng thái Ticket/yêu cầu.

**Kết quả mong đợi** Yêu cầu bị từ chối; quyền hợp lệ được xử lý theo quy tắc, không ghi giao dịch hoàn tiền giả.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.12. Thông số

#### TC-3.12-01 — Hiển thị và lưu thông số hợp lệ

**Yêu cầu** SRS BM21; GUI + API

**Điều kiện trước** Admin đã đăng nhập; cấu hình khởi tạo 10/10/15/180.

**Các bước thực hiện**

1. Mở /admin/settings trên desktop và chiều rộng 375 px.
2. Nhập các số nguyên dương hợp lệ mới.
3. Chọn lưu và tải lại trang.

**Kết quả mong đợi** Form không bị cắt; max_seats, m_seat_holds, m_movie_gap, m_refund mới được lưu.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.12-02 — Từ chối giá trị bằng 0

**Yêu cầu** SRS BM21; GUI + API

**Điều kiện trước** Admin đã đăng nhập; cấu hình hiện tại hợp lệ.

**Các bước thực hiện**

1. Mở /admin/settings.
2. Nhập m_seat_holds = 0.
3. Chọn lưu và đọc lại cấu hình.

**Kết quả mong đợi** Báo lỗi; toàn bộ cấu hình cũ không đổi.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.12-03 — Từ chối giá trị âm

**Yêu cầu** SRS BM21; GUI + API

**Điều kiện trước** Admin đã đăng nhập; cấu hình hiện tại hợp lệ.

**Các bước thực hiện**

1. Mở /admin/settings.
2. Nhập max_seats = -1.
3. Chọn lưu và đọc lại cấu hình.

**Kết quả mong đợi** Báo lỗi; không tự cắt hoặc đổi thành số khác.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.12-04 — Booking và Showtime cũ giữ snapshot

**Yêu cầu** SRS BM21; API

**Điều kiện trước** Có Booking HELD và Showtime tạo theo cấu hình cũ.

**Các bước thực hiện**

1. Đổi m_seat_holds và m_movie_gap sang số nguyên dương mới.
2. Đọc Booking/Showtime cũ.
3. Tạo Booking/Showtime mới và đọc lại.

**Kết quả mong đợi** Bản cũ giữ hạn/buffer đã chốt; bản mới áp dụng giá trị mới.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

### 8.13. Báo cáo

#### TC-3.13-01 — Doanh thu theo khoảng ngày hợp lệ

**Yêu cầu** SRS BM22; GUI + API

**Điều kiện trước** Admin; có giao dịch tiền đã xác minh trong kỳ.

**Các bước thực hiện**

1. Mở /admin/reports trên desktop và chiều rộng 375 px.
2. Chọn khoảng ngày hợp lệ và xem doanh thu.
3. Đối chiếu tổng với dữ liệu fixture.

**Kết quả mong đợi** Báo cáo hiển thị đủ số và đúng kỳ; tổng theo VND từ giao dịch đã xác minh.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.13-02 — Loại giao dịch test và chưa xác minh

**Yêu cầu** SRS BM22; API

**Điều kiện trước** Fixture có giao dịch thật đã xác minh, giao dịch test và giao dịch chưa xác minh.

**Các bước thực hiện**

1. Chọn kỳ chứa cả ba loại giao dịch.
2. Mở báo cáo doanh thu.
3. Đối chiếu các dòng nguồn.

**Kết quả mong đợi** Không cộng giao dịch test hoặc chưa xác minh vào doanh thu thực.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.13-03 — Lợi nhuận dùng đúng nguồn đã chốt

**Yêu cầu** SRS BM23; GUI + API

**Điều kiện trước** Admin; có doanh thu và chi phí hợp lệ của kỳ test.

**Các bước thực hiện**

1. Mở báo cáo lợi nhuận của kỳ.
2. Nhập hoặc chọn nguồn chi phí theo giao diện được cung cấp.
3. Xem và đối chiếu kết quả.

**Kết quả mong đợi** Lợi nhuận được tính từ nguồn tiền và chi phí hợp lệ, có thể truy vết.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

#### TC-3.13-04 — Kỳ đã đóng không bị sửa trực tiếp

**Yêu cầu** SRS BM23; API

**Điều kiện trước** Kỳ báo cáo đã đóng với dữ liệu đầy đủ.

**Các bước thực hiện**

1. Mở lại kỳ đã đóng.
2. Thử thay đổi trực tiếp báo cáo đã đóng.
3. Đọc lại phiên bản báo cáo.

**Kết quả mong đợi** Bản đã đóng giữ nguyên; bằng chứng đến muộn đi theo điều chỉnh kỳ mở, không viết đè.

**Kết quả thực tế** Chưa ghi nhận. **Trạng thái** Not Run.

## 9. Lab 2 — Thiết kế kiểm thử đơn vị

Nguồn [workbook Lab 2 v1.2](../reports/Lab/Lab02-WritingUnitTestCase/Movie_Ticket_Lab02_Unit_Test_Cases_v1.2.xls) gồm 12 function và 58 UTC. Các function là đơn vị được chọn để kiểm thử, không phải 12 module kiến trúc. Lab 2 thiết kế dữ liệu và kết quả mong đợi, Lab 3 tự động hóa.

### 9.1. Quy trình thiết kế

1. Đọc yêu cầu và tìm hàm ứng dụng tương ứng. Xác định tham số, giá trị trả về, ngoại lệ và lời gọi dependency.
2. Đọc các nhánh điều kiện trong hàm. Liệt kê đường đi thành công, từ chối, lỗi dependency và giá trị biên.
3. Chọn dữ liệu cho từng nhánh. Với validation, kiểm tra hợp lệ, thiếu, sai định dạng và biên phù hợp. Với dependency, định nghĩa dữ liệu giả lập và lời gọi được mong đợi.
4. Ghi mã Fxx/UTCxx, điều kiện trước, input, bước gọi hàm, output hoặc exception và tương tác dependency mong đợi vào workbook.
5. Đối chiếu mỗi UTC với một đường đi hoặc điều kiện cụ thể. Kiểm tra các UTC không trùng mục tiêu và không phụ thuộc thứ tự chạy.
6. Chuyển danh sách sang Lab 3 để tự động hóa. Giữ nguyên mã khi ghi kết quả Lab 4.

### 9.2. Phạm vi 12 function

| Function | Nội dung kiểm tra | UTC cần thiết kế |
|---|---|---|
| F01 | Cộng thời gian hold | Hợp lệ, biên 1 phút, 0, vượt khoảng thời gian biểu diễn |
| F02 | Tạo phim | Hợp lệ, slug sai, thời lượng 0, poster sai, thể loại rỗng |
| F03 | Archive phim | Không có suất tương lai, có suất tương lai, phim không tồn tại |
| F04 | Upload poster | PNG, JPEG nhận diện từ nội dung, rỗng, loại không hỗ trợ, MIME sai |
| F05 | Đăng ký | Email chuẩn hóa, email trùng, mật khẩu ngắn, lỗi gửi mail |
| F06 | Kiểm tra tài khoản đăng nhập | ACTIVE đã xác minh, thiếu email, SUSPENSE, chưa xác minh, mật khẩu vượt 72 byte |
| F07 | So khớp bằng chứng Payment | SUCCESS, FAILED, sai tiền, thiếu thời điểm, trạng thái lạ, thiếu tiền |
| F08 | Phát hành QR | Khóa hợp lệ, thiếu version, khóa ngắn, thiếu version đầu vào |
| F09 | Khôi phục QR | Thành công, thiếu khóa, ciphertext bị sửa, hash sai, ciphertext ngắn |
| F10 | Gán layout Hall | Hall chưa khóa, lặp cùng layout, sai Cinema, đổi sau khóa, thiếu layout |
| F11 | Lưu Cinema | Offset dương, bằng 0, âm, phân số, thiếu Location, tên trống |
| F12 | Tạo layout | Hai ghế, một ghế, rỗng, trùng ghế, hàng ngoài lưới, cột ngoài lưới |

### 9.3. Ví dụ thực hiện thiết kế F01

1. Mở BookingSettings.addMinutes và xác định điều kiện thời lượng phải là số nguyên dương, thời gian kết quả phải biểu diễn được.
2. Chọn thời điểm cố định 2026-12-20T10:00:00Z.
3. F01/UTC01 cộng 10 phút, mong đợi 10:10:00Z.
4. F01/UTC02 cộng 1 phút, mong đợi 10:01:00Z.
5. F01/UTC03 truyền 0, mong đợi IllegalArgumentException với thông báo validation.
6. F01/UTC04 dùng thời điểm gần giới hạn PostgreSQL rồi cộng vượt giới hạn, mong đợi IllegalArgumentException.
7. Đối chiếu các ca với workbook và chuyển mã sang tên phương thức JUnit.

## 10. Lab 3 — Tự động hóa unit test

Nguồn [Lab 3 README](../reports/Lab/Lab03-AutomationTest/README.md) và [mã test](../reports/Lab/Lab03-AutomationTest/src/test/java/). Lab dùng JUnit 5 và Mockito cho 58 UTC. Không cần khởi động frontend, backend hay PostgreSQL cho bộ unit này.

### 10.1. Chuẩn bị và chạy

1. Mở PowerShell tại thư mục gốc dự án. Kiểm tra `java -version` và chọn JDK 21 theo [hướng dẫn chạy](../setup/running-tests.md).
2. Chạy các lệnh sau trong PowerShell.

```powershell
Push-Location docs/reports/Lab/Lab03-AutomationTest
& ../../../../backend/mvnw.cmd -q test
$LASTEXITCODE
Pop-Location
```

3. Mã thoát 0 cho biết Maven thành công. Mở `artifacts/lab03-maven/surefire-reports/` và kiểm tra các file `TEST-*Lab03*Tests.xml`.
4. Cộng tests, failures, errors và skipped. Baseline Lab 2 có 58 UTC. Ghi riêng ca lỗi hoặc bị skip.
5. Nếu thất bại, tìm tên phương thức FxxUtcxx trong XML, đọc expected/actual hoặc stack trace, đối chiếu workbook và mã nguồn. Sau khi sửa, chạy lại và lưu bằng chứng mới.

### 10.2. Chạy một lớp và đọc mã

```powershell
Push-Location docs/reports/Lab/Lab03-AutomationTest
& ../../../../backend/mvnw.cmd '-Dtest=Lab03IdentityTests' test
Pop-Location
```

Ví dụ F05/UTC01 nằm trong `Lab03IdentityTests`. Đọc fixture, kiểm tra Mockito mô phỏng repository và email, gọi register, đối chiếu ID trả về và verify lời gọi. Với ca từ chối, kiểm tra exception và việc repository không bị gọi để tạo dữ liệu sai. Chạy riêng một lớp chỉ xác nhận lớp đó. Chạy lại toàn bộ trước khi tổng hợp Lab 4.

### 10.3. Ví dụ vòng lặp thực hiện một UTC

1. Arrange — chuẩn bị input và hành vi mock theo UTC.
2. Act — gọi đúng hàm nghiệp vụ.
3. Assert — kiểm tra kết quả hoặc exception và thông báo cần thiết.
4. Verify — kiểm tra lời gọi dependency nếu UTC yêu cầu.
5. Ghi tên UTC và trạng thái từ báo cáo Maven. Mockito không chứng minh transaction, DB hoặc provider thật.

## 11. Lab 4 — Thực thi và báo cáo kiểm thử

Nguồn [hướng dẫn Lab 4](../reports/Lab/Lab04-PerformTestAndReport/README.md) và [chỉ mục bằng chứng](../reports/Lab/Lab04-PerformTestAndReport/Movie_Ticket_Lab04_Evidence_Index.md). Lab 4 tổng hợp unit từ Lab 2–3 và system test từ Lab 1.

### 11.1. Chuẩn bị

1. Ghi commit, trạng thái worktree, ngày chạy và người thực hiện.
2. Kiểm tra JDK 21, Node, Docker và Chrome. Các bước browser cần TestCafe kết nối được Chrome.
3. Với G1, chuẩn bị container PostgreSQL test theo hướng dẫn dự án. Không trỏ runner vào DB phát triển hoặc Supabase.
4. Lưu bằng chứng trong `artifacts/lab04/evidence/`. Các runner tạo thư mục theo lần chạy.

### 11.2. Chạy từng phần

Từ thư mục gốc, chọn lệnh phù hợp. Có thể chạy từng phần để xác định lỗi môi trường.

```powershell
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only Unit
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only Browser
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only Pages
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only G1
./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1 -Only Lab01
```

- Unit chạy Lab 3, kiểm tra sáu báo cáo XML và 58 UTC, xuất unit-results.csv.
- Browser kiểm tra kết nối trình duyệt.
- Pages chạy các suite giao diện dùng API giả.
- G1 build backend và chạy kiểm thử settings với Spring Boot/PostgreSQL test.
- Lab01 chạy các ca đã ánh xạ trong runner và ghi các ca còn lại Not Run.

Chạy toàn bộ bằng `./docs/reports/Lab/Lab04-PerformTestAndReport/run-lab04.ps1`. Script dừng khi một giai đoạn báo lỗi và lưu log của giai đoạn đó. Khắc phục nguyên nhân rồi chạy lại phần bị ảnh hưởng.

### 11.3. Ghi system test thủ công

1. Xem ca bằng `node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01.mjs --show TC-3.1-01`.
2. Chuẩn bị ứng dụng và dữ liệu phù hợp. Thực hiện các bước tại mục 8 và chụp bằng chứng.
3. Chạy lệnh dưới đây trong terminal tương tác, nhập môi trường, quan sát từng bước, kết quả cuối và đường dẫn ảnh hoặc log.

```powershell
node docs/reports/Lab/Lab04-PerformTestAndReport/lab01-system-tests/run-lab01-manual.mjs TC-3.1-01
```

4. Chọn Pass khi đủ bước và đúng expected, Fail khi có sai lệch, Blocked khi thiếu điều kiện. Script lưu JSON và bản sao bằng chứng trong `artifacts/lab04/evidence/lab01/manual/`.
5. Lặp theo từng mã. Chỉ cập nhật workbook Lab 4 sau khi đối chiếu đầy đủ điều kiện, bước và expected của ca gốc. Một suite API giả chỉ chứng minh phạm vi đã chạy.

### 11.4. Tổng hợp và báo lỗi

1. Mở thư mục lần chạy, đọc run.json, log từng giai đoạn, unit-results.csv và báo cáo system.
2. Đối chiếu 58 UTC với Lab 2 và 99 ca system với Lab 1. Ghi Pass, Fail và Untested hoặc Not Run đúng bằng chứng. Ghi lý do Blocked riêng.
3. Với Fail, ghi mã lỗi, ca liên quan, build, bước tái hiện, expected, actual, severity và ảnh/log. Giao người xử lý.
4. Sau khi sửa, chạy lại ca và hồi quy liên quan. Lưu bằng chứng mới rồi cập nhật defect log.
5. Điền các workbook kết quả và defect log Lab 4 từ bằng chứng đã rà soát. Báo cáo rõ phạm vi mock, DB thật trong môi trường test và provider. Defect log trống không chứng minh toàn hệ thống không có lỗi.
