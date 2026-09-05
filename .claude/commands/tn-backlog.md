---
description: "Bước 0.5 (Product Architect): phân rã dự án thành backlog Epic → Feature → Story, sinh main/backlog.md"
argument-hint: "\"<mục tiêu/phạm vi dự án>\" | để trống để refine | --archive | --nang-cap-quy-uoc"
---

Bạn đang chạy **`/tn-backlog`** — bước 0.5 (Phân rã backlog) của pipeline tài liệu-trước.

Phạm vi cần phân rã: **$ARGUMENTS**

**Hai chế độ đặc biệt** (nhận biết qua `$ARGUMENTS`):
- `--archive` → đi **mục 0 → 5b → 6 → 7**, bỏ qua mục 1–5. (Vẫn đi qua mục 6 ⇒ **vẫn append `live-spec.md`**: archive là thao tác **ghi và di chuyển dữ liệu**, không được im lặng.)
- `--nang-cap-quy-uoc` → áp dụng nâng cấp quy ước ở mục 0 rồi tiếp tục bình thường. — nếu rỗng thì **refine backlog hiện có** (`.spec/main/backlog.md`) và bổ sung phần còn thiếu từ `.spec/main/`.

> Bước này **TÙY CHỌN và KHÔNG chặn** pipeline: dự án không dùng backlog thì `/tn-yeu-cau` vẫn chạy bình thường. Nhưng khi đã có `backlog.md`, mọi story đưa vào integration phải đủ **Definition of Ready** (CONVENTION mục 10).

## 0. Chuẩn bị
- Lấy ngày hiện tại: `date +%F` (Bash).
- **Lấy timestamp cho story ID:** `date +%Y%m%d%H%M%S` (Bash) mỗi lần tạo story mới → `S-<ts>-<slug-story>`. **KHÔNG** đánh số thứ tự tăng dần (trùng khi hai branch cùng thêm — BUG-002).
- **Bootstrap + kiểm phiên bản quy ước:** tạo `.spec/main/feature/`, `.spec/integration/`, rồi chạy **Thủ tục Bootstrap & Kiểm phiên bản quy ước** ở cuối lệnh này.
- Đọc `.spec/integration/CONVENTION.md` (đặc biệt **mục 10**) và tuân thủ.

## 1. Đọc trạng thái hiện có (để không đẻ trùng)
- Đọc `.spec/main/feature-index.md` và các `.spec/main/feature/*/frd.md` → biết hệ thống ĐÃ có feature nào.
- Nếu `.spec/main/backlog.md` đã tồn tại → đọc toàn bộ. **Ghi nhớ mọi story ID và trạng thái hiện tại** để MERGE, tuyệt đối không đánh số lại.
- ⚠️ **Đọc CẢ `.spec/main/backlog-archive.md`** (nếu có). Tập story để đối chiếu = `backlog.md` **HỢP** `backlog-archive.md` (CONVENTION mục 10.1).
  Bỏ sót archive ⇒ story đã `done` và đã archive trở nên **vô hình**, và mục 2 sẽ **tái tạo story mới cho việc đã làm xong** — backlog phình bằng việc trùng, hai ID cho cùng một việc (BUG-K01).

## 2. Thu hồi việc đang thất lạc ⚠️
Quét trong mọi `.spec/main/feature/*/frd.md` các mục: **Logic Còn Thiếu**, **Business Rule Còn Thiếu**, **Validation Còn Thiếu**, **Phân Quyền Còn Thiếu**.

Đây là việc **đã được nhận diện nhưng chôn trong delta bất biến** — không lệnh nào nhặt lại. Mỗi mục `[CRITICAL]`/`[HIGH]` là một **story ứng viên**; ghi rõ nguồn vào bảng "Story thu hồi" (mục 10 của template). Đây thường là nguồn backlog giá trị nhất.

