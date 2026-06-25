---
integration: i-001
feature: cai-dat-thu-vien
stage: bugfix
status: fixed
open_questions: 0
updated: 2026-06-25
---

> **Trạng thái: ĐÃ SỬA & RE-VERIFY (2026-06-25).** BUG-001 đã fix tại [src/resolver.js](src/resolver.js) (ignore-list `.DS_Store`/`Thumbs.db`/`.tieu-nhi.json`/`.tieu-nhi-backup`); thêm test hồi quy #26; test đồng bộ #25 đổi sang so phần pipeline. `npm test` → **26/26 PASS**.

# Bugfix — i-001 (cai-dat-thu-vien)

## BUG-001 `[MEDIUM]` — `discoverOwnedFiles` phân phối file rác & artifact runtime

- **Vị trí:** [src/resolver.js:23-44](src/resolver.js#L23) (`walkFiles` / `discoverOwnedFiles`).
- **Triệu chứng:** Hàm liệt kê **mọi** file dưới asset `.claude/` để làm whitelist "owned" và copy sang dự án đích. Nếu trong `.claude/` lọt các file không thuộc toolkit, chúng cũng bị phân phối:
  - `.DS_Store` (macOS), `Thumbs.db` (Windows) — rác hệ điều hành.
  - `.claude/.tieu-nhi.json` (manifest), `.claude/.tieu-nhi-backup/**` (backup) — **artifact runtime của chính tieu-nhi**.
  - Mô phỏng đã xác nhận: tạo `.claude/.DS_Store` + `.claude/.tieu-nhi.json` → `discoverOwnedFiles` "nuốt" cả hai (`nuốt .DS_Store? true`, `nuốt .tieu-nhi.json? true`).
- **Nguyên nhân gốc (root cause):** `walkFiles` không có **ignore-list**; giả định ngầm rằng `.claude/` của repo nguồn luôn "sạch". Giả định này sai trên thực tế vì:
  1. Dev làm việc trên **macOS** (giả định môi trường) → Finder tự sinh `.DS_Store` trong bất kỳ thư mục nào, kể cả `.claude/skills/*`.
  2. **Self-hosting (giả định A4 của frd)**: repo nguồn cũng dùng chính nó → nếu chạy `init` lên repo, sẽ tạo `.claude/.tieu-nhi.json` + `.tieu-nhi-backup/`; lần phát hành/cài kế tiếp sẽ phân phối ngược các file này và **ghi đè manifest/backup của dự án đích** (mất dấu vết cài của target).
- **Tác động:** MEDIUM. Bẩn dự án đích (file rác); nghiêm trọng hơn ở kịch bản self-host — ghi đè `.tieu-nhi.json`/backup của target bằng dữ liệu của repo nguồn (sai manifest, có thể mất tham chiếu backup cũ).
- **Cách sửa đề xuất:** Thêm **ignore-list** vào `walkFiles`:
  - bỏ qua file tên: `.DS_Store`, `Thumbs.db`, `.tieu-nhi.json`;
  - bỏ qua thư mục tên: `.tieu-nhi-backup`;
  - (tổng quát) chỉ nhận file thuộc `commands/` và `skills/` — phần còn lại của `.claude/` không phải owned.
- **Cách phòng ngừa tái diễn:**
  - Test: thêm assertion `discoverOwnedFiles()` KHÔNG chứa `.DS_Store` / `.tieu-nhi*` ngay cả khi chúng tồn tại trong `.claude/`.
  - Rule kinh nghiệm vào `CLAUDE.md` (mục Rules).
  - `.gitignore` repo nguồn nên loại `.DS_Store` để asset luôn sạch khi `npm pack`.

## Ghi chú thiết kế (không phải bug) — đồng bộ block ↔ Rules

- Test đồng bộ #25 ban đầu yêu cầu `CLAUDE.md` chứa **nguyên văn** `assets/claude-block.md` (gồm mục `## Rules` + placeholder `_(chưa có rule)_`). Nhưng mục **Rules là per-project** (tn-review append rule riêng cho repo) → khi repo nguồn tích lũy rule, nội dung Rules sẽ khác placeholder của block phát hành.
- **Quyết định:** block phát hành giữ Rules **rỗng** (`_(chưa có rule)_`) cho dự án mới; test đồng bộ chỉ so **phần pipeline trước mục `## Rules`** (phần phương pháp luận bắt buộc khớp). Điều này cho phép repo nguồn thêm rule mà không phá đồng bộ phần methodology.
