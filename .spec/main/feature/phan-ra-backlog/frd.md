---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: frd
status: approved
open_questions: 0
updated: 2026-09-05
---

> `[i-20260905125211-phan-ra-backlog]` thay thế (sau /tn-review): story ID chuyển sang timestamp (BUG-002); bổ sung đường giải cứu story kẹt (BUG-006) và lan truyền `backlog_items` (BUG-005).

> `[i-20260905132658-kiem-tra-nhat-quan]` bổ sung (PV3+PV4 của một integration đa feature): trạng thái **`blocked`** (cặp `ready ⇄ blocked`, lý do bắt buộc) và **archive thủ công** `/tn-backlog --archive` → `.spec/main/backlog-archive.md` + tombstone. Hai phần còn lại của integration đó ở `main/feature/kiem-tra-nhat-quan/` (PV1) và `main/feature/cai-dat-thu-vien/` (PV2).

> **Ghi chú tài liệu hóa hồi tố:** integration này được tạo SAU khi nội dung đã được hiện thực trong cùng phiên làm việc (xem `live-spec.md` mục "Lệch so với plan/spec"). Nội dung dưới đây phản ánh đúng yêu cầu đã chốt qua đối thoại làm rõ, không phải viết lại cho khớp code.

# Tóm Tắt Tính Năng

Bổ sung **bước 0.5 — Phân rã backlog** vào pipeline tài liệu-trước: lệnh `/tn-backlog` + skill `phan-ra-backlog` sinh ra `.spec/main/backlog.md`, cây **Epic → Feature → Story** có ưu tiên, dùng làm nguồn chọn phạm vi cho từng integration.

**Phạm vi (đã chốt qua làm rõ):**
- Ba tầng: Epic (`E-<slug>`) · Feature (`F-<slug>`) · Story (`S-<yyyyMMddHHmmss>-<slug-story>`). **KHÔNG có tầng Task.**
- `backlog.md` là tài liệu **SỐNG** ở `main/`, không phải delta, không bất biến.
- Story là **đơn vị chọn vào integration**; `/tn-yeu-cau` nhận `--stories S-<ts>-<slug>,...`.
- Phạm vi mặc định 1 integration: **1 feature + 3–8 story của feature đó**; đa feature là ngoại lệ có cảnh báo.
- Bước 0.5 **TÙY CHỌN, KHÔNG chặn** — dự án không dùng backlog thì pipeline chạy nguyên như cũ.
- `(i-20260905132658-kiem-tra-nhat-quan)` Trạng thái story có thêm **`blocked`** — cặp đóng `ready ⇄ blocked`, **lý do BẮT BUỘC**. `blocked` = *đủ DoR nhưng bị chặn bởi yếu tố ngoài*, phân biệt dứt khoát với `draft` = *chưa đủ DoR*.
- `(i-20260905132658-kiem-tra-nhat-quan)` **Archive thủ công** qua `/tn-backlog --archive`: chuyển story `done`/`dropped` sang `.spec/main/backlog-archive.md`, để lại **tombstone 1 dòng** trong `backlog.md`. **Không bao giờ tự động.**

**Ngoài phạm vi:** không sinh task (thuộc `plan.md`); không quản lý sprint/velocity/estimate bằng số điểm; không đồng bộ với Jira/Azure DevOps; không thay đổi cơ chế `<id>` hay gate cứng của `/tn-code`.

# Mục Tiêu Nghiệp Vụ

