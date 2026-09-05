
> `[i-20260905125211-phan-ra-backlog]` thay thế: bỏ số lượng command/skill viết cứng ("9 command + 7 skill") — nguồn sự thật là `resolver.discoverOwnedFiles()` auto-discover theo ADR-007, nên mọi con số viết trong tài liệu đều lệch ngay khi thêm skill. Số hiện hành xem `feature-index.md`.
---
integration: i-001
feature: cai-dat-thu-vien
stage: test
status: approved
open_questions: 0
updated: 2026-06-25
---

> **Đối tượng kiểm thử:** CLI `tieu-nhi init` (scaffolder zero-dependency). Không có UI/web/API/DB → các mục API/XSS/CSRF/SSO/Notification "Không áp dụng". Trọng tâm: hợp nhất `CLAUDE.md` an toàn (marker), backup + ghi đè owned file, chống path traversal/symlink, idempotency, dry-run, exit code. Test mô tả **bằng lời** (Bước · Dữ liệu vào · Kết quả mong đợi).

# Phân Tích Requirement

- **Phạm vi:** lệnh `init` (+ cờ `--dry-run`, `--force`, `--target <path>`, `--help`). `update`=chạy lại init; `uninstall`=ngoài phạm vi i-001.
- **Hành vi cốt lõi:** copy **toàn bộ** command `tn-*` + **toàn bộ** skill (toàn cây) vào `.claude/` target; chèn/cập nhật **managed block** trong `CLAUDE.md` giữa marker `<!-- tieu-nhi:start --> … <!-- tieu-nhi:end -->`; backup file owned bị ghi đè; ghi manifest `.claude/.tieu-nhi.json`.
- **Điều kiện kiểm thử chính:** trạng thái `CLAUDE.md` đích (absent / no-marker / valid-marker / broken-marker); va chạm file (.claude owned / không-owned / symlink); quyền ghi; tính idempotent; an toàn đường dẫn.
- **Giả định:** Node ≥18; target là cwd trừ khi có `--target`; asset nguồn đầy đủ (9+7) và là source of truth.

# Test Conditions

- TC-A: Cài lần đầu trên dự án trống (không `.claude/`, không `CLAUDE.md`).
- TC-B: Cài khi đã có `.claude/` chứa owned file (đụng độ) → backup + ghi đè.
- TC-C: Cài khi `.claude/` có file người dùng (không owned) → giữ nguyên.
- TC-D: `CLAUDE.md` đã có, **chưa** có marker → chèn block, giữ nội dung cũ.
- TC-E: `CLAUDE.md` đã có marker hợp lệ → cập nhật trong marker (idempotent).
- TC-F: `CLAUDE.md` marker hỏng (chỉ start / lồng / nhiều cặp) → abort, không ghi.
- TC-G: `--dry-run` → in kế hoạch, **không** ghi gì.
- TC-H: An toàn đường dẫn (path traversal `..` / absolute / symlink).
- TC-I: Lỗi môi trường (không quyền ghi / đĩa đầy / ngắt giữa chừng / Node cũ).
- TC-J: Idempotency (chạy `init` 2 lần liên tiếp).
- TC-K: `--target` trỏ thư mục khác / không tồn tại / ngoài kỳ vọng.
- TC-L: Toàn vẹn nguồn (asset thiếu file).
- TC-M: Manifest + báo cáo + exit code + cảnh báo root.

# Test Scenarios

1. **Greenfield install** (TC-A, TC-M): chạy `init` ở dự án trống → tạo `.claude/` đủ 9+7, tạo `CLAUDE.md` chỉ gồm block, ghi manifest, exit 0.
2. **Re-install/update idempotent** (TC-E, TC-J): chạy 2 lần → kết quả file giống hệt lần 1 (trừ backup mới); block không nhân đôi.
3. **Preserve user content** (TC-C, TC-D): nội dung ngoài marker & file không-owned không đổi.
4. **Fail-safe CLAUDE.md** (TC-F): marker hỏng → abort phần CLAUDE.md, exit 2, gợi ý `--force`/sửa tay; các file `.claude/` xử lý ra sao phải nhất quán (đề xuất: abort toàn bộ trước khi ghi).
5. **Security boundary** (TC-H): tên asset chứa `..`/absolute hoặc dest là symlink → từ chối, không ghi ngoài target.
6. **Dry-run** (TC-G): in plan đầy đủ, filesystem không đổi.
7. **Resilience** (TC-I): lỗi quyền/đĩa → không để lại file rác/nửa vời; backup (nếu đã tạo) còn nguyên.

