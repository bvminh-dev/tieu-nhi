---
integration: i-20260905132658-kiem-tra-nhat-quan
feature: kiem-tra-nhat-quan
backlog_items: []
stage: tech
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905132658-kiem-tra-nhat-quan` — phần **PV1**. ADR chung của
> integration nằm rải theo feature: **ADR-015** ở đây · **ADR-014/016/017/021** ở
> `cai-dat-thu-vien/tech.md` · **ADR-018/019/020** ở `phan-ra-backlog/tech.md`.

# Tóm Tắt Kiến Trúc

`/tn-kiem-tra` là **chỉ dẫn markdown cho agent**, không có code chạy được. Nó là một
**Read-only Checker** đối chiếu 3 nguồn dữ liệu đã tồn tại; không sở hữu dữ liệu nào, không phát
event nào, không ghi file nào.

**Bất biến kiến trúc:** không có mũi tên ghi nào đi ra từ lệnh này.

# Domain Model

**Consistency Audit** — domain **Supporting**, đặc thù ở chỗ **không sở hữu dữ liệu**. Nó đọc
*Backlog Planning* (`backlog.md`, `backlog-archive.md`), *Integration Delivery* (`registry.md`,
`integration/<id>/`) và *Knowledge Base* (`main/feature/**`, `feature-index.md`).

- `[HIGH]` **Domain Risk / lý do kiến trúc của read-only:** một domain không sở hữu dữ liệu mà lại
  được ghi thì phá vỡ Data Ownership của cả 3 domain kia (mỗi ô dữ liệu hiện có **đúng một** lệnh
  được ghi). Read-only không phải "lựa chọn cho an toàn" — nó là hệ quả của mô hình domain.
  _(DDD Strategic Design)_

# Ubiquitous Language

| Khái niệm | Vấn đề | Khuyến nghị |
|---|---|---|
| **Lệch liên kết** (link drift) | Bị gọi chung là "lệch" | Loại **được** R1–R8 phủ: khoá nối gãy, `<id>` mồ côi, thiếu dòng index |
| **Lệch nội dung** (content drift) | Người dùng dễ tưởng lệnh phủ luôn | Loại **KHÔNG** được phủ: định dạng ID cũ, thuật ngữ lỗi thời |
| Lệch | Lẫn với "bug" của code | Dùng "lệch (drift)", không dùng "lỗi" |

- `[MEDIUM]` Không tách tên hai loại lệch ⇒ người dùng tin nhầm rằng `/tn-kiem-tra` phủ mọi loại.
  Bằng chứng loại thứ hai có thật: BUG-002 bỏ sót định dạng story ID ở 2 file mà mọi liên kết vẫn
  đúng. _(Ubiquitous Language)_

# Bounded Context

Quan hệ với mọi context khác là **chỉ-đọc**. Không ACL (cùng repo, cùng người dùng).

- `[MEDIUM]` **Context Coupling Risk:** lệnh đọc **cấu trúc bên trong** của context khác (bảng
  story, cột registry). Đổi định dạng bảng ⇒ gãy luật mà không ai báo. Giảm nhẹ: luật viết theo
  **khoá logic** (ID story, `<id>`, `<slug>`), **không theo vị trí cột**.

# Aggregate Design

Không sở hữu aggregate nào. Đọc **Backlog**, **BacklogArchive**, **Integration**, **FeatureKnowledge**.

- `[HIGH]` Phải nạp **`backlog.md` ∪ `backlog-archive.md`** như một tập story duy nhất. Bỏ sót
  archive ⇒ **dương tính giả hàng loạt** ngay sau lần `--archive` đầu tiên, làm mất niềm tin vào
  lệnh và hỏng chính mục tiêu của PV1.

# Domain Events

| Command | Event | Policy |
|---|---|---|
| `/tn-kiem-tra` | *(không phát event)* | — |

Đúng thiết kế. **Missing/duplicate/circular: Không phát hiện.**

# Event Storming

`[Người dùng] --/tn-kiem-tra--> (không có event) --> Read Model: BẢNG LỆCH ra stdout`

- `[LOW]` **Read Model phù du** — chỉ ra stdout, không lưu, không truy vấn lại được. Hệ quả có chủ
  đích của read-only.

# Data Ownership Matrix

| Data Item | Owner | Consumer | Quyền sửa |
|---|---|---|---|
| Báo cáo lệch | **không ai** (phù du) | người dùng | — |
| 4 nguồn được đọc | các lệnh pipeline khác | `/tn-kiem-tra` (**chỉ đọc**) | **không** |

# Source Of Truth Matrix

| Data Item | Source of Truth | Quy tắc khi conflict |
|---|---|---|
| Trạng thái story | **hợp của `backlog.md` và `backlog-archive.md`** | Có ở cả hai ⇒ **R8** `[HIGH]` |
| Liên kết story ↔ `<id>` | **cột `Integration`** (CONVENTION mục 8) | Lệch ⇒ **R2/R3** |
| Danh mục feature | thư mục `main/feature/<slug>/` | Thiếu dòng index ⇒ **R5** |

# Historical Data Analysis

- `[HIGH]` `backlog-archive.md` là dữ liệu **lịch sử vẫn phải đọc** — khác với delta `<id>` (bất
  biến, không cần đối chiếu ngoài R4). Xem *Aggregate Design*.

# Data Lifecycle Analysis

Lệnh không tạo/sửa/xoá dữ liệu ⇒ **không tham gia vòng đời nào**. Retention/Archiving/Purging:
không áp dụng.

# Architecture Pattern Review

**Read-only Checker / Linter** tách hẳn khỏi mọi lệnh ghi.

- `[MEDIUM]` **Under-engineering có chủ đích:** không parse markdown bằng thư viện (giữ
  zero-dependency, và bộ máy thực thi là agent đọc hiểu). Chi phí: luật phải diễn đạt đọc-hiểu
  được thay vì query được.
- `[LOW]` Không over-engineer: không cache, không index, không CI hook.

# API Review

| Lệnh | Tham số | Idempotency |
|---|---|---|
| `/tn-kiem-tra` | *(không)* | ✅ tuyệt đối (read-only) |

- `[LOW]` Đề xuất tương lai: `--muc <HIGH|MEDIUM|LOW>` để lọc đầu ra ở dự án lớn.

# Integration Review

**Không có hệ ngoài** — không gọi mạng, không gọi shell, zero-dependency.

# Integration Failure Analysis

| Kịch bản | Còn chạy? | Mất dữ liệu? | Xử lý |
|---|---|---|---|
| Chưa có `.spec/` | ✅ | Không | In hướng dẫn bắt đầu, thoát sạch, **không tạo thư mục** |
| `backlog.md` hỏng cấu trúc | ✅ | Không | `[HIGH]` báo lệch, **dừng phần backlog**, không đoán mò; phần khác vẫn kiểm |
| Chạy song song với lệnh ghi | ✅ | Không | `[MEDIUM]` có thể báo lệch giả; chạy lại là đủ |

# Multi Tenant Review

**Không áp dụng.**

# Authentication Review

**Không áp dụng.**

# Authorization Review

**Không áp dụng** — thay thế là Data Ownership Matrix; read-only giữ ma trận đó sạch.

# Permission Scope Matrix

| "Permission" | Scope | Vấn đề |
|---|---|---|
| `/tn-kiem-tra` ghi file | **KHÔNG CÓ** | Không phát hiện (ADR-015) |

# Security Threat Model

| STRIDE | Threat | Biện pháp | Mức |
|---|---|---|---|
| Information Disclosure | In `backlog.md` (KPI, mục tiêu kinh doanh chưa công bố) ra stdout/log | Không phải lỗ hổng kỹ thuật; cảnh báo khi chia sẻ log; `.spec/` đã bị chặn khỏi payload | `[LOW]` |
| Repudiation | Không để lại dấu vết đã chạy | Chấp nhận có chủ đích | `[MEDIUM]` |
| Denial of Service | Backlog rất lớn ⇒ ngốn context | `--muc` (tương lai); archive giảm tải | `[MEDIUM]` |
| Tampering / Spoofing / EoP | Không ghi gì, không có danh tính | — | — |

# Performance Risks

- `[MEDIUM]` Đọc **toàn bộ** `main/feature/*/` + backlog + archive + registry ⇒ chi phí **tuyến
  tính**, không index, không cache. Ở dự án lớn có thể tốn context **hơn cả lệnh sinh ra dữ liệu**.

# Scalability Risks

- `[MEDIUM]` 50+ feature ⇒ nên có chế độ lọc.
- `[HIGH]` Kế thừa điểm gãy chung: `backlog.md` một-file, 1.000+ story thì mô hình sụp. Ngoài phạm
  vi integration này.

# Observability Gaps

- `[MEDIUM]` Không biết lần cuối kiểm khi nào, kết quả ra sao. Muốn theo dõi **xu hướng lệch** thì
  phải đổi quyết định read-only — đó là cái giá đã cân nhắc và chấp nhận.

# Technical Debt Risks

- `[MEDIUM]` **R1–R8 là danh sách cứng trong markdown**, không mở rộng theo dự án được.
- `[MEDIUM]` **Không phủ lệch nội dung** — giới hạn phạm vi có chủ đích, đã ghi vào backlog.

# ADR Recommendations

| ID | Decision | Reason | Alternative | Trade-Off | Consequence |
|----|----------|--------|-------------|-----------|-------------|
| **ADR-015** | **`/tn-kiem-tra` read-only tuyệt đối**, không ghi, **không làm gate** | *Consistency Audit* không sở hữu dữ liệu nào ⇒ cho ghi là phá Data Ownership của 3 domain kia; không làm gate ⇒ giữ tương thích ngược của bước tuỳ chọn | `--sua` tự vá lệch cơ giới · gọi từ `/tn-code` như gate cứng | Người dùng phải tự chạy lệnh khắc phục | Rủi ro dữ liệu của tính năng này = **0**; ranh giới quyền ghi không bị nới |

**Bộ luật thi hành (R1–R8)** — chi tiết và mức rủi ro ở [frd.md](frd.md) mục *Business Rule Còn
Thiếu*. Nguyên tắc hiện thực: mỗi luật diễn đạt theo **khoá logic**, không theo vị trí cột.

# Quality Attribute Assessment

| Thuộc tính (ISO 25010) | Đánh giá | Mức rủi ro |
|---|---|---|
| Security | **Giữ nguyên** — không nới ranh giới ghi | `[LOW]` |
| Reliability | Không thể làm hỏng dữ liệu | `[LOW]` |
| Operability | Trả lời được "tài liệu của tôi còn nhất quán không?" | `[LOW]` |
| Compatibility | Tuỳ chọn, không chặn lệnh nào | `[LOW]` |
| Testability | Kiểm được bằng cách dựng cây `.spec/` lệch rồi soi đầu ra | `[LOW]` |
| Performance | Tuyến tính theo quy mô | `[MEDIUM]` |
| Observability | Không lưu kết quả | `[MEDIUM]` |
| Scalability | Kế thừa điểm gãy một-file | `[HIGH]` |
| Availability | Không áp dụng | — |

# Open Questions

Không còn câu hỏi chặn — `open_questions: 0`.

# Architecture Recommendations

- `[1 — Boundary]` **Giữ read-only.** Không thêm `--sua`, không làm gate. Đây là ADR-015, và là hệ
  quả của mô hình domain chứ không phải sở thích.
- `[2 — Historical Data]` **Luôn nạp `backlog-archive.md` cùng `backlog.md`** — bỏ sót là hỏng
  chính mục tiêu tính năng.
- `[3 — Coupling]` Diễn đạt R1–R8 theo **khoá logic**, không theo vị trí cột.
- `[4 — Language]` In rõ trong báo cáo rằng lệnh phủ **lệch liên kết**, không phủ **lệch nội dung**.
- `[5 — Scalability]` Ghi `--muc` và điểm gãy 1.000+ story vào backlog; không làm bây giờ.
