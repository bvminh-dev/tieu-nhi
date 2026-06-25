# SAD — Solution Architecture Document (hợp nhất)

> Trạng thái kiến trúc hợp nhất hiện hành của hệ thống. Mỗi integration cascade tóm tắt kiến trúc vào đây.

## Tổng quan hệ thống

**tieu-nhi** là bộ toolkit pipeline tài liệu-trước (skills + slash-command `tn-*` + `CLAUDE.md`) cho Claude Code, đồng thời **tự phân phối được** cho dự án khác.

## Kiến trúc theo tính năng

### cai-dat-thu-vien — Bộ cài qua npx (GitHub) · (i-001)

- **Kiểu:** CLI scaffolder Node.js **zero-dependency, no-build**, phân phối qua GitHub, chạy bằng `npx github:bvminh-dev/tieu-nhi[#tag] init`.
- **Nhiệm vụ:** copy `.claude/commands/tn-*` + `.claude/skills/**` vào dự án đích; chèn **managed block** vào `CLAUDE.md` theo marker idempotent `<!-- tieu-nhi:start/end -->`.
- **Module:** `source-resolver` · `planner` (thuần, hỗ trợ `--dry-run`) · `backup-manager` · `file-writer` (ghi nguyên tử) · `claudemd-merger` (ACL, fail-safe marker hỏng) · `manifest-manager` (`.claude/.tieu-nhi.json`) · `reporter`.
- **An toàn dữ liệu (CRITICAL):** chỉ ghi trong `.claude/` + vùng marker của cwd target; backup trước ghi đè; chống path traversal; whitelist owned file.
- **Bảo mật (HIGH):** `npx` = thực thi mã từ xa → pin commit/tag + nguồn chính thức + zero-dependency.
- **ADR chính:** ADR-001 (GitHub+npx) · ADR-002 (scaffolder) · ADR-003 (zero-dep/no-build) · ADR-004 (asset template cho block) · ADR-005 (marker idempotent fail-safe) · ADR-006 (backup timestamp) · ADR-007 (whitelist owned) · ADR-008 (manifest) · ADR-009 (ghi nguyên tử) · ADR-010 (chỉ `init` ở i-001).
- Chi tiết: [feature/cai-dat-thu-vien/tech.md](feature/cai-dat-thu-vien/tech.md).

## Nguyên tắc kiến trúc chung
- Một nguồn sự thật cho nội dung phát hành (asset trong repo, pin theo git ref).
- Idempotent + fail-safe cho mọi thao tác ghi vào dự án đích.
