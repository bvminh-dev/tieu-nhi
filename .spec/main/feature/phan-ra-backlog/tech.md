---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: tech
status: approved
open_questions: 0
updated: 2026-09-05
---

> `[i-20260905125211-phan-ra-backlog]` thay thế (sau /tn-review): sửa hướng dẫn khôi phục sai ở *Integration Failure Analysis* (BUG-004) và bổ sung `feature-index.md` + đường giải cứu story vào *Data Ownership Matrix* (BUG-011, BUG-006). Bản delta trong `.spec/integration/<id>/` giữ nguyên vì BẤT BIẾN.

# Tóm Tắt Kiến Trúc

Tính năng này **không thêm code chạy được** — nó là **nội dung chỉ dẫn** (markdown) được phân phối tới dự án đích, cộng với một thay đổi **quy ước** (`CONVENTION.md`). Thành phần:

| Thành phần | Đường dẫn | Vai trò |
|---|---|---|
| Command | `.claude/commands/tn-backlog.md` | Kịch bản điều phối bước 0.5 |
| Skill | `.claude/skills/phan-ra-backlog/SKILL.md` | Persona + luật chia + DoR |
| Reference | `.../references/checklist-14-khia-canh.md` | Checklist quét |
| Reference | `.../references/babok-safe-storymapping.md` | Bản đồ framework |
| Template | `.../templates/backlog-template.md` | Khuôn `backlog.md` 10 mục |
| Quy ước | `.spec/integration/CONVENTION.md` mục 10 | Hợp đồng liên lệnh |

**Bộ máy thực thi là chính agent**, không phải runtime JS — nên "kiến trúc" ở đây là **hợp đồng dữ liệu giữa các lệnh**, và điểm yếu kiến trúc nằm ở chỗ hợp đồng bị nhân bản.

# Domain Model

- **Backlog** (aggregate root) — sở hữu toàn bộ cây; định danh bằng đường dẫn `.spec/main/backlog.md`.
- **Epic** (entity) — `E-<slug>`; sở hữu tập Feature.
- **Feature** (entity) — `F-<slug>`; **khóa nối** tới aggregate `FeatureKnowledge` (`main/feature/<slug>/`).
- **Story** (entity) — `S-<yyyyMMddHHmmss>-<slug-story>`; là **entity duy nhất có vòng đời trạng thái**. `(i-20260905132658-kiem-tra-nhat-quan)` sửa sót cascade của BUG-002 — dòng này còn giữ định dạng cũ `S-<feature-slug>-<nn>`; đây đúng là loại **lệch nội dung** mà `/tn-kiem-tra` **không** bắt được (chỉ soi lệch liên kết).
- **Integration** (aggregate ngoài) — `<id>`; tham chiếu Story qua `backlog_items`, Story tham chiếu ngược qua cột `Integration`.

# Ubiquitous Language

| Thuật ngữ | Nghĩa trong hệ này | KHÔNG phải là |
|---|---|---|
| Epic | Mục tiêu đo bằng KPI, nhiều release | Nhóm việc lớn bất kỳ |
| Feature | Năng lực người dùng gọi tên được | Module kỹ thuật / màn hình |
| Story | Lát cắt dọc có tiêu chí pass/fail | Task, subtask |
| Task | Việc kỹ thuật trong `plan.md` | **Không tồn tại trong backlog** |
| Ready | Đủ 6 điều kiện DoR | "Đã mô tả xong" |
| Done | Test của story đã PASS ở `report.md` | "Đã code xong" |

# Bounded Context

Hai context, ranh giới rõ:

- **Backlog Planning** (`main/backlog.md`) — sở hữu *cái gì cần làm và theo thứ tự nào*.
- **Integration Delivery** (`integration/<id>/`) — sở hữu *một lần thay đổi được đặc tả và thực thi ra sao*.

**Giao diện giữa hai context:** đúng hai trường — `backlog_items` (frontmatter delta) và cột `Integration` (bảng story). Không có chia sẻ nào khác. Đây là chỗ dễ vỡ nhất nếu về sau ai đó thêm dữ liệu chung.

# Aggregate Design