- **Business Goal:** pipeline hiện chỉ chia task **trong** một integration (`plan.md`); không có tầng nào chia **cả dự án**, nên không trả lời được câu hỏi "làm gì tiếp theo, theo thứ tự nào".
- **Business Value:** (1) chọn phạm vi integration có căn cứ thay vì cảm tính; (2) **thu hồi việc thất lạc** — các mục *"Còn Thiếu"* trong `frd.md` đang bị chôn trong delta bất biến, không lệnh nào nhặt lại; (3) hoàn thiện chuỗi truy vết đầu-cuối, hiện đang đứt ở đầu trên.
- **KPI kỳ vọng:** mọi story `done` truy được về đúng 1 `<id>`; 0 mục `[HIGH]`/`[CRITICAL]` trong `frd.md` của `main/` không có story tương ứng trong backlog.
- **Assumptions:**
  - (A1) Người dùng chấp nhận backlog là tùy chọn — dự án nhỏ có thể bỏ qua hoàn toàn.
  - (A2) `<slug>` của feature trong backlog trùng thư mục `main/feature/<slug>/` là khóa nối duy nhất; không cần bảng ánh xạ riêng.
  - (A3) Trạng thái story do lệnh cập nhật, người dùng không sửa tay `backlog.md` giữa các lệnh.

# Luồng Chính

1. Người dùng chạy `/tn-backlog "<mục tiêu dự án>"` (hoặc để trống để refine bản có sẵn).
2. Lệnh bootstrap `.spec/` nếu thiếu, đọc `CONVENTION.md` (đặc biệt mục 10).
3. Đọc `main/feature-index.md` + các `main/feature/*/frd.md` để biết đã có gì.
4. **Thu hồi việc thất lạc:** quét mục *Logic/Business Rule/Validation/Phân Quyền Còn Thiếu*; mỗi mục `[HIGH]`/`[CRITICAL]` thành story ứng viên.
5. Gọi skill `phan-ra-backlog`: chạy 14 khía cạnh, 4 mục ⚠️ BẮT BUỘC.
6. `AskUserQuestion` chốt Goal/KPI, ranh giới phạm vi, ưu tiên P0.
7. Ghi `main/backlog.md` theo template 10 mục, **MERGE** (giữ ID + trạng thái cũ).
8. Đồng bộ `feature-index.md`, append `main/live-spec.md`. **Không** động `registry.md`.
9. In cây backlog, walking skeleton, nhóm story đề xuất + lệnh `/tn-yeu-cau --stories ...`.

Sau đó: `/tn-yeu-cau --stories ...` → kiểm DoR → `ready` → `in-integration` (+ ghi `<id>`) → … → `/tn-bao-cao` → `done` khi test PASS.

# Luồng Thay Thế

- **Chạy lại `/tn-backlog`:** MERGE — thêm story mới, giữ nguyên ID/trạng thái cũ, ghi nhật ký mục 10.
- **Dự án chưa có `.spec/`:** `/tn-backlog` tự bootstrap (nó là lệnh đầu tiên với dự án greenfield).
- **Không dùng backlog:** `/tn-yeu-cau "<mô tả>"` chạy nguyên hành vi cũ, `backlog_items: []`.
- **Có backlog nhưng dùng mô tả tự do:** `/tn-yeu-cau` đối chiếu backlog; đã có story tương ứng → dùng story đó; chưa có → **bổ sung** story mới trạng thái `in-integration` để backlog không trôi.
- **Bỏ một story:** đổi `dropped` + lý do, **giữ dòng**.
- `(i-20260905132658-kiem-tra-nhat-quan)` **Đặt/gỡ `blocked`:** `/tn-backlog` đặt `ready → blocked` kèm lý do + yếu tố chờ; yếu tố ngoài sẵn sàng → gỡ `blocked → ready`. Yếu tố chặn bị hủy hẳn → `dropped` (không phải `ready`).
- `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` khi chưa có story `done`:** in "không có gì để archive", thoát, **không tạo file rỗng**.
- `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` lần thứ hai:** MERGE vào `backlog-archive.md` đã có, không ghi đè.

# Luồng Ngoại Lệ