⚠️ **Trước khi tạo story ứng viên, đối chiếu với TẬP HỢP ở mục 1** (`backlog.md` ∪ `backlog-archive.md` ∪ tombstone). Mục *Còn Thiếu* trong `frd.md` **vẫn còn nguyên** kể cả sau khi việc đó đã làm xong — thấy đã có story `done`/`dropped`/tombstone cho cùng nguồn thì **BỎ QUA**, không tạo mới. Không làm bước này thì `/tn-backlog` **mất tính idempotent**: chạy lại trên cùng trạng thái ra kết quả khác.

## 3. Phân rã
- Dùng skill **`phan-ra-backlog`** (gọi qua công cụ Skill) cho `$ARGUMENTS` + phát hiện ở mục 1–2.
- Chạy đủ **14 khía cạnh**; bốn khía cạnh ⚠️ BẮT BUỘC (#6 Vertical Slice · #9 100% rule & MECE · #12 Cross-cutting · #14 Traceability) không được bỏ.
- Với dự án mới: Impact Mapping → Story Mapping → Functional Decomposition. Với dự án đã có `.spec/main/`: Functional Decomposition trên phần còn thiếu + story thu hồi ở mục 2.

## 4. Hỏi lại người dùng (chốt mục tiêu & ưu tiên)
- Dùng **AskUserQuestion** cho các quyết định người dùng phải chốt, ưu tiên theo thứ tự:
  1. **Goal & KPI** của từng epic (không có KPI ⇒ chưa phải mục tiêu).
  2. **Ranh giới phạm vi** — cái gì rõ ràng ngoài phạm vi.
  3. **Ưu tiên P0** — đâu là walking skeleton.
- Câu nào người dùng chốt "giả định" → ghi rõ là giả định trong mục 1 của backlog.
- Story còn giả định chưa xác nhận → để `draft`, **không** đặt `ready`.

## 4b. Giải cứu story kẹt `in-integration` (BUG-006)
- Đối chiếu mỗi story `in-integration` với `registry.md`: nếu `<id>` của nó **không có** ô `report` → integration đã bị bỏ dở, story đang **kẹt vĩnh viễn**.
- Dùng **AskUserQuestion** hỏi từng trường hợp: trả về `ready` để chọn lại, hay giữ nguyên vì `<id>` vẫn đang chạy.
- Chỉ trả về `ready` khi người dùng xác nhận; ghi lý do + `<id>` bị bỏ vào nhật ký mục 10. **Không** tự động trả về.

## 4c. Đặt / gỡ trạng thái `blocked`

`blocked` = story **ĐỦ DoR nhưng bị chặn bởi yếu tố ngoài** (chờ hệ thống ngoài, chờ quyết định
kinh doanh). **Khác hẳn** `draft` = *chưa đủ DoR*. Trộn hai thứ này là mất khả năng trả lời câu hỏi
"việc này chưa làm được vì ta chưa đủ rõ, hay vì đang chờ người khác?".

- **Đặt `ready → blocked`:** bắt buộc hỏi/ghi **lý do + yếu tố chờ**. Ghi **ngay trong ô Trạng
  thái** theo dạng `blocked — <yếu tố chờ>` (CONVENTION mục 10). **KHÔNG** thêm cột mới — một
  trạng thái hiếm không đáng để nới bảng cho mọi dòng.
- **Gỡ `blocked → ready`:** khi yếu tố ngoài đã sẵn sàng.
- **Yếu tố chặn bị huỷ hẳn** → `dropped` + lý do (**không** phải `ready`).
- **CHẶN các chuyển lậu:** `draft → blocked` (phải đủ DoR trước) · `blocked → in-integration` (phải
  gỡ về `ready` trước) · `in-integration → blocked` (đi vòng `in-integration → ready → blocked`).
- Đặt `blocked` mà bỏ trống lý do là **SAI** — `/tn-kiem-tra` sẽ báo luật **R6**.
- Mọi lần đặt/gỡ đều append nhật ký mục 10.

## 5. Ghi `.spec/main/backlog.md` (MERGE, không ghi đè)
- Ghi theo **template 10 mục** của skill (`templates/backlog-template.md`) — giữ đủ mục; mục trống ghi "Không phát hiện".
- **Luật MERGE bắt buộc:**
  - Story ID **BẤT BIẾN** — giữ nguyên ID và trạng thái của story đã có; chỉ thêm dòng mới hoặc sửa nội dung mô tả.
  - Story mới nhận ID `S-<yyyyMMddHHmmss>-<slug-story>`; feature của story xác định bằng **bảng chứa nó** ở mục 6, không mã hoá trong ID.
  - Việc bỏ đi → đổi trạng thái `dropped` + ghi lý do, **KHÔNG xóa dòng**.
  - `F-<slug>` phải trùng **chính xác** thư mục `.spec/main/feature/<slug>/` (đã có hoặc sẽ tạo).
- Đặt trạng thái story theo **DoR 6 điều kiện** (CONVENTION mục 10): đủ cả 6 → `ready`; thiếu → `draft` kèm ghi rõ còn thiếu gì; đủ 6 **nhưng bị chặn ngoài** → `blocked — <yếu tố chờ>` (mục 4c).
  - Story `blocked` **không** tính vào ngưỡng 3–8 story/integration — nó không chọn được.
- Append nhật ký vào **mục 10** của `backlog.md` (thêm/sửa/dropped/đổi trạng thái).

## 5b. `--archive` — archive story đã đóng (THỦ CÔNG, không bao giờ tự động)

Chỉ chạy khi `$ARGUMENTS` có `--archive`. Mục tiêu: giữ `backlog.md` gọn mà **không đứt truy vết**.

**Bước 1 — CỔNG CẤU TRÚC (chạy TRƯỚC mọi thao tác ghi, không được bỏ):**
- `backlog.md` có đủ heading `# 1.` … `# 10.`?
- Mỗi bảng story ở mục 6 có **đủ và đúng thứ tự** bộ cột chuẩn?
- Mỗi dòng story khớp số ô với header?

Sai **bất kỳ** điểm nào → **TỪ CHỐI CHẠY**, in rõ chỗ hỏng, yêu cầu người dùng sửa tay.
**Không cắt dán mù.** Lý do: đây là thao tác **GHI** — đọc sai thì chạy lại được, ghi sai thì mất
dữ liệu thật. (CONVENTION mục 10.1)

**Bước 2 — Chọn & xác nhận:**
- Chọn story trạng thái `done` hoặc `dropped`. **Tuyệt đối không đụng** `draft`/`ready`/`blocked`/
  `in-integration`.
- **Không có story nào** → in *"Không có gì để archive"*, thoát. **KHÔNG** tạo file archive rỗng.
- Liệt kê danh sách sẽ chuyển và **hỏi xác nhận** (AskUserQuestion) trước khi ghi.

**Bước 3 — Ghi, ĐÚNG THỨ TỰ NÀY (không được đảo):**
1. Ghi story (nguyên nội dung dòng) vào `.spec/main/backlog-archive.md`.
2. Thay dòng story trong `backlog.md` bằng **tombstone**.
3. Append nhật ký vào **CẢ HAI** file.

> **Vì sao thứ tự này:** hai file là hai đơn vị ghi riêng, **không có giao dịch chung**. Ghi archive
> trước ⇒ bị ngắt giữa chừng chỉ **DƯ** dữ liệu, chạy lại là tự lành. Đảo lại ⇒ **MẤT story vĩnh
> viễn**. Đây là ranh giới giữa "dư, tự lành" và "mất, không cứu được".

**Bước 4 — IDEMPOTENT (replay):** chạy lại mà story ID **đã có** trong archive → **bỏ qua bước 3.1**,
chỉ ghi nốt tombstone. Không bao giờ nhân đôi. Đã archive xong hết → *"Không có gì để archive"*.

**Định dạng tombstone** — bảng **RIÊNG** trong mục 6, **không** trộn vào bảng story (trộn vào sẽ bị
đếm nhầm là story còn sống):

| ID | Tên rút gọn | Trạng thái | Integration | Ngày archive |
|---|---|---|---|---|
| `S-<ts>-<slug>` | ... | done | `<id>` | 2026-01-01 |

**Sau khi archive:** mọi lệnh đối chiếu story phải nạp `backlog.md` **HỢP** `backlog-archive.md`.

## 6. Đồng bộ + ghi nhận
- Cập nhật `.spec/main/feature-index.md`: thêm dòng cho feature mới xuất hiện trong backlog nhưng chưa có thư mục (trạng thái ghi rõ `chưa triển khai — backlog F-<slug>`).
- Append `.spec/main/live-spec.md` theo CONVENTION mục 6 (nguồn ghi `/tn-backlog`, không có `<id>`).
- **KHÔNG** động vào `registry.md` — `/tn-backlog` không tạo integration.

## 7. Báo cáo cho người dùng
In ra:
- Cây backlog rút gọn (epic → feature → số story, kèm ưu tiên).
- **Walking skeleton**: danh sách story `P0`.
- Số story theo trạng thái: `ready` / `draft` (kèm lý do chưa ready).
- **Nhóm story đề xuất cho integration kế tiếp** (mục 9 của backlog) + lệnh chạy sẵn:
  `/tn-yeu-cau --stories S-<ts>-<slug-story>,S-<ts2>-<slug-story>`
- Các phát hiện `[CRITICAL]`/`[HIGH]` khi phân rã cần người dùng xử lý trước.

---

### Thủ tục Bootstrap & Kiểm phiên bản quy ước (BẮT BUỘC, chạy ở mục 0)

> Nguồn duy nhất của quy ước là **file seed `.claude/tieu-nhi/CONVENTION.md`** (được cài cùng lệnh này).
> **KHÔNG** nhúng lại nguyên văn CONVENTION vào file lệnh — nhân bản là nợ kỹ thuật đã trả.

1. Đọc seed `.claude/tieu-nhi/CONVENTION.md`. **Không tìm thấy** → DỪNG, báo: *"Thiếu seed quy ước —
   cài lại bằng `npx github:bvminh-dev/tieu-nhi init`"*. Tuyệt đối **không** im lặng bỏ qua bootstrap.
2. Đọc bản thể hiện `.spec/integration/CONVENTION.md` rồi xử lý theo đúng bảng:

| Bản thể hiện | Dòng phiên bản | So với seed | Cờ `--nang-cap-quy-uoc` | Hành động |
|---|---|---|---|---|
| chưa có | — | — | — | Copy **nguyên văn** seed sang `.spec/integration/CONVENTION.md` |
| có | **thiếu** | — | không | **DỪNG** — quy ước không xác định, không ghi đè im lặng |
| có | có | bằng | — | Tiếp tục bình thường (**không** ghi đè, dự án có thể đã tùy biến) |
| có | có | seed **mới hơn** | không | **DỪNG** + in **diff** + gợi ý chạy lại với `--nang-cap-quy-uoc` |
| có | có | seed **mới hơn** | **có** | (1) backup `CONVENTION.md.bak-<ts>` **TRƯỚC** → (2) ghi bản mới → (3) append `live-spec.md` |
| có | có | seed **cũ hơn** | bất kỳ | Cảnh báo *"toolkit cũ hơn dự án"*, **KHÔNG** hạ cấp |

3. Backup phải tạo **trước** khi ghi và nội dung backup là bản **CŨ** — tạo sau là mất bản cũ.
4. Nếu `.spec/integration/registry.md` chưa có → tạo với khối "NỘI DUNG registry.md khởi tạo" ở cuối lệnh.
5. Đọc bản thể hiện và **tuân thủ** nó cho phần còn lại của lệnh.

### NỘI DUNG registry.md khởi tạo (nếu chưa có)

```markdown
# Registry — Sổ đăng ký thay đổi (.spec/integration)

| ID | Tính năng (slug) | Loại | frd | tech | security | test | plan | code | report | review | Ngày |
|-------|------------------|------|-----|------|----------|------|------|------|--------|--------|------|
```
