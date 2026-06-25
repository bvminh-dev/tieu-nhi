---
integration: i-001
feature: cai-dat-thu-vien
stage: frd
status: approved
open_questions: 0
updated: 2026-06-25
---

# Tóm Tắt Tính Năng

Đóng gói **tieu-nhi** (bộ toolkit pipeline tài liệu-trước: 9 slash-command `tn-*` + 7 skill + nội dung `CLAUDE.md`) thành **bộ cài phân phối qua GitHub, chạy bằng `npx`**, để bất kỳ dự án nào cũng có thể "cài" toàn bộ tài liệu/công cụ vào `.claude/` và `CLAUDE.md` của mình rồi dùng được ngay các lệnh `tn-*`.

**Phạm vi (đã chốt qua làm rõ):**
- Phân phối: GitHub repo `bvminh-dev/tieu-nhi`, gọi bằng `npx github:bvminh-dev/tieu-nhi <lệnh>` — **không** để file thường trú trong `node_modules` của dự án đích; mục tiêu là các lệnh/skill nằm trong `.claude/` của dự án mới để dùng trực tiếp.
- Hành vi cài (CLI scaffolder): copy `.claude/commands/tn-*.md` + toàn bộ `.claude/skills/**` vào `.claude/` của dự án đích; chèn block nội dung pipeline vào `CLAUDE.md` đích.
- `CLAUDE.md`: chèn **idempotent** giữa marker `<!-- tieu-nhi:start -->` … `<!-- tieu-nhi:end -->`, giữ nguyên phần còn lại của dự án đích.
- Xung đột file trong `.claude/`: **backup rồi ghi đè**.

**Ngoài phạm vi:** không phân phối `.spec/` (đó là output per-project, không phải tri thức tái dùng); không publish lên registry npm public/private (chỉ GitHub + npx).

# Mục Tiêu Nghiệp Vụ

- **Business Goal:** tái sử dụng bộ phương pháp luận tài liệu-trước của tieu-nhi trên nhiều dự án mà không phải copy thủ công.
- **Business Value:** một lệnh `npx` là có đủ pipeline (BA → thiết kế → bảo mật → kiểm thử → kế hoạch → code → báo cáo → review) ở dự án mới; chuẩn hóa cách làm tài liệu toàn tổ chức.
- **KPI kỳ vọng:** thời gian "trang bị tieu-nhi cho 1 dự án mới" < 1 phút; cài lại (update) không phá nội dung `CLAUDE.md` riêng của dự án đích.
- **Assumptions:**
  - (A1) Môi trường dự án đích có Node.js đủ mới để chạy `npx` với git URL.
  - (A2) Repo `bvminh-dev/tieu-nhi` ở chế độ cho phép `npx` fetch (public hoặc có quyền truy cập git).
  - (A3) "Tất cả tài liệu" = toàn bộ `.claude/` (commands + skills) + nội dung pipeline trong `CLAUDE.md`; **không** gồm `.spec/`.
  - (A4) Repo này vừa là "nguồn phát hành" vừa là nơi phát triển toolkit (self-hosting).

# Luồng Chính

1. Người dùng ở dự án mới chạy: `npx github:bvminh-dev/tieu-nhi init` (tại thư mục gốc dự án đích).
2. CLI xác định thư mục đích (cwd) và đảm bảo tồn tại `.claude/commands/`, `.claude/skills/`.
3. CLI copy 9 file `tn-*.md` vào `.claude/commands/`; copy toàn bộ cây `.claude/skills/<name>/**` (SKILL.md + references + templates).
4. Với mỗi file đích đã tồn tại: backup bản cũ rồi ghi đè bằng bản tieu-nhi.
5. CLI xử lý `CLAUDE.md`: nếu chưa có marker → chèn block `tieu-nhi:start/end` (tạo file nếu chưa có); nếu đã có marker → thay nội dung trong marker bằng bản mới (idempotent).
6. CLI in tóm tắt: số file đã copy, file đã backup, trạng thái CLAUDE.md, và bước tiếp theo (gợi ý `/tn-yeu-cau`).

# Luồng Thay Thế

- **Cài lại / cập nhật:** chạy lại `init` trên dự án đã cài → ghi đè (có backup) + cập nhật block trong marker. Kết quả ổn định, không nhân đôi.
- **CLAUDE.md chưa tồn tại:** CLI tạo mới `CLAUDE.md` chỉ gồm block tieu-nhi giữa marker.
- **Cài chọn lọc (đề xuất tương lai, không bắt buộc cho i-001):** chỉ một số command/skill.

# Luồng Ngoại Lệ

- Không có Node/npx → npx báo lỗi; CLI không chạy (ngoài tầm kiểm soát của tool, cần ghi prerequisite trong README).
- Không có quyền ghi tại cwd → CLI dừng với lỗi rõ ràng, không tạo file rác.
- `CLAUDE.md` có marker `start` nhưng thiếu `end` (hỏng) → CLI báo lỗi, **không** ghi mù, yêu cầu sửa tay hoặc dùng cờ `--force`.
- Quá trình copy bị ngắt giữa chừng → trạng thái có thể nửa vời; cần thiết kế ghi an toàn (ghi tạm rồi rename / hoặc báo rõ).

