---
integration: i-001
feature: cai-dat-thu-vien
stage: security
status: approved
open_questions: 0
updated: 2026-06-25
---

> **Bối cảnh:** CLI scaffolder cục bộ, zero-dependency, phân phối GitHub + `npx`. Không có server/API/DB/PII/tenant. Bề mặt tấn công đặc thù: **thực thi mã từ xa qua npx (supply-chain)**, **ghi file vào dự án đích** (path traversal/symlink/tampering ngoài marker), và **injection chỉ dẫn AI** — vì managed block `CLAUDE.md` + skills/commands trở thành *instruction* mà Claude Code ở dự án đích sẽ tuân theo. Phần lớn mục web/IAM/multi-tenant → "Không áp dụng".

# Asset Inventory

| Tài sản | Loại | Độ nhạy cảm | Nơi lưu | Ai truy cập |
|---------|------|-------------|---------|-------------|
| Mã CLI (bin + module) | Code thực thi | Cao (chạy trên máy dev) | Repo GitHub → npx cache | Người chạy `npx` |
| Asset phát hành (`.claude/**` + block template) | Nội dung/chỉ dẫn AI | Trung bình–Cao (điều khiển hành vi agent) | Repo GitHub | CLI đọc, ghi vào target |
| `CLAUDE.md` dự án đích (ngoài marker) | Cấu hình/bí mật dự án | **Cao** (có thể chứa quy ước nội bộ) | Máy dev (target) | CLI chỉ chạm vùng marker |
| File `.claude/` của dự án đích | Cấu hình AI | Trung bình | Máy dev (target) | CLI (chỉ owned file) |
| Backup `.claude/.tieu-nhi-backup/**` | Bản sao nội dung cũ | Trung bình (có thể chứa bí mật cũ) | Máy dev (target) | CLI tạo; người dùng |
| Manifest `.claude/.tieu-nhi.json` | Metadata cài đặt | Thấp | Máy dev (target) | CLI |
| Filesystem máy dev | Tài nguyên hệ thống | **Rất cao** | Máy dev | CLI (quyền OS của user) |

# Threat Model (STRIDE)

