---
integration: i-20260905132658-kiem-tra-nhat-quan
features: [kiem-tra-nhat-quan, phan-ra-backlog, cai-dat-thu-vien]
feature: kiem-tra-nhat-quan
backlog_items: []
stage: security
status: approved
open_questions: 0
updated: 2026-09-05
---

> **Khung tham chiếu.** Đây **không** phải ứng dụng web/API/multi-tenant. Không có xác thực, phiên,
> RBAC, tenant, upload, cookie, TLS, endpoint. Vì vậy nhiều mục OWASP Web/API **không áp dụng** —
> ghi rõ thay vì bịa lỗ hổng. **Ba bề mặt tấn công thật** của hệ này là:
> **(1)** *"nội dung trở thành chỉ dẫn cho AI"* — payload cài vào `.claude/` điều khiển hành vi
> agent ở **mọi dự án** cài về (supply chain, đã ghi ở i-001);
> **(2)** *ranh giới quyền ghi file* — installer bị jail trong `realpath(target)`, chỉ `.claude/` +
> vùng marker `CLAUDE.md`;
> **(3)** *rò rỉ dữ liệu kinh doanh* trong `.spec/` (backlog, KPI) ra ngoài repo/log.
> Integration này chạm **cả ba**.

# Asset Inventory

| Tài sản | Loại | Độ nhạy cảm | Nơi lưu | Ai truy cập |
|---|---|---|---|---|
| **Seed CONVENTION** `.claude/tieu-nhi/CONVENTION.md` (**mới**) | **Chỉ dẫn cho AI** | **CAO** — điều khiển hành vi agent ở mọi dự án cài về | repo `bvminh-dev/tieu-nhi` → `.claude/` dự án đích | ai sửa được repo; ai chạy `npx` |
| Bản thể hiện `.spec/integration/CONVENTION.md` | Chỉ dẫn cho AI (per-project) | CAO | `.spec/` dự án đích | người dùng dự án; 3 lệnh bootstrap |
| `.claude/commands/tn-*.md` (thêm `tn-kiem-tra.md`) | Chỉ dẫn cho AI | CAO | như trên | như trên |
| `main/backlog.md` + **`main/backlog-archive.md`** (mới) | **Dữ liệu kinh doanh** — mục tiêu, KPI, ưu tiên chưa công bố | **TRUNG BÌNH–CAO** | `.spec/` trong repo dự án | ai đọc được repo; ai xem log lệnh |
| `.spec/integration/**`, `registry.md` | Tri thức nội bộ | TRUNG BÌNH | repo dự án | như trên |
| Backup `CONVENTION.md.bak-<ts>` (**mới**, ADR-016) | Bản quy ước cũ (có thể đã tuỳ biến) | TRUNG BÌNH | `.spec/integration/` | người dùng dự án |
| Backup `.claude/.tieu-nhi-backup/<ts>/` | File bị ghi đè | TRUNG BÌNH | `.claude/` dự án đích | người dùng dự án |
| Mã nguồn `src/*`, `bin/cli.js` | Mã thực thi | CAO | repo | maintainer |

- `[MEDIUM]` **Tài sản mới có độ nhạy cao nhất là seed CONVENTION.** Nó vừa được sinh ra trong
  integration này, vừa là thứ **điều khiển hành vi AI** ở mọi dự án cài về.
- `[LOW]` `backlog-archive.md` kế thừa **nguyên vẹn** mức nhạy cảm của `backlog.md` — archive
  **không** làm dữ liệu bớt nhạy cảm, chỉ làm nó bớt được đọc.

# Threat Model (STRIDE)

