# Đánh giá sử dụng AI trong xây dựng tài liệu và kiểm thử Movie Ticket

Ngày tổng hợp: 28/12/2026.

Phạm vi: SRS, Test Plan, Lab01 test case, Lab02 unit test case, Lab03 test code, Lab04 test report và Defect List. Báo cáo này cũng được AI hỗ trợ soạn và cần nhóm rà soát, xác nhận trước khi nộp.

## 1. Công cụ AI, model và nguồn xác nhận

| Thông tin | Giá trị ghi nhận | Nguồn và giới hạn |
|---|---|---|
| Công cụ hỗ trợ | ChatGPT và tác nhân OpenAI Codex | Theo xác nhận người dùng và quá trình làm việc trong phiên hiện tại; không coi đây là hai model được thử nghiệm đối chứng |
| Tên model theo người dùng | `ChatGPT 6 sol medium` | Giữ nguyên tên người dùng cung cấp ngày 28/12/2026; chưa có ảnh giao diện hoặc cấu hình xuất kèm để chuẩn hóa tên thương mại |
| Mã model trong nhật ký cũ | `gpt-6-sol`, provider `openai` | Do file nhật ký cũ ghi lại cho phiên `01a28f2d-4a89-7270-99c3-f6b3d160317d`; báo cáo này chưa đọc lại metadata phiên gốc |
| Mức suy luận | `medium`, theo tên cấu hình người dùng cung cấp | Không suy ra đây là cấu hình của tất cả lượt tạo sinh trước đó |
| Công cụ xác minh không phải AI | JUnit, Mockito, Maven/Surefire, TestCafe, PostgreSQL, PGlite | Chạy và kiểm tra đầu ra theo phạm vi từng tầng; không thay thế việc duyệt yêu cầu |

Không có căn cứ gắn một model cụ thể cho từng câu trong SRS hoặc từng dòng test chỉ từ file cuối. Muốn truy vết đến mức đó cần prompt, phản hồi AI và phiên bản đầu ra tương ứng.

## 2. Nguồn đánh giá và phân biệt phiên bản

| Nguồn | Cách sử dụng |
|---|---|
| Hai file `AI_Usage_Evaluation.md`, `AI_Prompt_Log.md` ở checkout MovieOfficial | Nguồn lịch sử do người dùng cung cấp; chỉ đọc, không chỉnh sửa |
| [Nhật ký prompt hợp nhất](AI_Prompt_Log.md) | Giữ 154 tin nhắn lịch sử, gồm 28 trả lời làm rõ; bổ sung các prompt tiêu biểu của chuỗi trao đổi hiện tại |
| [SRS](Software_Requirements_Specification.docx), [Test Plan](<Test Plan.docx>), [bản IEEE829](Test_Plan_IEEE829.docx) | Đối chiếu cấu trúc, phạm vi và một số nội dung cụ thể; không phải đánh giá toàn văn đã chấm điểm độc lập |
| [Business rules](../requirements/business-rules.md), [CONTEXT](../../CONTEXT.md), [kiến trúc](../design/software-structure.md) | Nguồn quy tắc và thuật ngữ để rà tính nhất quán |
| [Lab03 README](Lab/Lab03-AutomationTest/README.md), [traceability Lab01](../../tests/traceability/lab01.md) | Đối chiếu số ca, mã function và tầng kiểm thử |
| Manifest và CSV kết quả chạy | Kiểm chứng kết quả thực thi lịch sử, không chạy test mới để lập báo cáo này |

Đường dẫn nguồn lịch sử:

```text
E:\Study File\Software Testing\Movie\MovieOfficial\Movie-Ticket-Management-System-\docs\reports\AI_Usage_Evaluation.md
E:\Study File\Software Testing\Movie\MovieOfficial\Movie-Ticket-Management-System-\docs\reports\AI_Prompt_Log.md
```

Người dùng gọi đây là bản AI sinh ban đầu. Hai file thực tế là bản đánh giá và nhật ký prompt; chúng chưa cung cấp đầy đủ cặp đầu ra AI ban đầu/bản cuối cho từng SRS, Test Plan, TC, UTC hoặc đoạn mã. Chưa thể dùng riêng hai file này để đo tỷ lệ sửa từng tài liệu.

Hai checkout và các thời điểm chạy phải được phân biệt. Kết quả cũ không tự mất giá trị khi có kết quả mới, nhưng phải mang đúng nhãn lịch sử. Bản Lab02 v1.2 của checkout cũ cũng không tự được coi là cùng một phiên bản với workbook v1 đang dùng ở checkout hiện tại.

