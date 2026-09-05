---
integration: i-20260905132658-kiem-tra-nhat-quan
features: [kiem-tra-nhat-quan, phan-ra-backlog, cai-dat-thu-vien]
feature: kiem-tra-nhat-quan
backlog_items: []
stage: tech
status: approved
open_questions: 0
updated: 2026-09-05
---

# Tóm Tắt Kiến Trúc

**C4 — Context.** Không có runtime server, không có API, không có database. Hai "bộ máy thực thi"
duy nhất: **(1) agent Claude** đọc file markdown chỉ dẫn và thao tác trên `.spec/`; **(2) CLI Node
zero-dependency** (`bin/cli.js` → `src/*`) copy payload vào `.claude/` dự án đích. Vì vậy "kiến
trúc" ở đây = **hợp đồng dữ liệu giữa các lệnh** + **ranh giới quyền ghi file**.

**C4 — Container.** Integration này chạm 3 container:

| Container | Thay đổi | Phần |
|---|---|---|
| `.claude/commands/*.md` (chỉ dẫn agent) | thêm `tn-kiem-tra.md`; 3 lệnh bootstrap bỏ khối nhúng CONVENTION, thêm thủ tục kiểm/nâng cấp phiên bản | PV1, PV2 |
| `.claude/tieu-nhi/CONVENTION.md` (**mới** — seed hợp đồng) | nguồn duy nhất của CONVENTION trong payload | PV2 |
| `src/resolver.js` + `.spec/` (dữ liệu per-project) | `validateSource()` bắt buộc có seed; thêm `backlog-archive.md` | PV2, PV4 |

**Ba phát hiện trọng yếu:**

1. `[CRITICAL]` **PV2 làm mất mốc so sánh của cơ chế kiểm phiên bản quy ước** (CONVENTION phiên bản
   2 so với *"bản nhúng trong lệnh"*, mà PV2 xoá đúng cái đó). Lá chắn ngừng hoạt động **trong im
   lặng** — không có gì đỏ. Xử lý: **ADR-014 + ADR-016** đổi mốc so sánh sang **file seed**, và đây
   là phần *bắt buộc phải làm cùng lúc* với việc xoá khối nhúng, không được tách ra sau.
2. `[HIGH]` **Ranh giới quyền ghi là tài sản kiến trúc quý nhất của hệ này** (`security.md` của
   i-001 đặt Path Traversal ở mức CRITICAL; installer chỉ ghi trong `.claude/` + vùng marker
   `CLAUDE.md`). PV1 read-only **không đụng** ranh giới đó (ADR-015). Ngược lại, luồng nâng cấp
   quy ước **bắt buộc phải nằm ở command**, không được để installer ghi vào `.spec/` (ADR-016).
3. `[HIGH]` **PV4 là thao tác di chuyển dữ liệu giữa hai file, không nguyên tử.** Thứ tự ghi và
   tính idempotent là yêu cầu kiến trúc, không phải chi tiết hiện thực (ADR-019).

# Domain Model

| Domain | Loại | Trách nhiệm |
|---|---|---|
| **Backlog Planning** | Core | Cái gì cần làm, thứ tự nào, story sẵn sàng chưa. Sở hữu `main/backlog.md`, `main/backlog-archive.md` |
| **Integration Delivery** | Core | Một lần thay đổi được đặc tả ra sao. Sở hữu `integration/<id>/**`, `registry.md` |
| **Knowledge Base (main)** | Core | Trạng thái hợp nhất hiện hành. Sở hữu `main/feature/**`, `sad.md`, `feature-index.md` |
| **Convention Contract** | **Supporting** | Hợp đồng dùng chung + **phiên bản** của nó. Sở hữu `.claude/tieu-nhi/CONVENTION.md` (seed) và `.spec/integration/CONVENTION.md` (bản thể hiện) |
| **Consistency Audit** | **Supporting (mới)** | Đối chiếu 3 domain trên, **không sở hữu dữ liệu nào** |
| **Distribution** | Generic | Đóng gói & copy payload (`src/*`) |

- `[HIGH]` **Domain Risk:** *Consistency Audit* là domain **không có dữ liệu riêng** — nó chỉ đọc.
  Đây là lý do kiến trúc (không chỉ là lựa chọn tiện) để `/tn-kiem-tra` read-only: một domain
  không sở hữu dữ liệu mà lại được ghi thì phá vỡ Data Ownership của cả 3 domain kia.
  _(DDD Strategic Design)_
- `[MEDIUM]` *Convention Contract* nay có **hai bản thể** (seed ↔ bản thể hiện) với **quan hệ
  Customer–Supplier**: seed là supplier, bản thể hiện là customer **được phép tuỳ biến**. Quan hệ
  này chỉ đúng khi có **phiên bản** làm hợp đồng — chính vì thế mất mốc so sánh là `[CRITICAL]`.

# Ubiquitous Language

