---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: report
status: approved
open_questions: 0
updated: 2026-09-05
---

# Bugfix — /tn-review i-20260905125211-phan-ra-backlog

> 12 phát hiện: **4 HIGH · 5 MEDIUM · 3 LOW**. Không có CRITICAL.
> `<id>` là BẤT BIẾN ⇒ mọi sửa tài liệu chỉ áp dụng cho `.spec/main/**`, `.claude/**`, `test/`, `README.md`.

---

## BUG-002 `[HIGH]` — Story ID dùng số thứ tự tăng dần, trùng khi làm song song

**Triệu chứng:** `CONVENTION.md:87` định nghĩa `S-<feature-slug>-<nn>` với `nn` "tăng dần trong feature". Hai branch cùng thêm story vào một feature sẽ cùng chọn `S-x-04` ⇒ sau merge có **hai story khác nhau cùng ID**. `backlog_items` trong delta trỏ mơ hồ, và luật "ID bất biến" khiến không thể sửa mà không phá tham chiếu.

**Nguyên nhân gốc:** Áp dụng **hai chuẩn định danh mâu thuẫn trong cùng một hệ**. `CONVENTION.md:77` (từ i-001) đã ghi rõ: *"KHÔNG dùng số thứ tự tăng dần (tránh trùng số khi merge/cascade lên main)"* — nhưng luật đó chỉ được áp cho `<id>`, và khi thiết kế tầng story tôi **không soi lại chính bài học đã có trong CONVENTION**. Đây là lỗi lặp lại bài học cũ, không phải lỗi mới.

**Cách sửa:** Đổi sang `S-<yyyyMMddHHmmss>-<slug-story>` — **cùng cơ chế với `<id>`** (timestamp tới giây + slug mô tả). Hệ quả phụ tốt: luật "không tái sử dụng số của story `dropped`" trở nên thừa và được bỏ.

**Phòng ngừa:** Rule vào `CLAUDE.md` — mọi định danh mới phải theo đúng cơ chế định danh đã có trong CONVENTION.

---

## BUG-003 `[HIGH]` — Đường nâng cấp gãy: dự án cài bản cũ không bao giờ nhận CONVENTION mới

**Triệu chứng:** `tn-backlog.md:14`, `tn-yeu-cau.md:13`, `tn-khoi-tao.md` đều ghi *"Nếu `CONVENTION.md` **chưa có** → tạo"*. Dự án đã cài tieu-nhi bản cũ thì file đã tồn tại ⇒ **giữ CONVENTION cũ vĩnh viễn**, trong khi `init` đã copy lệnh mới. Lệnh mới trỏ tới *"CONVENTION mục 10"* — mục không tồn tại ở đó. Người dùng nhận chỉ dẫn trỏ vào hư không.

**Nguyên nhân gốc:** Thiết kế bootstrap chỉ nghĩ tới **cài mới**, không nghĩ tới **nâng cấp**. `test.md` có TC-B08 kiểm "nâng cấp từ bản cũ" nhưng chỉ kiểm *file được thêm*, không kiểm *hợp đồng quy ước có di trú không* — test đúng nhưng **đo sai thứ**.

**Cách sửa:** Thêm dòng phiên bản `> Phiên bản quy ước: N` vào đầu `CONVENTION.md`; mọi lệnh đọc và so sánh — thiếu/cũ hơn thì **DỪNG và báo người dùng cập nhật**, tuyệt đối không ghi đè im lặng (CONVENTION có thể đã bị dự án đích tùy biến).

**Phòng ngừa:** Rule vào `CLAUDE.md` — hợp đồng dùng chung phải có số phiên bản và đường di trú ngay từ khi tạo.

---

## BUG-004 `[HIGH]` — Hướng dẫn khôi phục SAI, làm hỏng thêm khi người dùng làm theo

**Triệu chứng:** `tech.md:138` ghi cách khôi phục khi lệnh dừng giữa chừng là *"Chạy lại lệnh — MERGE idempotent phục hồi"*. Nhưng chính `tech.md:120–123` khai `/tn-yeu-cau --stories` **KHÔNG idempotent** (tạo `<id>` mới mỗi lần). Làm theo hướng dẫn sẽ: đẻ ra `<id>` thứ hai rác, **và** bị chặn vì story đã ở `in-integration`.

**Nguyên nhân gốc:** Mục *Integration Failure Analysis* được viết bằng suy luận chung ("MERGE thì idempotent") thay vì đối chiếu với bảng *API Review* nằm cách đó 18 dòng **trong cùng file**. Tài liệu tự mâu thuẫn mà không ai đối chiếu chéo.

**Cách sửa:** Sửa `main/feature/phan-ra-backlog/tech.md` — nêu đúng quy trình: `/tn-backlog` idempotent nên chạy lại được; `/tn-yeu-cau` thì **không**, phải trả story về `ready` rồi mới chạy lại (đường trả về này chính là BUG-006).

