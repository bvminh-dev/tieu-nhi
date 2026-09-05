
> `[i-20260905132658-kiem-tra-nhat-quan]` bổ sung (PV2 của một integration đa feature): **CONVENTION.md không còn nhúng nguyên văn trong command** — payload có thêm **một file seed CONVENTION duy nhất** trong `.claude/`, các lệnh trỏ tới nó thay vì nhân bản. Hai phần còn lại của integration đó ở `main/feature/kiem-tra-nhat-quan/` (PV1) và `main/feature/phan-ra-backlog/` (PV3+PV4).

> `[i-20260905125211-phan-ra-backlog]` thay thế: bỏ số lượng command/skill viết cứng ("9 command + 7 skill") — nguồn sự thật là `resolver.discoverOwnedFiles()` auto-discover theo ADR-007, nên mọi con số viết trong tài liệu đều lệch ngay khi thêm skill. Số hiện hành xem `feature-index.md`.
---
integration: i-001
feature: cai-dat-thu-vien
stage: frd
status: approved
open_questions: 0
updated: 2026-06-25
---

# Tóm Tắt Tính Năng

Đóng gói **tieu-nhi** (bộ toolkit pipeline tài liệu-trước: **toàn bộ** slash-command `tn-*` + **toàn bộ** skill + nội dung `CLAUDE.md`) thành **bộ cài phân phối qua GitHub, chạy bằng `npx`**, để bất kỳ dự án nào cũng có thể "cài" toàn bộ tài liệu/công cụ vào `.claude/` và `CLAUDE.md` của mình rồi dùng được ngay các lệnh `tn-*`.

**Phạm vi (đã chốt qua làm rõ):**
- Phân phối: GitHub repo `bvminh-dev/tieu-nhi`, gọi bằng `npx github:bvminh-dev/tieu-nhi <lệnh>` — **không** để file thường trú trong `node_modules` của dự án đích; mục tiêu là các lệnh/skill nằm trong `.claude/` của dự án mới để dùng trực tiếp.
- Hành vi cài (CLI scaffolder): copy `.claude/commands/tn-*.md` + toàn bộ `.claude/skills/**` vào `.claude/` của dự án đích; chèn block nội dung pipeline vào `CLAUDE.md` đích.
- `CLAUDE.md`: chèn **idempotent** giữa marker `<!-- tieu-nhi:start -->` … `<!-- tieu-nhi:end -->`, giữ nguyên phần còn lại của dự án đích.
- Xung đột file trong `.claude/`: **backup rồi ghi đè**.
- `(i-20260905132658-kiem-tra-nhat-quan)` Payload gồm thêm **một file seed `CONVENTION.md`** trong `.claude/` — nguồn duy nhất để các lệnh bootstrap `.spec/integration/CONVENTION.md` ở dự án đích. Vị trí chính xác của file là **quyết định thiết kế** → `tech.md`.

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
3. CLI copy **toàn bộ** file `tn-*.md` vào `.claude/commands/`; copy toàn bộ cây `.claude/skills/<name>/**` (SKILL.md + references + templates).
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
- `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **Bỏ khối nhúng làm mất mốc so sánh của cơ chế kiểm phiên bản quy ước.** CONVENTION phiên bản 2 quy định *"phiên bản NHỎ HƠN **bản nhúng trong lệnh** → DỪNG"*; sau PV2 không còn "bản nhúng trong lệnh" ⇒ luật thành vô nghĩa và lá chắn **ngừng hoạt động trong im lặng**. Phải viết lại thành so với **file seed**. _(Business Rules Analysis)_
- `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **Chưa có luồng nâng cấp quy ước.** PV3 đẩy CONVENTION lên phiên bản 3 ⇒ mọi dự án đã cài bản 2 bị DỪNG với thông báo "quy ước đã cũ" (đúng thiết kế: không ghi đè im lặng), nhưng **không lệnh nào giúp merge** quy ước mới vào bản đã tùy biến. Phải chốt ở `tech.md`: ai in diff, ai áp dụng, bản tùy biến được bảo toàn thế nào. _(Business Rules Analysis)_

# Business Rule Còn Thiếu