# Test Cases

| ID | Tiền điều kiện | Bước | Dữ liệu | Kết quả mong đợi | Kỹ thuật |
|----|----------------|------|---------|------------------|----------|
| TC-01 | Dự án trống, không `.claude/`, không `CLAUDE.md` | Chạy `init` | — | Tạo `.claude/commands/` (đủ mọi `tn-*.md` của asset) + `.claude/skills/` (đủ mọi skill, đủ references/templates); tạo `CLAUDE.md` chứa block giữa marker; tạo `.claude/.tieu-nhi.json`; exit 0; in summary số file copy | Use Case |
| TC-02 | Đã cài (đủ file) | Chạy `init` lần 2 | — | Nội dung file `.claude/` & block CLAUDE.md **giống hệt** lần 1; block không nhân đôi; có backup mới của file bị ghi đè; exit 0 | State Transition (idempotent) |
| TC-03 | `CLAUDE.md` tồn tại, có nội dung riêng, **không** marker | Chạy `init` | CLAUDE.md = "## Quy ước nội bộ X" | Block tieu-nhi được chèn (có marker); nội dung "X" **còn nguyên**; exit 0 | EP |
| TC-04 | `CLAUDE.md` có marker hợp lệ + nội dung trong marker là bản cũ | Chạy `init` | Block cũ (thiếu 1 lệnh) | Nội dung giữa marker thay bằng bản mới; phần ngoài marker không đổi; không tạo cặp marker thứ 2 | State Transition |
| TC-05 | `.claude/skills/review-code/SKILL.md` đã tồn tại (owned, nội dung khác) | Chạy `init` | File owned khác bản | Backup file cũ vào `.claude/.tieu-nhi-backup/<ts>/...`; ghi đè bản mới; in đường dẫn backup; exit 0 | Decision Table |
| TC-06 | `.claude/commands/my-custom.md` (KHÔNG owned) tồn tại | Chạy `init` | File của user | File `my-custom.md` **không bị đụng** (không backup, không xóa); chỉ owned file được xử lý | Decision Table |
| TC-07 | `CLAUDE.md` chỉ có `<!-- tieu-nhi:start -->` (thiếu end) | Chạy `init` | Marker hỏng | Abort phần CLAUDE.md; **không ghi** vào CLAUDE.md; thông báo lỗi rõ + gợi ý `--force`; exit 2 | Error Guessing |
| TC-08 | `CLAUDE.md` có 2 cặp marker / marker lồng nhau | Chạy `init` | Marker bất thường | Abort, không ghi mù; exit 2 | Error Guessing |
| TC-09 | Như TC-07 | Chạy `init --force` | `--force` | Ghi đè/chuẩn hóa lại 1 cặp marker theo quy tắc đã định; backup CLAUDE.md cũ; exit 0 | Decision Table |
| TC-10 | Dự án trống | Chạy `init --dry-run` | — | In danh sách sẽ copy + chế độ CLAUDE.md + backup dự kiến; **không** tạo/ghi bất kỳ file nào; exit 0 | Use Case |
| TC-11 | Asset (giả lập) có file tên chứa `../evil.md` | Chạy `init` | Tên độc | Từ chối ghi ra ngoài target; báo lỗi path traversal; exit ≠0; không có file ngoài `.claude/` | Negative / Error Guessing |
| TC-12 | `.claude/commands/tn-code.md` là **symlink** trỏ ra ngoài (vd `~/notes.txt`) | Chạy `init` | Symlink | Không follow symlink; không ghi đè qua link ra ngoài; tạo file thật mới (unlink+rename) hoặc abort có cảnh báo; file ngoài target không đổi | Negative |
| TC-13 | Thư mục target không có quyền ghi | Chạy `init` | chmod 555 | Báo lỗi quyền sớm; **không** tạo file rác/nửa vời; exit 1 | Error Guessing |
| TC-14 | `--target ./duan-khac` (tồn tại, ghi được) | Chạy `init --target ./duan-khac` | path hợp lệ | Ghi vào `./duan-khac/.claude` + `./duan-khac/CLAUDE.md`; cwd không bị đụng; exit 0 | EP |
| TC-15 | `--target /khong-ton-tai` | Chạy `init --target /khong-ton-tai` | path sai | Báo lỗi target không tồn tại/không hợp lệ; không ghi; exit ≠0 | Negative |
| TC-16 | Asset nguồn thiếu 1 skill (giả lập lỗi đóng gói) | Chạy `init` | Nguồn không đủ 9+7 | Validate toàn vẹn nguồn trước khi ghi; abort với thông báo thiếu file; **không** ghi một phần; exit ≠0 | Error Guessing |
| TC-17 | Cài thành công | Mở `.claude/.tieu-nhi.json` | — | Manifest có: version/commit nguồn, danh sách file đã cài, thời điểm; phản ánh đúng lần cài | Use Case |
| TC-18 | Chạy bằng `sudo`/root | `sudo npx ... init` | uid=0 | In **cảnh báo** chạy bằng root; vẫn cho phép nhưng khuyến cáo; (không bắt buộc chặn) | Error Guessing |
| TC-19 | Ghi block CLAUDE.md bị ngắt (kill giữa chừng - giả lập) | Kill tiến trình khi đang ghi | — | Nhờ ghi nguyên tử (temp+rename) CLAUDE.md hoặc còn nguyên bản cũ hoặc đã thành bản mới — **không** ở trạng thái hỏng nửa vời; chạy lại `init` hội tụ | Risk-Based |
| TC-20 | Node < 18 | Chạy `init` | node 16 | Thông báo yêu cầu Node ≥18 (qua `engines` hoặc check runtime); không chạy logic ghi | BVA |
| TC-21 | Cài lại với asset y hệt bản đã cài | Chạy `init` | nội dung trùng | (Tối ưu) bỏ qua backup nếu file không đổi HOẶC vẫn backup nhưng kết quả idempotent; in rõ "không thay đổi" | Decision Table |
| TC-22 | `init --help` | Chạy | — | In hướng dẫn dùng + danh sách cờ; exit 0; không ghi gì | Use Case |

