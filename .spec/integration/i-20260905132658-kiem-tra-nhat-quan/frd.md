---
integration: i-20260905132658-kiem-tra-nhat-quan
features: [kiem-tra-nhat-quan, phan-ra-backlog, cai-dat-thu-vien]
feature: kiem-tra-nhat-quan
backlog_items: []
stage: frd
status: approved
open_questions: 0
updated: 2026-09-05
---

> **Integration ĐA FEATURE** (ngoại lệ có chủ đích — CONVENTION mục 2 & 5.6). Người dùng đã được
> cảnh báo `[HIGH]` và xác nhận gộp. Lý do gộp chính đáng: cả 4 phạm vi **cùng sửa một file
> `CONVENTION.md`** và **cùng một bộ test đồng bộ**; riêng phạm vi `blocked` (PV3) **bắt buộc** phải
> sửa CONVENTION mục 10 — nếu chưa làm PV2 trước thì phải sửa tay 4 bản sao (nợ kỹ thuật `[HIGH]`
> đã ghi ở `i-20260905125211-phan-ra-backlog`). Cascade PHẢI fan-out về đúng 3 thư mục
> `main/feature/<slug>/` — xem mục *Ảnh Hưởng Tính Năng Khác* để biết phần nào thuộc feature nào.

# Tóm Tắt Tính Năng

Hiện thực **4 đề xuất cải tiến** đã ghi trong mục *Đề Xuất Cải Tiến* của
`.spec/integration/i-20260905125211-phan-ra-backlog/frd.md`:

| PV | Đề xuất gốc | Mức | Feature đích |
|---|---|---|---|
| **PV1** | Thêm lệnh `/tn-kiem-tra` soi nhất quán backlog ↔ `main/feature/` ↔ `registry.md` | `[MEDIUM]` | `kiem-tra-nhat-quan` (**mới**) |
| **PV2** | Trích khối CONVENTION nhúng ra **một nguồn duy nhất** thay vì nhân bản ở 3 command file | `[MEDIUM]` | `cai-dat-thu-vien` |
| **PV3** | Bổ sung trạng thái `blocked` cho story chờ yếu tố ngoài | `[LOW]` | `phan-ra-backlog` |
| **PV4** | Cho phép archive story `done` sang `backlog-archive.md` | `[LOW]` | `phan-ra-backlog` |

**Quyết định đã chốt với người dùng (AskUserQuestion, 2026-09-05):**
- **PV1 — `/tn-kiem-tra` là lệnh READ-ONLY.** Chỉ in báo cáo lệch + gợi ý lệnh khắc phục. **KHÔNG**
  ghi bất kỳ file nào, **KHÔNG** làm gate chặn lệnh khác. Bước kiểm tra là **tùy chọn**, giữ
  nguyên tính tương thích ngược của pipeline.
- **PV2 — một nguồn duy nhất là file được phân phối trong `.claude/`.** Command không nhúng nguyên
  văn nữa mà **trỏ tới file đó**. (Vị trí file cụ thể là quyết định thiết kế → `tech.md`.)
- **PV3 — `blocked` là trạng thái thật, cặp chuyển `ready ⇄ blocked`, lý do BẮT BUỘC.** `blocked`
  nghĩa là *"đủ DoR nhưng bị chặn bởi yếu tố ngoài"*, phân biệt dứt khoát với `draft` = *"chưa đủ
  DoR"*. `/tn-yeu-cau --stories` **TỪ CHỐI** story `blocked`.
- **PV4 — archive THỦ CÔNG qua cờ `/tn-backlog --archive`.** Không bao giờ tự động di chuyển dữ
  liệu. Story được archive phải để lại **dòng bia mộ (tombstone) 1 dòng** trong `backlog.md` để
  không đứt truy vết.

**Ngoài phạm vi:** không đổi cơ chế `<id>`; không đổi gate cứng `/tn-code`; không thêm quyền ghi
cho `/tn-kiem-tra`; không hiện thực `uninstall`; không tách `backlog.md` thành nhiều file theo
epic; không đồng bộ Jira/Azure DevOps; không thêm trạng thái nào khác ngoài `blocked`.

# Mục Tiêu Nghiệp Vụ

- **Business Goal:** đóng 4 lỗ hổng đã được chính pipeline nhận diện nhưng đang **chôn trong delta
  bất biến** — đúng loại "việc thất lạc" mà `/tn-backlog` sinh ra để thu hồi. Hai lỗ hổng
  `[MEDIUM]` là **nợ kỹ thuật đang sinh lãi**: mỗi lần sửa CONVENTION là một lần rủi ro lệch 4 bản
  sao; mỗi ngày không có `/tn-kiem-tra` là một ngày backlog có thể trôi khỏi `main/feature/` mà
  không ai biết.