- **Story ID không tồn tại** → DỪNG, in danh sách story `ready`.
- **Story `draft`** → TỪ CHỐI, in điều kiện DoR còn thiếu, gợi ý `/tn-backlog` refine.
- **Story `in-integration`/`done`/`dropped`** → DỪNG, báo `<id>` đang/đã xử lý.
- **Story chọn thuộc nhiều feature** → cảnh báo `[HIGH]` (cascade phải fan-out), hỏi xác nhận; mặc định tách nhiều integration.
- **FRD dừng ở `needs-clarification`** → **giữ nguyên** trạng thái story, không đánh `in-integration`.
- **Test FAIL/BLOCKED ở bước 7** → story **giữ** `in-integration`, ghi lý do vào nhật ký backlog.
- **`backlog.md` bị sửa tay hỏng cấu trúc** → lệnh không ghi mù; báo người dùng sửa (xem *Logic Còn Thiếu*).
- `(i-20260905132658-kiem-tra-nhat-quan)` **Story `blocked` được gõ vào `--stories`** → **TỪ CHỐI**, in **lý do chặn + yếu tố chờ** (không chỉ "không hợp lệ").
- `(i-20260905132658-kiem-tra-nhat-quan)` **Story `blocked` không có lý do** → `/tn-backlog` KHÔNG được phép đặt; `/tn-kiem-tra` báo `[MEDIUM]` (luật R6).
- `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` trên `backlog.md` hỏng cấu trúc** → **TỪ CHỐI chạy** (không cắt dán trên cấu trúc hỏng — đây là ghi, không phải đọc).
- `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` bị ngắt giữa chừng** → chạy lại phải **nhận ra đã archive** và chỉ ghi nốt tombstone, **không nhân đôi** (idempotent).

# Logic Còn Thiếu

- `[MEDIUM]` Chưa có cơ chế **phát hiện `backlog.md` hỏng cấu trúc** (thiếu mục, bảng sai cột) trước khi MERGE — hiện chỉ dựa vào lệnh đọc hiểu. _(Business Rules Analysis)_
- ~~`[MEDIUM]` Chưa có lệnh **kiểm tra tính nhất quán**...~~ → **ĐÃ ĐÓNG** bởi `/tn-kiem-tra` (`i-20260905132658-kiem-tra-nhat-quan`), xem `main/feature/kiem-tra-nhat-quan/frd.md`. Lưu ý giới hạn: lệnh soi **liên kết**, không soi **trôi nội dung**.
- `[LOW]` Chưa hỗ trợ **nhiều epic song song có phụ thuộc chéo** ở mức biểu diễn (hiện chỉ có bảng phụ thuộc phẳng ở mục 8).
- ~~`[LOW]` Chưa định nghĩa cách **archive** story `done`/`dropped`...~~ → **ĐÃ ĐÓNG** bởi `/tn-backlog --archive` (`i-20260905132658-kiem-tra-nhat-quan`).
- `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` Mục **hỏng cấu trúc** ở trên **nâng từ `[MEDIUM]` lên `[HIGH]`**: `--archive` **ghi** vào `backlog.md`, nên cắt dán trên cấu trúc hỏng là **mất dữ liệu thật**, không còn là đọc sai. Mức kiểm tối thiểu phải chốt ở `tech.md`. _(Business Rules Analysis)_
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Chưa có **ngưỡng** để nhắc "backlog quá dài, cân nhắc `--archive`" — archive là thủ công nên không có ngưỡng thì không bao giờ có ai nhắc. _(Non-Functional Requirements Analysis)_

# Business Rule Còn Thiếu

- `[MEDIUM]` Chưa quy định ai được **hạ** story từ `ready` về `draft` khi phát hiện giả định sai giữa chừng (hiện chỉ có `/tn-backlog` nâng lên).
- `[LOW]` Chưa quy định **giới hạn cứng** số story mỗi integration — CONVENTION ghi "3–8" như khuyến nghị, không có chỗ nào chặn.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Mục "ai được hạ `ready` → `draft`" ở trên **nặng thêm**: nay có 3 trạng thái "chưa vào việc" (`draft`/`ready`/`blocked`) mà luật chuyển chỉ định nghĩa từng cặp.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Chưa quy định story `blocked` có tính vào **ngưỡng 3–8 story/integration** không (nó không chọn được nên logic là không, nhưng chưa viết ra).
- `[LOW]` `(i-20260905132658-kiem-tra-nhat-quan)` Chưa quy định story đã archive có được **phục hồi ngược** về `backlog.md` không (hiện archive là một chiều).

