# BABOK + SAFe + Story Mapping + INVEST/SPIDR — Bản Đồ Kỹ Thuật Phân Rã

Dùng file này để mỗi quyết định chia có **tên kỹ thuật chuẩn** làm cơ sở, thay vì cảm tính.
Nền chính là **BABOK v3** (đồng bộ với skill `phan-tich-nghiep-vu`); SAFe cho từ vựng tầng;
Story Mapping/Impact Mapping cho cách sinh; INVEST/SPIDR cho chất lượng và cách cắt.

---

## A. BABOK v3 — nền phương pháp luận

Kỹ thuật cốt lõi cho việc phân rã:

| Technique | Dùng để | Khía cạnh |
|---|---|---|
| **Functional Decomposition** | Chia toàn bộ phạm vi thành phần nhỏ quản trị được; nền của cả cây Epic→Feature→Story | #4, #9 |
| **Scope Modeling** | Vẽ ranh giới: cái gì trong, cái gì ngoài phạm vi | #1, #9 |
| **Business Capability Analysis** | Xác định *năng lực* (= tầng Feature) thay vì chia theo module kỹ thuật | #4 |
| **Process Modeling** | Dựng backbone luồng nghiệp vụ theo trình tự | #3 |
| **Stakeholder List, Map & Personas** | Liệt kê đủ actor, kể cả vai chỉ chịu ảnh hưởng | #2 |
| **User Stories** | Đặc tả tầng Story kèm tiêu chí chấp nhận | #6, #7 |
| **Acceptance & Evaluation Criteria** | Biến story thành pass/fail — nền của DoR | #13 |
| **Prioritization** | Xếp P0–P3 theo giá trị, rủi ro, phụ thuộc | #10 |
| **Traceability (RLCM)** | Nối Goal → Epic → Feature → Story → `<id>` → FRD → Test | #14 |
| **Impact Analysis** | Đánh giá story mới đụng gì trong `main/feature/*` | #4, #5 |
| **Risk Analysis & Management** | Gắn nhãn rủi ro cho item và cho đường găng | ★ xuyên suốt |

**Knowledge Area chủ đạo:** `SA` (Strategy Analysis) cho tầng Epic · `RADD` cho Feature/Story ·
`RLCM` cho truy vết và ưu tiên · `BAPM` cho cách tổ chức backlog.

> Ghi chú thuật ngữ: BABOK gọi tầng này là *requirements* ở các mức trừu tượng khác nhau; nhãn
> Epic/Feature/Story mượn từ SAFe để khớp từ vựng thực tế của đội phát triển.

---

## B. SAFe Requirements Model — từ vựng tầng

Mô hình đầy đủ: **Epic → Capability → Feature → Story → Task**.

Bộ này dùng **rút gọn 3 tầng**, và có lý do cho từng chỗ lược:

| Tầng SAFe | Ở đây | Lý do |
|---|---|---|
| Epic | ✅ `E-<slug>` | Đơn vị ưu tiên, neo vào KPI |
| Capability | ❌ bỏ | Chỉ cần khi có nhiều nhóm phát triển song song (Large Solution). Thêm vào lúc chưa cần = tầng rỗng. |
| Feature | ✅ `F-<slug>` | Đã tồn tại sẵn dưới dạng `main/feature/<slug>/` |
| Story | ✅ `S-<yyyyMMddHHmmss>-<slug-story>` | Đơn vị chọn vào integration |
| Task | ❌ **cấm** | `plan.md` (bước 5) đã là source of truth của task |

**Tiêu chí SAFe cho từng tầng (dùng để kiểm tra item có đúng tầng không):**
- Epic: cần *business case*, đo bằng KPI, kéo dài nhiều release.
- Feature: có *benefit hypothesis* + acceptance criteria mức năng lực, gọn trong 1 release.
- Story: có *acceptance criteria* pass/fail, gọn trong vài ngày.

---

## C. Impact Mapping (Gojko Adzic) — sinh tầng Epic

Cấu trúc bốn tầng câu hỏi:

```
Goal      → Tại sao làm? (KPI đo được)
  Actor   → Ai tác động được tới goal?
    Impact→ Hành vi của actor cần thay đổi thế nào?
      Deliverable → Ta làm gì để tạo ra thay đổi đó?  ← trở thành EPIC/FEATURE
```

Công dụng thật sự: **cắt bỏ**. Deliverable không truy được ngược lên một Impact và một Goal thì
không có lý do tồn tại — đây là cách khách quan nhất để từ chối scope creep mà không cãi nhau.

---

## D. User Story Mapping (Jeff Patton) — sinh tầng Feature/Story

1. **Backbone** — xếp hoạt động của người dùng theo trình tự thời gian, trái sang phải.
   Đây chính là tầng Feature dưới góc nhìn hành trình.
2. **Thân** — dưới mỗi hoạt động, xếp các story chi tiết theo chiều dọc, quan trọng ở trên.
3. **Walking skeleton** — lát cắt ngang mỏng nhất xuyên qua **toàn bộ** backbone: hệ thống chạy
   được đầu-cuối dù thô sơ. Toàn bộ lát cắt này là `P0`.
4. **Release slice** — các lát ngang tiếp theo, mỗi lát là một bước tăng giá trị.

Giá trị chính: nhìn thấy **lỗ hổng** trong hành trình (bước không có story nào phủ) — thứ mà
danh sách phẳng dạng bảng không bao giờ cho thấy.

---

## E. INVEST (Bill Wake) — chất lượng story