| Khái niệm | Tên hiện tại | Vấn đề (đồng nghĩa/đa nghĩa) | Khuyến nghị |
|---|---|---|---|
| Hợp đồng quy ước (bản phát hành) | *"khối CONVENTION nhúng"* | Sau PV2 **không còn khối nhúng** — mọi tài liệu nói "bản nhúng" thành sai | Gọi là **seed CONVENTION** (`.claude/tieu-nhi/CONVENTION.md`) |
| Hợp đồng quy ước (bản dự án) | `.spec/integration/CONVENTION.md` | Bị gọi lẫn là "CONVENTION" chung | Gọi là **bản thể hiện (instance)** |
| Story bị chặn | `draft` (dùng sai mục đích) | `draft` đang gánh 2 nghĩa: *chưa đủ DoR* và *đủ DoR nhưng chờ ngoài* | Tách hẳn: `draft` vs **`blocked`** |
| Story đã archive | (chưa có) | Dễ bị hiểu là trạng thái thứ 7 | Gọi là **tombstone** — một *biểu diễn*, KHÔNG phải trạng thái |
| Lệch | "bug", "lỗi tài liệu" | Lẫn với defect code | Gọi là **lệch (drift)**; phân biệt **lệch liên kết** vs **lệch nội dung** |

- `[MEDIUM]` **Lệch liên kết** (link drift) vs **lệch nội dung** (content drift) là phân biệt cốt
  lõi của PV1: R1–R8 chỉ phủ loại thứ nhất. Không đặt tên rõ hai loại ⇒ người dùng sẽ tin
  `/tn-kiem-tra` phủ cả hai. _(Ubiquitous Language)_

# Bounded Context

```
        ┌──────────────────────────┐
        │  Convention Contract     │ seed .claude/tieu-nhi/CONVENTION.md
        │  (Supplier)              │──────────┐  (phiên bản = hợp đồng)
        └──────────────────────────┘          │  Customer–Supplier
                                              ▼
   ┌───────────────┐  backlog_items  ┌──────────────────┐
   │   Backlog     │────────────────▶│   Integration    │
   │   Planning    │◀────────────────│    Delivery      │
   └───────────────┘  cột Integration└──────────────────┘
           │                                  │
           │            ┌─────────────────────┘
           ▼            ▼
   ┌──────────────────────────────┐        ┌──────────────────────┐
   │   Knowledge Base (main/)     │◀───────│  Consistency Audit   │
   └──────────────────────────────┘  READ  │  (/tn-kiem-tra)      │
                                     ONLY  └──────────────────────┘
```

- **Consistency Audit → mọi context: quan hệ CHỈ-ĐỌC (Conformist thuần đọc).** Không có mũi tên ghi
  nào đi ra từ nó. Đây là bất biến kiến trúc, không phải tuỳ chọn hiện thực.
- `[MEDIUM]` **Context Coupling Risk:** *Consistency Audit* đọc **cấu trúc bên trong** của 3 context
  khác (định dạng bảng story, cột registry). Đổi định dạng bảng ⇒ gãy luật R1–R8 mà không ai báo.
  Giảm nhẹ: luật viết theo **khoá logic** (ID story, `<id>`, `<slug>`), không theo vị trí cột.
- `[LOW]` Không có ACL giữa các context — chấp nhận được vì tất cả cùng một repo, một người dùng.

# Aggregate Design

| Aggregate Root | Entity / VO | Ranh giới giao dịch |
|---|---|---|
| **Backlog** (`main/backlog.md`) | Epic · Feature · **Story** (entity duy nhất có vòng đời) · Nhật ký (VO) | Một lần ghi = một file |
| **BacklogArchive** (`main/backlog-archive.md`) — **mới** | Story đã đóng (entity, bất biến sau khi vào) | Một lần ghi = một file |
| **Integration** (`integration/<id>/`) | frd/tech/security/test/plan/report (entity) · frontmatter (VO) | Bất biến sau `approved` |
| **ConventionContract** | Phiên bản (VO) · Nội dung (VO) | Ghi cả file hoặc không |

- `[HIGH]` **Transaction xuyên aggregate — PV4.** `--archive` sửa **Backlog** *và* **BacklogArchive**
  trong một thao tác nghiệp vụ, nhưng hai aggregate = hai file = **không có giao dịch chung**.
  Đây là bài toán *saga không có compensating transaction tự động*. Xử lý bắt buộc theo **ADR-019**
  (thứ tự ghi + idempotent + luật R7/R8 làm phát hiện hậu kiểm). _(DDD Tactical Design)_
- `[MEDIUM]` **Story rời khỏi aggregate Backlog nhưng vẫn phải truy được từ đó** ⇒ tombstone chính
  là **con trỏ** giữ tính toàn vẹn tham chiếu. Không có tombstone thì Backlog mất khả năng trả lời
  "story này đi đâu".
- `[LOW]` `Story.trạng thái` là VO nhưng nay mang **hai thông tin** khi `blocked` (trạng thái + lý
  do). Chấp nhận có chủ đích — xem ADR-018.

# Domain Events

| Command | Event | Policy | Vấn đề |
|---|---|---|---|
| `/tn-backlog` đặt chặn | `StoryBlocked(id, lý do, yếu tố chờ)` | ghi nhật ký mục 10; `--stories` từ chối story này | Không phát hiện |
| `/tn-backlog` gỡ chặn | `StoryUnblocked(id)` | về `ready`; ghi nhật ký | Không phát hiện |
| `/tn-backlog --archive` | `StoryArchived(id, <id>)` | ghi archive → ghi tombstone → nhật ký **cả hai** file | `[HIGH]` **không nguyên tử** — xem ADR-019 |
| `/tn-kiem-tra` | *(không phát event)* | — | Đúng thiết kế: read-only |
| Lệnh bootstrap phát hiện seed mới hơn | `ConventionOutdated(v_dự_án, v_seed)` | **DỪNG** + in diff + gợi ý `--nang-cap-quy-uoc` | `[HIGH]` trước ADR-016 thì event này **không bao giờ phát được** vì mất mốc so sánh |

