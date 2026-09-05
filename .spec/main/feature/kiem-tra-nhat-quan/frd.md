---
integration: i-20260905132658-kiem-tra-nhat-quan
feature: kiem-tra-nhat-quan
backlog_items: []
stage: frd
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905132658-kiem-tra-nhat-quan` — phần **PV1** của một
> integration đa feature (cascade fan-out, CONVENTION mục 5.6). Hai phần còn lại của integration đó
> nằm ở `main/feature/cai-dat-thu-vien/` (PV2) và `main/feature/phan-ra-backlog/` (PV3+PV4).

# Tóm Tắt Tính Năng

Lệnh **`/tn-kiem-tra`** — soi tính nhất quán của tri thức hệ thống giữa ba nguồn:
`.spec/main/backlog.md` (+ `backlog-archive.md`) ↔ `.spec/main/feature/` ↔
`.spec/integration/registry.md`, có tham chiếu `.spec/main/feature-index.md`.

**Bản chất lệnh (đã chốt với người dùng):** **READ-ONLY tuyệt đối.**
- Chỉ in báo cáo lệch + gợi ý lệnh khắc phục. **KHÔNG ghi bất kỳ file nào.**
- **KHÔNG** là gate chặn: không lệnh nào gọi nó để chặn. Bước kiểm tra là **tùy chọn**, pipeline giữ
  nguyên tính tương thích ngược.

**Ngoài phạm vi:** không tự sửa lệch (không có cờ `--sua`); không soi *trôi nội dung* trong tài liệu
(chỉ soi *liên kết* — xem *Logic Còn Thiếu*); không thay đổi bất kỳ trạng thái nào.

# Mục Tiêu Nghiệp Vụ

- **Business Goal:** biến truy vết từ **niềm tin** thành **kiểm chứng được**. Trước lệnh này không
  có cách nào phát hiện `F-<slug>` trỏ vào thư mục không tồn tại, hay story `done` không có `<id>`,
  ngoài việc đọc tay toàn bộ `.spec/`.
- **Business Value:** đóng mục *Logic Còn Thiếu* `[MEDIUM]` "chưa có lệnh kiểm tra tính nhất quán"
  của `i-20260905125211-phan-ra-backlog`. **Bằng chứng nhu cầu có thật:** BUG-002 đổi story ID sang
  `S-<yyyyMMddHHmmss>-<slug-story>` và cascade khắp nơi nhưng **bỏ sót hai chỗ**
  (`main/feature/phan-ra-backlog/tech.md`,
  `.claude/skills/phan-ra-backlog/references/babok-safe-storymapping.md`); không lệnh nào phát hiện
  được, nó chỉ lộ ra vì có người đọc tay.
- **KPI kỳ vọng:** `/tn-kiem-tra` chạy trên chính repo này ⇒ **0 lệch mức `[HIGH]`**.
- **Assumptions:**
  - **(A3)** Chạy được cả khi `backlog.md` không tồn tại — khi đó chỉ kiểm
    `main/feature/` ↔ `registry.md` ↔ `feature-index.md`.
  - **(A4)** Người dùng không sửa tay `backlog.md`/`backlog-archive.md` giữa các lệnh.

# Luồng Chính

1. Đọc `CONVENTION.md`. Không có `.spec/` → in hướng dẫn bắt đầu (`/tn-khoi-tao` hoặc
   `/tn-yeu-cau`), thoát sạch, **không tạo thư mục**.
2. Nạp 4 nguồn: `main/backlog.md` (+ `backlog-archive.md` nếu có) · `main/feature/*/` ·
   `main/feature-index.md` · `integration/registry.md`.
3. Chạy bộ luật đối chiếu **R1–R8** (xem *Business Rule Còn Thiếu*).
4. In **bảng lệch** gắn mức rủi ro + **lệnh khắc phục gợi ý** cho từng dòng.
5. In tóm tắt theo mức; kết luận "nhất quán" nếu rỗng. **Không ghi file.**

# Luồng Thay Thế

- **Dự án chưa dùng backlog** → bỏ qua mọi luật liên quan backlog; in rõ "backlog: không dùng".
- **Có `backlog-archive.md`** → hợp nhất tập story = `backlog.md` ∪ `backlog-archive.md` **trước
  khi** đối chiếu (nếu không sẽ báo dương tính giả hàng loạt).
- **`registry.md` chỉ có header** → hợp lệ, không báo lệch.

# Luồng Ngoại Lệ

- **`backlog.md` hỏng cấu trúc** (thiếu mục, sai cột) → báo `[HIGH]`, **dừng phần backlog**, không
  đoán mò; các phần khác vẫn kiểm bình thường.
- **`F-<slug>` không có thư mục `main/feature/<slug>/`** → `[MEDIUM]` nếu mọi story của nó còn
  `draft`/`ready`/`blocked` (hợp lệ: chưa triển khai); `[HIGH]` nếu có story `done` (khóa nối gãy).
- **Story `done` mà cột Integration rỗng** → `[HIGH]`, mất truy vết.
- **`<id>` trong cột Integration không có trong `registry.md`** → `[HIGH]`.
- **`registry.md` có `<id>` mà không có thư mục `.spec/integration/<id>/`** → `[HIGH]`, **trừ
  `i-000`** (mã dành riêng cho baseline, không có thư mục theo thiết kế — CONVENTION mục 8).
- **Thư mục `main/feature/<slug>/` thiếu doc bắt buộc** → `[MEDIUM]`, liệt kê file thiếu.
- **Story `blocked` không có lý do** → `[MEDIUM]`.
- **Tombstone archive trỏ tới story không có trong `backlog-archive.md`** → `[HIGH]`, mất dữ liệu.

# Logic Còn Thiếu

- `[HIGH]` Chưa định nghĩa **cách phát hiện `backlog.md` hỏng cấu trúc** (mức kiểm tối thiểu: có đủ
  10 mục? bảng story đủ cột?). Chốt tại `tech.md`. _(Business Rules Analysis)_
- `[MEDIUM]` **R1–R8 chỉ soi *liên kết*, KHÔNG soi *trôi nội dung*.** Hai chỗ sót định dạng story ID
  nêu ở *Mục Tiêu Nghiệp Vụ* sẽ **không** bị bắt, vì mọi liên kết vẫn đúng — chỉ chữ trong tài liệu
  là cũ. Đây là **giới hạn phạm vi có chủ đích**, phải ghi rõ kẻo người dùng tưởng lệnh phủ mọi
  loại lệch. _(Traceability)_
- `[MEDIUM]` Chưa quy định có soi **frontmatter** doc trong `<id>` không (vd `status: approved`
  nhưng `open_questions: 3` — mâu thuẫn nội tại). _(Data Analysis)_
- `[MEDIUM]` Chưa có **ngưỡng** để nhắc "backlog quá dài, cân nhắc `--archive`".
  _(Non-Functional Requirements Analysis)_
- `[LOW]` Chưa quy định mức báo khi **nhiều `<id>` cùng trỏ tới một story**.

# Business Rule Còn Thiếu

- `[HIGH]` **Bộ luật đối chiếu phải được chốt dứt điểm ở `tech.md`** — không có danh sách chốt thì
  lệnh "kiểm tra tùy hứng", mỗi lần chạy ra kết quả khác. Bộ luật tối thiểu bắt buộc:

  | # | Luật | Mức khi vi phạm |
  |---|---|---|
  | R1 | Mọi `F-<slug>` có story `done` **hoặc `in-integration`** ⇒ tồn tại `main/feature/<slug>/` | `[HIGH]`; nếu chỉ có story `draft`/`ready`/`blocked` → `[MEDIUM]` (chưa triển khai là hợp lệ) |
  | R2 | Mọi story `done`/`in-integration` ⇒ cột Integration có `<id>` | `[HIGH]` |
  | R3 | Mọi `<id>` được story tham chiếu ⇒ có dòng trong `registry.md` | `[HIGH]` |
  | R4 | Mọi dòng `registry.md` (trừ `i-000`) ⇒ có thư mục `.spec/integration/<id>/` | `[HIGH]` |
  | R5 | Mọi thư mục `main/feature/<slug>/` ⇒ có dòng trong `feature-index.md` | `[MEDIUM]` |
  | R6 | Mọi story `blocked` ⇒ có lý do + yếu tố chờ | `[MEDIUM]` |
  | R7 | Mọi tombstone archive ⇒ có dòng đầy đủ trong `backlog-archive.md` | `[HIGH]` |
  | R8 | Story ID không trùng lặp trong `backlog.md` ∪ `backlog-archive.md` | `[HIGH]` |

- `[LOW]` Chưa có cơ chế **mở rộng luật theo dự án** — R1–R8 là danh sách cứng.

# Validation Còn Thiếu

Không phát hiện — lệnh không nhận dữ liệu người dùng nhập ngoài (không tham số bắt buộc), không
ghi file nên không có bề mặt validation đầu vào.

# Phân Quyền Còn Thiếu

Không phát hiện — toolkit chạy cục bộ dưới quyền người dùng. Ranh giới quyền duy nhất là **quyền
ghi file**, và quyết định read-only giữ ranh giới đó hẹp nhất có thể.

# Trạng Thái Còn Thiếu

Không phát hiện — lệnh không có trạng thái, không đổi trạng thái của bất kỳ thực thể nào.

# Thông Báo Còn Thiếu

Không phát hiện — chạy đồng bộ, in trực tiếp ra stdout; đó là kênh duy nhất và là đủ.

# Audit Còn Thiếu

- `[MEDIUM]` Read-only ⇒ **không để lại dấu vết đã chạy** — không biết lần cuối ai soi, ra kết quả
  gì. Hệ quả chấp nhận được của quyết định read-only; ghi làm giả định tường minh, không phải lỗi.

# Edge Cases

| Edge Case | Kỳ vọng xử lý | Mức rủi ro |
| --- | --- | --- |
| Dự án chỉ có `.claude/`, chưa có `.spec/` | In hướng dẫn bắt đầu, thoát sạch, không tạo thư mục | `[LOW]` |
| `backlog.md` tồn tại nhưng rỗng (mới scaffold) | "Không có story để đối chiếu", không báo lệch giả | `[LOW]` |
| Story `done` nằm trong `backlog-archive.md`, `<id>` vẫn trong registry | Hợp lệ — phải hợp nhất 2 file trước khi kiểm | `[HIGH]` |
| Feature đổi tên thư mục sau khi backlog tham chiếu | R1 bắt được → `[HIGH]`, in cả tên cũ lẫn thư mục hiện có | `[HIGH]` |
| Cùng story ID ở cả `backlog.md` và `backlog-archive.md` | R8 bắt được → `[HIGH]` (archive lỗi giữa chừng) | `[HIGH]` |
| Story tham chiếu `<id>` = `i-000` | Hợp lệ, R4 phải miễn trừ `i-000` | `[MEDIUM]` |
| `registry.md` chỉ có header | Hợp lệ, không báo lệch | `[LOW]` |

# Ảnh Hưởng Tính Năng Khác

- `[MEDIUM]` **`cai-dat-thu-vien`** — payload phân phối thêm `.claude/commands/tn-kiem-tra.md`.
  `resolver.discoverOwnedFiles()` tự nhặt (ADR-007) ⇒ **không cần sửa logic phân phối**.
- `[MEDIUM]` **`README.md` + `assets/claude-block.md` + `CLAUDE.md`** — pipeline có thêm một lệnh;
  README đang viết cứng số lượng command/skill (vi phạm rule đã rút ở integration trước) ⇒ phải
  diễn đạt lại **không phụ thuộc con số**, không chỉ sửa số.
- `[LOW]` **Không lệnh nào bị chặn bởi `/tn-kiem-tra`** — theo quyết định "không làm gate".

# Ảnh Hưởng Component Dùng Chung

| Component dùng chung | Tính năng bị ảnh hưởng | Regression Risk |
| --- | --- | --- |
| `.spec/integration/CONVENTION.md` | Toàn bộ lệnh `/tn-*` | `[MEDIUM]` — thêm mô tả bước kiểm tra tùy chọn |
| `assets/claude-block.md` ↔ `CLAUDE.md` repo | Bộ cài + mọi dự án đích | `[MEDIUM]` — test đồng bộ ràng buộc phần PIPELINE phải khớp nguyên văn ⇒ sửa **cả hai** |
| `src/resolver.js` — `discoverOwnedFiles()` | `cai-dat-thu-vien` | `[LOW]` — **không sửa**, auto-discover đã phủ (ADR-007) |

# Rủi Ro Dữ Liệu

- `[LOW]` Read-only ⇒ **không có rủi ro dữ liệu nào**. Đây là lợi ích trực tiếp của lựa chọn
  read-only, và là lý do chính lựa chọn đó được chốt.

# Rủi Ro Bảo Mật

- `[LOW]` In nội dung `backlog.md` ra stdout, có thể chứa **mục tiêu kinh doanh/KPI** chưa công bố.
  Không phải lỗ hổng kỹ thuật, nhưng là dữ liệu nhạy cảm nếu chia sẻ log.
- Ngoài ra không phát hiện — không xác thực, không phân quyền, không dữ liệu người dùng cuối, không
  bề mặt mạng, không gọi shell, không ghi file.

# Rủi Ro Đồng Thời

- `[MEDIUM]` Chạy song song với một lệnh đang ghi → đọc trạng thái nửa vời, báo lệch giả. Chấp nhận
  được vì read-only và người dùng chạy lại được.

# Rủi Ro Mở Rộng

- `[MEDIUM]` Đọc toàn bộ `main/feature/*/` + backlog + archive ⇒ chi phí context **tăng tuyến tính**
  theo quy mô dự án. Với vài trăm story + vài chục feature, lệnh có thể tốn hơn chính lệnh sinh ra
  dữ liệu.
- `[LOW]` Chưa có cờ lọc theo mức (`--muc HIGH`) để giảm đầu ra ở dự án lớn.

# Các Câu Hỏi Cần Làm Rõ

Đã giải quyết trọn vẹn qua `AskUserQuestion` (2026-09-05) — `open_questions: 0`.

| Câu hỏi | Chốt |
|---|---|
| `/tn-kiem-tra` có được ghi/sửa không? | **Read-only tuyệt đối** — chỉ báo cáo + gợi ý lệnh khắc phục |
| Có làm gate chặn lệnh khác không? | **Không** — giữ tương thích ngược, bước kiểm tra là tùy chọn |

# Đề Xuất Cải Tiến

- `[HIGH]` `tech.md` phải chốt dứt điểm: (1) danh sách luật R1–R8; (2) mức kiểm "cấu trúc
  `backlog.md` còn lành".
- `[LOW]` Cờ `--muc <HIGH|MEDIUM|LOW>` để lọc đầu ra khi dự án lớn.
- `[LOW]` Mở rộng sang soi **trôi nội dung** (định dạng ID, thuật ngữ) — hiện ngoài phạm vi.