| STRIDE | Threat cụ thể | Phần tử/Trust boundary | Tác động | Mitigation | Mức |
|--------|---------------|------------------------|----------|------------|-----|
| **E**oP | `npx github:` tải & chạy mã từ GitHub → RCE trên máy dev nếu repo bị chiếm/giả mạo/typosquat | Ranh giới GitHub → máy dev | Chiếm máy dev, lan rộng | Nguồn chính thức tài liệu hóa; khuyến nghị pin commit SHA `#<sha>`; zero-dependency (không kéo dep lạ); không lifecycle script | `[HIGH]` |
| **T** | Tên file asset chứa `../` hoặc đường dẫn tuyệt đối → ghi đè file NGOÀI `.claude/` target (path traversal / "zip-slip" analog) | Asset → filesystem target | Ghi đè file hệ thống tùy ý | Chuẩn hóa `path.resolve` + bắt buộc dest nằm trong target root; từ chối `..`/absolute | `[CRITICAL]` |
| **T** | File đích là **symlink** (vd `tn-x.md` → `~/.ssh/...`) → ghi đi theo symlink ra ngoài | Filesystem target | Ghi/đè file ngoài ý muốn | `lstat` phát hiện symlink; không follow; ghi nguyên tử tạo file mới (unlink trước rename) | `[HIGH]` |
| **T** | Sửa nội dung `CLAUDE.md` NGOÀI marker; hoặc target có marker giả → merge sai vùng | Ranh giới CLI → CLAUDE.md target | Mất/hỏng nội dung dự án | Chỉ thay vùng giữa cặp marker hợp lệ; fail-safe abort khi marker thiếu/lồng/đa cặp | `[CRITICAL]` |
| **T** (instruction injection) | Asset (block/skill) bị tamper → trở thành **chỉ dẫn độc** cho Claude Code ở mọi dự án cài (persistent prompt injection) | Asset → agent dự án đích | Agent thực thi hành vi độc tại nhiều dự án | Nguồn tin cậy + pin commit + review diff khi cập nhật; in rõ những gì sẽ ghi | `[HIGH]` |
| **I**nfo | Backup chứa `CLAUDE.md`/file cũ có bí mật, bị commit vào git dự án đích | Backup trong target repo | Lộ bí mật qua VCS | Gợi ý `.gitignore` cho `.tieu-nhi-backup/`; tài liệu | `[LOW]` |
| **D**oS | Backup tích lũy mỗi lần `init` → đầy đĩa | Filesystem target | Hết dung lượng | Không tự xóa nhưng tài liệu dọn; cân nhắc giới hạn/`--no-backup` sau | `[LOW]` |
| **R** | Không rõ đã cài bản nào/khi nào → không truy vết được | Target | Khó điều tra sự cố | Manifest (version/commit, files[], installedAt) + log stdout | `[MEDIUM]` |
| **S**poofing | Repo/tổ chức giả mạo `bvminh-dev/tieu-nhi` (fork mạo danh) | Người dùng chọn nguồn | Cài nhầm bản độc | README nêu URL chính thức; khuyến nghị pin SHA | `[MEDIUM]` |
| **E**oP `(i-20260905132658-kiem-tra-nhat-quan)` | **Nới quyền ghi của installer sang `.spec/` "cho tiện nâng cấp quy ước"** | Jail `realpath(target)` + whitelist `.claude/` | Phá chính biện pháp giảm nhẹ Path Traversal mức CRITICAL ở trên; installer chạm được toàn bộ tài liệu dự án | **CẤM theo ADR-016** — nâng cấp quy ước là việc của **command**, không phải installer. Giữ nguyên `src/paths.js`. Cần **test canh** để không bị nới lại | `[CRITICAL]` (nếu vi phạm) |
| **T** `(i-20260905132658-kiem-tra-nhat-quan)` | **Sửa seed CONVENTION** ⇒ đổi hợp đồng quy ước của **mọi** dự án cài về. Trước đây quy ước nằm *bên trong* command (diff to, dễ thấy); nay là file riêng ⇒ **diff nhỏ hơn, dễ lọt review hơn** | Repo tieu-nhi → dự án đích | Agent ở dự án khác làm sai quy ước, ghi sai chỗ, bỏ qua gate | Test đối chiếu seed ↔ `.spec/` của repo (ADR-021); pin `#<commit>`; review diff | `[MEDIUM]` |
| **T** `(i-20260905132658-kiem-tra-nhat-quan)` | **Seed thiếu/rỗng trong payload** ⇒ dự án đích sinh `.spec/` **không có hợp đồng** — hỏng **âm thầm**, không có gì đỏ | Đóng gói → cài | Pipeline chạy không quy ước: không gate, không cascade, không bất biến | **ADR-017:** `validateSource()` ném lỗi nếu thiếu / rỗng / không có dòng phiên bản | `[HIGH]` |
| **T** `(i-20260905132658-kiem-tra-nhat-quan)` | **Xoá khối nhúng mà không đổi test** ⇒ test đếm embedder = 0 nên **tự PASS rỗng** | Lưới an toàn CI | Mất khả năng phát hiện lệch quy ước **mà bảng test vẫn xanh** — nguy hiểm hơn không có test | **ADR-021:** test đảo vai — **chặn tái xuất hiện** khối nhúng + so seed ↔ `.spec/` | `[HIGH]` |
| **T** `(i-20260905132658-kiem-tra-nhat-quan)` | **`--nang-cap-quy-uoc` ghi đè bản thể hiện đã tuỳ biến** của dự án | seed → `.spec/` dự án | Mất quy ước riêng; agent đổi hành vi ngoài ý muốn | Backup `CONVENTION.md.bak-<ts>` **trước** · in **diff** trước khi ghi · **chỉ chạy khi có cờ** · append `live-spec.md` | `[HIGH]` |

# Attack Surface

- **npx fetch (GitHub):** điểm phơi nhiễm chính — thực thi mã từ xa. `[HIGH]`
- **Tham số CLI** (`--target`, args): có thể trỏ ghi sai chỗ. `[MEDIUM]`
- **Asset nội dung** (block/skills/commands): kênh injection chỉ dẫn AI. `[HIGH]`
- **Filesystem target** (file/symlink sẵn có): path traversal/symlink. `[CRITICAL/HIGH]`
- Web UI / Mobile / Upload / Import-Export / Webhook / SSO: **Không áp dụng**.

# Authentication Review

**Không áp dụng** — CLI không có login/JWT/MFA/password/refresh token. Truy cập repo do git/GitHub xử lý (ngoài phạm vi tool).

# SSO Review

**Không áp dụng** — không có OIDC/OAuth2/SAML.

# Session Review

**Không áp dụng** — tiến trình một lần, không session.

# Authorization Review