| STRIDE | Threat cụ thể | Phần tử / Trust boundary | Tác động | Mitigation | Mức |
|---|---|---|---|---|---|
| **T** — Tampering | **Sửa seed CONVENTION ⇒ đổi hợp đồng quy ước của MỌI dự án cài về.** Trước PV2, quy ước nằm *bên trong* command (diff to, dễ thấy khi review); nay là file riêng — **diff nhỏ hơn, dễ lọt review hơn** | Ranh giới repo tieu-nhi → dự án đích | Agent ở dự án khác làm sai quy ước, ghi sai chỗ, bỏ qua gate | Test đối chiếu seed ↔ `.spec/` của repo (ADR-021); README khuyến nghị **pin `#<commit>`**; review diff khi cập nhật | `[MEDIUM]` |
| **T** — Tampering | **`--nang-cap-quy-uoc` ghi đè bản thể hiện đã tuỳ biến của dự án** | Ranh giới seed → `.spec/` dự án | Mất quy ước riêng; agent đổi hành vi ngoài ý muốn | **ADR-016 bắt buộc:** backup `CONVENTION.md.bak-<ts>` **trước** · in **diff** trước khi áp dụng · **chỉ chạy khi người dùng gõ cờ** · append `live-spec.md` | `[HIGH]` |
| **E** — Elevation of Privilege | **Nới quyền ghi của installer sang `.spec/` "cho tiện nâng cấp quy ước"** | Jail `realpath(target)` + whitelist `.claude/` | Phá biện pháp giảm nhẹ Path Traversal mức CRITICAL của i-001; installer chạm được toàn bộ tài liệu dự án | **CẤM theo ADR-016** — nâng cấp là việc của command, không phải installer. Giữ nguyên `src/paths.js` | `[CRITICAL]` (nếu vi phạm) |
| **T** — Tampering | **Seed thiếu/rỗng trong payload ⇒ dự án đích sinh `.spec/` không có hợp đồng** — hỏng **âm thầm**, không có gì đỏ | Đóng gói → cài | Pipeline chạy không quy ước: không gate, không cascade, không bất biến | **ADR-017:** `validateSource()` ném lỗi nếu thiếu / rỗng / không có dòng phiên bản; test chặn ở CI | `[HIGH]` |
| **T** — Tampering | **Xoá khối nhúng mà không đổi test ⇒ test đếm embedder = 0 nên tự PASS rỗng** | Lưới an toàn CI | Mất hoàn toàn khả năng phát hiện lệch quy ước, mà bảng test vẫn xanh | **ADR-021:** test đảo vai — chặn *tái xuất hiện* khối nhúng + so seed ↔ `.spec/` | `[HIGH]` |
| **I** — Information Disclosure | `/tn-kiem-tra` **in nội dung backlog** (mục tiêu, KPI chưa công bố) ra stdout; log phiên có thể được chia sẻ/dán vào ticket | Ranh giới người dùng → bên thứ ba | Rò rỉ dữ liệu kinh doanh | Không phải lỗ hổng kỹ thuật; cảnh báo trong tài liệu; `.spec/` **đã bị chặn** khỏi payload (test TC-B09) | `[LOW]` |
| **I** — Information Disclosure | **`backlog-archive.md` mở rộng bề mặt rò rỉ** — thêm một file chứa dữ liệu kinh doanh trong repo | Repo (nhất là repo public) | Như trên | Cùng biện pháp: nằm trong `.spec/`, đã bị chặn khỏi payload; luật TC-B09 phủ **tự động** vì cùng tiền tố `.spec/` | `[LOW]` |
| **R** — Repudiation | `/tn-kiem-tra` **không để lại dấu vết đã chạy** | Nhật ký as-built | Không chứng minh được "đã kiểm rồi" | Chấp nhận có chủ đích (ADR-015 read-only). Nếu cần thì phải đổi quyết định read-only | `[MEDIUM]` |
| **R** — Repudiation | **`--archive` di chuyển dữ liệu mà chỉ ghi nhật ký một đầu** | `backlog.md` ↔ `backlog-archive.md` | Mở file kia ra không biết dòng đó từ đâu tới, ai chuyển, khi nào | **Bắt buộc ghi nhật ký CẢ HAI file** | `[MEDIUM]` |
| **D** — Denial of Service | Backlog rất lớn ⇒ `/tn-kiem-tra` ngốn hết context phiên làm việc | Phiên agent | Lệnh không hoàn thành; phiên bị cắt | `--archive` giảm tải; đề xuất `--muc` để lọc | `[MEDIUM]` |
| **D** — Denial of Service | `--archive` bị ngắt ⇒ trạng thái nửa vời làm **mọi lệnh sau đọc sai** | `backlog.md` | Backlog không tin được cho tới khi sửa | **ADR-019** write-ahead + idempotent ⇒ chạy lại **tự lành**; R7/R8 phát hiện | `[HIGH]` → `[LOW]` sau mitigation |
| **S** — Spoofing | Không áp dụng — không có danh tính, không xác thực | — | — | — | — |

