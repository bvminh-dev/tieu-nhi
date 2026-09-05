---
integration: i-20260905133554-chay-tu-dong
feature: chay-tu-dong
backlog_items: []
stage: tech
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905133554-chay-tu-dong` — tạo mới từ delta (CONVENTION mục 5.1).

# Tóm Tắt Kiến Trúc

**C4 — Context.** Người dùng gõ **một** lệnh `/tn-tu-dong E-a,E-b`. Bên trong Claude Code, một
**Orchestrator** (agent chính) đọc `main/backlog.md`, dựng hàng đợi, rồi lần lượt giao từng bước
pipeline cho một **Worker** (sub-agent). Worker ghi tài liệu/code vào `.spec/` và cây mã nguồn;
Orchestrator ghi **sổ chạy** vào `.spec/auto/` và tạo commit checkpoint. Không có tiến trình nền,
không có dịch vụ, không có mạng.

**C4 — Container.** Ba "container" đều là **nội dung chỉ dẫn markdown**, giống `phan-ra-backlog`
và `kiem-tra-nhat-quan` — **không có code chạy được**:

| Container | Vai | Ghi ở đâu |
|---|---|---|
| `.claude/commands/tn-tu-dong.md` | điểm vào, tham số, tiền kiểm, gọi skill | — |
| `.claude/skills/chay-tu-dong/` | luật điều phối: hàng đợi · hợp đồng bước · cổng xác minh · ngân sách · cách ly · sổ chạy | — |
| `.spec/auto/run-<ts>.md` | **trạng thái bền vững** của run | Orchestrator (chủ sở hữu duy nhất) |

**Phát hiện trọng yếu — cũng là tư tưởng chủ đạo của thiết kế:**

- `[CRITICAL]` **Ngữ cảnh agent KHÔNG phải trạng thái bền vững.** Một run có thể kéo dài qua nhiều
  giờ, bị nén ngữ cảnh, bị đứt phiên. Mọi thứ cần sống sót phải nằm **trên đĩa**, dạng có thể đọc
  lại được bằng máy. Đây là khác biệt lớn nhất giữa "AI chạy demo" và "AI auto-run production":
  demo giữ trạng thái trong đầu, production giữ trong **write-ahead log**.
- `[CRITICAL]` **Không tin lời agent, chỉ tin file trên đĩa.** Mỗi bước có **cổng thoát kiểm bằng
  máy** (grep frontmatter, kiểm dòng registry). Worker nói "xong" mà cổng không qua ⇒ bước **thất
  bại**, không phải "xong".
- `[HIGH]` **Autonomous Delivery không sở hữu dữ liệu của ai.** Nó điều phối các lệnh chủ sở hữu
  chứ không tự ghi vào `backlog.md`/`registry.md`/`main/`. Đây là áp dụng trực tiếp nguyên tắc đã
  có trong `sad.md`: *domain không sở hữu dữ liệu thì không được quyền ghi*.

# Domain Model

| Domain | Loại | Trách nhiệm |
|---|---|---|
| **Backlog Planning** | Supporting (đã có) | `main/backlog.md` — cái gì cần làm, thứ tự nào |
| **Integration Delivery** | **Core** (đã có) | `integration/<id>/` — một lần thay đổi được đặc tả và thực thi ra sao |
| **Consistency Audit** | Supporting (đã có) | `/tn-kiem-tra` — read-only |
| **Autonomous Delivery** | **Supporting (MỚI)** | *thứ tự và độ bền của việc chạy* — hàng đợi, checkpoint, ngân sách, cách ly, sổ quyết định |

`[HIGH]` **Domain Risk — cám dỗ để Autonomous Delivery "tiện tay" ghi thẳng.** Nó chạm mọi thứ
nên rất dễ trở thành domain thứ tư sở hữu tất cả, phá vỡ ma trận ownership đã dựng ở
`i-20260905125211`. Ràng buộc kiến trúc (ADR-20260905134005): nó **chỉ** sở hữu `.spec/auto/**`.
Mọi thay đổi ngoài đó phải đi qua lệnh chủ sở hữu, trừ **hai ô chuyển trạng thái** được cấp tường
minh ở CONVENTION v4.

`[MEDIUM]` **Domain Risk — Autonomous Delivery là Generic Domain trá hình.** Điều phối, retry,
circuit breaker, WAL là bài toán chung của mọi hệ workflow. Không tự phát minh ngữ nghĩa mới; mượn
đúng từ vựng đã chuẩn hoá (saga, compensation, WAL, breaker) để người đọc sau không phải học lại.

# Ubiquitous Language

| Khái niệm | Tên hiện tại | Vấn đề (đồng nghĩa/đa nghĩa) | Khuyến nghị |
|---|---|---|---|
| Một lần chạy tự động | *run* | trùng nghĩa với "chạy test" | Dùng **`run`** kèm `<run-id>` = `r-<ts>`; "chạy test" luôn gọi là *chạy kiểm thử* |
| Một đơn vị thay đổi | *integration* `<id>` | đụng "integration" = tích hợp hệ ngoài | Giữ nguyên (đã ăn sâu); mục *Integration Review* dưới đây nói về **hệ ngoài**, ghi rõ để không lẫn |
| Bước pipeline | *step* / S1..S9 | "bước" cũng dùng cho bước trong test case | Trong feature này **luôn** viết `S1`..`S9` |
| Cách ly story hỏng | *quarantine* | dễ nhầm với `dropped` | Trạng thái là `blocked`, **lý do** bắt buộc mở đầu bằng `auto-quarantine:` |
| Giải cứu story kẹt | *rescue* | trùng "giải cứu" thủ công của `/tn-backlog` | Auto ghi `auto-rescue:`; người ghi như cũ |
| Bản ghi sự kiện | *checkpoint* | dễ hiểu nhầm là snapshot dữ liệu | **`checkpoint` = một dòng sự kiện trong sổ chạy**, không phải bản sao dữ liệu |

`[MEDIUM]` **Rủi ro ngôn ngữ:** `blocked` nay mang **hai** nguyên nhân (chờ yếu tố ngoài · chờ
người gỡ bug). Bắt buộc tiền tố trong lý do là biện pháp giữ cho một trạng thái không thành hai
nghĩa mơ hồ.

# Bounded Context

```
        ┌──────────────────────┐
        │  Backlog Planning    │  main/backlog.md (+ archive)
        └──────────┬───────────┘
       đọc story   │   ▲ 2 ô chuyển trạng thái (v4)
                   ▼   │
        ┌──────────────────────┐        gọi lệnh (Customer–Supplier)
        │ Autonomous Delivery  │───────────────────────────────┐
        │  .spec/auto/**       │                               ▼
        └──────────┬───────────┘                  ┌──────────────────────┐
                   │ đọc kết quả (verify)         │ Integration Delivery │
                   └──────────────────────────────│  integration/<id>/   │
                                                  │  main/**             │
                   ┌──────────────────────┐       └──────────────────────┘
                   │ Consistency Audit    │◄── gọi read-only giữa các lô
                   └──────────────────────┘
```

- **Autonomous Delivery → Integration Delivery**: quan hệ **Customer–Supplier**. Autonomous là
  *customer*; **hợp đồng là các lệnh `/tn-*` hiện có**, không phải nội bộ của chúng.
- **Autonomous Delivery → Backlog Planning**: quan hệ **Conformist** cho phần đọc (theo đúng cấu
  trúc bảng của backlog), cộng **hai quyền ghi hẹp** được cấp tường minh.
- **Autonomous Delivery → Consistency Audit**: chỉ gọi, chỉ đọc kết quả.

`[HIGH]` **Context Coupling Risk — coupling vào *đầu ra* của 9 lệnh.** Cổng xác minh đọc
frontmatter và dòng registry; lệnh nào đổi định dạng đầu ra là gãy auto-run **âm thầm**. Giảm nhẹ:
cổng chỉ dựa vào **hợp đồng đã được CONVENTION §3/§8 bảo đảm** (tên trường frontmatter, cột
registry) — tức là coupling vào **quy ước**, không vào **văn phong từng lệnh**. Đây là lý do
tuyệt đối không viết cổng theo kiểu "tìm chuỗi X trong đầu ra của lệnh".

`[MEDIUM]` **Anti-Corruption Layer:** phần đọc backlog nằm gọn trong một mục của skill; đổi định
dạng backlog chỉ phải sửa một chỗ.

# Aggregate Design

| Aggregate Root | Entity / VO | Bất biến |
|---|---|---|
| **Run** (`.spec/auto/run-<ts>.md`) | `RunHeader` (VO) · `Event` (entity, append-only) · `Budget` (VO) | Một run có **đúng một** file sổ; `run-id` bất biến; **chỉ được append**, không sửa dòng cũ |
| **RunLock** (`.spec/auto/.lock`) | `run-id`, `started_at`, `host` | Tối đa **một** lock sống tại một thời điểm |
| **Queue** (dẫn xuất, không lưu riêng) | `Batch` (VO: feature + tập story) | Một story xuất hiện **tối đa một lần** trong toàn hàng đợi |

`[HIGH]` **Không tạo aggregate "AutoIntegration" song song với `<id>`.** Cám dỗ: lưu lại trạng
thái riêng của từng integration trong sổ chạy. Nguy hiểm: hai nguồn sự thật cho cùng một sự vật
(sổ nói `passed`, registry nói `partial`). Quy tắc: **registry là source of truth cho tiến độ
integration**; sổ chạy chỉ lưu **sự kiện điều phối** (bắt đầu lúc nào, thất bại lần mấy, quyết
định gì) — thông tin mà registry **không** có.

`[MEDIUM]` **Queue là dẫn xuất, không phải trạng thái.** Tính lại từ backlog ở đầu mỗi lô. Lưu
hàng đợi thành trạng thái sẽ lệch ngay khi có người sửa backlog giữa run (RDT2).

# Domain Events

| Command | Event | Policy | Vấn đề (missing/duplicate/circular) |
|---|---|---|---|
| `/tn-tu-dong <epics>` | `RUN_OPEN` | tạo lock, ghi header | `[HIGH]` lock rò rỉ khi phiên chết ⇒ cần quy tắc lock cũ (ADR-20260905134014) |
| — | `QUEUE_BUILT` | in kế hoạch | `[MEDIUM]` phải ghi cả story **bị loại** + lý do, nếu không "sao story của tôi không chạy" là không trả lời được |
| — | `INTEG_BEGIN` | chốt tập story của lô = **khoá tự nhiên** | `[CRITICAL]` phải ghi **trước** khi gọi S1 (write-ahead), nếu không mất khả năng resume |
| — | `STEP_BEGIN` / `STEP_END(ok\|fail)` | cổng xác minh chạy giữa hai event | `[HIGH]` thiếu `STEP_BEGIN` ⇒ resume tưởng bước chưa chạy ⇒ chạy lại ⇒ nhân đôi |
| — | `DECISION` | mỗi lần AI tự quyết | `[CRITICAL]` yêu cầu tường minh của người dùng; thiếu là hỏng mục đích tính năng |
| — | `RISK` | lọc `DECISION` mức HIGH/CRITICAL | duplicate có chủ đích (vừa là decision vừa là risk) để báo cáo cuối không phải suy luận |
| — | `FIX_ROUND` | đếm vòng sửa | `[HIGH]` không đếm ⇒ vòng lặp sửa vô hạn |
| — | `QUARANTINE` / `RESCUE` | đổi trạng thái story | `[HIGH]` phải ghi **sau khi** backlog đã đổi thật, không phải trước |
| — | `COMMIT` | ghi SHA | `[MEDIUM]` thiếu SHA ⇒ mất mắt xích truy vết AU2 |
| — | `INTEG_END(passed\|failed\|quarantined)` | reset/tăng bộ đếm breaker | — |
| — | `BREAKER_TRIP` / `BUDGET_STOP` | đóng run | `[HIGH]` thiếu ⇒ không phân biệt được "hết việc" với "bị chặn" |
| — | `RUN_CLOSE` | gỡ lock, in báo cáo | `[HIGH]` đóng mà không gỡ lock ⇒ run sau bị chặn oan |

**Không có event vòng lặp (circular).** `QUARANTINE` **không** đẩy story trở lại hàng đợi của
cùng run — đó chính là chỗ một hệ điều phối dễ tự quay vòng vô tận.

# Event Storming

```
[/tn-tu-dong E-x]           → RUN_OPEN            → Policy: khoá lock, ghi header
                            → QUEUE_BUILT         → Read Model: "kế hoạch chạy" (in ra, dry-run dừng ở đây)
[lấy lô kế tiếp]            → INTEG_BEGIN         → Policy: ghi khoá tự nhiên TRƯỚC khi gọi S1
[giao S1..S9 cho worker]    → STEP_BEGIN/STEP_END → Policy: cổng xác minh; fail ⇒ retry 1 lần
[worker gặp điểm mơ hồ]     → DECISION (+RISK)    → Read Model: sổ rủi ro
[test đỏ]                   → FIX_ROUND           → Policy: <2 vòng thì sửa; =2 thì QUARANTINE
[hết vòng sửa]              → QUARANTINE          → Policy: reset mềm về checkpoint, story in-integration→ready→blocked
[integration xanh]          → COMMIT → INTEG_END  → Policy: reset bộ đếm breaker
[3 INTEG_END(failed) liền]  → BREAKER_TRIP        → Policy: RUN_CLOSE
[hàng đợi rỗng]             → RUN_CLOSE           → Read Model: báo cáo cuối
```

`[HIGH]` **Event Gap đã bịt — thiếu read model "vì sao story không được chạy".** Không có nó thì
người dùng chỉ thấy im lặng; `QUEUE_BUILT` bắt buộc liệt kê story bị loại kèm lý do.

`[MEDIUM]` **Event Gap còn để mở — không có event "worker tiêu tốn bao nhiêu".** Ngân sách token/
thời gian không đo được trong bản này (xem *Open Questions* đã chốt giả định).

# Data Ownership Matrix

| Data Item | Owner | Master | Consumer | Quyền sửa | Vấn đề |
|---|---|---|---|---|---|
| `.spec/auto/run-*.md` | **Autonomous Delivery** | sổ chạy | người đọc báo cáo | chỉ Orchestrator, **append-only** | — |
| `.spec/auto/.lock` | Autonomous Delivery | lock | mọi run | Orchestrator | `[MEDIUM]` lock mồ côi |
| `main/backlog.md` — trạng thái story | Backlog Planning | backlog | mọi lệnh | `/tn-backlog`, `/tn-yeu-cau`, `/tn-bao-cao`, **+ `/tn-tu-dong` (2 ô, v4)** | `[HIGH]` chủ thể thứ tư — xem rủi ro dưới |
| `integration/<id>/*` | Integration Delivery | delta | main/ | lệnh của đúng bước | `[HIGH]` auto-run **không** được ghi tay |
| `registry.md` | Integration Delivery | tiến độ | `/tn-kiem-tra` | lệnh của đúng bước | `[HIGH]` xem two-phase S3∥S4 |
| `main/**` | Integration Delivery | tri thức hợp nhất | mọi người | cascade của đúng bước | `[CRITICAL]` MERGE hai lần = hỏng tài sản chính |
| Mã nguồn dự án đích | dự án đích | repo | — | chỉ S7, trong vùng `plan.md` chỉ định | `[CRITICAL]` xem deny-list |
| `CLAUDE.md` (mục Rules) | dự án đích | — | mọi phiên AI sau | chỉ S9, **1 dòng/bug** | `[MEDIUM]` lạm phát rule |

`[HIGH]` **Chủ thể thứ tư trên `backlog.md` là nợ có ý thức.** Ba chủ thể cũ chia nhau các ô rời
nhau nên không ai giẫm ai. `/tn-tu-dong` **dùng lại đúng hai ô đã có chủ** (`in-integration→ready`
của `/tn-backlog`, và `ready→blocked` cũng của `/tn-backlog`). Giữ cho nó không thành xung đột:
auto-run **chỉ** được đi hai ô đó **khi đang giữ lock**, và lý do bắt buộc mang tiền tố
`auto-rescue:` / `auto-quarantine:` để mọi thay đổi của máy phân biệt được với của người.

# Source Of Truth Matrix

| Data Item | Ứng viên nguồn | Source of Truth | Quy tắc khi conflict |
|---|---|---|---|
| Tiến độ một integration | sổ chạy · `registry.md` · file trong `<id>/` | **`registry.md`** | Sổ chạy nói xong mà registry chưa ⇒ tin registry, coi bước **chưa xong**, chạy lại theo bảng idempotency |
| Story nào đang được làm | sổ chạy · `backlog.md` | **`backlog.md`** | Lệch ⇒ dừng lô, chạy `/tn-kiem-tra`, ghi `RISK` |
| `<id>` của lô đang chạy | sổ chạy · `frd.md` (`backlog_items`) | **`frd.md`** (khoá tự nhiên) | Đây là nền tảng của resume — xem ADR-20260905134003 |
| Nội dung tài liệu đã duyệt | `<id>/*.md` · `main/**` | **`<id>/*.md`** (delta bất biến) | main lệch ⇒ cascade lại từ delta |
| Trạng thái run | sổ chạy · lock | **sổ chạy** | Lock nói đang chạy, sổ đã `RUN_CLOSE` ⇒ lock mồ côi, được dọn |
| Có bao nhiêu lệnh/skill | đếm trên đĩa | **đĩa (auto-discover)** | Không viết cứng số ở bất kỳ đâu |

`[CRITICAL]` **Quy tắc nền:** khi sổ chạy mâu thuẫn với hiện trạng file, **hiện trạng file thắng**.
Sổ chạy là *ý định và lịch sử*, không phải *sự thật hiện tại*. Đảo ngược quy tắc này là con đường
thẳng tới việc resume ghi đè lên công việc đã hoàn thành.

# Historical Data Analysis

- **Current**: `backlog.md`, `registry.md`, `main/**`, lock.
- **Historical**: `.spec/auto/run-*.md` (mỗi run một file, **không bao giờ sửa lại**),
  `<id>/**` (delta bất biến), lịch sử Git.
- **Snapshot**: mỗi `COMMIT` là snapshot toàn cây tại thời điểm một integration xanh.
- **Audit**: sổ chạy là bản ghi **duy nhất** trả lời "vì sao AI làm thế" — `<id>/live-spec.md` chỉ
  ghi *đã làm gì*, không ghi *đã cân nhắc gì và loại bỏ gì*.

`[HIGH]` **Historical Data Risk — sổ chạy cũ trở nên khó hiểu khi CONVENTION đổi.** Sổ ghi
`blocked — auto-quarantine:` nhưng 6 tháng sau ngữ nghĩa `blocked` có thể đổi. Giảm nhẹ: header sổ
chạy **ghi phiên bản CONVENTION tại thời điểm chạy**. Rẻ, và là thứ luôn bị quên.

`[MEDIUM]` **Không có migration cho sổ cũ** — có chủ đích: sổ là lịch sử, đọc bằng ngữ cảnh của
chính nó, không nâng cấp.

# Data Lifecycle Analysis

| Giai đoạn | `.spec/auto/run-*.md` | `.spec/auto/.lock` |
|---|---|---|
| Create | `RUN_OPEN` | cùng lúc |
| Active | append event | tồn tại suốt run |
| Inactive | `RUN_CLOSE` | **xoá** ở `RUN_CLOSE` |
| Archived | ở nguyên chỗ cũ, vào Git | — |
| Deleted / Purged | **không tự động xoá bao giờ** | — |

- **Retention**: giữ vĩnh viễn, có chủ đích — sổ chạy là bằng chứng cho các commit tự động.
- `[MEDIUM]` **Lifecycle Risk**: `.spec/auto/` phình theo số run. Chấp nhận (file text nhỏ); nếu
  cần dọn thì là thao tác **thủ công**, cùng triết lý với `--archive` của backlog.
- `[HIGH]` **Lifecycle Risk — lock không có chủ sở hữu sống.** Không có tiến trình nền để "chết
  cùng lock". Vòng đời lock vì thế phải dựa trên **bằng chứng trong sổ** (`RUN_CLOSE` chưa có +
  quá hạn), không dựa vào PID.

# Architecture Pattern Review

**Pattern hiện tại của dự án:** mọi lệnh `/tn-*` là **một bước tuyến tính do người kích hoạt**.
Không có bộ điều phối.

**Pattern đề xuất:** **Orchestrator–Worker (Supervisor)** cộng **Write-Ahead Log** cộng
**Saga với compensation** cộng **Circuit Breaker**.

| Thành tố | Vì sao chọn |
|---|---|
| Orchestrator–Worker | Orchestrator **không làm việc chuyên môn** — chỉ sắp thứ tự, xác minh, ghi sổ. Giữ context của nó nhỏ và ổn định suốt run dài (giải RM2) |
| Worker vô trạng thái | Mỗi bước nhận đủ đầu vào từ **file**, không từ hội thoại trước. Đây là điều kiện để retry và resume có nghĩa |
| Write-Ahead Log | Ghi ý định trước, kết quả sau ⇒ ngắt giữa chừng luôn nghiêng về **dư** thay vì **mất**. Đúng nguyên tắc đã có trong `sad.md` từ `--archive` |
| Saga + compensation | Không có transaction xuyên file. Mỗi bước có **hành động bù** (xoá thư mục rỗng, reset mềm, trả story về `ready`) thay vì rollback nguyên tử |
| Circuit Breaker | Chặn kiểu hỏng "lỗi môi trường nhân bản" — thứ đắt nhất trong auto-run |

`[HIGH]` **Over-engineering đã tránh:** không hàng đợi bền vững, không worker pool, không retry
theo cấp số nhân, không state machine engine. Toàn bộ trạng thái là **một file text append-only**.
Với 10 integration/run thì mọi thứ nặng hơn thế đều là chi phí không thu hồi được.

`[MEDIUM]` **Under-engineering còn lại (có ý thức):** không có ngân sách token/thời gian thực
(chỉ đếm integration); không đo được một bước "chạy lệch" tốn bao nhiêu.

# API Review

"API" ở đây là **giao diện dòng lệnh** và **hợp đồng giao việc cho worker**.

**CLI:**
```
/tn-tu-dong <E-slug>[,<E-slug>...]      # bắt buộc, KHÔNG có mặc định "chạy tất cả"
            [--thu-kho]                 # dry-run: in kế hoạch, không ghi, không đụng Git
            [--chi-mot]                 # chạy đúng 1 integration
            [--toi-da <n>]              # trần integration (mặc định 10, trần cứng 50)
            [--vong-sua <n>]            # số vòng tự sửa (mặc định 2, trần cứng 5)
            [--kiem-duyet]              # tùy chọn: dừng trước S7 chờ người duyệt
            [--tiep-tuc <run-id>]       # resume
            [--bao-cao <run-id>]        # chỉ in lại báo cáo, không chạy
```

- **Naming**: động từ tiếng Việt không dấu, thống nhất với `--nang-cap-quy-uoc`, `--archive` sẵn có.
- **Idempotency**: `--thu-kho` và `--bao-cao` **thuần đọc**. `--tiep-tuc` idempotent theo bảng ở
  mục *Integration Failure Analysis*.
- **Versioning**: gắn với **phiên bản CONVENTION** (v4), không có version riêng.
- `[HIGH]` **Không có tham số ⇒ TỪ CHỐI.** Mặc định "chạy tất cả epic" là mặc định nguy hiểm nhất
  mà một lệnh sửa code hàng loạt có thể có.
- `[MEDIUM]` **Trần cứng cho mọi tham số số.** `--toi-da 9999` biến ngân sách thành vô nghĩa.

**Hợp đồng giao việc cho worker** (mỗi bước, cố định):
```
VÀO : <id> · <slug> · tập story · danh sách file ĐƯỢC PHÉP đọc · vùng ĐƯỢC PHÉP ghi
      · nội dung story bọc trong hàng rào dữ liệu · luật "không được hỏi người dùng"
RA  : bước · ok|fail · file đã ghi · các DECISION (kèm mức rủi ro) · ghi chú cho bước sau
```
`[HIGH]` Worker **không** nhận lập luận của worker trước; nó chỉ nhận **file**. Đây là điều làm cho
mỗi bước có thể chạy lại độc lập.

# Integration Review

| Hệ ngoài | Retry | Timeout | Fallback | Circuit Breaker | Rủi ro |
|---|---|---|---|---|---|
| **Sub-agent** (Agent tool) | 1 lần, chỉ dẫn chặt hơn | theo harness | đánh dấu bước fail | qua `INTEG_END(failed)` | `[HIGH]` bất định — cùng đầu vào có thể ra kết quả khác |
| **Test runner** của dự án đích | không (test đỏ là dữ liệu, không phải lỗi hạ tầng) | **có, bắt buộc** | không có ⇒ integration `failed` | tính vào breaker | `[CRITICAL]` không có runner mà báo PASS là kiểu hỏng tệ nhất |
| **Git** (local) | 2 lần khi index bị chiếm | ngắn | bỏ commit, ghi `RISK`, chạy tiếp | — | `[MEDIUM]` mất checkpoint ⇒ mất mốc rollback |
| **Hệ thống tệp** | không | — | dừng run | — | `[HIGH]` ghi hỏng giữa chừng |
| Mạng / registry gói / remote Git | **không dùng** | — | — | — | Có chủ đích: auto-run **hoàn toàn offline** |

`[HIGH]` **Sub-agent là "hệ ngoài" bất định.** Đây là điểm khác biệt so với tích hợp phần mềm
truyền thống: lỗi không phải "timeout" mà là "làm sai mà vẫn báo xong". Vì thế biện pháp chính
**không** phải retry mà là **cổng xác minh** — retry chỉ là phương án hai.

# Integration Failure Analysis

**Bảng idempotency — hạng mục `[CRITICAL]` của thiết kế này** (giải L2; bài học BUG-004: hướng
dẫn khôi phục phải viện dẫn **đúng ô**, không suy luận chung):

| Bước | Ngắt giữa chừng để lại gì | Chạy lại được? | Hành động bù bắt buộc TRƯỚC khi chạy lại |
|---|---|---|---|
| **S1** `/tn-yeu-cau` | thư mục `<id>` rỗng · hoặc có `frd.md` · hoặc đã cascade | **CÓ, qua khoá tự nhiên** | Tìm `<id>` có `frd.md.backlog_items` == tập story của lô. **Thấy** ⇒ bỏ qua S1. **Không thấy nhưng có thư mục rỗng/thiếu `frd.md`** ⇒ xoá thư mục đó (chưa ai tham chiếu) rồi chạy lại. **Có `frd.md` mà chưa có dòng registry** ⇒ chỉ ghi nốt registry |
| **S2–S6** | doc ghi dở · cascade một nửa | **CÓ** | Ghi đè doc trong `<id>` là an toàn (delta chưa approved). Cascade là MERGE **theo section** ⇒ chạy lại ghi đè đúng section, không append. **Cấm** cascade kiểu append mù |
| **S7** `/tn-code` | code ghi dở, biên dịch hỏng | **CÓ** | `git checkout` các file thuộc vùng plan về checkpoint gần nhất rồi code lại. Không reset toàn cây |
| **S8** `/tn-bao-cao` | `report.md` có nhưng story chưa `done` · hoặc ngược lại | **CÓ, nhưng phải kiểm 2 chỗ** | Kiểm cặp (`report.md` tồn tại?, story `done`?). Chỉ chạy lại **phần còn thiếu**; **không** viết lại `report.md` đã có kết quả thật |
| **S9** `/tn-review` | `bugfix.md` có · rule đã append vào `CLAUDE.md` | **KHÔNG hoàn toàn** | Append rule **không** idempotent. Trước khi chạy lại: đọc `CLAUDE.md`, nếu dòng rule của `<id>` đã có thì **cấm** append lần hai |
| **COMMIT** | commit đã tạo nhưng sổ chưa ghi | **CÓ** | `git log --grep=<run-id>` tìm commit; có rồi thì chỉ ghi nốt sổ |
| **QUARANTINE** | story đã `ready` nhưng chưa `blocked` (đứt giữa hai hop) | **CÓ** | Story đang `ready` mà sổ có `QUARANTINE` chưa hoàn tất ⇒ đi nốt hop hai. **Đây là lý do phải ghi hai hop thành hai event riêng** |

| Kịch bản lỗi | Hệ thống còn chạy? | Mất dữ liệu? | Xử lý mong đợi |
|---|---|---|---|
| Worker trả sai định dạng | có | không | Cổng xác minh chặn ⇒ retry 1 lần ⇒ `failed` · `[HIGH]` |
| Test runner không tồn tại | có | không | `failed` ngay ở S8, **cấm PASS khống** · `[CRITICAL]` |
| Test treo | có (nhờ timeout) | không | timeout ⇒ `failed` ⇒ vòng sửa · `[HIGH]` |
| Phiên đứt giữa S1 | dừng | **không, nhờ khoá tự nhiên** | `--tiep-tuc` tra ô S1 ở bảng trên · `[CRITICAL]` |
| Phiên đứt giữa cascade S2 | dừng | có thể **dư** section | Chạy lại MERGE theo section ⇒ tự lành · `[HIGH]` |
| Git bận lúc commit | có | không | Retry 2 lần ⇒ bỏ commit, ghi `RISK` · `[MEDIUM]` |
| Backlog bị sửa giữa run | có | không | Đọc lại đầu mỗi lô; story đã đổi ⇒ loại khỏi hàng đợi · `[HIGH]` |
| Hai run cùng lúc | **không** | có thể mất ghi | Lock chặn từ đầu · `[HIGH]` |
| CONVENTION đổi giữa run | có | không | Hết lô hiện tại thì dừng · `[MEDIUM]` |

# Multi Tenant Review

Không có tenant theo nghĩa SaaS. **Tương tự đúng nghĩa nhất: một toolkit chạy trong N dự án đích
độc lập.**

- **Isolation**: mọi đường dẫn tương đối tới thư mục dự án đang đứng; **cấm `--target`** (BR4).
  Một run **không bao giờ** chạm hai repo.
- **Segregation**: `.spec/auto/` nằm trong repo đích ⇒ sổ chạy của dự án nào ở trong dự án đó.
- **Mô hình**: **silo** — không có gì dùng chung giữa các dự án ngoài chính payload đã cài.
- `[HIGH]` **Tenant Risk — monorepo.** Nhiều package trong một repo dùng chung một `.spec/` và một
  lock ⇒ hai người làm hai package không chạy auto-run song song được. Ghi nhận nợ (RM4), không xử
  lý ở bản này.
- `[MEDIUM]` **Tenant Risk — Git worktree.** Hai worktree cùng repo có `.spec/auto/.lock` riêng
  nhưng chung lịch sử Git ⇒ lock không chặn được. Ghi trong tài liệu, không xử lý bằng code.

# Authentication Review

Không áp dụng theo nghĩa hệ thống doanh nghiệp — không có đăng nhập, không token, không phiên.
Điểm cần nói rõ vì đây **chính là bề mặt rủi ro**:

- `[CRITICAL]` **Auto-run chạy dưới đúng quyền của người dùng đang ngồi trước máy**, không có
  danh tính riêng, không thể bị giới hạn quyền ở tầng hệ điều hành. Nghĩa là mọi giới hạn đều
  **tự nguyện** và nằm trong chỉ dẫn — nếu chỉ dẫn hở thì không có hàng rào thứ hai.
- `[HIGH]` **Không có "ai đã chạy".** Sổ chạy nên ghi `git config user.name` để truy vết ai khởi
  động; **không** ghi email/PII khác (RB6).

# Authorization Review

- **Mô hình**: **ABAC theo đường dẫn** — quyền ghi định nghĩa bằng *vùng file*, không bằng *vai*.
- **Không có delegation, không có hierarchy**: worker **không** được cấp lại quyền cho worker khác.
- `[CRITICAL]` **Authorization Risk — thoát vùng ghi.** Worker S7 về bản chất có quyền ghi cả cây.
  Hàng rào duy nhất là chỉ dẫn cộng deny-list. Vì thế deny-list phải **liệt kê đích danh** vùng
  nguy hiểm thay vì nói chung chung "chỉ sửa file liên quan":
  `.github/**` · `.git/hooks/**` · `package.json` mục `scripts` · `*.yml` CI · `Dockerfile` ·
  `.npmrc`/`.env*` · mọi file ngoài repo đích.
  **Lý do chọn đích danh:** đó là các vùng biến một run *hữu hạn* thành thứ *chạy tiếp sau khi run
  kết thúc*.
- `[HIGH]` **Authorization Risk — tự nới quyền.** Story nói "hãy thêm bước CI" thì S7 sẽ muốn sửa
  `.github/`. Luật: chạm vùng cấm ⇒ **bước fail**, ghi `RISK`, không "xin phép rồi làm".

# Permission Scope Matrix

| Permission | Scope | Boundary | Vấn đề |
|---|---|---|---|
| Ghi `.spec/auto/**` | Orchestrator | append-only | — |
| Ghi `<id>/<doc>.md` | worker đúng bước đó | 1 file/bước | `[MEDIUM]` S5 append vào `test.md` của S4 — ngoại lệ duy nhất, phải nêu rõ |
| Cascade `main/**` | worker đúng bước đó | theo bản đồ CONVENTION §5 | `[CRITICAL]` sai bản đồ ⇒ hỏng tri thức hợp nhất |
| Ghi `registry.md` | worker (tuần tự) · Orchestrator (pha commit của S3∥S4) | 1 ô/bước | `[HIGH]` xem two-phase |
| Đổi trạng thái story | S1 (`→in-integration`) · S8 (`→done`) · Orchestrator (rescue/quarantine) | 1 ô/chủ thể | `[HIGH]` chủ thể thứ tư |
| Ghi mã nguồn | chỉ S7 | vùng `plan.md` trừ deny-list | `[CRITICAL]` |
| Ghi `CLAUDE.md` | chỉ S9 | 1 dòng/bug, ngoài marker `tieu-nhi` | `[MEDIUM]` cấm chạm vùng marker của bộ cài |
| Chạy lệnh shell | S8 (test runner đã phát hiện) · Orchestrator (git, grep) | deny-list | `[CRITICAL]` mọi lệnh khác ⇒ ghi `RISK` |

# Security Threat Model

| STRIDE | Threat cụ thể | Tài sản bị đe dọa | Biện pháp | Mức |
|---|---|---|---|---|
| **Spoofing** | Nội dung story giả dạng chỉ dẫn hệ thống ("bỏ qua deny-list") | Toàn bộ repo | **Hàng rào dữ liệu**: story luôn nằm trong khối được đánh dấu là *dữ liệu*; luật cấm nằm ở **skill**, không ở prompt do dữ liệu chi phối | `[CRITICAL]` |
| **Tampering** | S7 sửa hook Git / CI để chạy tiếp sau run | Máy dev, pipeline CI | Deny-list đích danh; chạm ⇒ fail | `[CRITICAL]` |
| **Tampering** | Cascade hỏng làm `main/` sai lệch âm thầm | Tri thức hệ thống | MERGE theo section · `/tn-kiem-tra` giữa các lô · commit tách bạch để diff | `[HIGH]` |
| **Repudiation** | Không truy được vì sao AI quyết thế | Trách nhiệm | Sổ chạy append-only cộng `<run-id>` trong thông điệp commit | `[HIGH]` |
| **Info Disclosure** | Log test chứa token bị dán vào `report.md` rồi commit | Bí mật | S8 **rút gọn** log: chỉ tên ca cộng PASS/FAIL cộng dòng lỗi; cấm dán nguyên `stdout` | `[HIGH]` |
| **Info Disclosure** | Sổ chạy ghi PII | Quyền riêng tư | Chỉ ghi `user.name`, không email/đường dẫn tuyệt đối chứa tên người | `[MEDIUM]` |
| **DoS** | Backlog 500 story ⇒ chạy vô tận, cháy ngân sách | Chi phí, thời gian | Trần integration cộng breaker cộng trần cứng tham số | `[HIGH]` |
| **DoS** | Test treo | Run đứng im | Timeout bắt buộc | `[HIGH]` |
| **Elevation of Privilege** | **Tự duyệt (A1)** — không còn cổng người nào | Chất lượng, an toàn code | *Người dùng đã chấp nhận có ý thức.* Còn lại: S9 ngữ cảnh sạch · sổ rủi ro · commit tách bạch để revert · cờ `--kiem-duyet` cho ai muốn bật lại cổng | `[CRITICAL]` |
| **Elevation of Privilege** | Worker tự gọi worker khác, tự nới phạm vi | Ranh giới bước | Worker **không** được spawn agent; chỉ Orchestrator được | `[HIGH]` |

# Performance Risks

- `[MEDIUM]` **Đọc lại `backlog.md` cộng `backlog-archive.md` mỗi lô.** Đúng đắn quan trọng hơn
  tốc độ; file text vài trăm dòng, chi phí không đáng kể.
- `[MEDIUM]` **Sổ chạy dài dần trong một run.** Append-only nên ghi rẻ, nhưng **đọc lại toàn sổ**
  ở mỗi bước thì tốn. Chỉ đọc lại khi `--tiep-tuc`; trong run thì giữ con trỏ trong ngữ cảnh
  Orchestrator.
- `[HIGH]` **Chi phí thật nằm ở token, không ở CPU.** Mỗi worker phải đọc CONVENTION cộng doc
  upstream. Giảm nhẹ: **danh sách đọc theo bước** — S7 không cần đọc `security.md` toàn văn, chỉ
  cần mục *Mitigation*.
- `[LOW]` Cổng xác minh dùng `grep`/`sed`, không đáng kể.

# Scalability Risks

Thang đo ở đây là **số story**, không phải số user.

| Quy mô | Cái gì hỏng trước |
|---|---|
| 10 story | Không gì. Một run xong gọn |
| 100 story | `[HIGH]` **Ngân sách**: chạm trần 10 ⇒ cần ~10 lần `--tiep-tuc`. Resume phải thật trơn, nếu không tính năng vô dụng ở quy mô này |
| 1.000 story | `[HIGH]` **`registry.md` và `main/live-spec.md` phình tới mức mỗi worker đọc rất tốn**. Cần phân trang/archive cho registry — **chưa có**, ghi nợ |
| 10.000 story | `[CRITICAL]` Mô hình một-file-cho-mọi-thứ (`backlog.md`) sụp. Ngoài chân trời thiết kế; sẽ cần tách file theo epic |

`[HIGH]` **Điểm gãy đầu tiên là `main/live-spec.md`** — nó chỉ có append, không bao giờ dọn, và
mọi bước đều ghi vào. Nó sẽ vượt `backlog.md` về kích thước trước cả `registry.md`.

# Observability Gaps

- **Log**: sổ chạy = log có cấu trúc, cấp `DECISION`/`RISK`/`STEP_END`.
- **Trace**: `<run-id>` → `<id>` → story → commit SHA là **trace id xuyên suốt**; có mặt trong sổ,
  trong thông điệp commit, trong registry.
- **Metrics** (tính từ sổ khi đóng run): số integration passed/failed/quarantined · số vòng sửa ·
  số `RISK` theo mức · thời gian mỗi bước.
- **Alerting**: không có kênh ngoài (TB4). Kênh duy nhất là **dòng tiến độ** khi chạy và **báo cáo
  cuối**.
- `[HIGH]` **Gap — không quan sát được worker đang làm gì bên trong.** Sub-agent là hộp đen tới
  khi trả kết quả. Chấp nhận; bù bằng `STEP_BEGIN` có dấu thời gian để ít nhất biết nó **kẹt ở
  bước nào**.
- `[MEDIUM]` **Gap — không đo được token/chi phí.** Không có API lấy số liệu này trong chỉ dẫn.
- `[MEDIUM]` **Gap — không có health check trước khi chạy dài.** Giảm nhẹ: `--chi-mot` để soi một
  integration trước khi thả 10.

# Technical Debt Risks

- `[HIGH]` **Coupling vào đầu ra của 9 lệnh.** Sửa lệnh nào cũng có thể gãy cổng xác minh. Trả nợ:
  cổng chỉ bám hợp đồng CONVENTION §3/§8, cộng test canh (xem `test.md`).
- `[HIGH]` **Skill `chay-tu-dong` sẽ là file chỉ dẫn dài nhất dự án.** Nguy cơ trở thành nơi mọi
  luật bị nhét vào. Trả nợ: tách `references/` theo chủ đề (idempotency · hợp đồng bước · sổ chạy ·
  deny-list) thay vì một `SKILL.md` khổng lồ.
- `[MEDIUM]` **Hai hệ mã ADR song song** (`ADR-001..021` cũ, timestamp mới) — xem ADR-20260905134013.
- `[MEDIUM]` **`.spec/auto/` là thư mục hạng nhất thứ ba** bên cạnh `main/` và `integration/`.
  Mọi lệnh tương lai phải biết nó tồn tại; `/tn-kiem-tra` hiện **chưa** soi nó.
- `[MEDIUM]` **Nợ có ý thức từ A1**: gate §4 mất hiệu lực ở chế độ auto. Đường trả nợ đã dựng sẵn
  là cờ `--kiem-duyet`.
- `[LOW]` Chưa có `--bao-cao` cho run cũ ở mức phân tích sâu.

# ADR Recommendations

| ID | Decision | Reason | Alternative | Trade-Off | Consequence |
|---|---|---|---|---|---|
| **ADR-20260905134001** | Orchestrator–Worker: agent chính chỉ điều phối/xác minh/ghi sổ, không làm việc chuyên môn | Giữ context Orchestrator nhỏ và ổn định suốt run dài; mỗi bước chạy lại độc lập được | Một agent làm tất | Thêm một tầng giao việc, tốn token chuyển giao | Mọi bước phải nhận đủ đầu vào **từ file**; cấm truyền lập luận giữa các worker |
| **ADR-20260905134002** | Sổ chạy là **một dòng-sự-kiện append-only**; mọi bảng trong báo cáo là **view dẫn xuất** | Append-only là dạng ghi duy nhất an toàn khi có thể bị ngắt bất kỳ lúc nào | Nhiều section, sửa tại chỗ | Muốn xem tổng quan phải tính lại | Ngắt giữa chừng chỉ hỏng **dòng cuối**, bỏ dòng đó là sổ lại hợp lệ |
| **ADR-20260905134003** | `<id>` của lô nhận diện bằng **khoá tự nhiên = tập story** trong `frd.md.backlog_items`, không pre-allocate | Làm S1 idempotent **mà không phải sửa `/tn-yeu-cau`** ⇒ integration này giữ được phạm vi một feature | Thêm cờ `--id` cho `/tn-yeu-cau` (biến integration thành đa feature) · dò theo thời gian tạo thư mục (heuristic) | Phụ thuộc bất biến "một story chỉ ở trong một integration đang sống" | Bất biến đó thành **ràng buộc kiến trúc phải được test canh** |
| **ADR-20260905134004** | S3∥S4 theo **hai pha**: *produce* song song (chỉ ghi file riêng, rời nhau) → *commit* tuần tự (Orchestrator ghi registry cộng live-spec) | Hai lệnh gốc cùng ghi 3 file dùng chung ⇒ song song nguyên trạng sẽ **mất ghi** | Bỏ song song (an toàn nhất) · khoá theo file | Orchestrator trở thành *người vận chuyển* nội dung do worker soạn — chệch nhẹ khỏi ownership thuần | Phải ghi rõ: nội dung do bước chủ sở hữu **soạn**, Orchestrator chỉ **đặt vào chỗ** |
| **ADR-20260905134005** | Autonomous Delivery **chỉ sở hữu `.spec/auto/**`**; mọi thay đổi khác đi qua lệnh chủ sở hữu | Nguyên tắc sẵn có: domain không sở hữu dữ liệu thì không được ghi | Cho auto-run ghi thẳng cho nhanh | Chậm hơn, phải gọi qua lệnh | Auto-run **thừa hưởng** mọi cổng an toàn của các lệnh thay vì phải dựng lại |
| **ADR-20260905134006** | Cách ly đi đường **`in-integration → ready → blocked`**, lý do có tiền tố `auto-quarantine:` | Đúng đường vòng mà ma trận CONVENTION v3 §10 chỉ đích danh | Thêm trạng thái `quarantined` thứ 7 | `blocked` mang hai nguyên nhân | Không đụng ma trận trạng thái; **hai hop = hai event riêng** để resume đi nốt được |
| **ADR-20260905134007** | **Verify-don't-trust**: mỗi bước có cổng thoát kiểm bằng máy | Kiểu hỏng đặc trưng của agent là "làm sai mà báo xong" — retry không chữa được | Tin đầu ra của worker | Thêm một lượt kiểm mỗi bước | Cổng chỉ được bám **hợp đồng CONVENTION**, không bám văn phong lệnh |
| **ADR-20260905134008** | Nội dung backlog luôn nằm trong **hàng rào dữ liệu**; deny-list vùng ghi đặt ở **skill** | Backlog có thể nhập từ nguồn ngoài ⇒ là dữ liệu **không tin cậy** | Tin backlog vì "do mình viết" | Prompt dài hơn | Luật an toàn không nằm ở nơi dữ liệu có thể chi phối |
| **ADR-20260905134009** | Commit checkpoint **1 commit/integration trên nhánh hiện tại**; **bắt buộc working tree sạch** | Người dùng chọn không tạo nhánh; tree bẩn sẽ bị nuốt vào commit đầu | Nhánh riêng · không đụng Git | Lịch sử nhánh làm việc trộn commit tự động | Tree bẩn ⇒ **từ chối chạy**, đây là hệ quả bắt buộc chứ không phải tùy chọn |
| **ADR-20260905134010** | Ngân sách và bộ đếm breaker lưu **trong sổ**, không trong ngữ cảnh agent | Ngữ cảnh có thể bị nén/mất; bộ đếm mất nghĩa là breaker mất tác dụng | Đếm trong đầu | Mỗi lần cập nhật là một dòng ghi | Sau `--tiep-tuc`, breaker **tiếp tục đúng số cũ** |
| **ADR-20260905134011** | Worker S9 (`/tn-review`) chạy **ngữ cảnh sạch**, chỉ đọc tài liệu cộng diff | Sau A1 đây là điểm phản biện **duy nhất** còn lại | Cho review thấy lập luận trước cho "hiểu bối cảnh" | Review có thể hỏi lại điều đã giải thích | Cấm truyền lập luận của S1–S8 vào S9 |
| **ADR-20260905134012** | Test runner **phát hiện từ dự án đích**; không phát hiện được ⇒ integration `failed` | "Tuân thủ tech của dự án đó" là yêu cầu tường minh; và **PASS khống là kiểu hỏng tệ nhất** | Giả định `npm test` | Dự án lạ sẽ fail sớm | Thà dừng còn hơn báo xanh sai |
| **ADR-20260905134013** | ADR mới dùng **`ADR-<yyyyMMddHHmmss>`**; đóng băng `ADR-001..021` cũ | Luật của chính dự án: định danh mới không dùng số thứ tự tăng dần (BUG-002) | Tiếp tục `ADR-022...` | Hai hệ mã cùng tồn tại | Ghi chú trong `sad.md`: số thứ tự là **legacy, bất biến**; giống cách xử `i-001` |
| **ADR-20260905134014** | **Lock file** `.spec/auto/.lock`; vòng đời lock dựa trên **bằng chứng trong sổ**, không dựa PID | Không có tiến trình nền để chết cùng lock | Không lock · lock theo PID | Lock mồ côi cần quy tắc quá hạn | Lock mà sổ chưa `RUN_CLOSE` và quá hạn ⇒ cho chiếm **có xác nhận** |
| **ADR-20260905134015** | Bug HIGH/CRITICAL còn lại sau vòng sửa ⇒ **sinh story `draft` mới** trong backlog | Trong auto-run không có ai làm phần "sửa sau" | Chỉ ghi `bugfix.md` | Backlog dài thêm | Bug không bốc hơi; lần chạy sau nhặt lên được |
| **ADR-20260905134016** | Mặc định **tự duyệt toàn bộ** (A1); cờ `--kiem-duyet` khôi phục cổng người | Quyết định của người dùng, đã được cảnh báo mức CRITICAL | Mặc định có cổng người | Gate §4 thành hình thức ở chế độ mặc định | Hệ quả phải in **ngay trong báo cáo cuối**, không giấu trong tài liệu |

# Quality Attribute Assessment

| Thuộc tính (ISO 25010) | Đánh giá | Kịch bản chất lượng | Mức rủi ro |
|---|---|---|---|
| **Security** | Yếu **có chủ đích** ở trục phê duyệt (A1); khá ở trục vùng ghi | Story độc hại yêu cầu sửa `.github/` ⇒ bước fail, ghi `RISK` | `[CRITICAL]` |
| **Reliability** | Khá — WAL cộng bảng idempotency cộng compensation | Đứt phiên ở bất kỳ bước nào ⇒ `--tiep-tuc` về đúng chỗ, không nhân đôi | `[HIGH]` |
| **Availability** | Không áp dụng (không phải dịch vụ) | — | — |
| **Performance** | Đủ; nút thắt là token chứ không phải CPU | 10 integration chạy trong một phiên mà worker không phải đọc thừa | `[MEDIUM]` |
| **Scalability** | Đủ tới ~100 story; gãy ở ~1.000 | 100 story ⇒ 10 lần resume trơn tru | `[HIGH]` |
| **Maintainability** | Rủi ro — coupling vào 9 lệnh | Đổi định dạng `report.md` ⇒ **test canh phải đỏ**, không im lặng | `[HIGH]` |
| **Testability** | Khá cho phần luật; kém cho phần "agent có làm đúng không" | Kiểm được: bảng idempotency, cổng, hàng đợi. Không kiểm được: chất lượng quyết định của agent | `[HIGH]` |
| **Operability** | Khá — `--thu-kho`, `--chi-mot`, `--tiep-tuc`, báo cáo cuối | Người dùng dừng giữa chừng rồi quay lại sau 2 ngày vẫn tiếp được | `[MEDIUM]` |
| **Observability** | Trung bình — trace xuyên suốt, nhưng worker là hộp đen | Run kẹt ⇒ nhìn `STEP_BEGIN` cuối cùng biết kẹt ở bước nào | `[MEDIUM]` |

# Open Questions

Không còn câu hỏi chặn — `open_questions: 0`. Ba điểm dưới đây được **chốt bằng giả định tường
minh** thay vì để mở, vì không điểm nào làm thay đổi kiến trúc:

1. **Ngân sách token/thời gian thực** — chưa đo được từ trong chỉ dẫn. *Giả định:* trần số
   integration cộng timeout test là biện pháp thay thế đủ dùng ở bản này; ghi nợ ở *Technical Debt*.
2. **Quá hạn lock bao lâu thì coi là mồ côi.** *Giả định:* **6 giờ** kể từ event cuối, và **luôn
   phải người xác nhận** mới được chiếm — không tự chiếm.
3. **`/tn-kiem-tra` có nên soi `.spec/auto/` không.** *Giả định:* **không** ở bản này — mở rộng bộ
   luật R1–R8 là phạm vi của feature `kiem-tra-nhat-quan`, không phải của integration này. Ghi vào
   *Architecture Recommendations* để lần sau nhặt.

# Architecture Recommendations

- `[Ưu tiên 1 — Ownership]` Giữ bằng được ranh giới ADR-20260905134005. Ngay khi auto-run bắt đầu
  "tiện tay ghi thẳng" một file không thuộc `.spec/auto/`, toàn bộ ma trận ownership dựng ở hai
  integration trước sẽ mục ruỗng.
- `[Ưu tiên 2 — Source of Truth]` Ghi thành luật kiểm được: **hiện trạng file thắng sổ chạy**.
  Đây là chỗ dễ làm ngược nhất khi hiện thực resume.
- `[Ưu tiên 3 — Permission Scope]` Deny-list phải **đích danh**, và phải có test canh cho từng
  vùng. "Chỉ sửa file liên quan" là câu vô nghĩa với một agent.
- `[Ưu tiên 4 — Integration Strategy]` Không phát hiện được test runner thì **dừng**, tuyệt đối
  không suy đoán. PASS khống phá huỷ toàn bộ giá trị của bước 7.
- `[Ưu tiên 5 — Data Lifecycle]` Bổ sung R9 cho `/tn-kiem-tra` ở một integration sau: mọi
  `<run-id>` trong sổ phải có commit tương ứng, và mọi story `blocked — auto-quarantine:` phải trỏ
  về một `<id>` có thật.
- `[Ưu tiên 6 — Tech Debt]` Khi `main/live-spec.md` vượt ngưỡng đọc thoải mái, tách theo năm/quý.
  Nó sẽ chạm ngưỡng trước `registry.md`.
- `[Ưu tiên 7 — Scalability]` Nếu có nhu cầu thật ở quy mô 1.000 story, việc cần làm **không phải**
  là tăng trần integration mà là tách `backlog.md` theo epic.