- `[MEDIUM]` **Missing event:** không có `ConventionUpgraded` ghi vào `live-spec.md` ⇒ nâng cấp quy
  ước không để lại dấu trong nhật ký as-built. ADR-016 yêu cầu ghi.
- **Circular:** Không phát hiện.

# Event Storming

```
[Người dùng] --/tn-backlog--> (StoryBlocked) --policy--> backlog.md mục 6 + nhật ký mục 10
                                              --policy--> /tn-yeu-cau TỪ CHỐI story đó
[Người dùng] --/tn-backlog --archive--> (StoryArchived) --1--> backlog-archive.md (ghi TRƯỚC)
                                                       --2--> tombstone trong backlog.md
                                                       --3--> nhật ký CẢ HAI file
[Người dùng] --/tn-kiem-tra--> (không có event) --> Read Model: BẢNG LỆCH in ra stdout
[Lệnh bootstrap] --đọc 2 phiên bản--> (ConventionOutdated) --policy--> DỪNG + in diff
```

- `[MEDIUM]` **Event Gap:** giữa bước 1 và 2 của `StoryArchived` có **cửa sổ mất nhất quán**. Không
  có event bù trừ; phát hiện hậu kiểm bằng R7/R8, khôi phục bằng chạy lại (idempotent).
- `[LOW]` **Read Model** của `/tn-kiem-tra` là **phù du** (chỉ ra stdout, không lưu) ⇒ không truy
  vấn lại được. Hệ quả có chủ đích của read-only.

# Data Ownership Matrix

| Data Item | Owner (ghi) | Master | Consumer (đọc) | Quyền sửa | Vấn đề |
|---|---|---|---|---|---|
| `backlog.md` — story `draft↔ready`, `dropped`, giải cứu | `/tn-backlog` | `main/backlog.md` | mọi lệnh | duy nhất | Không phát hiện |
| `backlog.md` — **`ready ⇄ blocked`** (mới) | **`/tn-backlog`** | `main/backlog.md` | `/tn-yeu-cau`, `/tn-kiem-tra` | duy nhất | Không phát hiện — cùng chủ với draft↔ready |
| `backlog.md` — `ready → in-integration` | `/tn-yeu-cau` | `main/backlog.md` | — | duy nhất | Không phát hiện |
| `backlog.md` — `in-integration → done` | `/tn-bao-cao` | `main/backlog.md` | — | duy nhất | Không phát hiện |
| **`backlog-archive.md`** (mới) | **`/tn-backlog --archive`** | `main/backlog-archive.md` | `/tn-kiem-tra` | duy nhất | Không phát hiện |
| **Tombstone** trong `backlog.md` (mới) | **`/tn-backlog --archive`** | `main/backlog.md` | `/tn-kiem-tra` | duy nhất | `[MEDIUM]` một lệnh ghi **hai** file trong một thao tác — xem ADR-019 |
| **Seed CONVENTION** `.claude/tieu-nhi/CONVENTION.md` | **repo tieu-nhi** (dev) | repo | installer copy | chỉ dev repo | Không phát hiện |
| **Bản thể hiện** `.spec/integration/CONVENTION.md` | **dự án đích** (được tuỳ biến) | dự án đích | mọi lệnh | 3 lệnh bootstrap, **chỉ khi có `--nang-cap-quy-uoc`** | `[HIGH]` nếu để installer ghi ⇒ phá ranh giới `.claude/` — **cấm**, xem ADR-016 |
| Báo cáo lệch của `/tn-kiem-tra` | **không ai** (phù du) | — | người dùng | — | Không phát hiện — read-only |

- `[CRITICAL]` **Không được để `src/*` (installer) ghi vào `.spec/`.** `security.md` của i-001 đặt
  ranh giới ghi ở `.claude/` + vùng marker `CLAUDE.md` là biện pháp giảm nhẹ Path Traversal mức
  CRITICAL. Nâng cấp quy ước **phải** do command thực hiện. _(STRIDE — Elevation of Privilege)_

# Source Of Truth Matrix

| Data Item | Ứng viên nguồn | **Source of Truth** | Quy tắc khi conflict |
|---|---|---|---|
| Nội dung quy ước (bản phát hành) | seed `.claude/` · 3 khối nhúng · `.spec/` của repo | **seed `.claude/tieu-nhi/CONVENTION.md`** | Khối nhúng bị **xoá hẳn**; test đối chiếu seed ↔ `.spec/` của repo |
| Nội dung quy ước (trong một dự án) | seed · bản thể hiện | **bản thể hiện của dự án** (được tuỳ biến) | Seed mới hơn ⇒ **DỪNG + in diff**, KHÔNG ghi đè im lặng |
| Phiên bản quy ước | dòng "Phiên bản quy ước: N" ở cả hai bản | **so hai dòng đó với nhau** | seed > dự án ⇒ outdated; dự án > seed ⇒ cảnh báo "toolkit cũ hơn dự án" |
| Trạng thái story | `backlog.md` · `backlog-archive.md` | **hợp của hai file** (story chỉ ở đúng một bên) | Có ở cả hai ⇒ luật **R8** `[HIGH]` |
| Liên kết story ↔ `<id>` | cột `Integration` · `registry.md` · `backlog_items` trong `frd.md` | **cột `Integration`** (CONVENTION mục 8) | Lệch ⇒ luật **R2/R3** |
| Số lượng command/skill | README · test · `discoverOwnedFiles()` | **`discoverOwnedFiles()`** | Mọi con số viết cứng đều sai — không viết vào tài liệu |