- **Business Value:**
  1. **PV2 trả nợ gốc** — biến "sửa CONVENTION = sửa 4 chỗ, có test canh" thành "sửa 1 chỗ". Test
     TC-B02/03/04 hiện tại là *lưới an toàn*, không phải *cách sửa*: nó bắt được lệch nhưng vẫn bắt
     người sửa gõ 4 lần.
  2. **PV1 biến truy vết từ niềm tin thành kiểm chứng được** — hiện không có cách nào phát hiện
     `F-<slug>` trỏ vào thư mục không tồn tại, hay story `done` không có `<id>`, ngoài đọc tay.
     **Bằng chứng có sẵn ngay trong repo này:** BUG-002 đã đổi story ID sang
     `S-<yyyyMMddHHmmss>-<slug-story>` và cascade khắp CONVENTION/command/template, **nhưng bỏ sót
     hai chỗ** vẫn còn định dạng cũ `S-<slug>-<nn>` —
     `.spec/main/feature/phan-ra-backlog/tech.md` và
     `.claude/skills/phan-ra-backlog/references/babok-safe-storymapping.md`. Không lệnh nào phát
     hiện được; nó chỉ lộ ra vì lần này có người đọc tay. Đó chính xác là lý do PV1 tồn tại.
  3. **PV3 + PV4 giữ backlog nói đúng sự thật theo thời gian** — `blocked` chặn việc chọn nhầm
     story không làm được; archive chặn `backlog.md` phình vô hạn (rủi ro `[MEDIUM]` đã ghi ở
     integration trước).
- **KPI kỳ vọng:**
  - Số bản sao nguyên văn của CONVENTION trong payload phân phối: **4 → 1**.
  - `/tn-kiem-tra` chạy trên chính repo này: **0 lệch mức `[HIGH]`**.
  - Mọi story `blocked` đều có lý do + yếu tố chờ ghi rõ: **100%**.
  - Story đã archive vẫn truy được về `<id>` từ `backlog.md`: **100%** (qua dòng tombstone).
- **Assumptions:**
  - **(A1)** File CONVENTION canonical đặt dưới `.claude/` sẽ được `resolver.discoverOwnedFiles()`
    tự nhặt vào payload — theo ADR-007 (auto-discover), **không cần sửa `resolver.js`** cho việc
    phân phối. *(Giả định đã kiểm chứng bằng đọc `src/resolver.js`; `walkFiles` đệ quy toàn bộ
    `.claude/`.)*
  - **(A2)** Mỗi dự án vẫn giữ bản `.spec/integration/CONVENTION.md` **của riêng nó** (bản thể hiện,
    có thể tùy biến cố ý) — bản trong `.claude/` là **hạt giống (seed)** để bootstrap, không thay
    thế. Nghĩa là repo này còn **2** bản: 1 seed phân phối + 1 bản thể hiện tự-lưu-trữ
    (self-hosting), và test phải canh 2 bản đó khớp nhau.
  - **(A3)** `/tn-kiem-tra` chạy được cả khi `.spec/main/backlog.md` **không tồn tại** — khi đó nó
    chỉ kiểm phần `main/feature/` ↔ `registry.md` ↔ `feature-index.md`.
  - **(A4)** Người dùng không sửa tay `backlog.md`/`backlog-archive.md` giữa các lệnh (kế thừa giả
    định A3 của integration trước).

# Luồng Chính

**PV1 — `/tn-kiem-tra`:**
1. Đọc `CONVENTION.md`. Không có `.spec/` → in "chưa có tài liệu, chạy `/tn-khoi-tao` hoặc
   `/tn-yeu-cau`", thoát.
2. Nạp 4 nguồn: `main/backlog.md` (+ `backlog-archive.md` nếu có) · `main/feature/*/` ·
   `main/feature-index.md` · `integration/registry.md`.
3. Chạy bộ luật đối chiếu (xem *Business Rule Còn Thiếu* để biết bộ luật tối thiểu).
4. In **bảng lệch** gắn mức rủi ro + **lệnh khắc phục gợi ý** cho từng dòng.
5. In tóm tắt: tổng số lệch theo mức, và kết luận "nhất quán" nếu rỗng. **Không ghi file.**

**PV2 — CONVENTION một nguồn:**
1. Đặt bản chuẩn vào một file duy nhất trong payload `.claude/`.
2. Ba command (`tn-khoi-tao`, `tn-backlog`, `tn-yeu-cau`) bỏ khối nhúng, thay bằng chỉ dẫn *"copy
   nguyên văn file `<đường dẫn>` sang `.spec/integration/CONVENTION.md`"*.
3. Test đổi vai: từ "so 3 khối nhúng với bản chuẩn" → "so bản seed với `.spec/integration/CONVENTION.md`"
   **+ chặn tái xuất hiện khối nhúng** ở bất kỳ command nào.

**PV3 — `blocked`:**
1. `/tn-backlog` phát hiện story đủ DoR nhưng có phụ thuộc ngoài chưa sẵn sàng → đặt `blocked` +
   ghi **lý do** và **yếu tố chờ** vào bảng story; append nhật ký mục 10.