# Logic Còn Thiếu

- `[HIGH]` Chưa định nghĩa **phiên bản/tag** mà `npx github:...` sẽ fetch (mặc định lấy nhánh default — không pin được phiên bản). _(Business Rules Analysis)_
- `[MEDIUM]` Chưa có lệnh **gỡ/cleanup** (`uninstall`) để xóa file đã copy + block CLAUDE.md.
- `[MEDIUM]` Chưa có **dry-run** (`--dry-run`) xem trước thay đổi trước khi ghi.
- `[LOW]` Chưa định nghĩa cơ chế phát hiện "đã cài bản nào" (không có manifest/phiên bản ghi tại đích).

# Business Rule Còn Thiếu

- `[HIGH]` Quy tắc xác định "file thuộc sở hữu tieu-nhi" để được phép backup+ghi đè (vd: chỉ `tn-*.md` và 7 skill có tên cố định) — tránh đụng file người dùng tự đặt trùng tên ngẫu nhiên.
- `[MEDIUM]` Quy ước đặt tên/đường dẫn backup (vd `.claude/.tieu-nhi-backup/<timestamp>/...`) phải ổn định và không tự backup chồng backup.

# Validation Còn Thiếu

- `[HIGH]` Kiểm tra cwd hợp lệ (có quyền ghi; cảnh báo nếu không phải thư mục gốc dự án — vd thiếu `.git`/`package.json`).
- `[MEDIUM]` Kiểm tra tính toàn vẹn nguồn (đủ 9 command + 7 skill) trước khi copy.
- `[MEDIUM]` Validate marker CLAUDE.md (có cả start & end, đúng cặp, không lồng nhau).

# Phân Quyền Còn Thiếu

Không áp dụng theo nghĩa nghiệp vụ multi-user. Lưu ý kỹ thuật: CLI chạy với quyền người dùng cục bộ; không có khái niệm role. _(Không phát hiện vấn đề phân quyền nghiệp vụ.)_

# Trạng Thái Còn Thiếu

- `[LOW]` Trạng thái cài đặt tại đích (chưa cài / đã cài bản X / lệch bản) không được theo dõi → nên có file manifest nhỏ để biết trạng thái. Vòng đời mong muốn: `chưa cài → đã cài → cập nhật → gỡ`.

# Thông Báo Còn Thiếu

- `[LOW]` CLI nên in rõ: danh sách file copy, file backup (đường dẫn), thay đổi CLAUDE.md, cảnh báo, và hướng dẫn bước kế. (Không có kênh email/notify — là CLI cục bộ.)

# Audit Còn Thiếu

- `[MEDIUM]` Không có nhật ký thao tác cài (cài gì, khi nào, ghi đè/backup file nào). Tối thiểu nên ghi log ra stdout; cân nhắc file log/manifest tại `.claude/`.

# Edge Cases