# Validation Còn Thiếu

- `[MEDIUM]` Chưa validate **định dạng story ID** (`S-<yyyyMMddHHmmss>-<slug-story>`) khi người dùng gõ `--stories` — sai định dạng sẽ rơi vào nhánh "không tồn tại", thông báo kém rõ.
- `[LOW]` Chưa validate `F-<slug>` là kebab-case không dấu khi sinh backlog.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Thông báo lỗi `--stories` phải phân biệt **4 trường hợp**: sai định dạng / không tồn tại / tồn tại nhưng `draft` / tồn tại nhưng `blocked`.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Chưa validate **lý do `blocked` không rỗng và không phải placeholder** (`...`, `TBD`).
- `[LOW]` `(i-20260905132658-kiem-tra-nhat-quan)` Chưa validate `backlog-archive.md` không chứa story `ready`/`blocked` (archive chỉ dành cho `done`/`dropped`).

# Phân Quyền Còn Thiếu

Không phát hiện — toolkit chạy cục bộ dưới quyền người dùng, không có mô hình vai trò, không có ranh giới tenant.

# Trạng Thái Còn Thiếu

- ~~`[MEDIUM]` Không có trạng thái cho **story bị chặn bởi yếu tố ngoài**...~~ → **ĐÃ ĐÓNG** bởi trạng thái `blocked` (`i-20260905132658-kiem-tra-nhat-quan`).
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` **Máy trạng thái nay 6 trạng thái** — CONVENTION mục 10 mô tả tuyến tính là không đủ; phải ghi **ma trận chuyển hợp lệ**, nếu không sẽ có chuyển lậu (vd `blocked → in-integration` bỏ qua `ready`). Ma trận chốt (đã tính đường giải cứu BUG-006):

  | Từ \ Đến | draft | ready | blocked | in-integration | done | dropped |
  |---|---|---|---|---|---|---|
  | draft | — | ✅ `/tn-backlog` | ❌ | ❌ | ❌ | ✅ |
  | ready | ✅ `/tn-backlog` | — | ✅ `/tn-backlog` | ✅ `/tn-yeu-cau` | ❌ | ✅ |
  | blocked | ❌ | ✅ `/tn-backlog` | — | ❌ | ❌ | ✅ |
  | in-integration | ❌ | ✅ `/tn-backlog` (giải cứu, BUG-006) | ❌ | — | ✅ `/tn-bao-cao` | ✅ |
  | done | ❌ | ❌ | ❌ | ❌ | — | ❌ |

- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` `in-integration → blocked` chốt là **❌** (giữ `blocked` là cặp đóng với `ready`) ⇒ integration bị chặn giữa chừng phải đi vòng `in-integration → ready → blocked`. Hệ quả có chủ đích, phải ghi rõ kẻo tưởng là thiếu sót.
- `[LOW]` `(i-20260905132658-kiem-tra-nhat-quan)` Story đã archive dùng **tombstone**, KHÔNG phải trạng thái thứ 7 — phải ghi rõ.

# Thông Báo Còn Thiếu

Không phát hiện — lệnh chạy đồng bộ, kết quả in trực tiếp cho người dùng, không có kênh thông báo bất đồng bộ.

# Audit Còn Thiếu

- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` di chuyển dữ liệu giữa hai file ⇒ phải ghi nhật ký CẢ HAI đầu.** Chỉ ghi ở `backlog.md` thì mở `backlog-archive.md` ra không biết dòng đó từ đâu tới; chỉ ghi ở archive thì `backlog.md` mất dấu vết.
- `[LOW]` Nhật ký mục 10 của `backlog.md` ghi **thao tác** nhưng không ghi **ai/lệnh nào** một cách bắt buộc — truy vết nguồn thay đổi phụ thuộc vào việc lệnh tự ghi đúng.

# Edge Cases

| Edge Case | Kỳ vọng xử lý | Mức rủi ro |
| --------- | ------------- | ---------- |
| `backlog.md` chưa tồn tại, người dùng gõ `--stories` | DỪNG, báo chưa có backlog, gợi ý `/tn-backlog` | `[MEDIUM]` |
| Feature bị đổi tên thư mục sau khi backlog đã tham chiếu | Khóa nối `F-<slug>` gãy — phải phát hiện và báo, không ghi mù | `[HIGH]` |
| Story `dropped` rồi được yêu cầu làm lại | Tạo story **ID mới** (timestamp mới) | `[LOW]` |
| Hai `/tn-yeu-cau` chạy song song cùng chọn một story | Story chuyển `in-integration` hai lần với hai `<id>` khác nhau | `[MEDIUM]` |
| Backlog có story nhưng feature chưa có thư mục `main/feature/<slug>/` | Hợp lệ — `feature-index.md` ghi `chưa triển khai — backlog F-<slug>` | `[LOW]` |
| Toàn bộ story của một feature `dropped` | Feature còn lại rỗng — cần đánh dấu, không xóa | `[LOW]` |

# Ảnh Hưởng Tính Năng Khác

- **`cai-dat-thu-vien` (i-001):** payload phân phối tăng từ 10 command/8 skill lên **11 command/9 skill**. Không cần sửa code — `resolver.discoverOwnedFiles()` auto-discover theo ADR-007. Tài liệu as-built của feature này ghi số cũ ⇒ phải cascade sửa.
- **`/tn-yeu-cau`:** thêm nhánh 1a (chọn story) / 1b (mô tả tự do). Nhánh 1b **giữ nguyên** hành vi cũ ⇒ tương thích ngược.
- **`/tn-bao-cao`:** thêm bước đóng story. Chỉ chạy khi `backlog.md` tồn tại và `backlog_items` không rỗng.
- **`/tn-khoi-tao`:** không đổi hành vi, chỉ đồng bộ lại khối CONVENTION nhúng.

# Ảnh Hưởng Component Dùng Chung

| Component | Ảnh hưởng | Regression Risk |
|---|---|---|
| `CONVENTION.md` | Sửa mục 1,2,3,4,5,8 + thêm mục 10 | `[HIGH]` — **bị nhân bản nguyên văn ở 3 command file**; lệch một bản là lệch quy ước toàn hệ thống |
| `assets/claude-block.md` | Thêm dòng bước 0.5 + đoạn giải thích backlog | `[MEDIUM]` — test #25 ràng buộc phải khớp `CLAUDE.md` repo |
| `CLAUDE.md` (repo) | Đồng bộ phần pipeline từ block, giữ phần Rules | `[MEDIUM]` |
| `src/resolver.js` | **Không sửa** — auto-discover đã phủ | `[LOW]` |

# Rủi Ro Dữ Liệu

- `[HIGH]` **Story ID bị đánh số lại** khi MERGE ⇒ mọi tham chiếu từ `frd.md` (`backlog_items`) trỏ sai. Đã chặn bằng luật "ID bất biến, không tái dùng số của story `dropped`".
- `[MEDIUM]` **Xóa dòng story** thay vì đánh `dropped` ⇒ mất lý do bỏ việc, tri thức biến mất vĩnh viễn.
- `[MEDIUM]` `backlog.md` là file đơn — sửa đồng thời từ hai phiên làm việc sẽ ghi đè nhau (không có khóa).
- `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` là thao tác di chuyển dữ liệu KHÔNG nguyên tử** trên hai file markdown. Ngắt giữa chừng ⇒ story biến mất khỏi cả hai, hoặc tồn tại ở cả hai. Giảm nhẹ **bắt buộc**: ghi archive **trước**, thay bằng tombstone **sau**, và `--archive` phải **idempotent**.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` **Tombstone làm mất chi tiết tại chỗ** trong `backlog.md` (tiêu chí chấp nhận, phụ thuộc, kỹ thuật cắt). Chấp nhận được vì archive giữ đủ, nhưng phải bảo đảm luật R7 của `/tn-kiem-tra`.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Hai file cùng phải nhất quán ⇒ **nhân đôi số điểm hỏng**. Biện pháp giảm nhẹ chính là R7/R8 của `/tn-kiem-tra`.

