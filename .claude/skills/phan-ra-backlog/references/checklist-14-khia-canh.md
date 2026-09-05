# Checklist 14 Khía Cạnh Phân Rã Backlog

Chạy đủ 14 khía cạnh theo thứ tự. Mỗi khía cạnh: đặt câu hỏi phản biện, ghi phát hiện, gắn mức
rủi ro `[CRITICAL|HIGH|MEDIUM|LOW]`. Khía cạnh không có phát hiện → ghi `Không phát hiện`.

Bốn khía cạnh ⚠️ **BẮT BUỘC** (#6, #9, #12, #14) không được bỏ qua trong bất kỳ hoàn cảnh nào —
đây là các đường cắt mà nếu sai thì phát hiện rất muộn và sửa rất đắt.

---

## 1. Business Goal & Impact

- Mục tiêu kinh doanh thật sự là gì — phát biểu được thành **một** câu không?
- Đo bằng KPI nào? Nếu không nêu được KPI thì đó là **mong muốn**, chưa phải mục tiêu.
- Mỗi epic có neo được về đúng một goal không? Epic không neo được goal → nghi vấn *"làm vì thấy hay"*.
- Có goal nào chưa có epic nào phục vụ không (goal mồ côi)?

## 2. Actor & Persona

- Ai là người thực sự dùng? Liệt kê đủ vai: người nhập liệu, người duyệt, người xem báo cáo,
  quản trị hệ thống, hệ thống ngoài (actor phi người).
- Vai nào chỉ *chịu ảnh hưởng* chứ không thao tác? (thường bị bỏ quên: kế toán, kiểm toán, HR)
- Mỗi actor có ít nhất một story không? Actor không có story → hoặc thừa actor, hoặc thiếu story.

## 3. Backbone luồng người dùng (Story Mapping)

- Xếp các hoạt động chính theo **trình tự thời gian người dùng trải qua**, trái → phải.
- Backbone có liền mạch không, hay có bước bị nhảy cóc?
- Có bước nào trong backbone chưa có feature phủ không?
- Có feature nào không nằm ở bước nào của backbone không → khả năng là feature tưởng tượng.

## 4. Functional Decomposition (Epic → Feature)

- Mỗi epic phân rã thành bao nhiêu feature? (1 feature → epic thừa; > 8 feature → epic quá to)
- Feature có phát biểu được như **một năng lực người dùng gọi tên được** không?
- Feature có trùng/chồng lấn feature đã tồn tại trong `main/feature-index.md` không?
- Tên feature có phải danh từ năng lực (không phải tên bảng, tên màn hình, tên module kỹ thuật)?

## 5. Bounded Context alignment (DDD)

- Mỗi feature nằm gọn trong **một** bounded context chứ?
- Feature nào cắt ngang nhiều context → dấu hiệu chia sai, hoặc thiếu một context chưa nhận ra.
- Ngôn ngữ dùng trong story có nhất quán với ubiquitous language của context đó không?
- Có hai feature ở hai context cùng sở hữu một khái niệm dữ liệu không (tranh chấp ownership)?

## 6. Vertical Slice ⚠️ BẮT BUỘC

- Mỗi story có chạy được **đầu-cuối** và quan sát được từ phía người dùng không?
- Có story nào đặt tên theo **tầng kỹ thuật** không — *"tạo bảng"*, *"làm API"*, *"dựng UI"*,
  *"viết service"*? Nếu có: đó là **task**, không phải story ⇒ `[HIGH]`, phải cắt lại theo chiều dọc.
- Nếu chỉ làm đúng story này và dừng lại, có bàn giao được gì cho người dùng không?
- Story có phụ thuộc *"phải chờ story kia xong mới thấy được gì"* không? → chưa phải lát cắt dọc.

## 7. INVEST cho từng story

| Chữ | Câu hỏi | Trượt thì làm gì |
|-----|---------|------------------|
| **I**ndependent | Làm được độc lập, không buộc thứ tự cứng? | Gỡ phụ thuộc hoặc gộp |
| **N**egotiable | Mô tả *cái gì*, không chốt cứng *làm thế nào*? | Bỏ chi tiết kỹ thuật khỏi story |
| **V**aluable | Có giá trị với người dùng/nghiệp vụ? | Không có giá trị ⇒ là task |
| **E**stimable | Ước lượng được? | Chưa rõ ⇒ tách một **Spike** |
| **S**mall | ≤ vài ngày? | Cắt bằng SPIDR |
| **T**estable | Có tiêu chí pass/fail? | Viết acceptance criteria trước |

## 8. Story Splitting (SPIDR) khi story quá to

- **S**pike — chưa đủ hiểu để ước lượng ⇒ tách một spike nghiên cứu có thời hạn.
- **P**aths — nhiều nhánh luồng ⇒ mỗi nhánh một story (happy path trước).
- **I**nterfaces — nhiều kênh/giao diện ⇒ tách theo kênh (web trước, mobile/API sau).
- **D**ata — nhiều loại/nguồn dữ liệu ⇒ tách theo tập dữ liệu.
- **R**ules — nhiều business rule ⇒ rule cơ bản trước, rule ngoại lệ sau.
- Kiểm tra: sau khi cắt, **từng mảnh** vẫn phải là lát cắt dọc (quay lại #6).

## 9. 100% rule & MECE ⚠️ BẮT BUỘC

- **Phủ đủ:** ghép hết feature con lại thì epic đã đạt được chưa? Ghép hết story lại thì feature
  đã dùng được chưa? Nếu chưa ⇒ **chia thiếu** `[HIGH]`.
- **Không thừa:** có feature/story nào không phục vụ mục tiêu của cha không ⇒ scope creep.
- **Không chồng lấn:** có hai story cùng làm một việc, hoặc hai feature cùng sở hữu một hành vi
  không ⇒ sẽ code hai lần, sẽ mâu thuẫn.
- Kiểm tra chéo: mỗi phát biểu trong *Phạm vi* của goal phải map được về ít nhất một story.

## 10. Dependency & thứ tự (Walking Skeleton)

- Vẽ phụ thuộc giữa story. Có **phụ thuộc vòng** không ⇒ `[HIGH]`, phải cắt lại.
- Đâu là **walking skeleton** — tập story nhỏ nhất khiến hệ thống chạy được đầu-cuối (dù thô sơ)?
  Toàn bộ tập đó là `P0`.
- Có story `P0` nào phụ thuộc vào story `P2` không ⇒ ưu tiên sai.
- Phụ thuộc vào **hệ thống ngoài** (SSO, ERP, payroll provider) đã nhận diện chưa? Đó thường là
  đường găng thật sự.

## 11. Sizing & cân đối

- Epic: nhiều release · Feature: 1 release · Story: vài giờ → vài ngày. Có item nào lệch tầng không?
- Feature chỉ có 1 story ⇒ tầng feature thừa, hoặc chia thiếu.
- Feature có > 15 story ⇒ feature thực chất là epic, phải nâng tầng.
- Phân bố story theo feature có quá lệch không (một feature ôm 80% story)?

## 12. Cross-cutting & NFR ⚠️ BẮT BUỘC

- Các mối quan tâm xuyên suốt đã được **phân bổ vào từng story** dưới dạng tiêu chí chấp nhận
  chưa: phân quyền · tenant isolation · audit trail · dữ liệu cá nhân/PII · i18n · hiệu năng ·
  khả năng quan sát?
- Có story nào tên kiểu *"làm bảo mật"*, *"thêm log"*, *"tối ưu hiệu năng"* đứng riêng ở cuối
  backlog không ⇒ `[HIGH]`: story cuối backlog là story không bao giờ được làm.
- Ràng buộc pháp lý/tuân thủ (lưu trữ, xóa dữ liệu, kỳ lương, hợp đồng lao động) đã thành tiêu
  chí chấp nhận chưa?

## 13. Definition of Ready

- Từng story đã đủ **6 điều kiện DoR** (xem SKILL.md) để chuyển `ready` chưa?
- Story `draft` có bị lẫn vào danh sách đề xuất cho integration không?
- Story `ready` nào thực ra còn giả định chưa xác nhận ⇒ hạ về `draft`, ghi rõ câu hỏi còn treo.

## 14. Traceability ⚠️ BẮT BUỘC

- Chuỗi truy vết có liền không: **Goal → Epic → Feature → Story → Integration `<id>` → FRD → Test case**?
- Mỗi story `done` có chỉ được đúng một `<id>` đã thực hiện nó không?
- Mỗi feature trong backlog có tương ứng thư mục `main/feature/<slug>/` (hoặc sẽ được tạo) không?
  Sai khóa nối `F-<slug>` ⇒ backlog và tri thức hệ thống trôi khỏi nhau ⇒ `[CRITICAL]`.
- Có story nào đã code xong nhưng backlog vẫn `ready` không (trạng thái trôi)?

---

## Bảng tự kiểm nhanh trước khi xuất kết quả

| Kiểm tra | Đạt? |
|---|---|
| Mọi story là lát cắt dọc (#6) | ☐ |
| Ghép story = feature dùng được; ghép feature = epic đạt được (#9) | ☐ |
| Không có story trùng/chồng lấn (#9) | ☐ |
| Không có phụ thuộc vòng (#10) | ☐ |
| Tập `P0` tạo thành walking skeleton chạy đầu-cuối (#10) | ☐ |
| Cross-cutting nằm trong acceptance criteria, không đứng riêng cuối backlog (#12) | ☐ |
| Mọi `F-<slug>` khớp thư mục `main/feature/<slug>/` (#14) | ☐ |
| Không sinh tầng Task | ☐ |