| | Ý nghĩa | Dấu hiệu vi phạm |
|---|---|---|
| **I**ndependent | Không buộc thứ tự cứng với story khác | *"chỉ làm được sau khi X xong"* |
| **N**egotiable | Nói *cái gì*, không chốt *làm thế nào* | Story ghi sẵn tên bảng, tên hàm |
| **V**aluable | Có giá trị với người dùng | Không mô tả được lợi ích ⇒ là task |
| **E**stimable | Ước lượng được | *"chưa rõ làm thế nào"* ⇒ cần Spike |
| **S**mall | ≤ vài ngày | Mô tả có chữ *"và"* nối nhiều hành vi |
| **T**estable | Có pass/fail | Tiêu chí kiểu *"nhanh"*, *"dễ dùng"* |

---

## F. SPIDR (Mike Cohn) — năm cách cắt story

| Cách | Khi nào dùng | Ví dụ |
|---|---|---|
| **S**pike | Chưa đủ hiểu để ước lượng | *Nghiên cứu cách pin phiên bản khi cài qua npx* (có thời hạn cứng) |
| **P**aths | Nhiều nhánh luồng | Duyệt đơn: nhánh duyệt thẳng ‖ nhánh từ chối ‖ nhánh ủy quyền |
| **I**nterfaces | Nhiều kênh/giao diện | Web trước → API sau → mobile sau |
| **D**ata | Nhiều loại/nguồn dữ liệu | Nhập tay trước → import Excel sau → đồng bộ ERP sau |
| **R**ules | Nhiều business rule | Rule cơ bản trước → ngoại lệ (thai sản, nghỉ không lương) sau |

**Quy tắc sau khi cắt:** từng mảnh vẫn phải là **lát cắt dọc** chạy đầu-cuối. Cắt xong mà ra
*"phần backend"* + *"phần frontend"* là cắt sai — đó là cắt ngang tầng, không phải SPIDR.

---

## G. WBS / 100% rule (PMBOK) — kiểm tra phủ đủ

- **100% rule:** tổng các phần tử con = **chính xác 100%** phạm vi của cha. Không thiếu (sót việc),
  không thừa (scope creep).
- **MECE:** Mutually Exclusive (không chồng lấn) & Collectively Exhaustive (phủ hết).
- Áp dụng **hai lần**: Epic→Feature, và Feature→Story.
- Lưu ý: WBS gốc chia theo *deliverable*; ở đây chỉ mượn **luật kiểm tra phủ đủ**, không mượn cách
  chia — vì WBS chia theo sản phẩm bàn giao dễ dẫn tới cắt ngang tầng kỹ thuật, mâu thuẫn với #6.

---

## H. DDD Bounded Context — kiểm tra ranh giới feature

- Feature nên nằm gọn trong **một** bounded context. Feature cắt ngang nhiều context ⇒ hoặc chia
  sai, hoặc đang thiếu một context chưa được nhận ra.
- Hai feature ở hai context cùng sở hữu một khái niệm dữ liệu ⇒ tranh chấp *data ownership*, phải
  giải quyết ở tầng backlog **trước khi** vào `/tn-thiet-ke`, nếu không sẽ phải đập thiết kế.
- Ubiquitous language: tên story phải dùng đúng từ vựng của context đó — *"đơn nghỉ phép"* không
  đổi thành *"request"* giữa chừng.

---

## I. Bảng tra nhanh: khía cạnh → framework

| # | Khía cạnh | Framework / Technique chính |
|---|---|---|
| 1 | Business Goal & Impact | Impact Mapping · BABOK *Business Cases*, *Scope Modeling* |
| 2 | Actor & Persona | BABOK *Stakeholder List, Map & Personas* |
| 3 | Backbone luồng | User Story Mapping · BABOK *Process Modeling* |
| 4 | Epic → Feature | BABOK *Functional Decomposition*, *Business Capability Analysis* · SAFe |
| 5 | Bounded Context | DDD Strategic Design |
| 6 | Vertical Slice ⚠️ | User Story Mapping · INVEST (V) |
| 7 | INVEST | INVEST (Bill Wake) |
| 8 | Story Splitting | SPIDR (Mike Cohn) · Story Splitting Patterns (Richard Lawrence) |
| 9 | 100% rule & MECE ⚠️ | WBS 100% rule (PMBOK) · MECE |
| 10 | Dependency & thứ tự | Walking Skeleton (Alistair Cockburn) · BABOK *Prioritization* |
| 11 | Sizing | SAFe sizing criteria · INVEST (S) |
| 12 | Cross-cutting & NFR ⚠️ | BABOK *Non-Functional Requirements Analysis* · Definition of Done |
| 13 | Definition of Ready | Scrum DoR · BABOK *Acceptance & Evaluation Criteria* |
| 14 | Traceability ⚠️ | BABOK *Traceability* (RLCM) · *Impact Analysis* |

---

## Gợi ý sử dụng

- Với dự án mới: chạy **C (Impact Mapping) → D (Story Mapping) → A (Functional Decomposition)**,
  rồi mới kiểm tra bằng E/F/G.
- Với dự án đã có `.spec/main/`: bắt đầu từ **A (Functional Decomposition)** trên phần còn thiếu,
  cộng với việc thu hồi các mục *"Còn Thiếu"* trong `frd.md` hiện có (SKILL.md, bước 2).
- Khi tranh cãi *"item này thuộc tầng nào"*: dùng **tiêu chí SAFe ở mục B** — hỏi *đo bằng gì*.
  Đo bằng KPI ⇒ Epic. Đo bằng có/không năng lực ⇒ Feature. Đo bằng pass/fail ⇒ Story.