2. Yếu tố ngoài sẵn sàng → `/tn-backlog` gỡ về `ready`, ghi nhật ký.
3. `/tn-yeu-cau --stories` gặp story `blocked` → **TỪ CHỐI**, in lý do chặn.

**PV4 — archive:**
1. `/tn-backlog --archive` liệt kê story `done`/`dropped` sẽ chuyển, **hỏi xác nhận**.
2. Chuyển đủ nội dung dòng story sang `.spec/main/backlog-archive.md`.
3. Để lại **tombstone 1 dòng** trong `backlog.md`: ID · tên rút gọn · trạng thái · `<id>` ·
   `→ archived`.
4. Append nhật ký mục 10 của cả hai file.

# Luồng Thay Thế

- **PV1 chạy trên dự án chưa dùng backlog** → bỏ qua mọi luật liên quan backlog, chỉ soi
  `feature-index` ↔ `main/feature/` ↔ `registry`; in rõ "backlog: không dùng".
- **PV1 gặp `backlog-archive.md`** → hợp nhất tập story = `backlog.md` ∪ `backlog-archive.md`
  trước khi đối chiếu (nếu không sẽ báo dương tính giả hàng loạt).
- **PV2 với dự án đã cài bản cũ** → chạy lại `init` ghi đè command cũ (có backup); bản
  `.spec/integration/CONVENTION.md` của dự án **không bị đụng** (installer chỉ ghi trong `.claude/`).
- **PV3: story `blocked` mà yếu tố chặn bị hủy bỏ hẳn** → `dropped` + lý do (không phải `ready`).
- **PV4 chạy khi chưa có story `done` nào** → in "không có gì để archive", thoát, không tạo file rỗng.
- **PV4 chạy lần thứ hai** → MERGE vào `backlog-archive.md` đã có, không ghi đè.

# Luồng Ngoại Lệ

- **`backlog.md` hỏng cấu trúc** (thiếu mục, sai cột) → `/tn-kiem-tra` báo `[HIGH]` và **dừng phần
  backlog**, không đoán mò. `/tn-backlog --archive` **TỪ CHỐI** chạy (không cắt dán trên cấu trúc hỏng).
- **`F-<slug>` không có thư mục `main/feature/<slug>/`** → `[MEDIUM]` nếu mọi story của nó còn
  `draft`/`ready`/`blocked` (hợp lệ: chưa triển khai); `[HIGH]` nếu có story `done` (khóa nối gãy).
- **Story `done` nhưng cột Integration rỗng** → `[HIGH]`, mất truy vết.
- **`<id>` trong cột Integration không có trong `registry.md`** → `[HIGH]`.
- **`registry.md` có `<id>` mà không có thư mục `.spec/integration/<id>/`** → `[HIGH]` (trừ `i-000`
  baseline, theo CONVENTION mục 8 là mã dành riêng, không có thư mục).
- **Thư mục `main/feature/<slug>/` thiếu doc bắt buộc** → `[MEDIUM]`, liệt kê file thiếu.
- **PV2: file CONVENTION canonical thiếu trong payload** → `validateSource()` phải **ném lỗi**, vì
  thiếu nó thì bootstrap ở dự án đích sinh ra `.spec/` **không có hợp đồng** — hỏng âm thầm.
- **PV3: story `blocked` không có lý do** → `/tn-kiem-tra` báo `[MEDIUM]`; `/tn-backlog` không được
  phép đặt `blocked` mà bỏ trống lý do.
- **PV4: tombstone trỏ tới story không có trong `backlog-archive.md`** → `[HIGH]`, mất dữ liệu.

# Logic Còn Thiếu

- `[HIGH]` **PV2 phá vỡ cơ chế kiểm phiên bản quy ước vừa được thêm (CONVENTION phiên bản 2).**
  Dòng đầu CONVENTION hiện quy định: *"Nếu file này THIẾU dòng phiên bản hoặc phiên bản NHỎ HƠN
  **bản nhúng trong lệnh** → DỪNG"*. Sau PV2 **không còn "bản nhúng trong lệnh"** — mốc so sánh
  biến mất, luật trở thành vô nghĩa và mọi lệnh sẽ bỏ qua bước kiểm phiên bản trong im lặng. Bắt
  buộc phải viết lại luật này thành so với **file seed trong `.claude/`**. Đây là loại hỏng nguy
  hiểm nhất: không có gì đỏ, chỉ là một lá chắn ngừng hoạt động. _(Business Rules Analysis)_
- `[HIGH]` **PV3 buộc CONVENTION lên phiên bản 3 ⇒ mọi dự án đã cài bản 2 sẽ bị DỪNG** ở lệnh kế
  tiếp với thông báo "quy ước đã cũ". Đó đúng là hành vi thiết kế (không ghi đè im lặng), nhưng
  chưa có **luồng nâng cấp**: người dùng bị chặn mà không có lệnh nào giúp merge quy ước mới vào
  bản đã tùy biến. Phải chốt ở `tech.md`: ai in diff, ai áp dụng, và bản tùy biến của dự án được
  bảo toàn thế nào. _(Business Rules Analysis)_