- `[HIGH]` **Đảo Source of Truth là bản chất của PV2.** Trước: 3 khối nhúng đồng hạng, bản chuẩn là
  `.spec/` của repo, test canh 4 bản. Sau: **seed là duy nhất**; test đổi vai thành (a) seed ↔
  `.spec/` của repo, (b) **chặn tái xuất hiện khối nhúng**. Thiếu (b) ⇒ test tự pass rỗng
  (0 embedder) và **mất lưới an toàn** — đúng cạm bẫy đã ghi trong `frd.md`.

# Historical Data Analysis

| Loại | Nơi lưu | Ảnh hưởng |
|---|---|---|
| Current | `main/**`, `backlog.md` | Trạng thái hiện hành |
| Historical | `integration/<id>/**` (**bất biến**) | Delta lịch sử, không sửa |
| **Archived (mới)** | `main/backlog-archive.md` | Story đã đóng — vẫn phải đọc được để `/tn-kiem-tra` không báo dương tính giả |
| Audit | `live-spec.md`, nhật ký mục 10, `registry.md` | Ai/khi nào/vì sao |

- `[HIGH]` **`/tn-kiem-tra` bắt buộc phải nạp `backlog-archive.md`** cùng `backlog.md`. Bỏ sót ⇒
  **dương tính giả hàng loạt** ngay sau lần archive đầu tiên, và người dùng sẽ mất niềm tin vào
  lệnh — hỏng chính mục tiêu của PV1.
- `[MEDIUM]` Story trong archive là **bất biến** (giống delta `<id>`). Không có luồng sửa ngược;
  phục hồi là đề xuất tương lai, ngoài phạm vi.

# Data Lifecycle Analysis

```
Story:  draft ──▶ ready ──▶ in-integration ──▶ done ──▶ [tombstone + archive]
          ▲        ▲ ▼           │                          (thủ công, --archive)
          └────────┘ blocked     └──▶ ready (giải cứu, BUG-006)
        mọi trạng thái (trừ done) ──▶ dropped ──▶ [tombstone + archive]
```

- **Retention:** không xoá gì. `dropped` giữ dòng + lý do; archive giữ nguyên nội dung.
- **Archiving:** **thủ công**, `/tn-backlog --archive`, có xác nhận (ADR-019).
- **Purging:** **không có** — có chủ đích.
- `[MEDIUM]` **`backlog-archive.md` không có vòng đời tiếp theo** ⇒ chỉ hoãn vấn đề phình file.
  Nợ có chủ đích, ghi ở *Technical Debt*.
- `[LOW]` `done → dropped` bị cấm trong ma trận chuyển; story đã `done` là chung cuộc.

# Architecture Pattern Review

| Hạng mục | Hiện tại | Đề xuất | Nhận xét |
|---|---|---|---|
| Nội dung dùng chung | **nhân bản nguyên văn 4 chỗ** + test canh | **Single Source + tham chiếu** (seed) | `[HIGH]` mẫu hiện tại là *Shotgun Surgery*; test chỉ **phát hiện**, không **ngăn** |
| Kiểm nhất quán | không có | **Read-only Checker / Linter** riêng biệt | `[MEDIUM]` đúng mẫu; tách hẳn khỏi lệnh ghi |
| Di chuyển dữ liệu 2 file | không có | **Write-ahead + Idempotent replay** | `[HIGH]` bắt buộc, không có giao dịch |
| Trạng thái story | máy trạng thái 5 trạng thái | 6 trạng thái + **ma trận chuyển tường minh** | `[MEDIUM]` mô tả tuyến tính không đủ diễn đạt |

- `[MEDIUM]` **Under-engineering có chủ đích:** không dùng JSON/YAML cho backlog (dễ parse hơn
  nhiều) vì tài liệu phải **người đọc được** — đó là mục tiêu số một của cả dự án. Chấp nhận chi
  phí: luật R1–R8 phải đọc hiểu markdown thay vì query.
- `[LOW]` **Không over-engineer:** không thêm khoá file, không thêm DB, không thêm CI hook. Quy mô
  hiện tại không biện minh được.

# API Review

**Không áp dụng** — không có API mạng. "Bề mặt API" duy nhất là **giao diện dòng lệnh của agent**:

| Lệnh | Tham số | Idempotency | Ghi chú |
|---|---|---|---|
| `/tn-kiem-tra` | *(không)* | ✅ tuyệt đối (read-only) | `[LOW]` đề xuất tương lai: `--muc <HIGH\|MEDIUM\|LOW>` |
| `/tn-backlog --archive` | *(không)* | ✅ **bắt buộc** (ADR-019) | Chạy lại phải nhận ra việc đã làm |
| `/tn-khoi-tao\|/tn-yeu-cau\|/tn-backlog --nang-cap-quy-uoc` | *(không)* | ✅ (đã cùng phiên bản ⇒ no-op) | ADR-016 |
| `/tn-yeu-cau --stories` | danh sách story ID | ✅ | `[MEDIUM]` thông báo lỗi phải phân biệt **4 ca** — xem *Recommendations* |

