---
integration: i-20260905132658-kiem-tra-nhat-quan
feature: kiem-tra-nhat-quan
backlog_items: []
stage: test
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905132658-kiem-tra-nhat-quan`. Đây là integration **đa feature**, và thiết kế test được làm
> **một lượt cho cả 4 phạm vi** vì chúng dùng chung một bộ runner và một lưới an toàn. Bản đầy đủ
> giữ ở đây (feature chính); hai feature còn lại chỉ nhận **phần TC thuộc về chúng**:
> `cai-dat-thu-vien/test.md` (PV2) và `phan-ra-backlog/test.md` (PV3+PV4).

# Phân Tích Requirement

**Đối tượng kiểm thử:** 4 phạm vi của một integration đa feature — PV1 `/tn-kiem-tra` (read-only) ·
PV2 seed CONVENTION một nguồn + `validateSource` + luồng nâng cấp phiên bản · PV3 trạng thái
`blocked` · PV4 `--archive` + tombstone.

**Đặc thù quyết định cách kiểm thử:** hệ này có **hai loại hiện vật với khả năng kiểm thử khác
nhau hẳn**:

| Loại | Ví dụ | Kiểm được bằng |
|---|---|---|
| **Mã Node** (`src/*`) | `validateSource()`, `discoverOwnedFiles()`, planner | **Tự động** — `node --test`, khẳng định chắc chắn |
| **Chỉ dẫn markdown cho agent** | `/tn-kiem-tra`, `--archive`, luật `blocked` | **Không tự động hoá được** — bộ máy thực thi là agent, không phải hàm |

- `[HIGH]` **Rủi ro phương pháp:** phần lớn giá trị nghiệp vụ của integration này (PV1, PV3, PV4)
  nằm ở tầng chỉ dẫn ⇒ **không có test tự động nào chứng minh được nó chạy đúng**. Cái kiểm được tự
  động là **hiện vật tĩnh**: file tồn tại, nội dung khớp, hằng số đúng, cấu trúc đúng. Đây là giới
  hạn thật, phải ghi rõ chứ không được che bằng test giả.
- **Chiến lược đối phó:** với tầng chỉ dẫn, chuyển từ *"kiểm hành vi"* sang **kiểm *tính kiểm được
  của chỉ dẫn*** — chỉ dẫn có nêu đủ luật không, có tự mâu thuẫn không, có nêu đúng thứ tự ghi
  không. Cộng thêm **test kiểm ngược (negative-of-the-test)**: cố ý làm hỏng ⇒ test phải đỏ.

**Giả định:**
- (T1) Test runner là `node --test` (đã có sẵn, `npm test`).
- (T2) Môi trường Windows: 2 test symlink của i-001 **FAIL do `EPERM`**, đã được chứng minh có sẵn
  trên cây sạch — không tính là defect của integration này.
- (T3) Không có UI ⇒ không có `data-testid`, không có E2E tự động.

# Test Conditions

**PV2 — seed CONVENTION (kiểm tự động được nhiều nhất):**
- TCd-01 Seed tồn tại trong payload phân phối.
- TCd-02 Seed khớp **từng ký tự** với `.spec/integration/CONVENTION.md` của repo.
- TCd-03 **Không command nào** còn chứa khối CONVENTION nhúng.
- TCd-04 `validateSource()` từ chối payload thiếu seed / seed rỗng / seed không có dòng phiên bản.
- TCd-05 Seed không nằm dưới `commands/` (⇒ không thành slash-command) và không nằm dưới `skills/`
  (⇒ không làm `validateSource()` báo skill thiếu `SKILL.md`).
- TCd-06 Ranh giới ghi không bị nới: không đường ghi nào ngoài `.claude/**` + `CLAUDE.md`.
- TCd-07 Cơ chế kiểm phiên bản còn mốc so sánh (seed có dòng phiên bản; chỉ dẫn nêu so với seed).

**PV1 — `/tn-kiem-tra`:**
- TCd-08 Lệnh có mặt trong payload và được auto-discover.
- TCd-09 Chỉ dẫn nêu **đủ R1–R8**, không thiếu luật nào.
- TCd-10 Chỉ dẫn khẳng định **read-only** và **không làm gate**.
- TCd-11 Chỉ dẫn yêu cầu nạp **cả `backlog-archive.md`**.
- TCd-12 Chỉ dẫn miễn trừ `i-000` ở luật R4.
- TCd-13 Chỉ dẫn nêu rõ giới hạn: phủ lệch **liên kết**, không phủ lệch **nội dung**.

**PV3 — `blocked`:**
- TCd-14 `blocked` có trong CONVENTION mục 10 + ma trận chuyển trạng thái.
- TCd-15 Chuyển hợp lệ: `ready → blocked`, `blocked → ready`, `blocked → dropped`.
- TCd-16 Chuyển **bất hợp lệ bị chặn**: `draft → blocked`, `blocked → in-integration`,
  `in-integration → blocked`, `done → *`.
- TCd-17 `--stories` **từ chối** story `blocked` và in **lý do chặn**.
- TCd-18 Lý do chặn là **bắt buộc**; không có lý do ⇒ R6 báo.

**PV4 — `--archive`:**
- TCd-19 Thứ tự ghi: archive **trước**, tombstone **sau**.
- TCd-20 Idempotent: chạy lại không nhân đôi.
- TCd-21 Cổng cấu trúc: `backlog.md` hỏng ⇒ **TỪ CHỐI ghi**.
- TCd-22 Không có story `done`/`dropped` ⇒ không tạo file rỗng.
- TCd-23 Nhật ký ghi ở **cả hai** file.
- TCd-24 Chỉ archive `done`/`dropped`, không đụng `ready`/`blocked`/`in-integration`.

**Toàn hệ:**
- TCd-25 Tương thích ngược: dự án không dùng backlog/archive/blocked chạy y như cũ.
- TCd-26 Không viết cứng số lượng command/skill trong tài liệu.
- TCd-27 `.spec/` (gồm `backlog-archive.md`) không lọt vào payload.

# Test Scenarios

- **TS-01** Payload đúng: seed có mặt, đúng vị trí, đúng nội dung; không còn khối nhúng.
- **TS-02** Payload hỏng: thiếu seed / seed rỗng / seed không phiên bản ⇒ dừng lúc cài.
- **TS-03** Lưới an toàn kiểm ngược: cố ý làm lệch/cố ý nhúng lại ⇒ test **phải đỏ**.
- **TS-04** `/tn-kiem-tra` trên cây `.spec/` **sạch** ⇒ không báo lệch `[HIGH]`.
- **TS-05** `/tn-kiem-tra` trên cây `.spec/` **cố ý gãy** ⇒ bắt đúng luật, đúng mức.
- **TS-06** Vòng đời `blocked`: đặt → từ chối chọn → gỡ → chọn được.
- **TS-07** Archive đường hạnh phúc + **ngắt giữa chừng** + chạy lại.
- **TS-08** Archive trên cấu trúc hỏng ⇒ từ chối, không mất dữ liệu.
- **TS-09** Nâng cấp quy ước: phát hiện lỗi thời → in diff → dừng → gõ cờ → backup + ghi + nhật ký.
- **TS-10** Tương thích ngược trên dự án đã cài bản cũ.

# Test Cases

| ID | Tiền đề | Bước | Dữ liệu vào | Kết quả mong đợi | Kỹ thuật |
|---|---|---|---|---|---|
| TC-K01 | Repo nguồn | Gọi `discoverOwnedFiles()` | — | Danh sách chứa `.claude/tieu-nhi/CONVENTION.md` **và** `.claude/commands/tn-kiem-tra.md` | Use Case |
| TC-K02 | Repo nguồn | So seed với `.spec/integration/CONVENTION.md` | — | Khớp **từng ký tự** sau chuẩn hoá line-ending | Equivalence |
| TC-K03 | Repo nguồn | Quét **mọi** file trong `.claude/commands/` tìm chuỗi đánh dấu khối CONVENTION nhúng | — | **Không file nào** chứa khối nhúng (số embedder = **0**) | Negative |
| TC-K04 | Repo nguồn | Gọi `validateSource()` trên payload **thiếu** seed | payload đã xoá seed | **Ném lỗi**, exit code 1, thông báo nêu tên file thiếu | Negative |
| TC-K05 | Repo nguồn | `validateSource()` trên seed **rỗng** | file 0 byte | **Ném lỗi** — "tồn tại" không đủ | Negative / BVA |
| TC-K06 | Repo nguồn | `validateSource()` trên seed **không có dòng phiên bản** | seed đã xoá dòng phiên bản | **Ném lỗi** — mất mốc so sánh là hỏng âm thầm | Negative |
| TC-K07 | Repo nguồn | Kiểm vị trí seed | — | Seed **không** dưới `.claude/commands/` và **không** dưới `.claude/skills/`; `validateSource()` vẫn đếm command/skill bình thường | Negative |
| TC-K08 | Repo nguồn | Duyệt mọi đường ghi mà planner sinh ra | — | **Không** đường nào ngoài `.claude/**` và `CLAUDE.md` — ranh giới ghi **không bị nới** | Security |
| TC-K09 | Repo nguồn | Đọc `.claude/commands/tn-kiem-tra.md` | — | Có đủ **R1…R8**; có chữ khẳng định **read-only**; **không** có chỉ dẫn ghi file nào | Decision Table |
| TC-K10 | Repo nguồn | Đọc `tn-kiem-tra.md` | — | Có yêu cầu nạp `backlog-archive.md`; có miễn trừ `i-000`; có nêu giới hạn "không phủ lệch nội dung" | Use Case |
| TC-K11 | Repo nguồn | Đọc CONVENTION seed mục 10 | — | Có `blocked`; có **ma trận chuyển**; có luật "lý do bắt buộc"; có `--archive` + tombstone | Decision Table |
| TC-K12 | Thư mục trống | Chạy `init` | — | `.claude/tieu-nhi/CONVENTION.md` và `.claude/commands/tn-kiem-tra.md` tồn tại ở đích | Use Case |
| TC-K13 | Đã cài | Chạy `init` lần 2 | — | Idempotent: không nhân đôi block `CLAUDE.md`; có backup; file mới vẫn còn | Idempotency |
| TC-K14 | Đã cài **bản cũ** (chưa có 2 file mới) | Chạy `init` | — | Bổ sung file mới, **không xoá** file cũ; `.spec/` dự án **không bị đụng** | Regression |
| TC-K15 | Repo nguồn | Kiểm `package.json > files` và payload | — | Không chứa `.spec` ⇒ `backlog-archive.md` được phủ **tự động** theo tiền tố | Negative |
| TC-K16 | Repo nguồn | Kiểm `README.md` | — | **Không** viết cứng số lượng command/skill | Negative |
| TC-K17 | Cây `.spec/` sạch (chính repo này) | Chạy `/tn-kiem-tra` | — | **0 lệch mức `[HIGH]`**; in "nhất quán"; **không file nào bị sửa/tạo** | Use Case |
| TC-K18 | `backlog.md` có story `done`, cột Integration **rỗng** | `/tn-kiem-tra` | — | Báo **R2** `[HIGH]`, chỉ đúng story | Negative |
| TC-K19 | Story `done` thuộc `F-x`, **không có** thư mục `main/feature/x/` | `/tn-kiem-tra` | — | Báo **R1** `[HIGH]` | Negative |
| TC-K20 | Story `draft` thuộc `F-y`, không có thư mục `main/feature/y/` | `/tn-kiem-tra` | — | Báo **R1** ở mức `[MEDIUM]` (chưa triển khai là hợp lệ) — **phân biệt mức đúng** | Decision Table |
| TC-K21 | Cột Integration trỏ `<id>` không có trong `registry.md` | `/tn-kiem-tra` | — | Báo **R3** `[HIGH]` | Negative |
| TC-K22 | `registry.md` có `<id>` mà **không có thư mục** delta | `/tn-kiem-tra` | — | Báo **R4** `[HIGH]` | Negative |
| TC-K23 | `registry.md` có dòng **`i-000`** | `/tn-kiem-tra` | — | **KHÔNG** báo R4 — `i-000` được miễn trừ theo thiết kế | Negative (miễn trừ) |
| TC-K24 | Có `main/feature/z/` nhưng thiếu dòng trong `feature-index.md` | `/tn-kiem-tra` | — | Báo **R5** `[MEDIUM]` | Negative |
| TC-K25 | Story `blocked` **không có lý do** | `/tn-kiem-tra` | — | Báo **R6** `[MEDIUM]` | Negative |
| TC-K26 | Có tombstone nhưng archive **không có** dòng tương ứng | `/tn-kiem-tra` | — | Báo **R7** `[HIGH]` — mất dữ liệu | Negative |
| TC-K27 | Cùng story ID có ở **cả** `backlog.md` và `backlog-archive.md` | `/tn-kiem-tra` | — | Báo **R8** `[HIGH]` — archive lỗi giữa chừng | Negative |
| TC-K28 | Story `done` **chỉ** nằm trong archive, `<id>` có trong registry | `/tn-kiem-tra` | — | **KHÔNG** báo lệch — chứng minh có nạp archive (chống dương tính giả) | Negative (miễn trừ) |
| TC-K29 | Dự án **không có** `backlog.md` | `/tn-kiem-tra` | — | Chạy được; in "backlog: không dùng"; chỉ kiểm `feature/` ↔ `registry` ↔ `index` | Regression |
| TC-K30 | Chưa có `.spec/` | `/tn-kiem-tra` | — | In hướng dẫn bắt đầu, thoát; **không tạo thư mục nào** | Negative |
| TC-K31 | `backlog.md` thiếu mục / sai cột | `/tn-kiem-tra` | — | Báo `[HIGH]` **hỏng cấu trúc**, dừng phần backlog, **các phần khác vẫn kiểm** | Negative |
| TC-K32 | Cây `.spec/` bất kỳ | `/tn-kiem-tra`, so ảnh chụp thư mục trước/sau | — | `.spec/` **giống hệt** trước và sau (mtime + nội dung) — bằng chứng read-only | Security |
| TC-K33 | Story `ready` | `/tn-backlog` đặt `blocked` kèm lý do | lý do + yếu tố chờ | Trạng thái `blocked — <yếu tố chờ>`; nhật ký mục 10 có dòng mới | State Transition |
| TC-K34 | Story `blocked` | `/tn-yeu-cau --stories <story>` | — | **TỪ CHỐI**; in **lý do chặn + yếu tố chờ** (không chỉ "không hợp lệ"); **không** tạo `<id>` | Negative |
| TC-K35 | Story `blocked` | `/tn-backlog` gỡ chặn | — | Về `ready`; nhật ký ghi | State Transition |
| TC-K36 | Story `blocked` | `/tn-yeu-cau --stories` cùng lúc nhiều story trong đó 1 blocked | 1 blocked + 2 ready | TỪ CHỐI **toàn bộ**, không xử lý một phần | Negative |
| TC-K37 | Story `draft` | Thử đặt `blocked` | — | **Chặn** — `draft → blocked` bất hợp lệ (phải đủ DoR trước) | State Transition |
| TC-K38 | Story `blocked` | Thử `--stories` (⇒ `in-integration`) | — | **Chặn** — `blocked → in-integration` bất hợp lệ | State Transition |
| TC-K39 | Story `in-integration` | Thử đặt `blocked` | — | **Chặn** — phải đi vòng `in-integration → ready → blocked` | State Transition |
| TC-K40 | Story `done` | Thử mọi chuyển | — | **Chặn tất cả** — `done` là chung cuộc | State Transition |
| TC-K41 | Backlog có story `done` + `dropped` | `/tn-backlog --archive`, xác nhận | — | Story vào `backlog-archive.md`; `backlog.md` còn **tombstone 1 dòng** (ID · tên · trạng thái · `<id>` · ngày archive); nhật ký ở **cả hai** file | Use Case |
| TC-K42 | Như trên, **ngắt sau bước ghi archive** | Chạy lại `--archive` | — | Nhận ra ID đã trong archive ⇒ **không nhân đôi**, chỉ ghi nốt tombstone | Idempotency |
| TC-K43 | Như TC-K41 | Chạy `--archive` lần 2 khi đã xong | — | "Không có gì để archive"; **không** thay đổi file | Idempotency |
| TC-K44 | Backlog **không có** story `done`/`dropped` | `--archive` | — | In "không có gì để archive"; **không tạo** `backlog-archive.md` rỗng | BVA (0 phần tử) |
| TC-K45 | `backlog.md` **hỏng cấu trúc** | `--archive` | — | **TỪ CHỐI ghi**, in lỗi cấu trúc; `backlog.md` **nguyên vẹn** | Negative |
| TC-K46 | Backlog có đủ 6 trạng thái | `--archive` | — | Chỉ `done`/`dropped` bị chuyển; `ready`/`blocked`/`draft`/`in-integration` **nguyên vẹn** | Equivalence |
| TC-K47 | Dự án có bản thể hiện CONVENTION **phiên bản thấp hơn** seed | Chạy lệnh bootstrap bất kỳ | — | **DỪNG**; in diff; gợi ý `--nang-cap-quy-uoc`; **không** ghi đè | Negative |
| TC-K48 | Như trên | Chạy lại **có cờ** `--nang-cap-quy-uoc` | — | Tạo backup `CONVENTION.md.bak-<ts>` **trước**; ghi bản mới; append `live-spec.md` | Use Case |
| TC-K49 | Dự án có CONVENTION **cùng phiên bản** | Chạy có cờ | — | No-op, không tạo backup thừa | Idempotency |
| TC-K50 | Dự án có CONVENTION **phiên bản cao hơn** seed | Chạy lệnh bootstrap | — | **Cảnh báo** "toolkit cũ hơn dự án"; **KHÔNG** hạ cấp | Negative |
| TC-K51 | Bản thể hiện **thiếu dòng phiên bản** | Chạy lệnh bootstrap | — | DỪNG, báo quy ước cũ/không xác định; không ghi đè im lặng | Negative |
| TC-K52 | Dự án chưa có `.spec/integration/CONVENTION.md` | Chạy lệnh bootstrap | — | Copy **nguyên văn** từ seed; nội dung khớp từng ký tự | Use Case |
| TC-K53 | Dự án đã tuỳ biến CONVENTION, **cùng** phiên bản | Chạy lệnh bootstrap (không cờ) | — | **KHÔNG** ghi đè — tuỳ biến được bảo toàn | Regression |

# Boundary Values

| Trường | Min-1 | Min | Max | Max+1 | Kết quả mong đợi |
|---|---|---|---|---|---|
| Số story `done` khi `--archive` | — | **0** | n | — | 0 ⇒ "không có gì để archive", **không tạo file rỗng** (TC-K44) |
| Kích thước seed CONVENTION | — | **0 byte** | — | — | 0 byte ⇒ `validateSource()` **ném lỗi** (TC-K05) |
| Số command chứa khối nhúng | — | **0** | — | ≥1 | Đúng phải là **0**; ≥1 ⇒ test đỏ (TC-K03) |
| Chênh phiên bản quy ước (seed − dự án) | **âm** | **0** | **dương** | — | âm ⇒ cảnh báo toolkit cũ (TC-K50) · 0 ⇒ no-op (TC-K49) · dương ⇒ DỪNG + diff (TC-K47) |
| Độ dài lý do `blocked` | — | **rỗng** | — | — | rỗng ⇒ R6 báo `[MEDIUM]` (TC-K25) |
| Số dòng `registry.md` | — | **chỉ header** | — | — | chỉ header ⇒ hợp lệ, không báo lệch |
| Số luật vi phạm trong báo cáo | — | **0** | 8 | — | 0 ⇒ in "nhất quán" (TC-K17) |

# Equivalence Partitions

| Trường | Phân vùng hợp lệ | Phân vùng không hợp lệ |
|---|---|---|
| Trạng thái story cho `--stories` | `ready` | `draft` · **`blocked`** · `in-integration` · `done` · `dropped` |
| Trạng thái story cho `--archive` | `done` · `dropped` | `draft` · `ready` · **`blocked`** · `in-integration` |
| Vị trí seed trong payload | `.claude/<thư mục khác>/` | `.claude/commands/` (thành lệnh rác) · `.claude/skills/` (vỡ `validateSource`) · `assets/` (không được copy sang đích) |
| Nội dung seed | có tiêu đề **và** dòng phiên bản | rỗng · thiếu tiêu đề · thiếu dòng phiên bản |
| `<id>` trong luật R4 | mọi `i-<ts>-<slug>` phải có thư mục | **`i-000` là ngoại lệ hợp lệ** (không có thư mục theo thiết kế) |
| Nguồn story khi `/tn-kiem-tra` đối chiếu | `backlog.md` **∪** `backlog-archive.md` | chỉ `backlog.md` (⇒ dương tính giả) |

# Decision Table

**DT-1 — `/tn-kiem-tra` phân mức cho `F-<slug>` không có thư mục (luật R1):**

| Rule | Có story `done`? | Có story `in-integration`? | Kết quả |
|---|---|---|---|
| R1a | ✅ | * | Báo `[HIGH]` — khoá nối gãy trên việc **đã làm xong** |
| R1b | ❌ | ✅ | Báo `[HIGH]` — đang làm mà không có nơi cascade |
| R1c | ❌ | ❌ (chỉ `draft`/`ready`/`blocked`) | Báo `[MEDIUM]` — **hợp lệ**: chưa triển khai |

**DT-2 — lệnh bootstrap xử lý CONVENTION:**

| Rule | Bản thể hiện tồn tại? | Có dòng phiên bản? | So với seed | Có cờ `--nang-cap-quy-uoc`? | Hành động |
|---|---|---|---|---|---|
| B1 | ❌ | — | — | — | Copy nguyên văn từ seed |
| B2 | ✅ | ❌ | — | ❌ | **DỪNG** — quy ước không xác định |
| B3 | ✅ | ✅ | bằng | — | Tiếp tục bình thường |
| B4 | ✅ | ✅ | seed **mới hơn** | ❌ | **DỪNG** + in diff + gợi ý cờ |
| B5 | ✅ | ✅ | seed **mới hơn** | ✅ | Backup → ghi → append `live-spec.md` |
| B6 | ✅ | ✅ | seed **cũ hơn** | * | Cảnh báo "toolkit cũ hơn dự án"; **không** hạ cấp |

**DT-3 — `--archive`:**

| Rule | Cấu trúc `backlog.md` lành? | Có story `done`/`dropped`? | ID đã có trong archive? | Hành động |
|---|---|---|---|---|
| A1 | ❌ | * | * | **TỪ CHỐI ghi** (ADR-020) |
| A2 | ✅ | ❌ | — | "Không có gì để archive"; không tạo file rỗng |
| A3 | ✅ | ✅ | ❌ | Ghi archive → tombstone → nhật ký cả hai |
| A4 | ✅ | ✅ | ✅ | **Bỏ qua bước ghi archive**, chỉ ghi nốt tombstone (replay) |

# State Transition Matrix

| State hiện tại | Event | State kế tiếp | Hợp lệ? |
|---|---|---|---|
| `draft` | `/tn-backlog` đủ DoR | `ready` | ✅ |
| `draft` | đặt chặn | `blocked` | ❌ **chặn** — phải đủ DoR trước (TC-K37) |
| `ready` | `/tn-backlog` đặt chặn + lý do | `blocked` | ✅ (TC-K33) |
| `ready` | phát hiện giả định sai | `draft` | ✅ |
| `ready` | `/tn-yeu-cau --stories` | `in-integration` | ✅ |
| `blocked` | `/tn-backlog` gỡ chặn | `ready` | ✅ (TC-K35) |
| `blocked` | `/tn-yeu-cau --stories` | `in-integration` | ❌ **chặn** (TC-K38) |
| `blocked` | bỏ hẳn | `dropped` | ✅ |
| `blocked` | — | `draft` | ❌ **chặn** |
| `in-integration` | đặt chặn | `blocked` | ❌ **chặn** — đi vòng qua `ready` (TC-K39) |
| `in-integration` | `/tn-backlog` giải cứu (có xác nhận) | `ready` | ✅ (BUG-006) |
| `in-integration` | `/tn-bao-cao` report PASS | `done` | ✅ |
| `in-integration` | `/tn-bao-cao` report FAIL/BLOCKED | `in-integration` | ✅ (giữ nguyên) |
| `done` | bất kỳ | bất kỳ | ❌ **chặn tất cả** (TC-K40) |
| `done` / `dropped` | `--archive` | (giữ trạng thái) + **tombstone** | ✅ — tombstone **không phải** trạng thái thứ 7 |

# Permission Matrix

**Không áp dụng theo nghĩa RBAC** — không có vai trò. Ma trận tương đương là **ai được ghi ô nào**:

| "Actor" (lệnh) | `backlog.md` trạng thái | `backlog-archive.md` | tombstone | `CONVENTION.md` (bản thể hiện) | `registry.md` |
|---|---|---|---|---|---|
| `/tn-backlog` | ✅ `draft↔ready`, `ready↔blocked`, `dropped`, giải cứu | ✅ (chỉ với `--archive`) | ✅ (chỉ với `--archive`) | ✅ (bootstrap / `--nang-cap-quy-uoc`) | ❌ |
| `/tn-yeu-cau` | ✅ `ready → in-integration` | ❌ | ❌ | ✅ (bootstrap / `--nang-cap-quy-uoc`) | ✅ |
| `/tn-bao-cao` | ✅ `in-integration → done` | ❌ | ❌ | ❌ | ✅ |
| `/tn-khoi-tao` | ❌ | ❌ | ❌ | ✅ (bootstrap / `--nang-cap-quy-uoc`) | ✅ |
| **`/tn-kiem-tra`** | ❌ | ❌ | ❌ | ❌ | ❌ |
| **installer (`src/*`)** | ❌ | ❌ | ❌ | ❌ **(cấm — ADR-016)** | ❌ |

- `[HIGH]` Hai hàng cuối là **bất biến bảo mật**, phải có test canh (TC-K32, TC-K08), không chỉ ghi
  trong tài liệu.

# Negative Test Cases

- `[HIGH]` **Payload thiếu seed** ⇒ `validateSource()` phải ném lỗi, **không** cài im lặng (TC-K04).
- `[HIGH]` **Seed rỗng / không dòng phiên bản** ⇒ ném lỗi; "tồn tại" **không đủ** (TC-K05/K06).
- `[HIGH]` **Khối nhúng tái xuất hiện** ở bất kỳ command nào ⇒ test đỏ (TC-K03).
- `[HIGH]` **`--archive` trên cấu trúc hỏng** ⇒ từ chối, `backlog.md` nguyên vẹn (TC-K45).
- `[HIGH]` **Tombstone mồ côi** / **story trùng hai file** ⇒ R7/R8 (TC-K26/K27).
- `[HIGH]` **`/tn-kiem-tra` ghi bất cứ thứ gì** ⇒ vi phạm bất biến (TC-K32).
- `[MEDIUM]` **Ghi đè CONVENTION đã tuỳ biến mà không có cờ** (TC-K53).
- `[MEDIUM]` **Hạ cấp quy ước** khi toolkit cũ hơn dự án (TC-K50).
- `[MEDIUM]` **`--stories` xử lý một phần** khi danh sách lẫn story `blocked` (TC-K36).
- `[MEDIUM]` **Tạo `backlog-archive.md` rỗng** khi không có gì để archive (TC-K44).
- `[LOW]` Story ID sai định dạng ⇒ thông báo phải khác "không tồn tại".
- **Injection cổ điển (SQLi/XSS/HTML)**: **Không áp dụng** — không có DB, không render HTML.

# Edge Cases

- `[HIGH]` `--archive` **ngắt giữa chừng** ⇒ chạy lại tự lành, không nhân đôi (TC-K42).
- `[HIGH]` Story `done` **chỉ** trong archive ⇒ không được báo dương tính giả (TC-K28).
- `[MEDIUM]` `registry.md` có **`i-000`** ⇒ miễn trừ R4 (TC-K23).
- `[MEDIUM]` Feature **đổi tên thư mục** sau khi backlog tham chiếu ⇒ R1 `[HIGH]`, in cả tên cũ lẫn
  thư mục hiện có.
- `[MEDIUM]` **Toàn bộ story của một feature bị `dropped`** rồi archive ⇒ feature rỗng, phải đánh
  dấu chứ không xoá.
- `[LOW]` `backlog.md` **rỗng** (mới scaffold) ⇒ "không có story để đối chiếu", không lệch giả.
- `[LOW]` `registry.md` **chỉ header** ⇒ hợp lệ.
- `[LOW]` Chưa có `.spec/` ⇒ thoát sạch, **không tạo thư mục** (TC-K30).
- `[LOW]` Unicode/emoji trong tên story, lý do chặn ⇒ không làm gãy bảng markdown.

# API Test Cases

**Không áp dụng** — không có API HTTP, không status code/schema/authz/rate limit.

# Security Test Cases

- `[CRITICAL]` **TC-K08 — ranh giới ghi không bị nới.** Duyệt mọi đường ghi planner sinh ra; không
  đường nào ngoài `.claude/**` + `CLAUDE.md`. Đây là test canh cho ADR-016; thiếu nó thì quyết định
  kiến trúc chỉ là lời hứa.
- `[HIGH]` **TC-K32 — `/tn-kiem-tra` read-only.** So ảnh chụp `.spec/` trước/sau (nội dung + mtime).
- `[HIGH]` **TC-K03 kiểm ngược** — cố ý nhúng lại khối CONVENTION vào một command ⇒ test **phải
  đỏ**. Không kiểm ngược thì không biết test có thật sự canh hay đang pass rỗng.
- `[HIGH]` **TC-K02 kiểm ngược** — cố ý sửa một ký tự trong seed ⇒ test **phải đỏ**.
- `[MEDIUM]` **TC-K15** — `.spec/` (gồm `backlog-archive.md`) không lọt vào payload; kiểm ngược
  bằng cách thêm `.spec` vào `files` ⇒ test phải đỏ.
- `[MEDIUM]` **TC-K48** — backup được tạo **trước** khi ghi đè; xác nhận nội dung backup **bằng bản
  cũ**, không phải bản mới.
- `[LOW]` Không áp dụng: authn/session/JWT/CSRF/XSS/SQLi.

# Concurrency Test Cases

- `[MEDIUM]` **Hai phiên cùng chạy `--archive`** ⇒ không có khoá file; kỳ vọng thực tế: R8 phát hiện
  ID trùng sau đó. **Không tự động hoá được** — ghi làm rủi ro đã biết.
- `[MEDIUM]` **`/tn-kiem-tra` chạy song song với lệnh ghi** ⇒ có thể báo lệch giả; chạy lại là đủ.
- `[LOW]` Hai branch cùng chọn một story ⇒ kế thừa từ integration trước; `/tn-kiem-tra` nay **phát
  hiện được** hậu quả (R2 thấy 2 `<id>`).

# Integration Test Cases

**Không áp dụng** — không có hệ ngoài, không API/SSO/payroll/ERP, zero-dependency.

- `[LOW]` "Tích hợp" duy nhất là `npx github:` lúc **cài** (kế thừa i-001, không đổi).

# Regression Risks

| Component | Rủi ro | Test canh |
|---|---|---|
| 3 lệnh bootstrap (bỏ khối nhúng) | **Mất khả năng bootstrap** ở dự án mới | TC-K12, TC-K52 |
| Test đồng bộ CONVENTION cũ | **Pass rỗng** sau khi số embedder về 0 | TC-K03 + kiểm ngược |
| `validateSource()` | Đếm nhầm skill do thư mục mới trong `.claude/` | TC-K07 |
| `/tn-yeu-cau` nhánh `--stories` | Thêm nhánh `blocked` làm hỏng nhánh cũ | TC-K29 (không backlog), TC-K34 |
| `/tn-bao-cao` | **Không đổi** — `blocked` không nằm trên đường `in-integration → done` | TC-K46 |
| `main/backlog.md` | `--archive` cắt nhầm dòng | TC-K45, TC-K46 |
| Dự án đã cài bản cũ | `init` xoá mất file cũ | TC-K14 |
| `README` / `claude-block` / `CLAUDE.md` | Lệch nhau khi thêm lệnh mới | Test đồng bộ block sẵn có + TC-K16 |

# Missing Test Coverage

- `[HIGH]` **Toàn bộ hành vi tầng chỉ dẫn (PV1 chạy thật, PV3, PV4) không tự động hoá được.**
  TC-K17…K46 phần lớn phải **chạy thủ công qua agent**. Test tự động chỉ chứng minh **chỉ dẫn có
  nói đúng luật**, không chứng minh **agent làm đúng**. Đây là giới hạn kiến trúc của toàn dự án,
  không riêng integration này — phải nói thẳng thay vì che.
- `[MEDIUM]` **Không có test cho kịch bản đồng thời** (hai phiên cùng ghi) — không có cơ chế khoá
  để kiểm.
- `[MEDIUM]` **Không có test đo hiệu năng/context** của `/tn-kiem-tra` trên backlog lớn.
- `[LOW]` Không có test cho việc **phục hồi** từ archive (chưa hiện thực).

# Dự Đoán Bug Tiềm Ẩn

- `[HIGH]` **Xoá khối nhúng nhưng quên đổi test** ⇒ bảng test xanh, lưới an toàn tắt. Đây là bug
  **được dự đoán trước** và là lý do TC-K03 tồn tại.
- `[HIGH]` **`/tn-kiem-tra` quên nạp `backlog-archive.md`** ⇒ dương tính giả hàng loạt ngay sau lần
  archive đầu tiên. TC-K28 canh đúng chỗ này.
- `[HIGH]` **`--archive` ghi tombstone trước archive** (đảo thứ tự) ⇒ ngắt giữa chừng là **mất
  story**. TC-K42 canh.
- `[MEDIUM]` **R4 quên miễn trừ `i-000`** ⇒ mọi dự án brownfield bị báo lệch `[HIGH]` sai. TC-K23.
- `[MEDIUM]` **R1 không phân biệt mức** (`done` vs `draft`) ⇒ báo `[HIGH]` cho feature chưa triển
  khai, gây nhiễu và làm mất niềm tin. DT-1 / TC-K20.
- `[MEDIUM]` **Seed đặt nhầm dưới `.claude/skills/`** ⇒ `validateSource()` báo "skill thiếu
  SKILL.md" — hỏng ngay lúc cài. TC-K07.
- `[MEDIUM]` **`--stories` xử lý một phần** khi lẫn story `blocked` ⇒ trạng thái nửa vời. TC-K36.
- `[LOW]` **Lý do `blocked` chứa ký tự `|`** ⇒ vỡ bảng markdown.
- `[LOW]` **Tombstone dùng đúng định dạng dòng story** ⇒ bị đếm nhầm là story còn sống.

# Khuyến Nghị Kiểm Thử

1. `[HIGH]` **Mọi test mới phải được kiểm ngược** (cố ý làm hỏng ⇒ phải đỏ) trước khi tin. Bài học
   từ integration trước: hai test cũ đều **xanh giả** cho tới khi kiểm ngược.
2. `[HIGH]` **Ưu tiên tự động hoá đúng 3 nhóm kiểm được chắc chắn:** hiện diện & nội dung payload
   (TC-K01…K07) · ranh giới ghi (TC-K08) · đồng bộ tài liệu (TC-K15, K16).
3. `[HIGH]` **Với tầng chỉ dẫn, kiểm *tính đầy đủ của luật*** (TC-K09…K11): chỉ dẫn có nêu đủ R1–R8,
   có khẳng định read-only, có nêu thứ tự ghi của `--archive`. Rẻ, tự động được, và bắt được lỗi
   thật (thiếu luật, mâu thuẫn nội tại).
4. `[MEDIUM]` **Chạy `/tn-kiem-tra` trên chính repo này** như một bài kiểm nghiệm thu (TC-K17) —
   dogfooding là cách duy nhất kiểm hành vi thật.
5. `[MEDIUM]` **Dựng cây `.spec/` giả cố ý gãy** cho từng luật R1–R8 để kiểm mức rủi ro đúng, không
   chỉ kiểm "có báo hay không".
6. `[LOW]` Ghi rõ trong `report.md` cái nào **chạy thật**, cái nào **đánh giá thủ công**, cái nào
   `BLOCKED` — không báo PASS giả.

# E2E Locators

**Không áp dụng** — tính năng không có giao diện người dùng. Không có DOM, không có `data-testid`.
Giữ mục này theo CONVENTION mục 7 để không mất cấu trúc template.

| Element / Mục đích | data-testid đề xuất | Ghi chú |
|---|---|---|
| — | — | Không áp dụng (công cụ dòng lệnh + tài liệu chỉ dẫn) |

---

# Phân Tầng Test Pyramid (bước 4b)

> **Nguyên tắc phân tầng ở dự án này:** tầng quyết định **không** phải "đơn vị code nào" mà là
> **hiện vật nào đang được kiểm**. Kiểm *hiện vật tĩnh* (file, nội dung, hằng số, cấu trúc) →
> **Unit**, chạy bằng `node --test`, chắc chắn. Kiểm *hành vi CLI* (cài, ghi đè, backup) →
> **Functional**. Kiểm *hành vi agent* (lệnh `/tn-*` chạy thật) → **E2E, thủ công** — không có
> runner nào thay được. Kim tự tháp vì thế **rất nặng đáy**, và đó là hình dạng đúng cho một hệ mà
> phần lớn logic nằm trong chỉ dẫn markdown.

## Unit (nhiều — logic thuần / hiện vật tĩnh, mili-giây)

| ID | Kiểm | Kỹ thuật ISTQB | Nguồn |
|---|---|---|---|
| U-K01 | `discoverOwnedFiles()` chứa `.claude/tieu-nhi/CONVENTION.md` | Use Case | TC-K01 |
| U-K02 | `discoverOwnedFiles()` chứa `.claude/commands/tn-kiem-tra.md` | Use Case | TC-K01 |
| U-K03 | Seed khớp **từng ký tự** với `.spec/integration/CONVENTION.md` (kiểm ngược: sửa 1 ký tự ⇒ đỏ) | Equivalence | TC-K02 |
| U-K04 | **KHÔNG** command nào chứa khối CONVENTION nhúng — số embedder = **0** (kiểm ngược: nhúng lại ⇒ đỏ) | Negative | TC-K03 |
| U-K05 | `validateSource()` ném lỗi khi **thiếu** seed | Negative | TC-K04 |
| U-K06 | `validateSource()` ném lỗi khi seed **rỗng** | BVA | TC-K05 |
| U-K07 | `validateSource()` ném lỗi khi seed **không có dòng phiên bản** | Negative | TC-K06 |
| U-K08 | Seed **không** dưới `commands/`, **không** dưới `skills/`; `validateSource()` vẫn đếm command/skill đúng | Negative | TC-K07 |
| U-K09 | **Ranh giới ghi**: mọi đường ghi planner sinh ra nằm trong `.claude/**` + `CLAUDE.md` | Security | TC-K08 |
| U-K10 | `tn-kiem-tra.md` nêu đủ **R1…R8** | Decision Table | TC-K09 |
| U-K11 | `tn-kiem-tra.md` khẳng định **read-only** và **không** chứa chỉ dẫn ghi file | Decision Table | TC-K09 |
| U-K12 | `tn-kiem-tra.md` có: nạp `backlog-archive.md` · miễn trừ `i-000` · nêu giới hạn "không phủ lệch nội dung" | Use Case | TC-K10 |
| U-K13 | CONVENTION seed mục 10 có `blocked` + ma trận chuyển + luật "lý do bắt buộc" | Decision Table | TC-K11 |
| U-K14 | CONVENTION seed mục 10 có `--archive` + tombstone + **thứ tự ghi** (archive trước) | Decision Table | TC-K11 |
| U-K15 | 3 lệnh bootstrap có thủ tục **kiểm phiên bản so với seed** (mốc so sánh còn tồn tại) | Negative | TCd-07 |
| U-K16 | 3 lệnh bootstrap có cờ `--nang-cap-quy-uoc` với đủ 4 bước: backup → diff → ghi → `live-spec` | Decision Table | TC-K48 |
| U-K17 | `package.json > files` + payload **không** chứa `.spec` (kiểm ngược: thêm `.spec` ⇒ đỏ) | Negative | TC-K15 |
| U-K18 | `README.md` **không** viết cứng số lượng command/skill | Negative | TC-K16 |
| U-K19 | Phần pipeline `assets/claude-block.md` khớp `CLAUDE.md` repo sau khi thêm `/tn-kiem-tra` | Equivalence | Regression |

## Functional (vừa — một tính năng qua CLI, hệ ngoài mock)

| ID | Kiểm | Kỹ thuật ISTQB | Nguồn |
|---|---|---|---|
| F-K01 | `init` vào thư mục trống → có `.claude/tieu-nhi/CONVENTION.md` **và** `tn-kiem-tra.md` ở đích | Use Case | TC-K12 |
| F-K02 | `init` lần 2 → idempotent, không nhân đôi block, có backup | Idempotency | TC-K13 |
| F-K03 | `init` lên bản cũ → bổ sung file mới, **không xoá** file cũ, **không đụng** `.spec/` của đích | Regression | TC-K14 |
| F-K04 | `init --dry-run` → liệt kê 2 file mới, **không ghi** | Negative | Regression i-001 |
| F-K05 | `init` trên payload đã xoá seed → **thất bại có kiểm soát**, exit code 1, thông báo nêu file thiếu | Negative | TC-K04 |

## E2E (ít — luồng đầu-cuối; **thủ công qua agent**)

| ID | Kiểm | Ghi chú |
|---|---|---|
| E-K01 | **Dogfooding:** chạy `/tn-kiem-tra` trên chính repo này ⇒ **0 lệch `[HIGH]`**, và `.spec/` **không đổi** (ảnh chụp trước/sau) | TC-K17 + TC-K32 — bài kiểm nghiệm thu chính |
| E-K02 | Dựng cây `.spec/` giả **cố ý gãy từng luật** R1–R8 ⇒ bắt đúng luật, **đúng mức** | TC-K18…K27 + DT-1 |
| E-K03 | Vòng đời `blocked`: `ready` → đặt chặn (có lý do) → `--stories` **TỪ CHỐI + in lý do** → gỡ chặn → `--stories` chạy được | TC-K33…K36 |
| E-K04 | Chuyển trạng thái **bất hợp lệ** bị chặn: `draft→blocked`, `blocked→in-integration`, `in-integration→blocked`, `done→*` | TC-K37…K40 |
| E-K05 | `--archive` đường hạnh phúc + **ngắt giữa chừng** + chạy lại ⇒ tự lành, không nhân đôi | TC-K41…K43 |
| E-K06 | `--archive` trên `backlog.md` hỏng cấu trúc ⇒ **TỪ CHỐI**, file nguyên vẹn | TC-K45 |
| E-K07 | Nâng cấp quy ước: phiên bản lệch → **DỪNG + diff** → gõ cờ → backup (**nội dung là bản CŨ**) + ghi + `live-spec` | TC-K47…K52 |
| E-K08 | Tương thích ngược: dự án **không** dùng backlog ⇒ `/tn-kiem-tra` và pipeline chạy y như cũ | TC-K29 |

## Ma Trận Truy Vết

| FRD (mục / phạm vi) | TC gốc | Unit | Functional | E2E |
|---|---|---|---|---|
| **PV2** — seed là nguồn duy nhất | TC-K01, K02, K03 | U-K01,02,03,04 | F-K01 | — |
| **PV2** — `validateSource` bảo vệ payload | TC-K04, K05, K06, K07 | U-K05,06,07,08 | F-K05 | — |
| **PV2** — luồng nâng cấp phiên bản | TC-K47…K53 | U-K15,16 | — | E-K07 |
| **PV2** — không nới ranh giới ghi (`[CRITICAL]`) | TC-K08 | **U-K09** | F-K03 | — |
| **PV1** — chỉ dẫn đủ luật & read-only | TC-K09, K10 | U-K10,11,12 | — | — |
| **PV1** — hành vi thật của lệnh | TC-K17…K31 | — | — | **E-K01, E-K02** |
| **PV1** — bất biến read-only | TC-K32 | U-K09 (gián tiếp) | — | **E-K01** |
| **PV3** — `blocked` có trong quy ước | TC-K11 | U-K13 | — | — |
| **PV3** — vòng đời & từ chối `--stories` | TC-K33…K36 | — | — | E-K03 |
| **PV3** — chuyển trạng thái bất hợp lệ | TC-K37…K40 | — | — | E-K04 |
| **PV4** — `--archive` có trong quy ước + thứ tự ghi | TC-K11 | U-K14 | — | — |
| **PV4** — hành vi archive & idempotent | TC-K41…K44, K46 | — | — | E-K05 |
| **PV4** — cổng cấu trúc (`[HIGH]`) | TC-K45 | — | — | E-K06 |
| Rủi ro bảo mật — rò rỉ `.spec/` | TC-K15 | U-K17 | — | — |
| Nợ kỹ thuật — không viết cứng số lượng | TC-K16 | U-K18 | — | — |
| Tương thích ngược | TC-K29, K14 | U-K19 | F-K02, F-K03 | E-K08 |
| Rủi ro đồng thời | — | — | — | **— (chưa phủ)** |
| Hiệu năng/context trên backlog lớn | — | — | — | **— (chưa phủ)** |

**Hình dạng kim tự tháp:** **19 Unit → 5 Functional → 8 E2E (thủ công)**.

- ✅ Đáy nặng, đúng dạng — và đáy **dày hơn hẳn** integration trước (19 vs 9) nhờ chuyển từ *"kiểm
  hành vi"* sang *"kiểm tính đầy đủ của chỉ dẫn"* (U-K10…U-K16). Đây là cách rẻ nhất để kéo giá trị
  từ tầng E2E thủ công xuống tầng tự động.
- ⚠️ **Đỉnh dày hơn bình thường (8 E2E)** và **toàn bộ là thủ công**. Đây **không** phải thiết kế
  tồi mà là giới hạn kiến trúc đã ghi ở *Missing Test Coverage*: bộ máy thực thi của PV1/PV3/PV4 là
  agent, không phải hàm. Trung thực về điều này quan trọng hơn việc ép ra một con số đẹp.
- ⚠️ **Hai hàng cuối ma trận không có test nào** (đồng thời, hiệu năng) — đã ghi rõ, không giấu.
- 🔒 **Bốn test bắt buộc kiểm ngược** trước khi tin: U-K03, U-K04, U-K17, và U-K09. Bài học từ
  integration trước: test cũ **xanh giả** cho tới khi kiểm ngược.