**Phòng ngừa:** Rule — hướng dẫn khôi phục phải viện dẫn đúng ô trong bảng idempotency, không suy luận chung.

---

## BUG-005 `[HIGH]` — `backlog_items` không được lan truyền ⇒ story không bao giờ đóng

**Triệu chứng:** `/tn-yeu-cau` chỉ ghi `backlog_items` vào **`frd.md`**. `/tn-thiet-ke`, `/tn-bao-mat`, `/tn-kiem-thu`, `/tn-ke-hoach` **không có chỗ nào** dặn mang trường này theo (đã kiểm: chỉ 4 file lệnh chứa chữ `backlog_items`, và chúng là backlog/yeu-cau/bao-cao/khoi-tao). `/tn-bao-cao:28` lại đóng story theo điều kiện *"frontmatter có `backlog_items`"* — mà nó đọc frontmatter của doc `<id>` (thực tế là `report.md`, nơi trường này không tồn tại). ⇒ **Story kẹt ở `in-integration` vĩnh viễn.** Đây là đứt mạch của chính chức năng chính.

**Nguyên nhân gốc:** Thiết kế liên kết dữ liệu ở tầng "frontmatter của integration" nhưng **chỉ hiện thực ở một đầu**. Không có bước nào rà "ai đọc trường này, trường có tới được đó không". Chuỗi truy vết được vẽ trên giấy (`tech.md` Source of Truth Matrix) nhưng không được đi thử đầu-cuối.

**Cách sửa:** (1) `CONVENTION.md` mục 3: quy định **mọi doc sau `frd` trong cùng `<id>` phải mang theo `feature` và `backlog_items` từ `frd.md`**; (2) `/tn-bao-cao` đọc `backlog_items` **trực tiếp từ `<id>/frd.md`** — nguồn duy nhất, không phụ thuộc doc trung gian có chép đúng hay không.

**Phòng ngừa:** Rule — thêm trường liên kết mới thì phải đi thử **toàn tuyến** từ nơi ghi tới nơi đọc.

---

## BUG-006 `[MEDIUM]` — `in-integration` là ngõ cụt, không có đường thoát

**Triệu chứng:** Ma trận chuyển trạng thái (`test.md`) cấm `in-integration → ready`. Nếu một integration bị bỏ dở (không bao giờ tới `/tn-bao-cao`), story kẹt `in-integration` vĩnh viễn; `/tn-yeu-cau` từ chối chọn lại ⇒ **việc đó không bao giờ làm được nữa**.

**Nguyên nhân gốc:** Ma trận trạng thái chỉ được thiết kế cho **luồng thành công**. Ô "cấm" được điền bằng phản xạ "chặn cho an toàn" mà không hỏi *"nếu luồng đứt giữa chừng thì ai gỡ?"*.

**Cách sửa:** Cho phép `in-integration → ready` do `/tn-backlog` thực hiện, **chỉ khi** integration đã bị bỏ (registry không có `report`) **và** người dùng xác nhận; bắt buộc ghi lý do + `<id>` bị bỏ vào nhật ký.

**Phòng ngừa:** Rule — mọi state machine phải có đường thoát cho luồng đứt giữa chừng.

---

## BUG-007 `[MEDIUM]` — Test đồng bộ CONVENTION có thể pass giả

**Triệu chứng:** `test/unit.test.js` — danh sách "lệnh nào có nhúng CONVENTION" được **suy ra từ chính văn bản có thể hỏng** (lọc theo heading). Nếu heading trong một file bị sửa/xóa, file đó **rơi khỏi tập kiểm tra**; chốt chặn `embedders.length >= 3` sẽ vẫn qua khi có lệnh thứ tư nhúng.

**Nguyên nhân gốc:** Kiểm tra tự-tham chiếu — dùng chính dữ liệu cần kiểm để quyết định phạm vi kiểm.

**Cách sửa:** Khẳng định một **tập bắt buộc** (`tn-yeu-cau`, `tn-khoi-tao`, `tn-backlog`) là tập con của `embedders`, ngoài việc vẫn quét mọi file khác.

**Phòng ngừa:** Rule — không để phạm vi kiểm tra được suy ra từ dữ liệu đang bị kiểm.

---

## BUG-008 `[MEDIUM]` — Test chống rò rỉ `.spec/` hứa nhiều hơn nó kiểm

**Triệu chứng:** TC-B09 chỉ bắt entry **literal** bắt đầu bằng `.spec` trong `package.json > files`. Khai báo `files: ["**/*"]`, `["."]`, hay `["*"]` vẫn đóng gói `.spec/` mà test **vẫn xanh** — trong khi tên test là *"chặn rò rỉ backlog nội bộ"*.

**Nguyên nhân gốc:** Test được viết theo **hình dạng hiện tại** của `files` thay vì theo **thuộc tính cần bảo đảm** ("`.spec/` không được vào gói").