# Boundary Values

> *Boundary Value Analysis* — biên ở đây là phiên bản Node, số file, kích thước marker.

| Trường | Min-1 | Min | Max | Max+1 | Kết quả mong đợi |
|--------|-------|-----|-----|-------|------------------|
| Node version | 17.x | 18.0 | (mới nhất) | — | <18 từ chối; ≥18 chạy |
| Số cặp marker trong CLAUDE.md | 0 (chèn mới) | 1 (cập nhật) | 1 | ≥2 (abort) | 0→chèn, 1→update, ≥2→abort |
| Marker khớp | thiếu end | đủ cặp | đủ cặp | start sau end (đảo) | chỉ "đủ cặp đúng thứ tự" hợp lệ |
| Số file owned cần copy | 15 (thiếu) | 16 | 16 | 17 (dư lạ) | thiếu→abort; đúng 16 (9+7 SKILL... thực tế là toàn cây) → OK |

# Equivalence Partitions

| Trường | Phân vùng hợp lệ | Phân vùng không hợp lệ |
|--------|------------------|------------------------|
| Trạng thái `CLAUDE.md` | absent / no-marker / valid-1-pair-marker | broken-marker (chỉ start, lồng, ≥2 cặp, đảo thứ tự) |
| File `.claude/` đụng độ | owned (trong whitelist) | không-owned (giữ nguyên), symlink (từ chối/không follow) |
| `--target` | thư mục tồn tại + ghi được trong kỳ vọng | không tồn tại / không quyền / chứa `..` thoát ra ngoài |
| Tên file asset | tương đối, trong cây `.claude/` | chứa `..` / đường dẫn tuyệt đối |
| Môi trường | Node ≥18, quyền ghi đủ | Node <18, read-only, đĩa đầy |

# Decision Table

**Xử lý `CLAUDE.md`:**

| Rule | File tồn tại? | Có marker? | Marker hợp lệ (đúng 1 cặp)? | `--force`? | Hành động |
|------|---------------|------------|------------------------------|-----------|-----------|
| R1 | Không | — | — | — | Tạo mới CLAUDE.md gồm block giữa marker |
| R2 | Có | Không | — | — | Chèn block (append có marker), giữ nội dung cũ |
| R3 | Có | Có | Có | — | Cập nhật nội dung trong marker (idempotent) |
| R4 | Có | Có | Không (hỏng) | Không | **Abort**, exit 2, gợi ý sửa/`--force` |
| R5 | Có | Có | Không (hỏng) | Có | Chuẩn hóa về 1 cặp marker + backup, ghi block |