- `[HIGH]` **Chưa định nghĩa `/tn-kiem-tra` phát hiện `backlog.md` hỏng cấu trúc bằng cách nào.**
  Đây chính là mục *Logic Còn Thiếu* `[MEDIUM]` chưa đóng của integration trước, nay được nâng mức
  vì PV4 (`--archive`) **ghi** vào file đó: cắt dán trên cấu trúc hỏng là mất dữ liệu thật, không
  còn là đọc sai. Cần chốt ở `tech.md` mức kiểm tối thiểu (có đủ 10 mục? bảng story đủ 9 cột?).
  _(Business Rules Analysis)_
- `[MEDIUM]` Chưa định nghĩa **ngưỡng** gợi ý archive (khi nào `/tn-kiem-tra` nhắc "backlog quá
  dài"). PV4 chốt là thủ công nên ngưỡng chỉ mang tính khuyến nghị, nhưng không có ngưỡng thì không
  bao giờ có ai nhắc. _(Non-Functional Requirements Analysis)_
- `[MEDIUM]` Chưa quy định `/tn-kiem-tra` có soi **frontmatter** của doc trong `<id>` không (vd
  `status: approved` nhưng `open_questions: 3` — mâu thuẫn nội tại). Phạm vi hiện chỉ ghi 3 nguồn.
  _(Data Analysis)_
- `[MEDIUM]` **Bộ luật R1–R8 chỉ soi *liên kết* (backlog ↔ feature ↔ registry), KHÔNG soi *trôi
  nội dung*.** Chính hai chỗ sót định dạng story ID nêu ở *Mục Tiêu Nghiệp Vụ* sẽ **không** bị
  R1–R8 bắt được, vì mọi liên kết vẫn đúng — chỉ có chữ trong tài liệu là cũ. Cần chốt tường minh
  ở `tech.md` rằng đây là **giới hạn phạm vi có chủ đích** của PV1 (và ghi vào backlog như việc
  còn lại), thay vì để người dùng tưởng `/tn-kiem-tra` phủ mọi loại lệch. _(Traceability)_
- `[LOW]` Chưa quy định cách xử lý khi **nhiều `<id>` cùng trỏ tới một story** (edge case đồng thời
  đã biết từ integration trước) — `/tn-kiem-tra` phát hiện được nhưng chưa nói phải báo mức nào.

# Business Rule Còn Thiếu

- `[HIGH]` **Chưa liệt kê dứt điểm bộ luật đối chiếu của `/tn-kiem-tra`.** Không có danh sách chốt
  thì lệnh sẽ "kiểm tra tùy hứng", mỗi lần chạy ra kết quả khác — đúng loại lỗi mà pipeline này
  sinh ra để chống. **Bộ luật tối thiểu bắt buộc phải có** (chốt tại `tech.md`):
  | # | Luật | Mức khi vi phạm |
  |---|---|---|
  | R1 | Mọi `F-<slug>` có story `done` ⇒ tồn tại `main/feature/<slug>/` | `[HIGH]` |
  | R2 | Mọi story `done`/`in-integration` ⇒ cột Integration có `<id>` | `[HIGH]` |
  | R3 | Mọi `<id>` được story tham chiếu ⇒ có dòng trong `registry.md` | `[HIGH]` |
  | R4 | Mọi dòng `registry.md` (trừ `i-000`) ⇒ có thư mục `.spec/integration/<id>/` | `[HIGH]` |
  | R5 | Mọi thư mục `main/feature/<slug>/` ⇒ có dòng trong `feature-index.md` | `[MEDIUM]` |
  | R6 | Mọi story `blocked` ⇒ có lý do + yếu tố chờ | `[MEDIUM]` |
  | R7 | Mọi tombstone archive ⇒ có dòng đầy đủ trong `backlog-archive.md` | `[HIGH]` |
  | R8 | Story ID không trùng lặp trong `backlog.md` ∪ `backlog-archive.md` | `[HIGH]` |
- `[MEDIUM]` Chưa quy định **ai được hạ `ready` → `draft`** (kế thừa từ integration trước, chưa
  đóng). Nay càng cần vì có thêm cặp `ready ⇄ blocked`: 3 trạng thái "chưa vào việc" mà luật chuyển
  chỉ định nghĩa 2 chiều.
- `[MEDIUM]` Chưa quy định story `blocked` có tính vào **ngưỡng 3–8 story/integration** không (nó
  không chọn được nên logic là không, nhưng chưa viết ra).
- `[LOW]` Chưa quy định story đã archive có được **phục hồi ngược** về `backlog.md` không.

# Validation Còn Thiếu

- `[MEDIUM]` Chưa validate **định dạng story ID** khi gõ `--stories` (kế thừa, chưa đóng). PV3 làm
  nó nặng thêm: nay có thêm một trạng thái bị từ chối, thông báo lỗi càng cần phân biệt rõ *"sai
  định dạng"* / *"không tồn tại"* / *"tồn tại nhưng blocked"* / *"tồn tại nhưng draft"*.
- `[MEDIUM]` Chưa validate **lý do `blocked` không rỗng và không phải placeholder** (`...`, `TBD`).
- `[MEDIUM]` PV2: chưa validate rằng file CONVENTION canonical **không rỗng và bắt đầu đúng tiêu
  đề** — file rỗng vẫn "tồn tại", vẫn qua kiểm tra tồn tại, nhưng bootstrap ra hợp đồng rỗng.
- `[LOW]` Chưa validate `backlog-archive.md` không chứa story ở trạng thái `ready`/`blocked`
  (archive chỉ dành cho `done`/`dropped`).

# Phân Quyền Còn Thiếu

Không phát hiện — toolkit chạy cục bộ dưới quyền người dùng, không có mô hình vai trò, không có
ranh giới tenant. Ranh giới quyền duy nhất là **quyền ghi file**, và PV1 đã chốt read-only để giữ
ranh giới đó hẹp nhất có thể (mọi thay đổi `.spec/` vẫn chỉ đến từ lệnh pipeline có chủ đích).

# Trạng Thái Còn Thiếu

- `[MEDIUM]` **Máy trạng thái story sau PV3 chưa được vẽ lại đầy đủ.** Thêm `blocked` biến 5 trạng
  thái thành 6; CONVENTION mục 10 hiện chỉ ghi một dòng tuyến tính
  `draft -> ready -> in-integration -> done; hoặc dropped`. Phải ghi rõ **ma trận chuyển hợp lệ**,
  nếu không sẽ có chuyển lậu (vd `blocked -> in-integration` bỏ qua `ready`).
  Ma trận đề xuất (chốt tại `tech.md`) — đã tính cả **đường giải cứu** `in-integration → ready` mà
  BUG-006 mở ra:
  | Từ \ Đến | draft | ready | blocked | in-integration | done | dropped |
  |---|---|---|---|---|---|---|
  | draft | — | ✅ `/tn-backlog` | ❌ | ❌ | ❌ | ✅ |
  | ready | ✅ `/tn-backlog` | — | ✅ `/tn-backlog` | ✅ `/tn-yeu-cau` | ❌ | ✅ |
  | blocked | ❌ | ✅ `/tn-backlog` | — | ❌ | ❌ | ✅ |
  | in-integration | ❌ | ✅ `/tn-backlog` (giải cứu, BUG-006) | ❌ | — | ✅ `/tn-bao-cao` | ✅ |
  | done | ❌ | ❌ | ❌ | ❌ | — | ❌ |
- `[MEDIUM]` **Chưa quyết `in-integration → blocked` có được phép không.** Ma trận trên chốt ❌ (giữ
  `blocked` là cặp đóng với `ready` như người dùng đã chốt), nghĩa là integration bị chặn giữa
  chừng phải đi đường vòng `in-integration → ready → blocked` qua hai lần `/tn-backlog`. Đây là hệ
  quả có chủ đích của quyết định "cặp `ready ⇄ blocked`", cần ghi rõ ở CONVENTION kẻo người dùng
  tưởng là thiếu sót.
- `[LOW]` Chưa có trạng thái/nhãn cho story **đã archive** — dùng tombstone thay vì trạng thái là
  quyết định có chủ đích (PV4), nhưng phải ghi rõ tombstone **không phải** trạng thái thứ 7.

# Thông Báo Còn Thiếu

Không phát hiện — mọi lệnh chạy đồng bộ, kết quả in trực tiếp cho người dùng; không có kênh bất
đồng bộ. `/tn-kiem-tra` in ra stdout là "kênh thông báo" duy nhất và là đủ.

# Audit Còn Thiếu

- `[MEDIUM]` **PV4 di chuyển dữ liệu giữa hai file nhưng chưa quy định nhật ký hai đầu.** Nếu chỉ
  ghi nhật ký ở `backlog.md` thì mở `backlog-archive.md` ra không biết dòng đó từ đâu tới và khi
  nào; nếu chỉ ghi ở archive thì `backlog.md` mất dấu vết. Phải ghi **cả hai**.
- `[MEDIUM]` `/tn-kiem-tra` là read-only nên **không để lại dấu vết đã chạy** — không biết lần cuối
  ai soi và ra kết quả gì. Đây là hệ quả chấp nhận được của quyết định read-only (PV1); ghi nhận
  làm giả định tường minh, không phải lỗi.
- `[LOW]` Nhật ký mục 10 vẫn không bắt buộc ghi **lệnh nào** gây thay đổi (kế thừa, chưa đóng).

# Edge Cases

| Edge Case | Kỳ vọng xử lý | Mức rủi ro |
| --------- | ------------- | ---------- |
| Dự án chỉ có `.claude/`, chưa có `.spec/` → chạy `/tn-kiem-tra` | In hướng dẫn bắt đầu, thoát sạch, không tạo thư mục | `[LOW]` |
| `backlog.md` tồn tại nhưng rỗng (mới scaffold) | "Không có story để đối chiếu", không báo lệch giả | `[LOW]` |
| Story `done` nằm trong `backlog-archive.md`, `<id>` vẫn trong registry | Hợp lệ — phải hợp nhất 2 file trước khi kiểm, nếu không sẽ báo dương tính giả | `[HIGH]` |
| Feature đổi tên thư mục sau khi backlog tham chiếu | R1 bắt được → `[HIGH]`, in cả tên cũ lẫn thư mục hiện có | `[HIGH]` |
| Cùng một story ID xuất hiện ở cả `backlog.md` và `backlog-archive.md` | R8 bắt được → `[HIGH]` (archive lỗi giữa chừng, dữ liệu nhân đôi) | `[HIGH]` |
| `--archive` bị ngắt giữa chừng (Ctrl-C sau khi ghi archive, trước khi ghi tombstone) | Chạy lại phải **nhận ra đã archive** và chỉ ghi nốt tombstone, không nhân đôi | `[HIGH]` |
| Story `blocked` được gõ vào `--stories` | TỪ CHỐI + in lý do chặn + yếu tố chờ (không chỉ "không hợp lệ") | `[MEDIUM]` |
| Command sau PV2 chạy trong dự án đích mà `.claude/` bị xóa một phần | Lệnh không tìm thấy file seed → phải báo rõ "cài lại bằng npx", không im lặng bỏ qua bootstrap | `[HIGH]` |
| Người dùng cố ý sửa `.spec/integration/CONVENTION.md` của dự án khác bản seed | Hợp lệ (CONVENTION cho phép "cố ý đổi quy ước"); lệnh **không** ghi đè bản đã có | `[MEDIUM]` |
| `registry.md` chỉ có header, chưa có dòng nào | Hợp lệ, không báo lệch | `[LOW]` |
| Story tham chiếu `<id>` = `i-000` | Hợp lệ, R4 phải miễn trừ `i-000` (không có thư mục theo thiết kế) | `[MEDIUM]` |

# Ảnh Hưởng Tính Năng Khác

> Bảng này đồng thời là **bản đồ fan-out cascade** cho integration đa feature (CONVENTION mục 5.6).

- `[HIGH]` **`cai-dat-thu-vien` (PV2)** — payload phân phối **thêm 1 command** (`tn-kiem-tra.md`)
  **và thêm 1 file seed CONVENTION**. `resolver.discoverOwnedFiles()` tự nhặt (ADR-007) nên
  **không cần sửa logic phân phối**, nhưng `validateSource()` **phải sửa** để bắt buộc có file seed
  (xem *Luồng Ngoại Lệ*). Đây là phần cascade về `main/feature/cai-dat-thu-vien/`.
- `[HIGH]` **`phan-ra-backlog` (PV3 + PV4)** — máy trạng thái story đổi (5→6 trạng thái), template
  backlog thêm cột/mục cho lý do chặn, thêm khái niệm file archive. Cascade về
  `main/feature/phan-ra-backlog/`.
- `[MEDIUM]` **`/tn-yeu-cau`** — thêm nhánh từ chối story `blocked`. Không phá tương thích ngược:
  dự án không có story `blocked` thì hành vi y hệt.
- `[MEDIUM]` **`/tn-backlog`** — thêm cờ `--archive` và luật đặt/gỡ `blocked`. Chạy không cờ giữ
  nguyên hành vi cũ.
- `[MEDIUM]` **`/tn-khoi-tao`, `/tn-yeu-cau`, `/tn-backlog`** — cả 3 bỏ khối nhúng CONVENTION, đổi
  sang trỏ file. Rủi ro regression: nếu chỉ dẫn trỏ file mơ hồ, lệnh sẽ **không bootstrap được**
  CONVENTION ở dự án mới → hỏng bước khởi động.
- `[LOW]` **`/tn-bao-cao`** — không đổi. `blocked` không nằm trên đường `in-integration → done`.
- `[MEDIUM]` **`README.md`** — đang viết cứng *"11 slash-command + 9 skill"*; PV1 làm số này thành
  12 command. Vi phạm chính rule đã rút ở integration trước (*"đừng viết cứng số phụ thuộc nội dung
  thư mục"*) → phải diễn đạt lại không phụ thuộc con số, không phải chỉ sửa số.
- `[MEDIUM]` **`test/unit.test.js` TC-B01** — assert `commands >= 11 && skills >= 9`. Ngưỡng `>=`
  nên PV1 không làm đỏ test, nhưng con số vẫn là hằng viết cứng cần xem lại theo cùng rule trên.

# Ảnh Hưởng Component Dùng Chung

| Component dùng chung | Tính năng bị ảnh hưởng | Regression Risk |
| --- | --- | --- |
| `.spec/integration/CONVENTION.md` (mục 1, 8, 10) | **Toàn bộ 12 lệnh** — mọi lệnh phải đọc file này | `[HIGH]` — sửa sai một dòng là lệch quy ước toàn hệ thống |
| Khối CONVENTION nhúng ở 3 command | `tn-khoi-tao` · `tn-yeu-cau` · `tn-backlog` | `[HIGH]` — PV2 **xóa** khối này; làm sai = mất khả năng bootstrap dự án mới |
| Cơ chế **kiểm phiên bản quy ước** (dòng "Phiên bản quy ước: 2") | Toàn bộ 12 lệnh | `[HIGH]` — PV2 xóa mất mốc so sánh ("bản nhúng trong lệnh"); PV3 buộc lên phiên bản 3 ⇒ mọi dự án đã cài bản 2 bị DỪNG cho tới khi có luồng nâng cấp |
| `templates/backlog-template.md` (skill `phan-ra-backlog`) | `/tn-backlog`, `/tn-yeu-cau`, `/tn-bao-cao` | `[MEDIUM]` — thêm trạng thái + cột lý do chặn |
| `assets/claude-block.md` ↔ `CLAUDE.md` repo | Bộ cài + mọi dự án đích | `[MEDIUM]` — test #25 ràng buộc phần PIPELINE phải khớp nguyên văn; thêm `/tn-kiem-tra` phải sửa **cả hai** |
| `src/resolver.js` — `validateSource()` | `cai-dat-thu-vien` | `[MEDIUM]` — sửa để bắt buộc có file seed CONVENTION |
| `src/resolver.js` — `discoverOwnedFiles()` | `cai-dat-thu-vien` | `[LOW]` — **không sửa**, auto-discover đã phủ (ADR-007) |
| `test/unit.test.js` TC-B02/03/04 | Bộ test đồng bộ CONVENTION | `[HIGH]` — PV2 **đảo vai trò test này**; nếu chỉ xóa khối nhúng mà không đổi test thì test tự pass rỗng (0 embedder) và mất lưới an toàn |

# Rủi Ro Dữ Liệu

- `[HIGH]` **PV4 là thao tác di chuyển dữ liệu không nguyên tử** trên hai file markdown. Ngắt giữa
  chừng → story biến mất khỏi cả hai, hoặc tồn tại ở cả hai. Giảm nhẹ bắt buộc: **ghi archive
  trước, xóa/thay bằng tombstone sau**, và `--archive` phải **idempotent** (chạy lại nhận ra việc
  đã làm).
- `[HIGH]` **PV2 xóa 3 khối nhúng — nếu file seed không vào được payload thì mất hoàn toàn khả năng
  bootstrap** ở dự án mới, mà lỗi này **im lặng**: lệnh vẫn chạy, chỉ là `.spec/` sinh ra không có
  hợp đồng. Phải có test chặn (payload chứa seed) **và** `validateSource()` ném lỗi.
- `[MEDIUM]` **Tombstone làm mất chi tiết trong `backlog.md`** — tiêu chí chấp nhận, phụ thuộc, kỹ
  thuật cắt của story đã archive không còn đọc được tại chỗ. Chấp nhận được vì `backlog-archive.md`
  giữ đủ, nhưng phải bảo đảm R7 (tombstone luôn có dòng archive tương ứng).
- `[MEDIUM]` `backlog.md` + `backlog-archive.md` là **hai file cùng phải nhất quán** — nhân đôi số
  điểm hỏng so với trước. Chính R7/R8 của `/tn-kiem-tra` là biện pháp giảm nhẹ.
- `[LOW]` `/tn-kiem-tra` read-only ⇒ **không có rủi ro dữ liệu nào từ PV1**. Đây là lợi ích trực
  tiếp của lựa chọn read-only.

# Rủi Ro Bảo Mật

- `[MEDIUM]` **PV2 mở rộng bề mặt "nội dung trở thành chỉ dẫn cho AI".** README đã cảnh báo: nội
  dung cài vào `.claude/` là chỉ dẫn cho AI trong mọi dự án. Trước đây CONVENTION nằm **bên trong**
  command file (được review như một phần của lệnh); nay nó là **file độc lập** mà command **đọc rồi
  copy nguyên văn**. Sửa file đó = sửa hợp đồng của mọi dự án cài về, mà diff nhỏ hơn và dễ lọt
  review hơn. Giảm nhẹ: test đối chiếu + khuyến nghị pin commit đã có sẵn ở README.
- `[LOW]` `/tn-kiem-tra` in nội dung `backlog.md` ra stdout, có thể chứa **mục tiêu kinh doanh/KPI**
  chưa công bố (kế thừa rủi ro `[LOW]` của integration trước). Không phải lỗ hổng kỹ thuật.
- `[LOW]` `backlog-archive.md` nằm trong repo, cùng tính chất nhạy cảm như `backlog.md`. Test TC-B09
  hiện chặn `.spec/` rời khỏi payload — luật này **phải phủ luôn** file archive (nó nằm trong
  `.spec/main/` nên đã được phủ tự động).
- Ngoài ra không phát hiện — không xác thực, không phân quyền, không dữ liệu người dùng cuối, không
  bề mặt mạng, không gọi shell.

# Rủi Ro Đồng Thời

- `[MEDIUM]` **Hai phiên cùng chạy `/tn-backlog --archive`** → cùng đọc, cùng ghi, mất dữ liệu của
  nhau. Không có khóa file (kế thừa hạn chế đã biết). Giảm nhẹ: yêu cầu xác nhận trước khi ghi thu
  hẹp cửa sổ, và R8 phát hiện hậu quả (ID trùng).
- `[MEDIUM]` **`/tn-kiem-tra` chạy song song với lệnh ghi** → đọc trạng thái nửa vời, báo lệch giả.
  Chấp nhận được vì read-only và người dùng chạy lại được; ghi làm giả định.
- `[LOW]` Hai integration song song cùng chọn một story (kế thừa) — PV3 không làm nặng thêm; PV1
  giúp **phát hiện** hậu quả (R2 thấy 2 `<id>` cho 1 story).

# Rủi Ro Mở Rộng

- `[MEDIUM]` **PV4 chỉ hoãn vấn đề, không giải quyết.** `backlog-archive.md` sẽ tự phình vô hạn
  theo đúng cách `backlog.md` đang phình. Với dự án chạy nhiều năm, cần tách archive theo năm/epic.
  Ghi nhận là nợ có chủ đích.
- `[MEDIUM]` **`/tn-kiem-tra` đọc toàn bộ `main/feature/*/` + backlog + archive** ⇒ chi phí context
  tăng tuyến tính theo quy mô dự án. Với vài trăm story + vài chục feature, lệnh có thể tốn hơn
  chính lệnh sinh ra dữ liệu.
- `[LOW]` Bộ luật R1–R8 là danh sách cứng; thêm luật mới phải sửa lệnh. Chưa có cơ chế mở rộng luật
  theo dự án.
- `[LOW]` Mô hình vẫn 3 tầng (không có Capability của SAFe) — kế thừa, PV3/PV4 không đụng tới.

# Các Câu Hỏi Cần Làm Rõ

Đã giải quyết trọn vẹn qua `AskUserQuestion` trước khi chốt FRD — **`open_questions: 0`**.

| Câu hỏi | Chốt |
|---|---|
| 4 đề xuất thuộc 3 feature — chia integration thế nào? | **1 integration đa-feature**, cascade fan-out về 3 thư mục. Lý do: cùng sửa `CONVENTION.md`, cùng bộ test; PV3 phụ thuộc PV2 để không phải sửa 4 bản sao |
| `/tn-kiem-tra` có được ghi/sửa không? | **Read-only tuyệt đối** — chỉ báo cáo + gợi ý lệnh khắc phục. Không ghi file, **không** làm gate chặn (giữ tương thích ngược) |
| `blocked` vào/ra từ trạng thái nào? | **Cặp `ready ⇄ blocked`**, lý do BẮT BUỘC. `blocked` = đủ DoR nhưng bị chặn ngoài (khác `draft` = chưa đủ DoR). `--stories` từ chối story `blocked` |
| Archive kích hoạt thế nào? | **Thủ công `--archive`** + hỏi xác nhận; để lại tombstone 1 dòng để không đứt truy vết. Không bao giờ tự động |
| Nguồn duy nhất của CONVENTION đặt ở đâu? | File được **phân phối trong `.claude/`**; command trỏ tới thay vì nhúng. Vị trí chính xác + cách `validateSource` bảo vệ là **quyết định thiết kế** → `tech.md` |

# Đề Xuất Cải Tiến

- `[HIGH]` `tech.md` **phải chốt dứt điểm** hai thứ đang là lỗ hổng `[HIGH]` ở trên: (1) danh sách
  luật R1–R8 của `/tn-kiem-tra`; (2) mức kiểm "cấu trúc `backlog.md` còn lành" trước khi `--archive`
  được phép ghi.
- `[MEDIUM]` Sửa `README.md` (và cân nhắc TC-B01) theo hướng **không viết cứng số lượng
  command/skill** — auto-discover là nguồn sự thật. Đây là rule đã rút kinh nghiệm ở
  `i-20260905125211-phan-ra-backlog` mà chính repo này đang vi phạm.
- `[MEDIUM]` Sau integration này, chạy `/tn-backlog` để đưa các mục *Còn Thiếu* chưa đóng (kế thừa
  từ integration trước + phát sinh mới ở đây) vào backlog — hiện chúng vẫn đang "thất lạc trong
  delta bất biến", đúng vấn đề mà bước 0.5 sinh ra để giải.
- `[LOW]` Cân nhắc cho `/tn-kiem-tra` một cờ `--muc <HIGH|MEDIUM|LOW>` để lọc đầu ra khi dự án lớn.
- `[LOW]` Cân nhắc bổ sung khả năng **phục hồi** story từ `backlog-archive.md` về `backlog.md`
  (hiện archive là một chiều).