- `Backlog` là aggregate **đơn file** — mọi thay đổi story đi qua việc ghi lại `backlog.md`. Đơn giản, đánh đổi: không có ghi cục bộ từng story ⇒ conflict mức file khi làm song song (đã ghi nhận ở `frd.md` *Rủi Ro Đồng Thời*).
- Bất biến của aggregate: **story ID duy nhất và không tái sử dụng** trong phạm vi một feature.
- `Integration` là aggregate riêng, **bất biến sau `approved`** — vì vậy trạng thái story **không** được lưu trong delta, chỉ lưu ở backlog. Đây là lý do `backlog` không cascade.

# Domain Events

| Event | Phát bởi | Hệ quả |
|---|---|---|
| `StoryDrafted` | `/tn-backlog` | Story vào backlog, chưa chọn được |
| `StoryReadied` | `/tn-backlog` | Đủ DoR ⇒ chọn được vào integration |
| `StoryCommitted` | `/tn-yeu-cau` | `ready` → `in-integration`, gắn `<id>` |
| `StoryCompleted` | `/tn-bao-cao` | `in-integration` → `done` (chỉ khi test PASS) |
| `StoryDropped` | `/tn-backlog` | Giữ dòng, ghi lý do |

Không có event bus — event ở đây là **quy ước ai được đổi trạng thái nào**, ghi cứng ở CONVENTION mục 10.

# Event Storming

Dòng thời gian: `phân rã` → `refine tới ready` → `chọn vào <id>` → `đặc tả 6 doc` → `code` → `test` → `đóng story`. **Điểm nóng (hotspot)** phát hiện được: hai chỗ trạng thái có thể trôi — (1) FRD dừng ở `needs-clarification` sau khi story đã đổi trạng thái; (2) test FAIL nhưng story vẫn bị đánh `done`. Cả hai đã được chặn bằng điều kiện tường minh trong lệnh.

# Data Ownership Matrix

| Dữ liệu | Chủ sở hữu (ghi) | Người đọc |
|---|---|---|
| Cây Epic/Feature/Story, ưu tiên, DoR | `/tn-backlog` | mọi lệnh |
| Trạng thái `ready` ↔ `draft`, `dropped`, **và giải cứu `in-integration` → `ready`** | `/tn-backlog` | `/tn-yeu-cau` |
| Trạng thái `in-integration` + cột `Integration` | `/tn-yeu-cau` | `/tn-bao-cao` |
| Trạng thái `done` | `/tn-bao-cao` | `/tn-backlog` |
| `backlog_items` trong delta | `/tn-yeu-cau` (ghi ở `frd.md`; doc sau copy nguyên) | `/tn-bao-cao` (đọc từ **`frd.md`**) |
| `feature-index.md` — thêm feature **chưa triển khai** | `/tn-backlog` | mọi lệnh |
| `feature-index.md` — cột trạng thái của feature **đã triển khai** | `/tn-yeu-cau` | mọi lệnh |
| Task | `/tn-ke-hoach` (`plan.md`) | — |

**Không có ô nào hai chủ.** Đây là ràng buộc thiết kế chính của integration này.

# Source Of Truth Matrix

| Khái niệm | Source of Truth | Bản sao (chỉ đọc) |
|---|---|---|
| Việc cần làm & thứ tự | `main/backlog.md` | — |
| Task | `<id>/plan.md` | — |
| Liên kết story ↔ `<id>` | cột `Integration` của `backlog.md` | `backlog_items` trong delta |
| Danh mục feature | `main/feature-index.md` | mục 5 của `backlog.md` |
| Quy ước | `.spec/integration/CONVENTION.md` | **3 bản nhúng trong command** ⚠️ |

Dòng cuối là **vi phạm Source of Truth đã biết** — xem *Technical Debt Risks*.

# Historical Data Analysis

Lịch sử story giữ **tại chỗ**: dòng `dropped` không xóa, nhật ký mục 10 append-only. Không có bảng lịch sử riêng — đánh đổi có chủ ý để giữ một file duy nhất đọc được bằng mắt.

# Data Lifecycle Analysis