- `[MEDIUM]` **Naming:** cờ tiếng Việt không dấu (`--nang-cap-quy-uoc`) nhất quán với `--stories`
  (tiếng Anh) là **không đồng nhất**. Chấp nhận: `--stories` đã phát hành, đổi là breaking change.

# Integration Review

| Hệ ngoài | Retry | Timeout | Fallback | Circuit Breaker | Rủi ro |
|---|---|---|---|---|---|
| **Không có** — zero-dependency, không gọi mạng, không gọi shell | — | — | — | — | Không phát hiện |
| (gián tiếp) `npx github:` lúc **cài**, không phải lúc chạy lệnh | do npm/npx lo | do npm/npx lo | pin `#<commit>` | — | `[LOW]` kế thừa i-001, không đổi |

# Integration Failure Analysis

| Kịch bản lỗi | Hệ thống còn chạy? | Mất dữ liệu? | Xử lý mong đợi |
|---|---|---|---|
| `.claude/tieu-nhi/CONVENTION.md` **thiếu trong payload** | ❌ bootstrap hỏng | Không mất, nhưng `.spec/` sinh ra **không có hợp đồng** | `[CRITICAL]` `validateSource()` **ném lỗi** khi đóng gói/cài; test chặn ở CI |
| Seed **tồn tại nhưng rỗng / sai tiêu đề** | ❌ hỏng âm thầm | Không | `[HIGH]` `validateSource()` kiểm **nội dung tối thiểu**: không rỗng + có dòng tiêu đề + **có dòng phiên bản** |
| `.claude/` dự án đích bị xoá một phần, mất seed | ❌ lệnh không bootstrap được | Không | `[HIGH]` lệnh **báo rõ** "cài lại bằng `npx`", **không** im lặng bỏ qua bootstrap |
| Seed phiên bản **cũ hơn** bản thể hiện dự án | ⚠️ chạy được | Không | `[MEDIUM]` cảnh báo "toolkit cũ hơn dự án", **không** hạ cấp |
| `--archive` bị ngắt sau khi ghi archive, trước tombstone | ⚠️ nhất quán tạm thời sai | **Không** (archive đã có) | `[HIGH]` chạy lại: thấy ID đã trong archive ⇒ **chỉ ghi nốt tombstone** (ADR-019) |
| `--archive` bị ngắt **trước** khi ghi archive | ✅ | Không | Không có gì thay đổi — an toàn nhờ thứ tự ghi |
| `backlog.md` hỏng cấu trúc | ✅ nhưng `--archive` **từ chối chạy** | Không | `[HIGH]` ADR-020 định nghĩa mức kiểm |
| `/tn-kiem-tra` chạy song song với lệnh ghi | ✅ | Không | `[MEDIUM]` có thể báo lệch giả; chạy lại là đủ |

# Multi Tenant Review

**Không áp dụng** — công cụ chạy cục bộ, một người dùng, một repo. Không có tenant, không có công
ty/chi nhánh, không có phân tách dữ liệu.

- `[LOW]` "Ranh giới" gần nhất với tenant isolation là **dự án đích**: installer bị *jail* trong
  `realpath(target)` (`src/paths.js`). Integration này **không nới** ranh giới đó — đây là kết quả
  trực tiếp của ADR-015 (read-only) và ADR-016 (không cho installer ghi `.spec/`).

# Authentication Review

**Không áp dụng** — không có đăng nhập, không JWT, không SSO. Danh tính = người dùng OS đang chạy
lệnh.

# Authorization Review

**Không áp dụng** — không có RBAC/ABAC. Uỷ quyền duy nhất là **quyền ghi file của OS**.

- `[MEDIUM]` Thứ thay thế cho authorization trong hệ này là **Data Ownership Matrix** ở trên: mỗi ô
  dữ liệu có **đúng một lệnh** được ghi. Vi phạm ma trận đó chính là "privilege escalation" phiên
  bản tài liệu. PV1 read-only là cách giữ ma trận sạch.

# Permission Scope Matrix

| "Permission" | Scope | Boundary | Vấn đề |
|---|---|---|---|
| Installer ghi file | `.claude/**` + vùng marker `CLAUDE.md` | `realpath(target)`, không follow symlink | Không phát hiện — **không nới** trong integration này |
| `/tn-kiem-tra` ghi file | **KHÔNG CÓ** | — | Không phát hiện (ADR-015) |
| `/tn-backlog` ghi file | `main/backlog.md`, `main/backlog-archive.md`, `main/feature-index.md`, `live-spec.md` | trong `.spec/` | `[MEDIUM]` nay ghi **2** file backlog trong 1 thao tác — ADR-019 |
| Lệnh bootstrap ghi `CONVENTION.md` | `.spec/integration/CONVENTION.md` | **chỉ khi chưa có**, hoặc **có `--nang-cap-quy-uoc`** | `[HIGH]` không có cờ ⇒ **cấm ghi đè** (bản thể hiện có thể đã tuỳ biến) |

# Security Threat Model