## 3. Vai trò của AI và vai trò của nhóm

| Sản phẩm | AI hỗ trợ | Phần nhóm phải quyết định, rà soát |
|---|---|---|
| SRS | Đề xuất cấu trúc, làm rõ yêu cầu và phát hiện chỗ cần đối chiếu code/thiết kế; có chuỗi prompt P009–P042, P047–P056 trong nhật ký cũ | Chốt nghiệp vụ, phạm vi và ngoại lệ; tránh biến mọi hành vi hiện có của code thành yêu cầu đúng |
| Test Plan | Đề xuất từng mục, kỹ thuật, tiêu chí hoàn thành, nhân lực và mốc kiểm thử theo mẫu môn học | Chọn bản chính, duyệt nội dung phù hợp dự án; giữ vai trò kế hoạch làm cơ sở thiết kế ca, không giả lập thứ tự lịch sử đã diễn ra |
| Lab01 | Hỗ trợ phân rã nhóm SRS, viết điều kiện, thao tác, dữ liệu và expected theo mẫu | Đối chiếu từng ca với yêu cầu, kiểm tra tính quan sát được, quyền hạn, tình huống biên và trùng lặp |
| Lab02 | Hỗ trợ chọn function, thiết kế normal/boundary/abnormal, mock và expected | Chọn đúng đơn vị kiểm thử, rà chữ ký hàm và phân biệt logic cô lập với tính nguyên tử của database |
| Lab03 | Hỗ trợ viết JUnit/Mockito, assertion, runner và truy vết Fxx–UTCxx | Đọc từng test, chạy thật, kiểm tra assertion có ý nghĩa; không dùng mock làm bằng chứng provider hoặc transaction thật |
| Lab04 Test Report | Hỗ trợ thu thập log, mapping, tổng hợp trạng thái và hướng dẫn chạy lại | Xác nhận mức bằng chứng, baseline, actual và phạm vi kết luận; không ghi Pass khi chỉ có kiểm tra hỗ trợ |
| Defect List | Hỗ trợ diễn đạt điều kiện, bước tái hiện, expected/actual và đề xuất mức ảnh hưởng | Xác nhận lỗi bằng bằng chứng; phân biệt defect ứng dụng, lỗi script, lỗi dữ liệu và môi trường bị chặn |

## 4. Hiệu quả, chất lượng và khả năng sử dụng

| Sản phẩm | Nhận định có căn cứ | Hạn chế và hiệu chỉnh cần thiết |
|---|---|---|
| SRS | Có 13 nhóm chức năng 3.1–3.13; cung cấp cấu trúc nguồn cho Lab01. Prompt cho thấy người dùng duyệt từng quyết định thay vì nhận toàn bộ nội dung một lần | Trong bảng thuật ngữ, “Remaining admissions” chỉ trừ số đã vào, thiếu phần đã hoàn tiền và đang bị chặn theo CONTEXT. Đây là một điểm cần sửa; chưa xác định được tác giả hoặc tỷ lệ sai toàn SRS |
| Test Plan | Chuỗi trao đổi thể hiện quá trình chọn cấu trúc, rút gọn nội dung và cụ thể hóa tiêu chí theo dự án | Có hai bản Word. Bản IEEE829 chứa ảnh chụp kết quả 51 Pass/48 chưa đủ bằng chứng ngày 24/12; không dùng con số đó như trạng thái chạy hiện tại. Cần nhóm chốt bản chính và vai trò từng bản |
| Lab01 | Có 99 mã thuộc 13 nhóm; hữu ích để tổ chức kiểm thử và tạo mapping tới script | 13/13 nhóm có ca không có nghĩa mọi yêu cầu/nhánh đều được bao phủ. Thiếu kiểm tra đủ bước từng khiến 48 mã giữ Not Run dù kiểm tra hỗ trợ đạt |
| Lab02 | Bản hiện tại được README Lab03 truy vết theo 12 function và 58 UTC; có thể làm đầu vào cho mã test cô lập | Bản đánh giá cũ báo cáo thu gọn 24 xuống 12 function và 121 xuống 58 UTC. Đây là thay đổi phạm vi lịch sử, chưa phải tỷ lệ AI viết sai; chưa kiểm lại từng ô của hai workbook cũ trong lần lập báo cáo này |
| Lab03 | Sáu lớp JUnit/Mockito triển khai 58 UTC; CSV lịch sử được đọc lại có 58 dòng Pass | Chạy đạt không tự chứng minh assertion đủ mạnh, đạt coverage hoặc mutation score. Không công bố các chỉ số đó khi chưa đọc kết quả đo tương ứng |
| Lab04 Test Report | Lượt tổng hợp 28/12 ghi 99 Pass theo các tầng kiểm thử đã khai báo; có manifest và CSV để đối chiếu từng mã | Chưa tự cập nhật workbook; `workbookInSync=false`. Phải ghi rõ JSON là baseline thực thi và không đồng nhất số Pass với hoàn thành toàn bộ Test Plan |
| Defect List | Có thể dùng AI để chuẩn hóa mô tả và phân loại vấn đề | Chưa kiểm lại từng dòng các workbook defect trong lần này. Không kết luận “0 defect” từ 0 test Fail; không tạo lỗi ứng dụng giả để điền đủ biểu mẫu |