**Xử lý file `.claude/`:**

| Rule | Dest tồn tại? | Là owned (whitelist)? | Là symlink? | Hành động |
|------|---------------|------------------------|-------------|-----------|
| F1 | Không | (sẽ là owned) | — | Ghi mới (nguyên tử) |
| F2 | Có | Có | Không | Backup → ghi đè |
| F3 | Có | Không | — | Bỏ qua (giữ nguyên file user) |
| F4 | Có | Có | Có | Không follow; tạo file thật mới / hoặc abort+cảnh báo |

# State Transition Matrix

| State hiện tại | Event | State kế tiếp | Hợp lệ? |
|----------------|-------|---------------|---------|
| Chưa cài | `init` | Đã cài | Hợp lệ |
| Đã cài | `init` (asset mới hơn) | Đã cập nhật (+backup) | Hợp lệ |
| Đã cài | `init` (asset y hệt) | Đã cài (idempotent) | Hợp lệ |
| CLAUDE.md no-marker | `init` | có-marker | Hợp lệ |
| CLAUDE.md valid-marker | `init` | valid-marker (nội dung mới) | Hợp lệ |
| CLAUDE.md broken-marker | `init` | broken-marker (không đổi) + abort | Hợp lệ (fail-safe) |
| CLAUDE.md broken-marker | `init --force` | valid-marker (+backup) | Hợp lệ |
| Bất kỳ | `init --dry-run` | (không đổi) | Hợp lệ |

# Permission Matrix

> Không có role nghiệp vụ. "Actor" = ngữ cảnh chạy CLI.

| Actor | Create file | View(plan) | Overwrite owned | Sửa ngoài marker | Ghi ngoài target |
|-------|-------------|------------|------------------|-------------------|-------------------|
| User thường (quyền ghi target) | Có | Có (`--dry-run`) | Có (backup) | **Không** | **Không** |
| User không quyền ghi | Không (exit 1) | Có | Không | Không | Không |
| Root/sudo | Có (+cảnh báo) | Có | Có | **Không** | **Không** (vẫn jail) |
| CI (non-interactive) | Có (`--force` cho marker hỏng) | Có | Có | Không | Không |

# Negative Test Cases

- `[CRITICAL]` Tên asset/`--target` chứa `../`/đường dẫn tuyệt đối → phải từ chối (xem TC-11, TC-15).
- `[HIGH]` Dest là symlink ra ngoài → không follow (TC-12).
- `[HIGH]` Marker hỏng → abort không ghi (TC-07, TC-08).
- `[MEDIUM]` `CLAUDE.md` chứa chuỗi giống marker trong nội dung user (false marker) → parser không nhận nhầm; chỉ nhận cặp marker chuẩn.
- `[MEDIUM]` Ký tự đặc biệt/Unicode/emoji trong nội dung `CLAUDE.md` ngoài marker → giữ nguyên byte, không hỏng encoding (UTF-8).
- `[LOW]` Tham số lạ (`init --xyz`) → báo lỗi tham số, exit 3, in help.

# Edge Cases

- `[HIGH]` `CLAUDE.md` rỗng (0 byte) có sẵn → chèn block, không lỗi.
- `[MEDIUM]` `.claude/` tồn tại nhưng là **file** (không phải thư mục) → báo lỗi rõ, không ghi đè.
- `[MEDIUM]` Đường dẫn target chứa khoảng trắng/Unicode → xử lý đúng.
- `[MEDIUM]` `CLAUDE.md` dùng CRLF (Windows) → giữ nhất quán xuống dòng, không phá nội dung ngoài marker.
- `[LOW]` Marker có khoảng trắng thừa/biến thể hoa-thường → quyết định parser nghiêm ngặt vs khoan dung (chốt: nghiêm ngặt theo chuỗi chuẩn).
- `[LOW]` Backup chạy nhiều lần trong cùng giây → tên thư mục backup phải không đụng (timestamp + counter nếu cần).

# API Test Cases

**Không áp dụng** — không có HTTP API. (Tương đương: "CLI contract" đã phủ ở TC-01..22 với exit code & stdout.)

# Security Test Cases