**Không áp dụng** ở tầng ứng dụng. Phân quyền thực = quyền filesystem OS của user chạy lệnh. `[LOW]` Lưu ý Least Privilege: **không chạy bằng `sudo`/root** (sẽ ghi file thuộc root). Khuyến nghị CLI cảnh báo nếu `uid==0`.

# Permission Scope Review

| Permission | Scope dự kiến | Scope thực tế | Rủi ro nới quyền | Mức |
|------------|---------------|---------------|------------------|-----|
| Ghi file | `.claude/` + vùng marker `CLAUDE.md` trong target cwd | Có thể vượt nếu path traversal/symlink/`--target` sai | Ghi ngoài phạm vi | `[HIGH]` |
| Đọc | Asset trong package root (read-only) | — | — | `[LOW]` |
| Tạo backup | `.claude/.tieu-nhi-backup/` | — | — | `[LOW]` |

Khắc phục: "jail" mọi ghi vào `realpath(target)`; validate `--target` là thư mục tồn tại & ghi được & nằm đúng kỳ vọng.

# Multi Tenant Security Review ⚠️

**Không áp dụng** — không có tenant/dữ liệu chia sẻ. Mỗi lần chạy độc lập trên máy người dùng, không có shared cache/storage giữa các dự án.

# API Security Review

| OWASP API | Endpoint | Vấn đề | Tác động | Mức |
|-----------|----------|--------|----------|-----|
| — | — | **Không áp dụng** (không có HTTP API/BOLA/rate-limit) | — | — |

# Injection Risks

- `[CRITICAL]` **Path Traversal** (OWASP A03/A01): tên file asset hoặc tham số `--target` chứa `../`/absolute → ghi ngoài target. *Khắc phục:* resolve + kiểm tra prefix nằm trong target root; whitelist tên file owned; từ chối ký tự nguy hiểm.
- `[MEDIUM]` **Command Injection:** chỉ phát sinh NẾU CLI shell-out (vd dùng `child_process`/`cp -r`/`rm`). *Khắc phục:* **bắt buộc dùng API `fs` built-in**, KHÔNG gọi shell; nếu cần xóa/copy thì dùng `fs.cp`/`fs.rm` với đường dẫn đã validate.
- `[LOW]` **Marker Injection** vào `CLAUDE.md`: nội dung target chứa chuỗi giống marker → merge nhận diện sai. *Khắc phục:* marker đủ đặc thù; parser nghiêm ngặt (đúng 1 cặp start/end, không lồng), abort nếu bất thường.
- SQL/NoSQL/LDAP/Template Injection: **Không áp dụng** (không có DB/template engine).

# XSS Risks

**Không áp dụng** — không có web UI/HTML render. (Lưu ý gián tiếp: nội dung ghi là Markdown cho agent đọc, không render HTML thực thi.)

# CSRF Risks

**Không áp dụng** — không có phiên/web request.

# File Upload Risks

**Không áp dụng** theo nghĩa upload web. *Tương tự về bản chất:* asset từ GitHub là "file ngoài" được ghi vào máy → đã xử lý ở Path Traversal/Symlink/Supply-chain. Không có thực thi nhị phân, chỉ ghi file văn bản (.md/.json).

# Data Protection Review

- `[LOW]` Không xử lý PII/payroll/national-ID. Dữ liệu nhạy cảm duy nhất có thể chạm: nội dung `CLAUDE.md` cũ khi backup → xử lý ở Data Leakage. *Khắc phục:* minimization — chỉ backup file thực sự bị ghi đè.

# Encryption Review

- `[LOW]` Không cần mã hóa at-rest (file cấu hình cục bộ). In-transit: do `git`/HTTPS của GitHub đảm nhiệm. Không quản lý khóa. *Khuyến nghị (tùy chọn):* nếu cần chống tamper nguồn, dùng git tag đã ký + pin SHA.

# Secret Management Review

- `[LOW]` CLI **không** chứa/đọc/ghi secret (no API key, no token, no connection string). *Khắc phục phòng ngừa:* asset & block template không được nhúng secret; thêm 1 kiểm tra (test) chặn secret lọt vào asset phát hành.

# Audit Review

- `[MEDIUM]` (OWASP A09) Không có audit log bất biến. Tối thiểu: in stdout đầy đủ (file copy/backup/chế độ CLAUDE.md) + manifest ghi version/commit/timestamp/files[] làm dấu vết. *Khuyến nghị:* manifest append lịch sử cài (không chỉ ghi đè bản mới nhất) để truy vết nhiều lần cài.