`draft → ready → in-integration → done` (hoặc `→ dropped` ở bất kỳ đâu). Không có xóa. **Chưa có archive** ⇒ file tăng đơn điệu theo thời gian (đã ghi ở `frd.md` *Rủi Ro Mở Rộng*).

# Architecture Pattern Review

- **Pattern dùng:** *Shared Kernel* (CONVENTION) + *Document-as-State* (markdown là cả dữ liệu lẫn giao diện người đọc).
- **Đã cân nhắc và loại:** lưu backlog dạng JSON/YAML có schema — cho phép validate máy, nhưng mất tính đọc-được-bằng-mắt vốn là giá trị cốt lõi của `.spec/` ("copy `main/` là clone tri thức"). Loại.
- **Đã cân nhắc và loại:** một file mỗi story (`backlog/S-xxx.md`) — hết conflict mức file, nhưng mất cái nhìn tổng thể và tăng số file phải đọc. Loại ở quy mô hiện tại; xem lại nếu vượt ~150 story.
- Không over-engineering: không thêm dependency, không thêm code, không thêm bước bắt buộc.

# API Review

Không có API mạng. "API" ở đây là **giao diện dòng lệnh**:

| Lệnh | Đầu vào | Idempotent? |
|---|---|---|
| `/tn-backlog "<mục tiêu>"` | mô tả tự do | Có — MERGE, giữ ID/trạng thái |
| `/tn-backlog` (rỗng) | — | Có — refine bản có sẵn |
| `/tn-yeu-cau --stories S-a-01,S-a-02` | danh sách story ID | Không — tạo `<id>` mới mỗi lần |

# Integration Review

- **Với `cai-dat-thu-vien`:** file mới được `resolver.discoverOwnedFiles()` nhặt tự động (ADR-007). Đã kiểm chứng: **11 command, 9 skill, 42 file**.
- **Với `/tn-yeu-cau`, `/tn-bao-cao`:** thêm bước có điều kiện, bảo toàn hành vi cũ khi không có backlog.
- **Không tích hợp hệ ngoài** — không Jira, không webhook, không mạng.

# Integration Failure Analysis

| Hỏng ở đâu | Biểu hiện | Xử lý |
|---|---|---|
| `backlog.md` thiếu/hỏng khi `--stories` | Không tìm thấy story | DỪNG, báo rõ, không ghi mù |
| `F-<slug>` không khớp thư mục | Khóa nối gãy | Báo `[HIGH]`, không tự đoán slug |
| `/tn-backlog` dừng giữa chừng | Trạng thái nửa vời | Chạy lại — lệnh này **idempotent** (MERGE), phục hồi được |
| `/tn-yeu-cau` dừng sau khi đổi trạng thái story nhưng trước `registry.md` | Story `in-integration` trỏ tới `<id>` không có trong registry | **KHÔNG chạy lại** — lệnh này KHÔNG idempotent (đẻ `<id>` mới, và story đã bị khoá). Phải dùng `/tn-backlog` giải cứu story về `ready` rồi mới chạy lại. `(i-20260905125211-phan-ra-backlog` BUG-004) |
| Khối CONVENTION nhúng lệch bản chuẩn | Hai lệnh hiểu quy ước khác nhau | **Chưa có kiểm tra tự động** ⚠️ |

# Multi Tenant Review

Không áp dụng — công cụ chạy cục bộ, một người dùng, không có tenant.

# Authentication Review

Không áp dụng — không có xác thực.

# Authorization Review

Không áp dụng — thao tác chạy dưới quyền hệ điều hành của người dùng.

# Permission Scope Matrix

| Chủ thể | Phạm vi ghi |
|---|---|
| `/tn-backlog` | `.spec/main/backlog.md`, `feature-index.md`, `live-spec.md` |
| `/tn-yeu-cau` | `.spec/integration/<id>/**`, cascade `main/`, backlog (trạng thái) |
| CLI `tieu-nhi init` | chỉ `.claude/**` + vùng marker `CLAUDE.md` của target (jail realpath — i-001) |

# Security Threat Model