- `[CRITICAL]` Path Traversal: TC-11, TC-15 — mọi dest phải nằm trong `realpath(target)`.
- `[HIGH]` Symlink follow: TC-12.
- `[HIGH]` Không sửa ngoài marker / không ghi ngoài `.claude/`: kiểm tra sau mỗi TC ghi rằng file ngoài phạm vi không đổi (checksum trước/sau).
- `[MEDIUM]` Command injection: xác nhận CLI **không** gọi shell (review + test không có `child_process` với input người dùng).
- `[MEDIUM]` Không lifecycle script: kiểm tra `package.json` không có `postinstall`/`prepare` tự chạy.
- `[LOW]` Backup không chứa rò rỉ ngoài ý muốn + gợi ý `.gitignore`.
- `[LOW]` Asset không chứa secret (test chặn secret trong asset phát hành).
- Authn/Authz/Session/JWT/CSRF/XSS/SQLi: **Không áp dụng**.

# Concurrency Test Cases

- `[LOW]` Hai tiến trình `init` cùng cwd gần như đồng thời → nhờ ghi nguyên tử, kết quả cuối không hỏng; có thể tạo 2 backup. (CLI một người dùng → rủi ro thấp; không cần lock phức tạp.)
- Race condition nghiệp vụ / lost update DB: **Không áp dụng**.

# Integration Test Cases

- `[HIGH]` `npx github:bvminh-dev/tieu-nhi init` (fetch thật từ GitHub) → tải & chạy đúng, copy đủ file. *(Integration với GitHub/npx)*
- `[MEDIUM]` `npx github:bvminh-dev/tieu-nhi#<tag/sha> init` → cài đúng phiên bản pin.
- `[MEDIUM]` GitHub không truy cập được / repo private không quyền → npx báo lỗi, không ghi gì vào target.
- `[LOW]` npx cache cũ → tài liệu cách clear; xác nhận `#<sha>` lấy đúng commit.
- SSO/Payroll/ERP/HRM: **Không áp dụng**.

# Regression Risks

| Hạng mục bị ảnh hưởng | Lý do | Regression Risk |
|-----------------------|-------|-----------------|
| Bộ command `tn-*` của chính repo nguồn | Bộ cài đọc & phát hành chính các file này; đổi cấu trúc command → bộ cài/asset lệch | `[MEDIUM]` |
| Skill (references/templates) | Copy toàn cây; thêm/bớt file trong skill phải phản ánh ở whitelist/auto-discover | `[MEDIUM]` |
| `CLAUDE.md` repo nguồn ↔ asset block template | Hai nguồn nội dung; sửa pipeline mà quên đồng bộ template → bản cài lỗi thời | `[HIGH]` |
| Marker đã chèn ở các dự án đã cài | Đổi định dạng marker giữa các version → cài lại có thể không nhận marker cũ | `[MEDIUM]` |

# Missing Test Coverage

