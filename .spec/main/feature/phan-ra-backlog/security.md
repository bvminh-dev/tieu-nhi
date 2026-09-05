---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: security
status: approved
open_questions: 0
updated: 2026-09-05
---

> **Bối cảnh đánh giá:** tính năng này **không thêm code thực thi**, không thêm dependency, không có runtime, không có mạng, không có danh tính người dùng. Nó thêm **file markdown được phân phối tới dự án khác** và các file đó trở thành **chỉ dẫn cho AI**. Vì vậy trục rủi ro thật sự **không phải** OWASP web, mà là **supply chain + prompt/instruction integrity**. Các mục web truyền thống được giữ nguyên theo quy ước và ghi "Không áp dụng" kèm lý do.

# Asset Inventory

| Asset | Giá trị cần bảo vệ | Mức |
|---|---|---|
| `.claude/skills/phan-ra-backlog/**`, `.claude/commands/tn-backlog.md` | **Tính toàn vẹn** — là chỉ dẫn cho AI ở mọi dự án cài | `[HIGH]` |
| `.spec/integration/CONVENTION.md` (+3 bản nhúng) | Tính toàn vẹn & nhất quán — hợp đồng liên lệnh | `[HIGH]` |
| `.spec/main/backlog.md` của dự án đích | **Tính bí mật** — chứa mục tiêu kinh doanh, KPI chưa công bố | `[MEDIUM]` |
| `assets/claude-block.md` → block trong `CLAUDE.md` đích | Tính toàn vẹn — ghi vào repo người khác | `[HIGH]` |

# Threat Model (STRIDE)

| Threat | Kịch bản | Mức | Giảm nhẹ |
|---|---|---|---|
| **T**ampering | Kẻ tấn công sửa nội dung skill trong repo nguồn ⇒ mọi dự án chạy `npx` sau đó nhận chỉ dẫn độc hại | `[HIGH]` | Kế thừa i-001: chỉ cài từ nguồn chính thức, **pin commit SHA**, `--dry-run`, review diff khi cập nhật |
| **T**ampering | ~~Ba bản CONVENTION nhúng lệch nhau~~ | `[HIGH]` | → **ĐÃ ĐÓNG TẬN GỐC** `(i-20260905132658-kiem-tra-nhat-quan)`: khối nhúng bị **xoá hẳn**, chỉ còn **một** seed (ADR-014). Test đổi vai sang **chặn tái xuất hiện** khối nhúng (ADR-021) |
| **I**nformation Disclosure | `backlog.md` chứa KPI/chiến lược bị public cùng repo | `[MEDIUM]` | Cảnh báo trong tài liệu; quyết định public/private thuộc dự án đích |
| **R**epudiation | Nhật ký backlog không ghi tác nhân ⇒ không truy được ai đổi trạng thái | `[LOW]` | Git history bù đắp |
| **E**levation of Privilege | Không áp dụng — không có mô hình quyền | — | — |
| **S**poofing | Không áp dụng — không có danh tính | — | — |
| **D**enial of Service | Không áp dụng — không có dịch vụ | — | — |
| **D**enial of Service `(i-20260905132658-kiem-tra-nhat-quan)` | **`--archive` bị ngắt giữa chừng** ⇒ backlog ở trạng thái nửa vời, **mọi lệnh sau đọc sai** | `[HIGH]` → `[LOW]` sau giảm nhẹ | **ADR-019** write-ahead + idempotent replay: ghi archive **trước**, tombstone **sau** ⇒ ngắt giữa chừng chỉ **dư**, không **mất**; chạy lại **tự lành**; R7/R8 của `/tn-kiem-tra` phát hiện |
| **T**ampering `(i-20260905132658-kiem-tra-nhat-quan)` | **`--archive` cắt dán trên `backlog.md` hỏng cấu trúc** ⇒ mất dữ liệu thật (đây là **ghi**, không phải đọc) | `[HIGH]` | **ADR-020** cổng kiểm cấu trúc trước khi ghi; sai ⇒ **TỪ CHỐI chạy** |
| **I**nformation Disclosure `(i-20260905132658-kiem-tra-nhat-quan)` | **`backlog-archive.md` mở rộng bề mặt rò rỉ** — thêm một file chứa mục tiêu/KPI trong repo | `[LOW]` | Nằm trong `.spec/main/` ⇒ được luật chặn payload phủ **tự động** theo tiền tố, không cần luật mới. Archive **không** làm dữ liệu bớt nhạy cảm, chỉ bớt được đọc |
| **R**epudiation `(i-20260905132658-kiem-tra-nhat-quan)` | **Ghi nhật ký chỉ một đầu** khi archive ⇒ mở file kia ra không biết dòng đó từ đâu tới | `[MEDIUM]` | **Bắt buộc ghi nhật ký CẢ HAI file** |

# Attack Surface