| STRIDE | Threat cụ thể | Tài sản bị đe dọa | Biện pháp | Mức |
|---|---|---|---|---|
| **Tampering** | Sửa seed CONVENTION ⇒ đổi **chỉ dẫn cho AI** ở mọi dự án cài về; diff nhỏ, dễ lọt review hơn khi nằm trong command | Hợp đồng quy ước của mọi dự án | Test đối chiếu seed ↔ `.spec/`; README khuyến nghị **pin `#<commit>`**; review diff khi cập nhật | `[MEDIUM]` |
| **Tampering** | `--nang-cap-quy-uoc` ghi đè bản thể hiện đã tuỳ biến | Quy ước riêng của dự án | **Backup bắt buộc** `CONVENTION.md.bak-<ts>` + in diff **trước** khi áp dụng + chỉ chạy khi người dùng gõ cờ | `[HIGH]` |
| **Elevation of Privilege** | Mở rộng quyền ghi của installer sang `.spec/` để "tiện nâng cấp" | Toàn bộ `.spec/` dự án đích | **CẤM** theo ADR-016; giữ jail `.claude/` | `[CRITICAL]` |
| **Information Disclosure** | `/tn-kiem-tra` in `backlog.md` (KPI, mục tiêu kinh doanh chưa công bố) ra stdout/log | Dữ liệu kinh doanh | Không phải lỗ hổng kỹ thuật; cảnh báo khi chia sẻ log; `.spec/` đã bị chặn khỏi payload (test) | `[LOW]` |
| **Repudiation** | `/tn-kiem-tra` không để lại dấu vết đã chạy | Truy vết | Chấp nhận có chủ đích (read-only) | `[MEDIUM]` |
| **Denial of Service** | Backlog rất lớn ⇒ `/tn-kiem-tra` ngốn context | Phiên làm việc | Đề xuất `--muc` để lọc; archive giảm tải | `[MEDIUM]` |
| **Spoofing** | Không áp dụng — không có danh tính | — | — | — |

# Performance Risks

- `[MEDIUM]` `/tn-kiem-tra` đọc **toàn bộ** `main/feature/*/` + backlog + archive + registry ⇒ chi
  phí **tuyến tính** theo quy mô. Không có index, không có cache. Với vài trăm story + vài chục
  feature, lệnh có thể tốn context **hơn cả lệnh sinh ra dữ liệu**.
- `[LOW]` `--archive` đọc/ghi 2 file toàn bộ mỗi lần — không đáng kể ở quy mô hiện tại.
- `[LOW]` `discoverOwnedFiles()` thêm 1 file vào cây duyệt — không đáng kể.

# Scalability Risks

| Quy mô | Cái gì hỏng trước |
|---|---|
| 10 story | Không gì |
| 100 story | `backlog.md` bắt đầu tốn context ở **mọi** lệnh (không chỉ `/tn-kiem-tra`) |
| 1.000 story | `[MEDIUM]` `--archive` là biện pháp duy nhất, nhưng `backlog-archive.md` phình theo ⇒ **chỉ hoãn** |
| 10.000 story | `[HIGH]` mô hình một-file sụp; cần tách theo epic/năm — **ngoài phạm vi**, ghi làm nợ |
| 50 feature | `[MEDIUM]` `/tn-kiem-tra` đọc mọi `main/feature/*/` ⇒ nên có chế độ lọc |

- `[HIGH]` **Điểm gãy đầu tiên khi tăng 100 lần: `backlog.md` là file đơn, không phân trang, mọi
  lệnh đều phải đọc.** Archive không giải quyết gốc — nó chuyển vấn đề sang file thứ hai.

# Observability Gaps

- `[MEDIUM]` **Không biết `/tn-kiem-tra` lần cuối chạy khi nào, ra kết quả gì** — read-only nên
  không có nơi ghi. Nếu sau này muốn theo dõi xu hướng lệch thì phải đổi quyết định read-only.
- `[MEDIUM]` **Nâng cấp quy ước không có dấu vết mặc định** ⇒ ADR-016 **bắt buộc** append
  `live-spec.md` khi áp dụng.
- `[MEDIUM]` `--archive` phải ghi nhật ký **cả hai** file; chỉ ghi một đầu ⇒ mở file kia ra không
  biết dòng đó từ đâu tới.
- `[LOW]` Không có metric/alert — không phù hợp với loại công cụ này.

# Technical Debt Risks

- `[HIGH]` **`backlog-archive.md` không có vòng đời tiếp theo** — PV4 hoãn chứ không giải quyết
  việc phình file. Nợ **có chủ đích**, phải ghi vào backlog.
- `[MEDIUM]` **Thủ tục bootstrap/kiểm phiên bản vẫn lặp ở 3 command** (dù nội dung CONVENTION đã
  một nguồn). Đây là **phần còn lại** của cùng loại nợ mà PV2 trả — chỉ còn ~5 dòng/lệnh thay vì
  ~90 dòng. Chấp nhận; nếu phình lại thì trích tiếp thành `.claude/tieu-nhi/bootstrap.md`.
- `[MEDIUM]` **R1–R8 là danh sách cứng trong markdown**, không mở rộng theo dự án được.
- `[MEDIUM]` **ADR bị trùng số giữa các feature** — `cai-dat-thu-vien` dùng ADR-001…010,
  `phan-ra-backlog` dùng ADR-008…013 ⇒ **ADR-008/009/010 mang hai nghĩa khác nhau** tuỳ feature.
  Integration này tiếp tục **đánh số toàn cục từ ADR-014** để không làm nặng thêm; việc đổi sang
  `ADR-<yyyyMMddHHmmss>` như template skill đề xuất là **nợ để lại**.