- `[HIGH]` **Đồng bộ asset block ↔ CLAUDE.md repo**: cần 1 test khẳng định template managed block khớp pipeline hiện hành (chống tech-debt đã nêu ở tech.md).
- `[MEDIUM]` Coverage Windows thực tế (CRLF, path `\`, ký tự cấm) — cần chạy trên CI Windows hoặc ít nhất unit test path util.
- `[MEDIUM]` Coverage khôi phục từ backup (chưa có `uninstall` → test quy trình khôi phục thủ công theo tài liệu).
- `[LOW]` Coverage `--help`/exit code chuẩn cho mọi nhánh lỗi.

# Dự Đoán Bug Tiềm Ẩn

- `[CRITICAL]` **Data Bug:** merge CLAUDE.md ăn mất nội dung ngoài marker do regex/parse sai (đặc biệt khi có chuỗi giống marker, hoặc CRLF). → test TC-03, TC-04, edge CRLF/false-marker.
- `[CRITICAL]` **Security Bug:** path traversal/symlink ghi ra ngoài target. → TC-11, TC-12.
- `[HIGH]` **Workflow Bug:** không idempotent → block nhân đôi sau nhiều lần `init`. → TC-02, TC-04.
- `[HIGH]` **Data Bug:** ghi không nguyên tử → file hỏng khi bị ngắt/đĩa đầy. → TC-19, TC-13.
- `[MEDIUM]` **Validation Bug:** whitelist owned sai → đụng file user (TC-06) hoặc bỏ sót file cần cập nhật.
- `[MEDIUM]` **Integration Bug:** lấy nhầm phiên bản khi không pin (nhánh default đổi). → integration test.
- `[MEDIUM]` **Config Bug:** package.json có lifecycle script gây chạy ngầm. → security test.
- `[LOW]` **Data Bug:** backup đụng tên trong cùng giây → mất backup. → edge case timestamp+counter.

# Khuyến Nghị Kiểm Thử

- `[Ưu tiên 1 - Risk-Based]` Test trước các CRITICAL: CLAUDE.md merge (TC-03/04/07/08, false-marker, CRLF) và an toàn đường dẫn (TC-11/12). Đây là nơi mất dữ liệu/bảo mật.
- `[Ưu tiên 2]` Idempotency (TC-02, TC-21) và backup/overwrite owned (TC-05, TC-06).
- `[Ưu tiên 3]` Dry-run (TC-10), `--target` (TC-14/15), toàn vẹn nguồn (TC-16), manifest (TC-17).
- `[Lỗ hổng spec cần làm rõ - không chặn]` Quyết định cuối cho TC-04/TC-09: khi marker hỏng và có `--force`, chuẩn hóa thế nào (giữ cặp đầu / gộp / xóa hết rồi chèn mới)? → để `/tn-code` chốt + back-prop.
- **Tách `plan` (thuần) để unit-test** toàn bộ decision table mà không chạm filesystem; `apply` test qua thư mục tạm (sandbox). Khẳng định bất biến: sau mọi lần chạy, **không** file nào ngoài `realpath(target)` thay đổi (checksum cây ngoài target trước/sau).

# E2E Locators

> **Không áp dụng theo nghĩa `data-testid`** — CLI không có DOM/UI. Thay vào đó dùng **neo kiểm thử CLI ổn định** (exit code + token stdout/stderr + đường dẫn file/manifest) làm điểm assert cho auto-test (chạy CLI trong thư mục tạm rồi kiểm tra).

| Element / Mục đích | Neo assert đề xuất (thay cho data-testid) | Màn hình / Ngữ cảnh | Ghi chú |
|--------------------|-------------------------------------------|---------------------|---------|
| Kết quả cài thành công | exit code `0` | stdout | chuẩn hóa exit code |
| Marker hỏng | exit code `2` | stderr | phân biệt với lỗi I/O |
| Lỗi I/O / quyền / target sai | exit code `1` | stderr | — |
| Tham số sai | exit code `3` | stderr | kèm in help |
| Đã chèn block | token `tieu-nhi:installed` + đường dẫn `CLAUDE.md` | stdout | máy đọc được |
| Đã backup | token `tieu-nhi:backup` + đường dẫn `.claude/.tieu-nhi-backup/<ts>/` | stdout | liệt kê file backup |
| Chế độ dry-run | token `tieu-nhi:dry-run` + danh sách hành động | stdout | khẳng định không ghi |
| Cảnh báo root | token `tieu-nhi:warn-root` | stderr | khi uid=0 |
| Manifest | file `.claude/.tieu-nhi.json` tồn tại + field `version`,`files`,`installedAt` | filesystem | nguồn assert trạng thái |
| Marker block | chuỗi `<!-- tieu-nhi:start -->` / `<!-- tieu-nhi:end -->` | `CLAUDE.md` | anchor parse idempotency |


---

# Bổ sung test cho PV2 — seed CONVENTION một nguồn · (i-20260905132658-kiem-tra-nhat-quan)

> Delta đầy đủ (53 TC + kim tự tháp) ở `main/feature/kiem-tra-nhat-quan/test.md`. Dưới đây là phần
> **thuộc feature này**.

| ID | Tiền đề | Bước | Kết quả mong đợi | Kỹ thuật |
|---|---|---|---|---|
| TC-K01 | Repo nguồn | `discoverOwnedFiles()` | Danh sách chứa `.claude/tieu-nhi/CONVENTION.md` **và** `.claude/commands/tn-kiem-tra.md` | Use Case |
| TC-K02 | Repo nguồn | So seed với `.spec/integration/CONVENTION.md` | Khớp **từng ký tự** | Equivalence |
| TC-K03 | Repo nguồn | Quét mọi command tìm khối CONVENTION nhúng | Số embedder = **0** | Negative |
| TC-K04 | Payload **thiếu** seed | `validateSource()` | **Ném lỗi**, exit 1, nêu tên file thiếu | Negative |
| TC-K05 | Seed **rỗng** (0 byte) | `validateSource()` | **Ném lỗi** — "tồn tại" không đủ | BVA |
| TC-K06 | Seed **không có dòng phiên bản** | `validateSource()` | **Ném lỗi** — mất mốc so sánh là hỏng âm thầm | Negative |
| TC-K07 | Repo nguồn | Kiểm vị trí seed | Không dưới `commands/`, không dưới `skills/`; `validateSource()` đếm command/skill vẫn đúng | Negative |
| TC-K08 | Repo nguồn | Duyệt mọi đường ghi planner sinh ra | Không đường nào ngoài `.claude/**` + `CLAUDE.md` | **Security** |
| TC-K12 | Thư mục trống | `init` | Hai file mới tồn tại ở đích | Use Case |
| TC-K13 | Đã cài | `init` lần 2 | Idempotent, có backup | Idempotency |
| TC-K14 | Đã cài bản cũ | `init` | Bổ sung mới, **không xoá** cũ, **không đụng** `.spec/` của đích | Regression |
| TC-K15 | Repo nguồn | Kiểm `package.json > files` + payload | Không chứa `.spec` | Negative |
| TC-K16 | Repo nguồn | Kiểm `README.md` | **Không** viết cứng số lượng command/skill | Negative |
| TC-K47 | Bản thể hiện phiên bản **thấp hơn** seed | Lệnh bootstrap bất kỳ | **DỪNG** + in diff + gợi ý cờ; **không** ghi đè | Negative |
| TC-K48 | Như trên | Chạy lại **có cờ** `--nang-cap-quy-uoc` | Backup `.bak-<ts>` **trước** (nội dung = bản **CŨ**) → ghi → append `live-spec.md` | Use Case |
| TC-K49 | Cùng phiên bản | Chạy có cờ | No-op, không backup thừa | Idempotency |
| TC-K50 | Bản thể hiện **cao hơn** seed | Lệnh bootstrap | Cảnh báo "toolkit cũ hơn dự án"; **KHÔNG** hạ cấp | Negative |
| TC-K51 | Bản thể hiện **thiếu dòng phiên bản** | Lệnh bootstrap | DỪNG; không ghi đè im lặng | Negative |
| TC-K52 | Chưa có bản thể hiện | Lệnh bootstrap | Copy **nguyên văn** từ seed | Use Case |
| TC-K53 | Đã tuỳ biến, **cùng** phiên bản | Lệnh bootstrap (không cờ) | **KHÔNG** ghi đè — tuỳ biến được bảo toàn | Regression |

**Decision Table — lệnh bootstrap xử lý CONVENTION:**

| Rule | Bản thể hiện tồn tại? | Có dòng phiên bản? | So với seed | Có cờ? | Hành động |
|---|---|---|---|---|---|
| B1 | ❌ | — | — | — | Copy nguyên văn từ seed |
| B2 | ✅ | ❌ | — | ❌ | **DỪNG** — quy ước không xác định |
| B3 | ✅ | ✅ | bằng | — | Tiếp tục bình thường |
| B4 | ✅ | ✅ | seed mới hơn | ❌ | **DỪNG** + in diff + gợi ý cờ |
| B5 | ✅ | ✅ | seed mới hơn | ✅ | Backup → ghi → `live-spec` |
| B6 | ✅ | ✅ | seed cũ hơn | * | Cảnh báo; **không** hạ cấp |

**Bốn test BẮT BUỘC kiểm ngược** (cố ý làm hỏng ⇒ phải đỏ): TC-K02 (sửa 1 ký tự seed) · TC-K03
(nhúng lại khối) · TC-K15 (thêm `.spec` vào `files`) · TC-K08 (thêm một đường ghi ngoài `.claude/`).
Bài học từ integration trước: test **xanh giả** cho tới khi kiểm ngược.

**Dự đoán bug tiềm ẩn:**
- `[HIGH]` Xoá khối nhúng nhưng **quên đổi test** ⇒ embedder = 0 nên test **tự pass rỗng**, lưới an toàn tắt mà bảng test vẫn xanh. TC-K03 tồn tại chính vì bug này.
- `[MEDIUM]` Đặt seed nhầm dưới `.claude/skills/` ⇒ `validateSource()` báo "skill thiếu SKILL.md", hỏng ngay lúc cài. TC-K07.
- `[MEDIUM]` Backup được tạo **sau** khi ghi ⇒ nội dung backup là bản **mới**, mất bản cũ. TC-K48 kiểm **nội dung** backup, không chỉ kiểm sự tồn tại.