# Attack Surface

| Bề mặt | Có trong hệ này? | Ghi chú |
|---|---|---|
| Web UI / API / Mobile / Webhook | ❌ | Không có tiến trình phục vụ nào |
| SSO / OAuth | ❌ | Không có |
| Upload / Import | ❌ | Không có |
| **Export** | ⚠️ | `/tn-kiem-tra` in ra stdout = một dạng "export" dữ liệu nhạy cảm — `[LOW]` |
| **Third-Party / Supply chain** | ✅ | `npx github:...` tải & chạy mã từ GitHub; payload trở thành **chỉ dẫn cho AI** — `[MEDIUM]`, kế thừa i-001, **mở rộng** bởi PV2 (thêm một file chỉ dẫn) |
| **File system** | ✅ | Bề mặt chính. Jail `realpath(target)`, không follow symlink, không gọi shell — **không nới** trong integration này |
| **Nội dung điều khiển agent** | ✅ | Bề mặt đặc thù nhất: markdown = chỉ dẫn thực thi. PV2 chuyển một khối chỉ dẫn từ *trong command* ra *file riêng* |

- `[MEDIUM]` **PV2 làm bề mặt supply-chain "phẳng" hơn:** trước đây muốn đổi quy ước phải sửa 3
  command (diff to, reviewer dễ thấy); nay chỉ cần sửa 1 file nhỏ. Đây là **cái giá của
  maintainability** — đã cân nhắc, và được bù bằng test đối chiếu + khuyến nghị pin commit.

# Authentication Review

**Không áp dụng** — không có đăng nhập, mật khẩu, MFA, JWT, refresh token, reset. Danh tính = người
dùng OS đang chạy lệnh.

# SSO Review

**Không áp dụng** — không có IdP, không OIDC/OAuth2/SAML.

# Session Review

**Không áp dụng** — không có phiên máy chủ. "Phiên" duy nhất là phiên agent, không có cookie/token.

# Authorization Review

**Không áp dụng theo nghĩa RBAC/ABAC.** Cơ chế tương đương trong hệ này là **Data Ownership
Matrix** (`tech.md`): mỗi ô dữ liệu có **đúng một lệnh** được ghi.

- `[HIGH]` **"Broken Access Control" phiên bản tài liệu = một ô dữ liệu có hai chủ.** PV1 giữ ma
  trận sạch bằng cách không ghi gì (ADR-015). PV4 là chỗ **duy nhất** trong integration này mà một
  lệnh ghi **hai** file trong một thao tác — đã ràng buộc bằng ADR-019. _(OWASP A01 — tương tự)_

# Permission Scope Review

| "Permission" | Scope dự kiến | Scope thực tế | Rủi ro nới quyền | Mức |
|---|---|---|---|---|
| Installer ghi file | `.claude/**` + vùng marker `CLAUDE.md` | **không đổi** | Nới sang `.spec/` = `[CRITICAL]` — **cấm bằng ADR-016** | `[LOW]` (giữ nguyên) |
| `/tn-kiem-tra` ghi file | **không có** | **không có** | Thêm `--sua` sẽ tạo quyền ghi cho domain không sở hữu dữ liệu | `[LOW]` |
| `/tn-backlog` ghi file | `main/backlog.md`, `feature-index.md`, `live-spec.md` | **+ `main/backlog-archive.md`** | Mở rộng có kiểm soát, cùng domain sở hữu | `[LOW]` |
| Lệnh bootstrap ghi `CONVENTION.md` | chỉ khi **chưa có** | **+ khi có `--nang-cap-quy-uoc`** | Ghi đè bản đã tuỳ biến | `[HIGH]` — bắt buộc backup + diff + cờ tường minh |

# Multi Tenant Security Review

**Không áp dụng** — một người dùng, một máy, một repo. Không có tenant, không cache/storage dùng
chung, không cross-tenant access.