- `[LOW]` `README.md` viết cứng số command/skill — vi phạm rule đã rút; phải diễn đạt lại **không
  phụ thuộc con số**.

# ADR Recommendations

| ID | Decision | Reason | Alternative | Trade-Off | Consequence |
|----|----------|--------|-------------|-----------|-------------|
| **ADR-014** | **Seed CONVENTION đặt tại `.claude/tieu-nhi/CONVENTION.md`** — nguồn duy nhất; 3 khối nhúng bị **xoá hẳn** | Dưới `.claude/` ⇒ `discoverOwnedFiles()` tự nhặt (ADR-007), **không sửa** logic phân phối; **ngoài** `commands/` và `skills/` ⇒ không bị hiểu nhầm là lệnh và **không** làm `validateSource()` đếm nhầm skill dir thiếu `SKILL.md` | `.claude/skills/_shared/` (⇒ vỡ `validateSource`) · `.claude/commands/_convention.md` (⇒ thành slash-command rác) · `assets/` (⇒ **không** được copy sang dự án đích) | Thêm một thư mục mới trong payload | Bản sao nguyên văn trong payload **4 → 1**; sửa quy ước = sửa 1 chỗ |
| **ADR-015** | **`/tn-kiem-tra` read-only tuyệt đối**, không ghi, **không làm gate** | *Consistency Audit* không sở hữu dữ liệu nào ⇒ cho ghi là phá Data Ownership của 3 domain kia; không làm gate ⇒ giữ tương thích ngược | `--sua` tự vá · gọi từ `/tn-code` như gate cứng | Người dùng phải tự chạy lệnh khắc phục | Rủi ro dữ liệu của PV1 = **0**; bước kiểm tra là tuỳ chọn |
| **ADR-016** | **Mốc so sánh phiên bản đổi sang seed; luồng nâng cấp là cờ `--nang-cap-quy-uoc` trên 3 lệnh bootstrap** (backup → in diff → ghi → append `live-spec.md`) | PV2 xoá "bản nhúng trong lệnh" ⇒ mốc cũ biến mất; installer **không được** ghi `.spec/` (ranh giới CRITICAL của i-001) | Để installer ghi `.spec/` (**cấm**) · lệnh riêng `/tn-quy-uoc` (thêm bề mặt) · bỏ kiểm phiên bản (mất lá chắn) | Cờ lặp ở 3 lệnh | Lá chắn phiên bản **tiếp tục hoạt động**; dự án tuỳ biến không bị ghi đè im lặng |
| **ADR-017** | **`validateSource()` bắt buộc có seed và kiểm nội dung tối thiểu** (không rỗng · có tiêu đề · **có dòng phiên bản**) | Thiếu/rỗng seed ⇒ dự án đích sinh `.spec/` **không hợp đồng**, hỏng **âm thầm** | Chỉ kiểm tồn tại · không kiểm gì | Thêm vài dòng vào resolver | Hỏng đóng gói bị bắt **lúc cài**, không phải lúc dùng |
| **ADR-018** | **`blocked` là trạng thái thật, cặp đóng `ready ⇄ blocked`; lý do ghi NGAY TRONG ô trạng thái**: `blocked — <yếu tố chờ>` | Tách `blocked` khỏi `draft` (hai nghĩa khác hẳn nhau); nhét lý do vào cùng ô ⇒ **không phải nới bảng story thêm cột thứ 10** cho một trạng thái hiếm | Cột "Chặn bởi" riêng (bảng phình cho mọi dòng) · chỉ là nhãn, không phải trạng thái (không chặn được `--stories`) | Ô trạng thái mang 2 thông tin | R6 kiểm được bằng "có `—` + văn bản không rỗng"; `--stories` từ chối được |
| **ADR-019** | **`--archive`: write-ahead + idempotent replay.** Thứ tự **bắt buộc**: (1) ghi `backlog-archive.md`, (2) thay dòng story bằng **tombstone**, (3) nhật ký **cả hai** file. Chạy lại: ID đã có trong archive ⇒ **bỏ qua bước 1**, chỉ ghi nốt tombstone | Hai file = hai aggregate = **không có giao dịch**. Ghi archive trước ⇒ ngắt giữa chừng **không mất dữ liệu**, chỉ dư | Ghi tombstone trước (⇒ **mất story** nếu ngắt) · ghi song song · file tạm + rename hai file | Có cửa sổ "dư ở archive, chưa có tombstone" | Mất dữ liệu = **không thể**; trạng thái dư được R7/R8 phát hiện và tự lành khi chạy lại |
| **ADR-020** | **Cổng cấu trúc trước khi `--archive` được ghi:** đủ heading `# 1.`…`# 10.` · mỗi bảng story ở mục 6 có **đủ và đúng thứ tự** bộ cột chuẩn · mỗi dòng story có số ô khớp header. Sai ⇒ **TỪ CHỐI ghi** | `--archive` là thao tác **ghi**; cắt dán trên cấu trúc hỏng là **mất dữ liệu thật**, không còn là "đọc sai" (đây là lý do mục này được nâng `[MEDIUM]`→`[HIGH]`) | Parse chặt bằng thư viện markdown (phá zero-dependency) · không kiểm (rủi ro mất dữ liệu) | Kiểm nông, có thể lọt lỗi tinh vi | Chặn được ca hỏng thực tế (thiếu mục, lệch cột) với chi phí gần bằng 0 |
| **ADR-021** | **Test đổi vai:** (a) seed ↔ `.spec/integration/CONVENTION.md` của repo phải khớp; (b) **KHÔNG command nào được chứa khối CONVENTION nhúng** | Test cũ đếm embedder ≥ 3; sau PV2 số embedder = 0 ⇒ **test tự pass rỗng** và lưới an toàn biến mất mà không ai biết | Giữ nguyên test cũ (pass giả) · xoá test (mất lưới) | Phải viết lại test | Lưới an toàn **đảo chiều đúng hướng**: trước canh "4 bản khớp nhau", nay canh "chỉ được có 1 bản" |

