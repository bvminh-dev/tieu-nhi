---
integration: i-20260905132658-kiem-tra-nhat-quan
feature: kiem-tra-nhat-quan
backlog_items: []
stage: security
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905132658-kiem-tra-nhat-quan` — phần **PV1**. Threat của PV2
> ở `cai-dat-thu-vien/security.md`, của PV3+PV4 ở `phan-ra-backlog/security.md`.
>
> **Khung tham chiếu:** đây không phải ứng dụng web/API/multi-tenant. Không xác thực, phiên, RBAC,
> tenant, upload, cookie, TLS, endpoint ⇒ phần lớn mục OWASP Web/API **không áp dụng**; ghi rõ thay
> vì bịa lỗ hổng.

# Asset Inventory

| Tài sản | Loại | Độ nhạy cảm | Nơi lưu | Ai truy cập |
|---|---|---|---|---|
| `.claude/commands/tn-kiem-tra.md` | Chỉ dẫn cho AI | CAO (điều khiển hành vi agent) | repo → `.claude/` dự án đích | ai sửa repo; ai chạy `npx` |
| Đầu ra báo cáo lệch (stdout) | Dữ liệu kinh doanh dẫn xuất | **TRUNG BÌNH** — chứa mục tiêu/KPI từ `backlog.md` | phù du (không lưu) | người chạy lệnh; ai xem log |
| 4 nguồn được đọc (`backlog.md`, `backlog-archive.md`, `main/feature/**`, `registry.md`) | Tri thức nội bộ | TRUNG BÌNH | `.spec/` repo dự án | ai đọc repo |

# Threat Model (STRIDE)

| STRIDE | Threat | Trust boundary | Tác động | Mitigation | Mức |
|---|---|---|---|---|---|
| **I**nfo Disclosure | Lệnh **in nội dung backlog** (mục tiêu, KPI chưa công bố) ra stdout; log phiên hay bị dán vào ticket/chat | Người dùng → bên thứ ba | Rò rỉ dữ liệu kinh doanh | Không phải lỗ hổng kỹ thuật; cảnh báo trong tài liệu; `.spec/` đã bị chặn khỏi payload (test) | `[LOW]` |
| **R**epudiation | **Không để lại dấu vết đã chạy** (read-only) | Nhật ký as-built | Không chứng minh được "đã kiểm rồi" | Chấp nhận có chủ đích (ADR-015); muốn khác thì phải đổi quyết định read-only | `[MEDIUM]` |
| **D**oS | Backlog rất lớn ⇒ ngốn hết context phiên | Phiên agent | Lệnh không hoàn thành | `--archive` giảm tải; đề xuất `--muc` để lọc | `[MEDIUM]` |
| **E**oP | **(nếu vi phạm ADR-015)** thêm `--sua` ⇒ cấp quyền ghi cho domain **không sở hữu dữ liệu nào** | Bounded context | Leo thang ngang giữa các context; phá Data Ownership | Giữ read-only tuyệt đối | `[MEDIUM]` (nếu vi phạm) |
| **T**ampering | Sửa `tn-kiem-tra.md` trong repo nguồn ⇒ chỉ dẫn độc cho agent ở mọi dự án cài | Repo → dự án đích | Agent làm việc khác điều được yêu cầu | Kế thừa i-001: nguồn chính thức, pin `#<commit>`, review diff, `--dry-run` | `[MEDIUM]` |
| **S**poofing | Không áp dụng — không có danh tính | — | — | — | — |

# Attack Surface

| Bề mặt | Có? | Ghi chú |
|---|---|---|
| Web UI / API / Mobile / Webhook / SSO / Upload | ❌ | Không có tiến trình phục vụ |
| **Export** | ⚠️ | stdout = một dạng "export" dữ liệu nhạy cảm — `[LOW]` |
| **Supply chain** | ✅ | Thêm một file chỉ dẫn vào payload — `[MEDIUM]`, kế thừa i-001 |
| **File system** | ✅ đọc | **Chỉ đọc.** Không mở bề mặt ghi nào |

# Authentication Review

**Không áp dụng** — không đăng nhập/mật khẩu/MFA/JWT.

# SSO Review

**Không áp dụng.**

# Session Review

**Không áp dụng.**

# Authorization Review

**Không áp dụng theo nghĩa RBAC/ABAC.** Cơ chế tương đương là **Data Ownership Matrix**: mỗi ô dữ
liệu có đúng một lệnh được ghi.

- `[HIGH]` "Broken Access Control" phiên bản tài liệu = **một ô dữ liệu có hai chủ**. Lệnh này giữ
  ma trận sạch bằng cách **không ghi gì** (ADR-015). _(OWASP A01 — tương tự)_

# Permission Scope Review

| "Permission" | Scope dự kiến | Scope thực tế | Rủi ro nới quyền | Mức |
|---|---|---|---|---|
| `/tn-kiem-tra` ghi file | **không có** | **không có** | Thêm `--sua` tạo quyền ghi cho domain không sở hữu dữ liệu | `[LOW]` |

# Multi Tenant Security Review

**Không áp dụng** — một người dùng, một máy, một repo.

# API Security Review

**Không áp dụng** — không có endpoint HTTP.

# Injection Risks

- `[LOW]` **Prompt injection** là biến thể injection thật duy nhất: lệnh đọc `backlog.md`, mà nội
  dung đó được agent xử lý như văn bản chỉ dẫn. Giảm nhẹ hiện có: dữ liệu do **chính người dùng**
  viết trong repo của họ ⇒ mô hình đe doạ không có tác nhân ngoài. **Đánh giá lại lên `[HIGH]` nếu
  về sau backlog được nhập từ hệ ngoài (Jira/CSV).**
- `[LOW]` **Path Traversal:** lệnh chỉ đọc, và mọi đường dẫn là hằng số trong chỉ dẫn, không ghép
  từ dữ liệu người dùng ⇒ **không mở thêm bề mặt**. _(OWASP A03)_
- **Không áp dụng:** SQL/NoSQL/LDAP/Command/Template injection.

# XSS Risks

**Không áp dụng** — không render HTML.

# CSRF Risks

**Không áp dụng** — không có request có trạng thái.

# File Upload Risks

**Không áp dụng.**

# Data Protection Review

- `[LOW]` Không có PII/lương/CMND. Dữ liệu nhạy cảm duy nhất chạm tới là **dữ liệu kinh doanh**
  trong backlog, và lệnh **in nó ra**. _(OWASP A02 — không áp dụng theo nghĩa mã hoá)_

# Encryption Review

**Không áp dụng** — không mã hoá at-rest/in-transit; bảo vệ dựa vào quyền truy cập repo.

# Secret Management Review

**Không phát hiện** — không secret, không key, không token, không lifecycle script.

# Audit Review

- `[MEDIUM]` **Lệnh không ghi audit** (read-only). Hệ quả có chủ đích của ADR-015. _(OWASP A09)_

# Security Event Catalog

| Sự kiện | Có ghi log? | Có cảnh báo? | Mức |
|---|---|---|---|
| Chạy `/tn-kiem-tra` | ❌ | ❌ | `[MEDIUM]` — hệ quả read-only |
| Phát hiện lệch `[HIGH]` | ❌ (chỉ in ra màn hình) | ✅ in đậm trong báo cáo | `[LOW]` |

# Monitoring Gaps

- `[MEDIUM]` **Không có gì tự động chạy lệnh này** — nó tuỳ chọn, không phải gate (ADR-015). Lệch
  có thể tồn tại vô hạn cho tới khi ai đó nhớ chạy. Đây là **cái giá đã chọn** để đổi lấy tương
  thích ngược; muốn giảm thì dùng **CI hook của dự án**, **không** biến lệnh thành gate.
- `[LOW]` Không SIEM/alert/anomaly detection — không phù hợp loại công cụ này.

# Data Leakage Risks ⚠️

- `[LOW]` **Stdout** in mục tiêu/KPI chưa công bố; log phiên hay bị dán ra ngoài. Đây là đường rò
  rỉ **thực tế nhất** của tính năng này.
- **Không áp dụng:** API response · export Excel · search result · error message.

# Privilege Escalation Risks ⚠️

- `[MEDIUM]` **(nếu vi phạm ADR-015)** Thêm `--sua` = cấp quyền ghi cho domain không sở hữu dữ liệu
  nào — leo thang **theo chiều ngang** giữa các bounded context.
- `[LOW]` Không có role/permission/delegation ⇒ các dạng leo thang cổ điển **không áp dụng**.

# Security Misconfiguration Risks

- `[LOW]` Không áp dụng: CORS · cookie flag · security header · TLS · server config.

# Incident Response Risks

- `[LOW]` **Không có sự cố nào có thể xảy ra từ lệnh này** — read-only, không ghi, không mạng.
  Trường hợp xấu nhất là báo cáo sai, và cách khắc phục là chạy lại.

# Zero Trust Assessment

| Nguyên tắc | Hiện trạng | Khoảng trống | Mức |
|---|---|---|---|
| Never Trust | Không tin `.spec/` sẵn có — chính lệnh này tồn tại để kiểm chứng nó | Không kiểm nội dung `.spec/` xem có chỉ dẫn cấy vào không | `[LOW]` |
| Always Verify | Đây **là** cơ chế verify của tri thức hệ thống | Chỉ verify **lệch liên kết**, không verify **lệch nội dung** | `[MEDIUM]` |
| **Least Privilege** | **Xuất sắc** — không có quyền ghi nào | — | `[LOW]` |
| Continuous Validation | ❌ không tự chạy | Lệch tài liệu không được kiểm liên tục | `[MEDIUM]` |
| Assume Breach | Không áp dụng — không ghi nên không gây hại | — | — |

# Open Security Questions

Không còn câu hỏi chặn — `open_questions: 0`.

Ghi nhận không chặn: CI hook tuỳ chọn của dự án để chạy lệnh định kỳ — **không** biến lệnh thành
gate.

# Security Recommendations

- `[Quick-win · Least Privilege]` **Giữ read-only tuyệt đối** (ADR-015) — không thêm `--sua`, không
  làm gate. Đây vừa là quyết định kiến trúc vừa là kiểm soát bảo mật.
- `[Quick-win · Data Leakage]` Ghi rõ trong tài liệu: đầu ra lệnh **có thể chứa dữ liệu kinh
  doanh** — cân nhắc trước khi dán log ra ngoài.
- `[Long-term · Continuous Validation]` CI hook **của dự án đích** (tuỳ chọn) để chạy định kỳ.
- `[Long-term · Injection]` Đánh giá lại prompt injection lên `[HIGH]` nếu backlog được nhập từ hệ
  ngoài.