- `[HIGH]` Quy tắc xác định "file thuộc sở hữu tieu-nhi" để được phép backup+ghi đè (vd: chỉ `tn-*.md` và các skill có trong asset nguồn) — tránh đụng file người dùng tự đặt trùng tên ngẫu nhiên.
- `[MEDIUM]` Quy ước đặt tên/đường dẫn backup (vd `.claude/.tieu-nhi-backup/<timestamp>/...`) phải ổn định và không tự backup chồng backup.
- `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **`validateSource()` phải bắt buộc có file seed CONVENTION** và file đó **không rỗng, bắt đầu đúng tiêu đề**. Thiếu/rỗng mà vẫn cài được ⇒ dự án đích sinh `.spec/` **không có hợp đồng** — hỏng âm thầm, không có gì đỏ.
- `[MEDIUM]` `(i-20260905132658-kiem-tra-nhat-quan)` Lệnh **không được ghi đè** `.spec/integration/CONVENTION.md` đã có ở dự án đích — CONVENTION cho phép dự án "cố ý đổi quy ước".

# Validation Còn Thiếu

- `[HIGH]` Kiểm tra cwd hợp lệ (có quyền ghi; cảnh báo nếu không phải thư mục gốc dự án — vd thiếu `.git`/`package.json`).
- `[MEDIUM]` Kiểm tra tính toàn vẹn nguồn (có lệnh; có skill; mỗi skill đủ `SKILL.md`) trước khi copy.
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
| `(i-20260905132658-kiem-tra-nhat-quan)` File seed `CONVENTION.md` trong `.claude/` | **Toàn bộ lệnh `/tn-*`** — hợp đồng dùng chung | `[HIGH]` — sửa một dòng là lệch quy ước của mọi dự án cài về |
| `(i-20260905132658-kiem-tra-nhat-quan)` Khối CONVENTION nhúng ở 3 command | `tn-khoi-tao` · `tn-yeu-cau` · `tn-backlog` | `[HIGH]` — PV2 **xóa** khối này; làm sai = mất khả năng bootstrap dự án mới |
| `(i-20260905132658-kiem-tra-nhat-quan)` `src/resolver.js` — `validateSource()` | Bộ cài | `[MEDIUM]` — phải sửa để bắt buộc có file seed |
| `(i-20260905132658-kiem-tra-nhat-quan)` `src/resolver.js` — `discoverOwnedFiles()` | Bộ cài | `[LOW]` — **không sửa**, auto-discover đã phủ (ADR-007) |
| `(i-20260905132658-kiem-tra-nhat-quan)` Test đồng bộ CONVENTION (`test/unit.test.js`) | Lưới an toàn chống nhân bản | `[HIGH]` — PV2 **đảo vai trò test**; chỉ xóa khối nhúng mà không đổi test ⇒ test tự pass rỗng (0 embedder) và **mất lưới an toàn** |

# Rủi Ro Dữ Liệu

- `[CRITICAL]` Mất nội dung `CLAUDE.md` riêng của dự án đích nếu xử lý merge sai (đã giảm thiểu bằng marker idempotent + không ghi mù khi marker hỏng).
- `[HIGH]` Ghi đè file `.claude/` tùy biến của dự án đích nếu whitelist "file của tieu-nhi" không chặt → giảm thiểu bằng backup + whitelist tên cố định.
- `[LOW]` Backup phình to theo số lần cài → cần dọn/giới hạn.
- `[HIGH]` `(i-20260905132658-kiem-tra-nhat-quan)` **Xóa 3 khối nhúng mà file seed không vào được payload ⇒ mất hoàn toàn khả năng bootstrap** ở dự án mới, và lỗi này **im lặng**: lệnh vẫn chạy, chỉ là `.spec/` sinh ra không có hợp đồng. Phải có test chặn (payload chứa seed) **và** `validateSource()` ném lỗi.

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

- `[Cao]` Whitelist file thuộc tieu-nhi (**auto-discover** từ asset nguồn, không viết cứng số lượng) làm điều kiện được backup+ghi đè — chặn rủi ro đụng file người dùng.
- `[Cao]` Marker idempotent + từ chối ghi khi marker hỏng (fail-safe) cho `CLAUDE.md`.
- `[Trung bình]` `--dry-run` và bản tóm tắt thay đổi trước khi ghi.
- `[Trung bình]` Một nguồn sự thật: bộ cài đọc thẳng `.claude/` + `CLAUDE.md` của repo (self-hosting), tránh nhân bản nội dung.
- `[Thấp]` `uninstall` + manifest phiên bản để hỗ trợ update/gỡ sạch.
- `[Thấp]` README ghi rõ prerequisite (Node), nguồn chính thức và cảnh báo supply-chain.
- ✅ `[Trung bình]` `(i-20260905132658-kiem-tra-nhat-quan)` Trích khối CONVENTION nhúng ra **một nguồn duy nhất** — **đã nhận vào hiện thực** (PV2). Số bản sao nguyên văn trong payload: **4 → 1**.
- `[Trung bình]` `(i-20260905132658-kiem-tra-nhat-quan)` `README.md` đang viết cứng số lượng command/skill — **vi phạm chính rule đã rút** ở `i-20260905125211-phan-ra-backlog`. Phải diễn đạt lại **không phụ thuộc con số**, không chỉ sửa số.