# Rủi Ro Bảo Mật

- `[LOW]` `backlog.md` nằm trong repo và có thể chứa **mục tiêu kinh doanh, KPI** chưa công bố. Không phải lỗ hổng kỹ thuật, nhưng là dữ liệu nhạy cảm nếu repo public.
- Ngoài ra: không phát hiện — không có xác thực, phân quyền, dữ liệu người dùng cuối, hay bề mặt mạng.

# Rủi Ro Đồng Thời

- `[MEDIUM]` Hai integration chạy song song trên hai branch cùng chọn một story → conflict khi merge `backlog.md`. Giảm nhẹ: `<id>` đã duy nhất theo timestamp; conflict trên `backlog.md` là **conflict văn bản thấy được**, không phải mất dữ liệu ngầm.

# Rủi Ro Mở Rộng

- `[MEDIUM]` Backlog dự án lớn (hàng trăm story) làm `backlog.md` rất dài ⇒ tốn context khi mọi lệnh phải đọc. → **giảm nhẹ** bằng `--archive` (`i-20260905132658-kiem-tra-nhat-quan`), nhưng **chỉ hoãn vấn đề**: `backlog-archive.md` sẽ tự phình vô hạn theo đúng cách đó. Dự án chạy nhiều năm cần tách archive theo năm/epic. Nợ có chủ đích.
- `[LOW]` Mô hình 3 tầng bỏ tầng **Capability** của SAFe; dự án có nhiều nhóm phát triển song song có thể cần tầng này về sau.

# Các Câu Hỏi Cần Làm Rõ

Đã giải quyết trọn vẹn qua đối thoại làm rõ trước khi hiện thực:

| Câu hỏi | Chốt |
|---|---|
| Có bộ chuẩn nào để chia epic/feature/task? | BABOK Functional Decomposition làm nền · từ vựng SAFe · sinh bằng Story/Impact Mapping · INVEST/SPIDR làm gate |
| Backlog có chứa tầng Task không? | **Không** — `plan.md` là source of truth duy nhất của task |
| Đơn vị chọn vào integration là Epic, Feature hay Story? | **Story** — Epic không đóng được open question; Feature quá dài, phá luật bất biến |
| Vì sao nhiều story chứ không phải một? | Chi phí tài liệu cố định 6 doc/integration; story liên quan dùng chung threat model + thiết kế + bộ test |
| Cho phép chọn chéo nhiều feature không? | Mặc định **không** (1 feature + 3–8 story); đa feature là ngoại lệ có cảnh báo + fan-out cascade |
| Bước 0.5 có chặn pipeline không? | **Không** — tùy chọn, tương thích ngược |

# Đề Xuất Cải Tiến

> `[i-20260905132658-kiem-tra-nhat-quan]` **Cả 4 đề xuất dưới đây đã được nhận vào hiện thực.** Giữ dòng để truy vết nguồn.

- ✅ `[MEDIUM]` Thêm lệnh `/tn-kiem-tra` soi nhất quán backlog ↔ `main/feature/` ↔ `registry.md`. → `main/feature/kiem-tra-nhat-quan/`
- ✅ `[MEDIUM]` Trích khối CONVENTION nhúng ra **một nguồn duy nhất** thay vì nhân bản ở 3 command file. → `main/feature/cai-dat-thu-vien/`
- ✅ `[LOW]` Bổ sung trạng thái `blocked` cho story chờ yếu tố ngoài. → PV3 của integration này
- ✅ `[LOW]` Cho phép archive story `done` sang `backlog-archive.md`. → PV4, chốt **thủ công qua `--archive`** (không theo ngưỡng tự động)

**Đề xuất mới phát sinh:**

- `[LOW]` Cho phép **phục hồi** story từ `backlog-archive.md` về `backlog.md` (hiện một chiều).
- `[LOW]` Tách `backlog-archive.md` theo năm/epic khi chính nó phình to.