# Quality Attribute Assessment

| Thuộc tính (ISO 25010) | Đánh giá | Kịch bản chất lượng | Mức rủi ro |
|---|---|---|---|
| **Maintainability** | **Cải thiện mạnh** | Sửa 1 dòng quy ước: trước phải sửa 4 chỗ + chạy test; sau sửa 1 chỗ | `[LOW]` |
| **Reliability** | Cải thiện | `--archive` ngắt giữa chừng ⇒ chạy lại tự lành (ADR-019) | `[MEDIUM]` |
| **Security** | **Giữ nguyên** (không nới ranh giới ghi) | Installer vẫn jail trong `.claude/`; PV1 không ghi gì | `[LOW]` |
| **Testability** | Cải thiện | Có seed là file thật ⇒ so sánh 1:1 thay vì bóc khối trong markdown | `[LOW]` |
| **Scalability** | **Chưa giải quyết** | 1.000+ story: mô hình một-file vẫn sụp | `[HIGH]` |
| **Observability** | Hở nhẹ | Không biết lần cuối kiểm nhất quán khi nào | `[MEDIUM]` |
| **Compatibility** | **Tốt** | Bước kiểm tra tuỳ chọn; `--archive`/`blocked` không bắt buộc; nhánh `--stories` cũ nguyên vẹn | `[LOW]` |
| **Operability** | Cải thiện | Có lệnh trả lời được "tài liệu của tôi còn nhất quán không?" | `[LOW]` |
| **Performance** | Giảm nhẹ | `/tn-kiem-tra` tốn context tuyến tính | `[MEDIUM]` |
| **Availability** | Không áp dụng | Không có dịch vụ chạy liên tục | — |

# Open Questions

Không còn câu hỏi **chặn** — `open_questions: 0`.

Hai lỗ hổng `[HIGH]` mà `frd.md` giao cho bước thiết kế đã được đóng: bộ luật R1–R8 (chốt ở
`main/feature/kiem-tra-nhat-quan/frd.md`, thi hành theo ADR-015) và cổng cấu trúc trước `--archive`
(**ADR-020**). Lỗ hổng `[HIGH]` phát sinh trong bước 1 cũng đã đóng: mốc so sánh phiên bản và luồng
nâng cấp (**ADR-016**).

Ghi nhận **không chặn** (đưa vào backlog, không làm ở integration này):
1. Tách `backlog.md`/`backlog-archive.md` theo epic/năm khi vượt ~1.000 story.
2. Chuyển ADR sang `ADR-<yyyyMMddHHmmss>` để hết trùng số giữa các feature.
3. Mở rộng `/tn-kiem-tra` sang **lệch nội dung** (định dạng ID, thuật ngữ) — hiện chỉ phủ **lệch
   liên kết**.

# Architecture Recommendations

- `[1 — Source of Truth]` **ADR-014 + ADR-021 phải làm cùng một lúc.** Xoá khối nhúng mà chưa đổi
  test ⇒ test pass rỗng, mất lưới an toàn. Đây là cặp không tách rời.
- `[2 — Ownership/Permission Scope]` **ADR-016: tuyệt đối không nới quyền ghi của installer sang
  `.spec/`.** Nâng cấp quy ước là việc của command. Ranh giới `.claude/` là biện pháp giảm nhẹ
  Path Traversal mức CRITICAL của i-001.
- `[3 — Data Lifecycle]` **ADR-019: ghi archive TRƯỚC, tombstone SAU, và phải idempotent.** Thứ tự
  này là ranh giới giữa "dư dữ liệu, tự lành" và "mất dữ liệu, không cứu được".
- `[4 — Boundary]` **ADR-015: giữ `/tn-kiem-tra` read-only.** Không thêm `--sua`, không làm gate.
- `[5 — Safety]` **ADR-020: cổng cấu trúc trước mọi thao tác ghi vào `backlog.md`.**
- `[6 — Integration Failure]` **ADR-017: `validateSource()` phải ném lỗi khi seed thiếu/rỗng/không
  có dòng phiên bản** — bắt lỗi lúc cài, không để hỏng âm thầm lúc dùng.
- `[7 — Ubiquitous Language]` Thông báo lỗi `--stories` phải phân biệt **4 ca**: sai định dạng /
  không tồn tại / `draft` (thiếu DoR) / **`blocked`** (in kèm yếu tố chờ). Gộp 4 ca thành một câu
  là bug trải nghiệm đã ghi trong `frd.md`.
- `[8 — Tech Debt]` `README.md` diễn đạt lại **không phụ thuộc con số** command/skill.
- `[9 — Scalability]` Ghi nhận điểm gãy 1.000+ story vào backlog; **không** giải quyết ở integration
  này (over-engineering ở quy mô hiện tại).