Các lỗi nội dung hoặc thiếu bằng chứng trên cho thấy cần người rà, nhưng không đủ để quy trách nhiệm từng lỗi cho AI khi thiếu bản nháp và lịch sử thay đổi tương ứng.

## 5. Tạo test case từ SRS và chuỗi truy vết

Quy trình phù hợp: yêu cầu được duyệt → điều kiện và quy tắc cần kiểm chứng → test case → unit/API/UI test phù hợp → kết quả thực thi → defect hoặc kết luận theo phạm vi. SRS/business rules quyết định expected; code giúp xác định giao diện gọi, nhánh và khả năng thực thi.

| Quy tắc nguồn | Ca hiện có | Cách kiểm chứng và điều cần rà |
|---|---|---|
| Chỉ một Customer giữ được cùng ghế trong cùng suất | `TC-3.6-06`, tham chiếu `SRS BM14; API` trong bản trích | Hai phiên đăng nhập độc lập cùng giữ E5; một yêu cầu thành công, yêu cầu kia bị từ chối; đối chiếu chủ hold trong database |
| SUCCESS lặp không tạo giao dịch hoặc vé trùng | `TC-3.7-07`, tham chiếu `SRS BM16; API` | Gửi lại callback hợp lệ; kiểm tra một collection, một Ticket/QR và ghế BOOKED |
| Lịch sử bao gồm đúng mốc Showtime + 30 × 24 giờ | `TC-3.8-04/05`, tham chiếu `SRS BM17; API` | Kiểm tra tại biên và sau biên 1 ns; vé ẩn khỏi lịch sử nhưng giao dịch vẫn lưu |

Nguồn: [bản trích Lab01](Lab/Lab04-PerformTestAndReport/lab01-system-tests/lab01-cases.json), [mã TestCafe mới](../../tests/e2e/testcafe/lab01-live.test.js), [G6IntegrationTests](../../backend/src/test/java/com/se113/movie_ticket_ms/modules/booking/G6IntegrationTests.java).

Các tham chiếu BM hiện có là đầu mối tra cứu, chưa thay thế ma trận truy vết đến từng yêu cầu nguyên tử và toàn bộ điều kiện/ngoại lệ. AI hỗ trợ tạo biến thể và tăng khả năng thực thi; nhóm vẫn cần kiểm tra ca có thực sự xuất phát từ quy tắc đã duyệt và expected có đủ để phát hiện sai lệch hay không.

## 6. Số liệu định lượng có thể báo cáo

| Chỉ số | Phép tính và kết quả | Ý nghĩa, giới hạn |
|---|---|---|
| Phân bố Lab01 theo nhóm SRS | 13/13 nhóm = 100% ở cấp nhóm | Không phải coverage yêu cầu hoặc code |
| Tỷ lệ Pass theo mapping trước bổ sung | 51/99 = 51,52% | Lượt `20261228T023601367Z`; 48 mã còn Not Run |
| Tỷ lệ mã chưa đủ bằng chứng trước bổ sung | 48/99 = 48,48% | Không phải tỷ lệ testcase do AI viết sai |
| Tỷ lệ Pass theo mapping sau bổ sung | 99/99 = 100% | Lượt `20261228T032938507Z`; tăng 48,48 điểm phần trăm, có bổ sung thủ tục kiểm thử |
| Hoàn thành kiểm chứng bổ sung của 48 mã | 48/48 = 100% trong lượt sau | Gồm 46 thủ tục browser/API backend thật và 2 phương thức biên lịch sử; không phải AI accuracy 100% |
| Unit test trong bằng chứng lịch sử | 58/58 = 100% Pass | CSV ngày 21/12; bộ test cô lập và phạm vi function đã chọn |
| Thu gọn function theo bản đánh giá cũ | (24 − 12)/24 = 50,00% | Số liệu lịch sử được nguồn cũ báo cáo; thay đổi phạm vi, không phải tỷ lệ lỗi |
| Thu gọn số UTC theo bản đánh giá cũ | (121 − 58)/121 = 52,07% | Giảm 63 về số lượng ròng; chưa chứng minh đúng 63 ca cụ thể bị loại nếu có viết lại, tách/gộp hoặc bổ sung |