**Cách sửa:** Từ chối thêm mọi entry bao trùm (`.`, `*`, `**`, `**/*`) và mọi entry không nằm trong danh sách thư mục được phép.

**Phòng ngừa:** Rule — test bảo mật phải kiểm **thuộc tính**, không kiểm hình dạng dữ liệu hiện tại.

---

## BUG-009 `[MEDIUM]` — README vi phạm ngay rule vừa được thêm trong cùng integration

**Triệu chứng:** `README.md:3` ghi cứng *"11 slash-command + 9 skill"*, trong khi cùng integration này thêm rule vào `CLAUDE.md`: *"đừng viết cứng số lượng phụ thuộc nội dung thư mục"* — và đã gỡ đúng loại số đó khỏi `.spec/main/`.

**Nguyên nhân gốc:** Sửa README ở **đầu** phiên (khi đang sửa số liệu lệch), rút ra rule ở **cuối** phiên, và không quay lại rà nơi đã sửa theo rule mới.

**Cách sửa:** Bỏ số đếm khỏi README.

**Phòng ngừa:** Rule — khi thêm một rule mới, phải rà lại toàn bộ thay đổi **trong chính integration đó** xem có chỗ nào vi phạm.

---

## BUG-010 `[MEDIUM]` — Không có mốc thời gian chuyển trạng thái story

**Triệu chứng:** Bảng story không có cột thời gian. Không trả lời được *"story này kẹt `in-integration` bao lâu rồi?"* — đúng loại câu hỏi mà một artifact lập kế hoạch phải trả lời.

**Nguyên nhân gốc:** Khía cạnh **Temporal Data** ⚠️ bị bỏ sót cho tầng backlog (chỉ được soi cho tầng dữ liệu nghiệp vụ).

**Cách sửa:** Thêm cột `Cập nhật` vào bảng story trong template.

---

## BUG-011 `[LOW]` — `feature-index.md` có hai người ghi, không có trong ma trận sở hữu

**Triệu chứng:** Cả `/tn-backlog` (bước 6) và `/tn-yeu-cau` (bước 5) đều ghi `feature-index.md`, nhưng `tech.md` *Data Ownership Matrix* — vốn tự khẳng định *"không ô nào hai chủ"* — **không liệt kê file này**.

**Cách sửa:** Bổ sung dòng vào ma trận, phân định rõ: `/tn-backlog` chỉ được thêm feature **chưa triển khai**; `/tn-yeu-cau` sở hữu cột trạng thái.

---

## BUG-012 `[LOW]` — `embeddedConvention` sẽ báo sai nguyên nhân nếu CONVENTION có code fence

**Triệu chứng:** Hàm cắt tại `\n``` ` **đầu tiên**. Nếu về sau CONVENTION chứa một code fence, khối trích bị cắt cụt ⇒ test báo *"LỆCH bản chuẩn — đồng bộ lại"*, chỉ sai hoàn toàn nguyên nhân và khiến người sửa đi nhầm đường.

**Cách sửa:** Khẳng định tường minh bản chuẩn không chứa ``` ``` ``` kèm thông báo giải thích giới hạn, thay vì để lỗi hiện ra dưới dạng sai lệch.

---

## BUG-013 `[LOW]` — Hai cách dựng đường dẫn cho cùng một file trong test

**Triệu chứng:** `cmdDir` dựng qua `resolver.ASSET_CLAUDE`, còn nội dung đọc qua `readNorm('.claude/commands/...')`. Hai nguồn chân lý cho cùng một đường dẫn.

**Cách sửa:** Dùng một hằng số thư mục lệnh duy nhất.

---

# Trạng thái xử lý

| Bug | Mức | Trạng thái |
|---|---|---|
| BUG-002 story ID trùng khi song song | `[HIGH]` | ✅ đã sửa |
| BUG-003 đường nâng cấp CONVENTION | `[HIGH]` | ✅ đã sửa |
| BUG-004 hướng dẫn khôi phục sai | `[HIGH]` | ✅ đã sửa |
| BUG-005 `backlog_items` không lan truyền | `[HIGH]` | ✅ đã sửa |
| BUG-006 `in-integration` ngõ cụt | `[MEDIUM]` | ✅ đã sửa |
| BUG-007 test pass giả | `[MEDIUM]` | ✅ đã sửa |
| BUG-008 test rò rỉ `.spec` yếu | `[MEDIUM]` | ✅ đã sửa |
| BUG-009 README viết cứng số | `[MEDIUM]` | ✅ đã sửa |
| BUG-010 thiếu mốc thời gian | `[MEDIUM]` | ✅ đã sửa |
| BUG-011 hai chủ `feature-index.md` | `[LOW]` | ✅ đã sửa |
| BUG-012 fence trong CONVENTION | `[LOW]` | ✅ đã sửa |
| BUG-013 hai cách dựng path | `[LOW]` | ✅ đã sửa |