| STRIDE | Đánh giá |
|---|---|
| Spoofing | Không áp dụng (không danh tính) |
| Tampering | `[LOW]` — sửa tay `backlog.md` làm sai trạng thái; giảm nhẹ bằng git history |
| Repudiation | `[LOW]` — nhật ký mục 10 không bắt buộc ghi tác nhân |
| Information Disclosure | `[LOW]` — KPI/mục tiêu kinh doanh nằm trong repo; rủi ro nếu repo public |
| Denial of Service | Không áp dụng |
| Elevation of Privilege | Không áp dụng |

Tính năng **không mở rộng bề mặt tấn công** của gói phân phối: chỉ thêm file markdown, không thêm code thực thi, không thêm dependency, không có `postinstall`.

# Performance Risks

- `[MEDIUM]` `backlog.md` lớn dần ⇒ mọi lệnh đọc nó tốn context. Ngưỡng cần theo dõi: ~150 story.
- `[LOW]` `/tn-backlog` phải đọc **mọi** `main/feature/*/frd.md` ở bước thu hồi ⇒ chi phí tuyến tính theo số feature.

# Scalability Risks

- `[MEDIUM]` Một file cho toàn bộ backlog không chia được theo nhóm/đội.
- `[LOW]` Bỏ tầng Capability của SAFe ⇒ dự án nhiều nhóm song song có thể thiếu tầng trung gian.

# Observability Gaps

- `[MEDIUM]` Không có cách kiểm tra nhanh "backlog có nhất quán không" — cần lệnh soi chéo (đã đề xuất ở `frd.md`).
- `[LOW]` Không đo được thời gian story nằm ở mỗi trạng thái (không có mốc thời gian chuyển trạng thái).

# Technical Debt Risks

- `[HIGH]` **CONVENTION.md bị nhân bản nguyên văn ở 3 command file** (`tn-yeu-cau`, `tn-khoi-tao`, `tn-backlog`). Nợ này có từ i-001 (2 bản); integration này làm nặng thêm (3 bản). Không có test nào chặn lệch. Integration này đồng bộ bằng script thủ công và kiểm chứng khớp — **nhưng lần sau vẫn có thể lệch**.
  - *Giảm nhẹ đề xuất:* thêm test đối chiếu 3 bản nhúng với `.spec/integration/CONVENTION.md` (rẻ, chặn được vĩnh viễn).
- `[MEDIUM]` Số liệu "N command / M skill" viết cứng rải rác trong tài liệu as-built ⇒ lệch mỗi lần thêm skill. Nên diễn đạt không phụ thuộc con số hoặc sinh tự động.

# ADR Recommendations