Bề mặt **không tăng** so với i-001. Cụ thể tính năng này thêm: 5 file markdown tĩnh, 0 dòng code thực thi, 0 dependency, 0 script vòng đời npm, 0 điểm cuối mạng, 0 lệnh shell.

Bề mặt duy nhất kế thừa: `npx github:...` tải và chạy mã từ GitHub (đã đánh giá ở i-001, không đổi).

# Authentication Review

Không áp dụng — không có cơ chế xác thực.

# SSO Review

Không áp dụng.

# Session Review

Không áp dụng — không có phiên.

# Authorization Review

Không áp dụng — mọi thao tác chạy dưới quyền hệ điều hành của người dùng gọi lệnh.

# Permission Scope Review

Phạm vi ghi của tính năng nằm trọn trong `.spec/` của dự án đích (do agent thực hiện) và `.claude/` (do CLI thực hiện, có jail `realpath` từ i-001). **Không mở rộng** phạm vi ghi so với i-001.

# Multi Tenant Security Review

Không áp dụng — công cụ một người dùng, chạy cục bộ, không có tenant.

# API Security Review

Không áp dụng — không có API. Giao diện duy nhất là slash-command cục bộ.

# Injection Risks

- `[LOW]` **Instruction injection** (biến thể đáng kể duy nhất): nội dung `backlog.md` do người dùng/agent viết được các lệnh sau đọc lại như chỉ dẫn. Một story có mô tả cố ý chèn mệnh lệnh có thể lái hành vi lệnh sau.
  - *Giảm nhẹ hiện có:* nội dung nằm trong repo của chính người dùng, do chính họ hoặc agent của họ sinh ra — không phải đầu vào từ bên thứ ba. Rủi ro thực tế thấp.
  - *Không giảm nhẹ được bằng kỹ thuật* ở tầng này; ghi nhận để không bị quên khi về sau có nguồn backlog từ hệ ngoài (Jira import) — **lúc đó rủi ro sẽ tăng lên `[HIGH]`**.
- SQL/Command/LDAP injection: Không áp dụng — không có truy vấn, không gọi shell.

# XSS Risks

Không áp dụng — không render HTML, không có trình duyệt.

# CSRF Risks

Không áp dụng — không có HTTP.

# File Upload Risks

Không áp dụng — không nhận tệp tải lên.

# Data Protection Review

- `backlog.md` là **văn bản thuần, không mã hóa**, nằm trong repo. Đúng như thiết kế (`.spec/` phải đọc được và clone được).
- `[MEDIUM]` Dự án đích cần tự quyết định: nếu KPI/chiến lược là bí mật thì repo phải private. Đã ghi cảnh báo tương ứng ở `frd.md` *Rủi Ro Bảo Mật*.
- Không có PII: backlog mô tả năng lực hệ thống, không chứa dữ liệu cá nhân.

# Encryption Review

Không áp dụng — không lưu trữ bí mật, không truyền dữ liệu.

# Secret Management Review

Không phát hiện — tính năng không đọc, ghi, hay yêu cầu bất kỳ secret nào. Cần **giữ nguyên tính chất này**: `backlog.md` tuyệt đối không phải chỗ ghi khóa/token.

# Audit Review