- `[LOW]` Ranh giới gần nhất là **dự án đích**: `src/paths.js` jail theo `realpath`, từ chối đường
  dẫn tuyệt đối và `..`, không follow symlink. Integration này **không chạm** `paths.js`.

# API Security Review

**Không áp dụng** — không có endpoint HTTP, không BOLA/BFLA/rate limit.

# Injection Risks

- `[LOW]` **Path Traversal** là injection **duy nhất** có thật trong hệ này (đã ở mức CRITICAL từ
  i-001, đã giảm nhẹ bằng `paths.js`). Integration này thêm hai đường dẫn mới —
  `.claude/tieu-nhi/CONVENTION.md` và `main/backlog-archive.md` — nhưng **cả hai đều là hằng số
  trong mã/chỉ dẫn**, không ghép từ dữ liệu người dùng ⇒ **không mở thêm bề mặt injection**.
  _(OWASP A03)_
- **Không áp dụng:** SQL/NoSQL/LDAP (không có DB) · Command injection (không gọi shell) ·
  Template injection (không có engine).
- `[LOW]` **"Prompt injection" là biến thể injection thật của hệ này**: nội dung `.spec/` do người
  dùng viết được agent đọc như chỉ dẫn. `/tn-kiem-tra` đọc `backlog.md` — một backlog bị cấy chỉ
  dẫn độc có thể lái agent. Giảm nhẹ hiện có: dữ liệu do **chính người dùng** viết trong repo của
  họ (không phải đầu vào từ bên ngoài) ⇒ mô hình đe doạ không có tác nhân ngoài.

# XSS Risks

**Không áp dụng** — không render HTML, không có trình duyệt trong luồng.

# CSRF Risks

**Không áp dụng** — không có request có trạng thái, không cookie.

# File Upload Risks

**Không áp dụng** — không có chức năng upload.

# Data Protection Review

- `[LOW]` **Không có PII, không có dữ liệu lương, không có CMND/CCCD.** Dữ liệu nhạy cảm duy nhất
  là **dữ liệu kinh doanh** (mục tiêu, KPI, ưu tiên) trong `backlog.md` và nay cả
  `backlog-archive.md`. _(OWASP A02 — không áp dụng theo nghĩa mã hoá)_
- `[LOW]` **Data minimization:** archive **không** giảm lượng dữ liệu nhạy cảm trong repo — nó chỉ
  chuyển chỗ. Nếu mục tiêu là giảm phơi nhiễm thì archive **không** phải biện pháp.

# Encryption Review

**Không áp dụng** — không mã hoá at-rest/in-transit; mọi file là markdown trong repo. Bảo vệ dựa
hoàn toàn vào **quyền truy cập repo**.

# Secret Management Review

**Không phát hiện** — không có connection string, API key, JWT secret, OAuth secret, certificate.
Gói **zero-dependency**, không có `postinstall`/`prepare`, không gọi shell.

- `[LOW]` Nhắc lại luật đã có: **`.spec/` không được lọt vào payload phân phối** (test TC-B09).
  `backlog-archive.md` nằm trong `.spec/main/` ⇒ được phủ **tự động** bởi luật tiền tố hiện có,
  không cần luật mới.

# Audit Review

- `[MEDIUM]` **`--archive` phải ghi nhật ký ở CẢ HAI file.** Ghi một đầu ⇒ đầu kia mất truy vết
  nguồn. _(OWASP A09)_
- `[MEDIUM]` **`--nang-cap-quy-uoc` phải append `live-spec.md`** — nâng cấp hợp đồng quy ước là
  thay đổi có ảnh hưởng toàn hệ, không được im lặng.
- `[MEDIUM]` `/tn-kiem-tra` **không ghi audit** (read-only). Chấp nhận có chủ đích.
- `[LOW]` Nhật ký mục 10 vẫn không **bắt buộc** ghi lệnh nào gây thay đổi (kế thừa, chưa đóng).

# Security Event Catalog