Nguồn thực thi hiện tại: [manifest trước bổ sung](../../artifacts/lab04/evidence/lab01/20261228T023601367Z/run.json), [manifest sau bổ sung](../../artifacts/lab04/evidence/lab01/20261228T032938507Z/run.json), [CSV unit lịch sử](Lab/Lab04-PerformTestAndReport/evidence/20261221T033511Z/unit-results.csv). Đây là bằng chứng đã lưu được đọc lại; không chạy mới trong lần lập đánh giá.

Lượt sau gồm 46 browser/API backend thật, 29 backend integration, 13 UI mock API và 11 SQL cô lập. Provider vẫn dùng fixture cục bộ; báo cáo dùng chứng từ tổng hợp; máy in vật lý chưa được kiểm thử. Không suy ra tất cả 99 ca là provider E2E hoặc toàn bộ Test Plan đã hoàn tất.

## 7. Cách đo tỷ lệ giữ, hiệu chỉnh và loại bỏ

Đơn vị đếm: yêu cầu nguyên tử với SRS; một nội dung kế hoạch có thể duyệt với Test Plan; một TC/UTC với Lab01/02; một phương thức test với Lab03; một nhận định kết quả hoặc bản ghi lỗi với Lab04/Defect List. Ghi rõ baseline và phạm vi, không trộn số dòng văn bản với số testcase.

Đặt N là tổng mục AI sinh trong baseline; U là giữ nguyên sau rà; E là hiệu chỉnh rồi chấp nhận; R là loại; M là chưa đánh giá. Mỗi mục chỉ thuộc một nhóm, do đó N = U + E + R + M. Các mục người tự bổ sung được ghi riêng, không đưa vào N.

| Chỉ số | Công thức | Điều kiện công bố |
|---|---|---|
| Đã rà | (U + E + R)/N × 100% | N > 0, có baseline định danh |
| Giữ nguyên | U/N × 100% | “Giữ nguyên” vẫn cần được xác nhận đúng, không chỉ không thay file |
| Hiệu chỉnh | E/N × 100% | Ghi rõ sửa nghiệp vụ/expected hay chỉ trình bày |
| Loại bỏ | R/N × 100% | Lưu lý do: trùng, sai, ngoài phạm vi hoặc không khả thi ở tầng đã chọn |
| Sử dụng được sau rà sửa | (U + E)/N × 100% | Chỉ chốt tỷ lệ toàn bộ khi M = 0 và đầu ra đã đạt tiêu chí chấp nhận |
| Nội dung sai đã xác minh | C/N × 100%, C là số mục có sai lệch được chứng minh | Không đồng nhất E hoặc R với C; sửa văn phong/thu gọn phạm vi không mặc nhiên là AI sai |
| Dư thừa bị loại | D/N × 100%, D là số mục bị loại vì trùng/dư thừa | D có thể giao với C; không cộng hai tỷ lệ như hai tập rời |

Nếu N = 0, ghi N/A. Khi có tách/gộp, lập mapping ID trước/sau thay vì lấy chênh lệch tổng số làm số mục loại. Không dùng tỷ lệ Pass của test làm tỷ lệ chính xác của toàn bộ nội dung AI.