- Nhật ký thay đổi backlog: mục 10 của `backlog.md`, **append-only**, ghi thêm/sửa/`dropped`/chuyển trạng thái.
- `[LOW]` Không bắt buộc ghi **tác nhân** (lệnh nào, ai chạy) ⇒ truy vết dựa vào git history.
- Dòng `dropped` **không được xóa** — vừa là luật nghiệp vụ vừa là yêu cầu audit.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` **`--archive` phải ghi nhật ký ở CẢ HAI file** (`backlog.md` và `backlog-archive.md`). Ghi một đầu ⇒ đầu kia mất truy vết nguồn. _(OWASP A09)_
- `(i-20260905132658-kiem-tra-nhat-quan)` **Tombstone là yêu cầu audit, không chỉ là tiện ích**: nó giữ khả năng trả lời "story này đi đâu" sau khi rời `backlog.md`. Luật **R7** của `/tn-kiem-tra` canh điều đó.
- `[LOW]` `(i-20260905132658-kiem-tra-nhat-quan)` Đặt/gỡ `blocked` phải ghi nhật ký kèm **lý do + yếu tố chờ** — không có lý do thì R6 báo `[MEDIUM]`.

# Security Event Catalog

| Sự kiện đáng ghi nhận | Hiện có? |
|---|---|
| Story chuyển `in-integration` (gắn `<id>`) | ✅ nhật ký mục 10 |
| Story chuyển `done` | ✅ nhật ký mục 10 |
| Story `dropped` + lý do | ✅ nhật ký mục 10 |
| Khối CONVENTION nhúng lệch bản chuẩn | ❌ **không phát hiện được** |
| `F-<slug>` gãy khóa nối | ⚠️ chỉ báo khi lệnh chạy tới |

# Monitoring Gaps

- `[HIGH]` Không có kiểm tra tự động phát hiện **3 bản CONVENTION lệch nhau** — đây là khoảng hở giám sát nghiêm trọng nhất của integration này.
- `[MEDIUM]` Không có kiểm tra nhất quán backlog ↔ `main/feature/` ↔ `registry.md`.

# Data Leakage Risks ⚠️

- `[MEDIUM]` **`backlog.md` bị phân phối ngược:** nếu ai đó tự thêm `.spec/` vào gói phân phối, backlog (chứa KPI nội bộ) của repo nguồn sẽ bị copy sang mọi dự án đích.
  - *Đã chặn:* `package.json > files` **không** bao gồm `.spec/`, và `frd.md` của i-001 đã ghi rõ `.spec/` ngoài phạm vi phân phối. Đã kiểm chứng: `resolver` chỉ nhặt `.claude/**` + `assets/claude-block.md`.
  - *Cảnh báo cho tương lai:* đây chính là loại lỗi đã xảy ra ở BUG-001 (rác/artifact bị phân phối ngược). **Không được thêm `.spec/` vào `files`.**
- `[LOW]` KPI trong backlog lộ nếu repo dự án đích public — thuộc quyết định của dự án đích.

# Privilege Escalation Risks ⚠️

Không phát hiện — không có mô hình quyền, không có leo thang. Tính năng không thêm khả năng ghi ngoài phạm vi đã có (jail `.claude/` + vùng marker `CLAUDE.md`, i-001).

# Security Misconfiguration Risks

- `[MEDIUM]` Người dùng cài từ **nhánh mặc định** thay vì pin commit ⇒ nhận nội dung thay đổi mà không review. Kế thừa từ i-001, không phải rủi ro mới; README đã hướng dẫn pin SHA.
- `[LOW]` Người dùng sửa tay `backlog.md` sai cấu trúc ⇒ lệnh đọc nhầm. Chưa có validate cấu trúc.

# Incident Response Risks

- Khôi phục dựa hoàn toàn vào **git** (backlog nằm trong repo) và cơ chế backup `.claude/.tieu-nhi-backup/<timestamp>/` của i-001. Đủ cho mức rủi ro của công cụ này.
- `[LOW]` Không có cách "rollback trạng thái story" bằng lệnh — phải sửa tay hoặc dùng git revert.

# Zero Trust Assessment

Mô hình Zero Trust **không áp dụng trực tiếp** (không có định danh, mạng, hay dịch vụ). Nguyên tắc áp dụng được và **đã** được tuân thủ:

| Nguyên tắc | Áp dụng |
|---|---|
| Verify explicitly | `validateSource()` kiểm toàn vẹn nguồn trước khi copy |
| Least privilege | Chỉ ghi `.claude/` + vùng marker; jail `realpath`; không theo symlink |
| Assume breach | Backup trước ghi đè; manifest ghi file đã cài; khuyến nghị pin commit |

# Open Security Questions

Không còn câu hỏi chặn.

# Security Recommendations

1. `[HIGH]` **Thêm test đối chiếu 3 bản CONVENTION nhúng với `.spec/integration/CONVENTION.md`.** Đây vừa là khuyến nghị kiến trúc vừa là khuyến nghị bảo mật: nó là kiểm soát duy nhất chặn được threat *Tampering* mức `[HIGH]` ở trên, và rẻ.
2. `[MEDIUM]` Giữ nguyên luật **không phân phối `.spec/`** — thêm nó vào `package.json > files` sẽ gây rò rỉ KPI nội bộ ra mọi dự án đích.
3. `[MEDIUM]` Ghi rõ trong tài liệu: `backlog.md` **không phải** chỗ để secret/khóa/token.
4. `[LOW]` Khi nào có nhập backlog từ hệ ngoài (Jira/CSV), **đánh giá lại** mục *Injection Risks* — lúc đó instruction injection lên `[HIGH]`.
5. `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **ADR-019 — `--archive` ghi archive TRƯỚC, tombstone SAU, idempotent.** Thứ tự này là ranh giới giữa "dư dữ liệu, tự lành" và "mất dữ liệu, không cứu được".
6. `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **ADR-020 — cổng kiểm cấu trúc trước mọi thao tác ghi vào `backlog.md`.** Đọc sai thì chạy lại được; ghi sai thì mất dữ liệu.
7. `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Luật **không phân phối `.spec/`** nay phủ luôn `backlog-archive.md` theo tiền tố — **không** cần luật mới, nhưng cần test xác nhận điều đó vẫn đúng.
8. `[LOW]` `(i-20260905132658-kiem-tra-nhat-quan)` Archive **không phải** biện pháp giảm phơi nhiễm dữ liệu — nếu mục tiêu là giảm rò rỉ thì phải dùng cách khác.