| ADR | Quyết định | Lý do | Phương án loại | Hệ quả |
|---|---|---|---|---|
| ADR-008 | **Backlog 3 tầng, KHÔNG có tầng Task** | `plan.md` đã là source of truth của task; hai nguồn ⇒ lệch ngay integration thứ hai | Đủ 4 tầng như SAFe | Task chỉ tồn tại trong phạm vi một `<id>` |
| ADR-009 | **Story là đơn vị chọn vào integration** (không phải Epic/Feature) | Epic không đóng được open question ⇒ gate không mở; Feature quá dài ⇒ phá luật `<id>` bất biến | Chọn theo Feature | Cần gom 3–8 story để chi phí 6 doc đáng bỏ ra |
| ADR-010 | **`backlog.md` sống ở `main/`, KHÔNG cascade** | Trạng thái story thay đổi liên tục; delta thì bất biến ⇒ không thể chứa trạng thái | Đặt backlog trong `<id>` | `backlog` là ngoại lệ duy nhất của luật cascade |
| ADR-011 | **`F-<slug>` = tên thư mục `main/feature/<slug>/`** | Không cần bảng ánh xạ; khóa nối tự nhiên | Sinh ID riêng cho feature | Đổi tên thư mục làm gãy khóa nối ⇒ phải báo lỗi |
| ADR-012 | **Bước 0.5 tùy chọn, không chặn** | Bảo toàn tương thích ngược cho dự án đã cài bản cũ | Bắt buộc backlog | Hai nhánh hành vi trong `/tn-yeu-cau` (1a/1b) |
| ADR-013 | **Mặc định 1 integration = 1 feature**, đa feature là ngoại lệ | Đa feature buộc cascade fan-out, phức tạp hơn nhiều mà lợi ích thấp | Cho chọn tự do | Cần cảnh báo `[HIGH]` + xác nhận người dùng |
| **ADR-018** `(i-20260905132658-kiem-tra-nhat-quan)` | **`blocked` là trạng thái thật, cặp đóng `ready ⇄ blocked`; lý do ghi NGAY TRONG ô trạng thái**: `blocked — <yếu tố chờ>` | `draft` đang gánh hai nghĩa (chưa đủ DoR / đủ DoR nhưng chờ ngoài); nhét lý do vào cùng ô ⇒ **không phải nới bảng story thêm cột thứ 10** cho một trạng thái hiếm | Cột "Chặn bởi" riêng (bảng phình cho mọi dòng) · chỉ là nhãn (không chặn được `--stories`) | R6 kiểm được bằng "có `—` + văn bản không rỗng"; `--stories` từ chối được story `blocked` |
| **ADR-019** `(i-20260905132658-kiem-tra-nhat-quan)` | **`--archive`: write-ahead + idempotent replay.** Thứ tự BẮT BUỘC: (1) ghi `backlog-archive.md` → (2) thay dòng story bằng **tombstone** → (3) nhật ký **cả hai** file. Chạy lại: ID đã có trong archive ⇒ bỏ qua (1), chỉ ghi nốt tombstone | Hai file = hai aggregate = **không có giao dịch chung**. Ghi archive trước ⇒ ngắt giữa chừng chỉ **dư**, không **mất** | Ghi tombstone trước (**mất story** nếu ngắt) · ghi song song | Mất dữ liệu = không thể; trạng thái dư được R7/R8 phát hiện và **tự lành** khi chạy lại |
| **ADR-020** `(i-20260905132658-kiem-tra-nhat-quan)` | **Cổng cấu trúc trước khi `--archive` ghi:** đủ heading `# 1.`…`# 10.` · bảng story mục 6 đủ & đúng thứ tự cột chuẩn · mỗi dòng story khớp số ô với header. Sai ⇒ **TỪ CHỐI ghi** | `--archive` là thao tác **ghi**; cắt dán trên cấu trúc hỏng là **mất dữ liệu thật** — đây là lý do mục này lên `[HIGH]` | Parse bằng thư viện markdown (phá zero-dependency) · không kiểm | Kiểm nông có thể lọt lỗi tinh vi, nhưng chặn được ca hỏng thực tế với chi phí gần bằng 0 |

# Quality Attribute Assessment

| Thuộc tính (ISO 25010) | Đánh giá |
|---|---|
| Functional suitability | Tốt — phủ đúng khoảng trống "chia cả dự án" |
| Compatibility | **Tốt** — tương thích ngược hoàn toàn (ADR-012) |
| Maintainability | **Trung bình** — kéo xuống bởi nợ nhân bản CONVENTION `[HIGH]` |
| Reliability | Trung bình — MERGE idempotent giúp phục hồi, nhưng không có validate cấu trúc |
| Usability | Tốt — một file đọc được bằng mắt, có lệnh gợi ý sẵn ở cuối output |
| Portability | Tốt — chỉ markdown, không phụ thuộc nền tảng |

# Open Questions

Không còn — mọi câu hỏi chặn đã chốt ở `frd.md` mục *Các Câu Hỏi Cần Làm Rõ*.

# Architecture Recommendations

1. `[HIGH]` **Thêm test đối chiếu 3 bản CONVENTION nhúng** với bản chuẩn — chặn vĩnh viễn nợ nặng nhất của kiến trúc này.
2. `[MEDIUM]` Bỏ số liệu viết cứng "N command / M skill" khỏi tài liệu; diễn đạt theo cách không phụ thuộc con số.
3. `[MEDIUM]` Thêm lệnh soi nhất quán backlog ↔ `main/feature/` ↔ `registry.md`.
4. `[LOW]` Xem lại quyết định "một file" nếu backlog vượt ~150 story.