| Sản phẩm | N | U | E | R | M | Tỷ lệ sửa / loại | Trạng thái dữ liệu |
|---|---|---|---|---|---|---|---|
| SRS | Chưa xác định | — | — | — | — | Chưa đo | Thiếu bản nháp AI và biên bản duyệt từng yêu cầu |
| Test Plan | Chưa xác định | — | — | — | — | Chưa đo | Cần chốt bản chính và baseline đề xuất |
| Lab01 | Chưa xác định | — | — | — | — | Chưa đo | 99 là số ca trong bản hiện tại, chưa chứng minh bằng số ca AI sinh ban đầu |
| Lab02 | Chưa xác định | — | — | — | — | Chưa đo | Có số lượng lịch sử, chưa có phân loại từng UTC trước/sau |
| Lab03 | Chưa xác định | — | — | — | — | Chưa đo | 58 test chạy đạt không phân định được U/E/R |
| Lab04 Test Report | Chưa xác định | — | — | — | — | Chưa đo | Cần mapping từng nhận định AI với quyết định duyệt |
| Defect List | Chưa xác định | — | — | — | — | Chưa đo | Cần bản ghi đề xuất ban đầu và xác nhận từng defect |

## 8. So sánh với tự làm

| Khía cạnh | Nhận định về cách dùng AI hiện có | Cách so sánh công bằng với tự làm |
|---|---|---|
| Tốc độ | AI hỗ trợ soạn cấu trúc, biến thể test và script; chưa có số giờ tiết kiệm được đo | Cùng đầu bài, đầu vào và tiêu chí xong; ghi cả thời gian viết, rà, sửa và xác minh |
| Đúng nghiệp vụ | Prompt có nhiều lần người dùng giới hạn phạm vi và yêu cầu đối chiếu; đầu ra cần sửa sau rà | Hai bản được chấm độc lập bằng cùng nguồn yêu cầu và rubric |
| Đầy đủ | Có 13 nhóm Lab01 và 58 UTC trong phạm vi đã chọn | Đếm yêu cầu được kiểm chứng đủ điều kiện, không chỉ số trang hoặc số ca |
| Khả năng sử dụng | Đã có script, mapping và kết quả thực thi có thể tái lập | Người khác chạy cùng hướng dẫn; so sánh mức cần hỗ trợ và tính đúng của kết luận |
| Công sức hiệu chỉnh | Có bằng chứng tương tác duyệt/sửa; chưa đo được tỷ lệ nội dung từng tài liệu | Lưu N/U/E/R/M, lý do sửa và thời gian xử lý |

Rubric đề xuất cho cả hai bản: đúng yêu cầu, đầy đủ trong phạm vi, expected kiểm chứng được, truy vết, khả năng tái lập và tuân thủ mẫu. Mỗi tiêu chí chấm 0 = chưa đạt, 1 = đạt một phần, 2 = đạt; lỗi nghiệp vụ nghiêm trọng phải sửa dù tổng điểm cao. Chưa có phiếu chấm nên không công bố AI tốt hơn bao nhiêu phần trăm.

Công thức đo thời gian khi có đối chứng: tiết kiệm (%) = (T_tự_làm − T_dùng_AI)/T_tự_làm × 100%, trong đó T_dùng_AI bao gồm viết prompt, chờ, rà, sửa và xác minh. Kết quả có thể âm; không chỉ tính thời gian AI trả lời.

## 9. Kết luận và điều kiện hoàn tất báo cáo

AI hữu ích ở tổ chức nội dung, đề xuất ca từ yêu cầu, tạo mã kiểm thử và tổng hợp bằng chứng. Chuỗi prompt cho thấy người dùng có kiểm soát phạm vi, yêu cầu hiệu chỉnh và buộc kiểm chứng lại. Lượt chạy mới chứng minh phần bổ sung đã hoạt động trong môi trường và tầng kiểm thử nêu trên; không chứng minh toàn bộ nội dung AI đúng hoặc hiệu quả hơn tự làm ở một tỷ lệ cố định.

Báo cáo đã có tên công cụ/model theo nguồn, đánh giá theo từng tài liệu, số liệu thực thi, ví dụ hiệu chỉnh và nhật ký prompt. Để chốt đầy đủ phần trăm sửa/loại và so sánh với tự làm theo yêu cầu môn học, nhóm còn cần cung cấp bản nháp AI và bản cuối theo ID, quyết định duyệt từng mục, bản tự làm đối chứng và thời gian tương ứng. Không thay dữ liệu thiếu bằng tỷ lệ ước lượng không có căn cứ.

Nhóm xác nhận trước khi nộp: người rà và ngày rà; model/config thực tế; bản Test Plan chính; phạm vi các tỷ lệ đã đo; file phản hồi AI/bản nháp và kết quả thử nghiệm đối chứng. Việc lập báo cáo này chỉ thêm tài liệu Markdown trong thư mục có sẵn, không chỉnh SRS, workbook, test code hoặc cấu trúc thư mục.