| Sự kiện | Có ghi log? | Có cảnh báo? | Mức |
|---|---|---|---|
| Nâng cấp quy ước (`--nang-cap-quy-uoc`) | ✅ **bắt buộc** — `live-spec.md` + backup `.bak-<ts>` | ✅ in diff **trước** khi ghi | `[LOW]` sau mitigation |
| Phát hiện quy ước lỗi thời | ✅ thông báo DỪNG | ✅ | `[LOW]` |
| Archive story | ✅ nhật ký **cả hai** file | ✅ hỏi xác nhận trước | `[LOW]` sau mitigation |
| Đặt/gỡ `blocked` | ✅ nhật ký mục 10 | ❌ không cần | `[LOW]` |
| Ghi đè file `.claude/` khi cài | ✅ backup `.tieu-nhi-backup/<ts>/` + manifest | ✅ `--dry-run` | `[LOW]` (kế thừa i-001) |
| **Chạy `/tn-kiem-tra`** | ❌ | ❌ | `[MEDIUM]` — hệ quả read-only |
| `--archive` bị ngắt giữa chừng | ❌ không tự phát hiện | ⚠️ chỉ lộ ra khi chạy `/tn-kiem-tra` (R7/R8) | `[MEDIUM]` |

# Monitoring Gaps

- `[MEDIUM]` **Không có gì tự động chạy `/tn-kiem-tra`** — nó tuỳ chọn, không phải gate (ADR-015).
  Nghĩa là lệch có thể tồn tại vô hạn cho tới khi ai đó nhớ chạy. Đây là **cái giá đã chọn** để đổi
  lấy tương thích ngược; nếu về sau muốn giảm, cách đúng là **CI hook của dự án**, không phải biến
  lệnh thành gate.
- `[LOW]` Không có SIEM/alert/anomaly detection — không phù hợp loại công cụ này.

# Data Leakage Risks ⚠️

- `[LOW]` **Stdout của `/tn-kiem-tra`** in mục tiêu/KPI chưa công bố; log phiên hay bị dán vào
  ticket/chat. Đây là đường rò rỉ **thực tế nhất** của integration này.
- `[LOW]` **`backlog-archive.md` trong repo public** — cùng loại rủi ro với `backlog.md`, nhân đôi
  số file cần để mắt.
- `[LOW]` **Backup `CONVENTION.md.bak-<ts>`** có thể lưu lại quy ước tuỳ biến nội bộ; nằm trong
  `.spec/`, đã được phủ bởi luật chặn payload.
- **Không áp dụng:** API response · export Excel · search result · error message chứa dữ liệu nhạy
  cảm (không có các kênh này).

# Privilege Escalation Risks ⚠️

- `[CRITICAL]` **(nếu vi phạm ADR-016)** Cho installer ghi `.spec/` = **leo thang quyền ghi** từ
  `.claude/` ra toàn bộ tài liệu dự án. Đây là rủi ro leo thang **duy nhất và nghiêm trọng nhất**
  của integration này; đã chặn bằng quyết định kiến trúc, cần **test canh** để không bị nới lại về
  sau.
- `[MEDIUM]` **(nếu vi phạm ADR-015)** Thêm `--sua` cho `/tn-kiem-tra` = cấp quyền ghi cho domain
  **không sở hữu dữ liệu nào** — leo thang theo chiều ngang giữa các bounded context.
- `[LOW]` Không có role/permission/delegation/manager change — các dạng leo thang cổ điển **không
  áp dụng**.

# Security Misconfiguration Risks

- `[MEDIUM]` **Cấu hình sai nguy hiểm nhất của hệ này là "test xanh giả".** ADR-021: nếu xoá khối
  nhúng mà giữ test cũ, lưới an toàn tắt mà bảng test vẫn xanh — nguy hiểm hơn không có test, vì
  tạo cảm giác an toàn sai. _(OWASP A05 — biến thể)_
- `[LOW]` Không áp dụng: CORS · cookie flag · security header · TLS · server config.
- `[LOW]` `.gitignore` nên có `.claude/.tieu-nhi-backup/` (đã khuyến nghị ở README, kế thừa i-001).

# Incident Response Risks

- `[LOW]` **Khôi phục sau nâng cấp quy ước sai:** copy ngược `CONVENTION.md.bak-<ts>`. Đường khôi
  phục **có sẵn theo thiết kế** (ADR-016).