| Edge Case | Kỳ vọng xử lý | Mức rủi ro |
| --------- | ------------- | ---------- |
| Dự án đích chưa có `.claude/` | Tạo cây thư mục rồi copy | `[LOW]` |
| `CLAUDE.md` đã có nhưng chưa có marker | Chèn block mới (append có marker), giữ nguyên nội dung cũ | `[HIGH]` |
| `CLAUDE.md` đã có marker | Thay nội dung trong marker (idempotent) | `[HIGH]` |
| Marker hỏng (chỉ có start hoặc lồng nhau) | Dừng + báo lỗi, không ghi mù | `[HIGH]` |
| File `.claude/` trùng tên do người dùng tự đặt (không phải của tieu-nhi) | Theo whitelist tên: chỉ backup+ghi đè file thuộc tieu-nhi | `[HIGH]` |
| Backup chồng backup khi cài nhiều lần | Backup theo timestamp/thư mục riêng, không tự nuốt backup cũ | `[MEDIUM]` |
| Copy bị ngắt giữa chừng | Ghi an toàn (tạm + rename) hoặc báo trạng thái nửa vời | `[MEDIUM]` |
| Chạy trên Windows (đường dẫn `\`) | Dùng path cross-platform | `[MEDIUM]` |
| npx cache cũ → fetch bản lỗi thời | Tài liệu hóa cách clear cache / pin tag | `[MEDIUM]` |
| Chạy ngoài thư mục gốc dự án | Cảnh báo / xác nhận trước khi ghi | `[MEDIUM]` |

# Ảnh Hưởng Tính Năng Khác

- `[MEDIUM]` **Self-hosting:** repo này dùng chính các lệnh `tn-*` để phát triển. Bộ cài phải copy đúng phiên bản đang dùng — nếu "nguồn" và "bản phát hành" lệch nhau sẽ gây nhầm lẫn. Cần 1 nguồn sự thật duy nhất (chính `.claude/` của repo).
- `[LOW]` Không trùng lặp với tính năng hiện có (đây là tính năng đầu tiên về phân phối). _(Không phát hiện duplicate feature.)_

# Ảnh Hưởng Component Dùng Chung

| Component dùng chung | Tính năng bị ảnh hưởng | Regression Risk |
| -------------------- | ---------------------- | --------------- |
| `.claude/commands/tn-*.md` (nguồn) | Bộ cài đọc & copy chính các file này | `[MEDIUM]` (đổi cấu trúc command → bộ cài phải theo) |
| `.claude/skills/**` (nguồn) | Bộ cài copy nguyên cây skill | `[MEDIUM]` |
| `CLAUDE.md` (nội dung pipeline) | Trở thành "nội dung block" được chèn vào dự án đích | `[HIGH]` (đổi CLAUDE.md gốc → đổi block phát hành) |

# Rủi Ro Dữ Liệu

- `[CRITICAL]` Mất nội dung `CLAUDE.md` riêng của dự án đích nếu xử lý merge sai (đã giảm thiểu bằng marker idempotent + không ghi mù khi marker hỏng).
- `[HIGH]` Ghi đè file `.claude/` tùy biến của dự án đích nếu whitelist "file của tieu-nhi" không chặt → giảm thiểu bằng backup + whitelist tên cố định.
- `[LOW]` Backup phình to theo số lần cài → cần dọn/giới hạn.

# Rủi Ro Bảo Mật

- `[HIGH]` **Supply chain / remote code execution:** `npx github:...` tải & chạy mã từ GitHub. Người chạy phải tin nguồn; repo bị chiếm/giả mạo → chạy mã độc tại máy dev. Cần: tài liệu rõ nguồn chính thức, khuyến nghị pin tag/commit, cân nhắc ký/khóa.
- `[MEDIUM]` CLI ghi file tùy ý vào dự án đích (theo cwd) — phải giới hạn ghi trong `.claude/` và `CLAUDE.md`, không ghi ra ngoài.
- `[LOW]` Backup có thể chứa thông tin nhạy cảm từ `CLAUDE.md` cũ → để trong repo dự án đích (đã ở local), cân nhắc gitignore thư mục backup.

# Rủi Ro Đồng Thời

- `[LOW]` CLI là tiến trình cục bộ một người chạy; race condition gần như không có. Trường hợp hi hữu hai lần chạy song song cùng cwd → ghi an toàn (tạm+rename) là đủ. _(Không phát hiện rủi ro đồng thời nghiêm trọng.)_

# Rủi Ro Mở Rộng

- `[MEDIUM]` Số command/skill tăng → cần cài chọn lọc và/hoặc nhóm theo "preset".
- `[MEDIUM]` Nhiều phiên bản toolkit cùng tồn tại ở các dự án khác nhau → cần chiến lược phiên bản/tag và manifest tại đích để biết bản nào đang cài.
- `[LOW]` Đa nền tảng (mac/linux/windows) — cần test path cross-platform.

# Các Câu Hỏi Cần Làm Rõ

> Tất cả câu hỏi **chặn** đã được giải quyết qua vòng làm rõ. Các mục dưới đây là **không chặn** (có default an toàn) — chuyển xuống `/tn-thiet-ke` quyết định, không tính vào `open_questions`.

1. (Không chặn) Chiến lược phiên bản: pin theo tag/release hay luôn lấy nhánh default? — *Default đề xuất: tài liệu hóa cách dùng `npx github:bvminh-dev/tieu-nhi#<tag>`.*
2. (Không chặn) Tên lệnh con của CLI: `init` (đề xuất) và có cần thêm `update`/`uninstall`/`--dry-run` ở i-001 hay để integration sau?
3. (Không chặn) Vị trí & vòng đời thư mục backup; có nên ghi `.gitignore` cho backup không?
4. (Không chặn) Có cần manifest (vd `.claude/.tieu-nhi.json`) ghi phiên bản/danh sách file đã cài không?

# Đề Xuất Cải Tiến

- `[Cao]` Whitelist tên file thuộc tieu-nhi (9 command + 7 skill cố định) làm điều kiện được backup+ghi đè — chặn rủi ro đụng file người dùng.
- `[Cao]` Marker idempotent + từ chối ghi khi marker hỏng (fail-safe) cho `CLAUDE.md`.
- `[Trung bình]` `--dry-run` và bản tóm tắt thay đổi trước khi ghi.
- `[Trung bình]` Một nguồn sự thật: bộ cài đọc thẳng `.claude/` + `CLAUDE.md` của repo (self-hosting), tránh nhân bản nội dung.
- `[Thấp]` `uninstall` + manifest phiên bản để hỗ trợ update/gỡ sạch.
- `[Thấp]` README ghi rõ prerequisite (Node), nguồn chính thức và cảnh báo supply-chain.