# Security Event Catalog

| Sự kiện | Có ghi log? | Có cảnh báo? | Mức |
|---------|-------------|--------------|-----|
| Cài thành công | Có (stdout + manifest) | — | `[LOW]` |
| Ghi đè owned file (có backup) | Có (stdout, đường dẫn backup) | In rõ | `[MEDIUM]` |
| Marker `CLAUDE.md` hỏng → abort | Có (stderr) | Có (exit 2) | `[MEDIUM]` |
| Phát hiện path traversal/symlink | Cần (stderr) | **Phải** abort + cảnh báo | `[HIGH]` |
| Chạy bằng root/sudo | Cần | Nên cảnh báo | `[MEDIUM]` |
| Cài thất bại (I/O/quyền) | Có (stderr + exit code) | — | `[MEDIUM]` |

# Monitoring Gaps

- `[LOW]` Không cần SIEM/anomaly detection cho CLI một lần. "Monitoring" = đọc summary + manifest sau cài. Không có gap đáng kể ngoài việc đảm bảo log đủ chi tiết.

# Data Leakage Risks ⚠️

- `[LOW]` Backup `CLAUDE.md` cũ (có thể chứa quy ước/bí mật nội bộ) nằm trong repo dự án đích → lộ nếu commit. *Khắc phục:* gợi ý/ghi `.gitignore` cho thư mục backup; chỉ backup file bị ghi đè.
- `[LOW]` Error message lộ đường dẫn tuyệt đối máy dev (thông tin thấp). *Khắc phục:* thông báo lỗi gọn, không cần che ở môi trường dev cục bộ.
- Export/API/search-result leakage: **Không áp dụng**.

# Privilege Escalation Risks ⚠️

- `[MEDIUM]` (Vertical) Chạy CLI bằng `sudo`/root → file ghi thuộc root, hoặc theo symlink ghi vùng đặc quyền. *Khắc phục:* cảnh báo khi `uid==0`; không yêu cầu quyền cao; chống symlink (xem STRIDE).
- `[HIGH]` (Gián tiếp, instruction-level) Asset bị tamper cài "chỉ dẫn" nâng quyền cho agent ở dự án đích (vd skill bảo agent chạy lệnh nguy hiểm). *Khắc phục:* nguồn tin cậy + pin SHA + review diff cập nhật + in danh sách nội dung sẽ cài.
- `[CRITICAL]` `(i-20260905132658-kiem-tra-nhat-quan)` **(nếu vi phạm ADR-016)** Cho installer ghi `.spec/` = leo thang quyền ghi từ `.claude/` ra **toàn bộ** tài liệu dự án. Đây là rủi ro leo thang nghiêm trọng nhất do integration này đặt ra; đã chặn bằng quyết định kiến trúc, **cần test canh** để không bị nới lại về sau.
- Role/permission/approval-delegation escalation (nghiệp vụ): **Không áp dụng**.

# Security Misconfiguration Risks

- `[MEDIUM]` (OWASP A05) **Lifecycle scripts**: nếu `package.json` có `postinstall`/`prepare` tự chạy → tăng bề mặt thực thi ngầm & phá vỡ `--ignore-scripts`. *Khắc phục:* **không khai báo install/lifecycle script**; mọi tác động chỉ qua lệnh `init` tường minh.
- `[LOW]` Engines: khai báo `engines.node >=18` để tránh chạy trên runtime cũ thiếu API an toàn (`fs.cp`, v.v.).
- CORS/cookie/TLS/header/server config: **Không áp dụng**.

# Incident Response Risks

- `[MEDIUM]` Nếu cài nhầm bản độc/sai → cần khôi phục. *Năng lực hiện có:* backup timestamp cho phép khôi phục thủ công file `.claude/`; nhưng **chưa có `uninstall`/rollback tự động** (ADR-010 hoãn). *Khắc phục ngắn hạn:* tài liệu rõ cách khôi phục từ backup + xóa block giữa marker; manifest hỗ trợ `uninstall` ở integration sau.
- `[LOW]` "Token revoke/account lock": không áp dụng.

# Zero Trust Assessment