- `[LOW]` **Khôi phục sau `--archive` lỗi:** chạy lại lệnh (idempotent, ADR-019); nếu vẫn lệch thì
  `/tn-kiem-tra` R7/R8 chỉ đúng chỗ. **Không mất dữ liệu** nhờ thứ tự ghi.
- `[LOW]` **Khôi phục sau cài đè:** `.claude/.tieu-nhi-backup/<ts>/` (kế thừa i-001).
- `[MEDIUM]` **Không có đường "revoke" cho seed CONVENTION độc đã phát tán** — dự án đã cài phải tự
  cập nhật. Giảm nhẹ duy nhất: khuyến nghị **pin `#<commit>`** và review diff. Kế thừa từ i-001,
  **không** xấu đi.

# Zero Trust Assessment

| Nguyên tắc | Hiện trạng | Khoảng trống | Mức |
|---|---|---|---|
| **Never Trust** | Lệnh **không tin** `.spec/` sẵn có: kiểm phiên bản quy ước (ADR-016), kiểm cấu trúc trước khi ghi (ADR-020) | Không kiểm nội dung `.spec/` xem có chỉ dẫn cấy vào không | `[LOW]` |
| **Always Verify** | `validateSource()` kiểm toàn vẹn payload **trước** khi ghi (ADR-017) | Không có checksum/chữ ký cho seed | `[MEDIUM]` |
| **Least Privilege** | **Rất tốt** — `/tn-kiem-tra` không quyền ghi; installer jail `.claude/`; mỗi ô dữ liệu một chủ | `--nang-cap-quy-uoc` là quyền ghi mới, nhưng có cờ + backup + diff | `[LOW]` |
| **Continuous Validation** | Test CI canh seed ↔ `.spec/` và chặn tái nhúng (ADR-021) | `/tn-kiem-tra` **không tự chạy** ⇒ lệch tài liệu không được kiểm liên tục | `[MEDIUM]` |
| **Assume Breach** | Backup trước mọi ghi đè; delta bất biến; archive write-ahead | Không có đường revoke seed đã phát tán | `[MEDIUM]` |

# Open Security Questions

Không còn câu hỏi **chặn** — `open_questions: 0`.

Ghi nhận **không chặn** (đưa vào backlog):
1. Checksum/chữ ký cho seed CONVENTION (đóng khoảng trống *Always Verify*).
2. CI hook tuỳ chọn của dự án để chạy `/tn-kiem-tra` định kỳ — **không** biến lệnh thành gate.

# Security Recommendations

- `[CRITICAL — quick win]` **Không nới quyền ghi của installer sang `.spec/`** (ADR-016). Thêm
  **test canh** rằng `discoverOwnedFiles()`/planner không sinh đường ghi nào ngoài `.claude/` +
  `CLAUDE.md`, để quyết định này không bị nới lại trong tương lai.
- `[HIGH — quick win]` **`--nang-cap-quy-uoc`: backup → in diff → chờ cờ tường minh → ghi → append
  `live-spec.md`.** Bốn bước, không bỏ bước nào.
- `[HIGH — quick win]` **ADR-017:** `validateSource()` ném lỗi khi seed thiếu / rỗng / không có
  dòng phiên bản. Bắt lỗi **lúc cài**, không để hỏng âm thầm lúc dùng.
- `[HIGH — quick win]` **ADR-021:** test phải **chặn tái xuất hiện** khối nhúng, không chỉ so sánh.
  Test xanh giả nguy hiểm hơn không có test.
- `[HIGH — quick win]` **ADR-019:** `--archive` ghi archive trước, tombstone sau, idempotent; nhật
  ký **cả hai** file.
- `[MEDIUM — quick win]` **Giữ `/tn-kiem-tra` read-only** (ADR-015) — không thêm `--sua`.
- `[MEDIUM — long term]` Checksum/chữ ký cho payload để đóng khoảng trống *Always Verify* và giảm
  rủi ro supply chain mà PV2 làm "phẳng" hơn.
- `[LOW — long term]` Ghi rõ trong tài liệu rằng đầu ra `/tn-kiem-tra` **có thể chứa dữ liệu kinh
  doanh** — cân nhắc trước khi dán log ra ngoài.