| Nguyên tắc | Hiện trạng | Khoảng trống | Mức |
|------------|------------|--------------|-----|
| Never Trust (nguồn) | npx tin repo theo ref | Mặc định lấy nhánh default (không cố định) | `[HIGH]` → khuyến nghị pin SHA |
| Always Verify (ghi) | Validate path/marker/symlink trước ghi | Phụ thuộc hiện thực đúng | `[MEDIUM]` → bắt buộc kiểm tra ở `apply` |
| Least Privilege | Quyền OS user; chỉ ghi trong target | Có thể bị chạy sudo | `[MEDIUM]` → cảnh báo root |
| Continuous Validation | Idempotent + manifest | Không kiểm tra toàn vẹn asset (checksum) | `[LOW]` → tùy chọn checksum |

# Open Security Questions

> Không còn câu hỏi **chặn**. Các mục dưới không chặn (đã có khuyến nghị mặc định), chuyển `/tn-kiem-thu` & `/tn-code` xử lý:

1. (Không chặn) Có cần verify toàn vẹn asset bằng checksum/chữ ký không, hay chỉ dựa pin commit SHA? — *Default: pin SHA + tài liệu nguồn.*
2. (Không chặn) Có thêm cờ `--no-backup` (CI) không, và mặc định có ghi `.gitignore` cho backup không? — *Default: luôn backup; chỉ gợi ý `.gitignore`.*
3. (Không chặn) Mức độ "in trước những gì sẽ cài + xác nhận" (consent) có cần ở i-001 hay đủ với `--dry-run`? — *Default: `--dry-run` + summary là đủ.*

# Security Recommendations

- `[Quick-win · Tampering]` **Jail ghi**: mọi dest phải `realpath` nằm trong `realpath(target)`; từ chối `..`/absolute; whitelist tên owned. (chống Path Traversal — CRITICAL)
- `[Quick-win · Tampering]` **Chống symlink**: `lstat` trước ghi, không follow; tạo file mới + rename nguyên tử. (HIGH)
- `[Quick-win · Tampering]` **CLAUDE.md fail-safe**: chỉ ghi giữa đúng 1 cặp marker; abort khi bất thường, không bao giờ ghi ngoài marker. (CRITICAL)
- `[Quick-win · Misconfig]` **Không lifecycle script**; chỉ `fs` API, **không shell-out** (chống Command Injection). Khai báo `engines.node>=18`.
- `[Supply-chain]` README nêu **nguồn chính thức** + khuyến nghị `npx github:bvminh-dev/tieu-nhi#<sha> init` (pin commit); giữ **zero-dependency**. (HIGH)
- `[Instruction-injection]` In **danh sách nội dung sẽ cài** + hỗ trợ `--dry-run`; tài liệu cảnh báo asset là chỉ dẫn cho AI → chỉ cài từ nguồn tin cậy. (HIGH)
- `[Least Privilege]` Cảnh báo khi chạy bằng root/sudo; không yêu cầu quyền cao.
- `[Audit/IR · long-term]` Manifest lưu lịch sử cài (version/commit/timestamp/files[]); nền cho `uninstall`/rollback ở integration sau; gợi ý `.gitignore` backup.
- `[Hardening · tùy chọn]` Kiểm tra (test) chặn secret lọt vào asset phát hành; cân nhắc checksum asset.
- `[Quick-win · EoP]` `(i-20260905132658-kiem-tra-nhat-quan)` **Test canh ranh giới ghi**: planner/resolver không được sinh đường ghi nào ngoài `.claude/**` + `CLAUDE.md`. Chốt bằng test, không chỉ bằng ADR.
- `[Quick-win · Tampering]` `(i-20260905132658-kiem-tra-nhat-quan)` **ADR-017** — `validateSource()` ném lỗi khi seed CONVENTION thiếu/rỗng/không có dòng phiên bản: bắt lỗi **lúc cài**, không để hỏng âm thầm lúc dùng.
- `[Quick-win · Misconfig]` `(i-20260905132658-kiem-tra-nhat-quan)` **ADR-021** — test phải **chặn tái xuất hiện** khối nhúng, không chỉ so sánh nội dung. *Test xanh giả nguy hiểm hơn không có test.*
- `[Quick-win · Tampering]` `(i-20260905132658-kiem-tra-nhat-quan)` **`--nang-cap-quy-uoc` bốn bước, không bỏ bước**: backup → in diff → chờ cờ tường minh → ghi + append `live-spec.md`.
- `[Supply-chain · long-term]` `(i-20260905132658-kiem-tra-nhat-quan)` Cân nhắc **checksum/chữ ký** cho payload — PV2 làm bề mặt supply chain "phẳng" hơn (sửa 1 file nhỏ thay vì 3 command), đây là cái giá của maintainability và cần bù lại.
