# tieu-nhi

Bộ **pipeline tài liệu-trước** (documentation-first) cho Claude Code: 9 slash-command `tn-*` + 7 skill + một block hướng dẫn trong `CLAUDE.md`. Gói này cho phép **cài toàn bộ toolkit vào một dự án khác** bằng một lệnh `npx`.

## Cài nhanh

Tại thư mục gốc của dự án đích, chạy:

```bash
npx github:bvminh-dev/tieu-nhi init
```

Lệnh sẽ:
- copy `.claude/commands/tn-*` và `.claude/skills/**` vào `.claude/` của dự án đích;
- chèn block pipeline vào `CLAUDE.md` (giữa marker `<!-- tieu-nhi:start --> … <!-- tieu-nhi:end -->`), **giữ nguyên** nội dung sẵn có của bạn;
- backup file bị ghi đè vào `.claude/.tieu-nhi-backup/<timestamp>/`;
- ghi manifest `.claude/.tieu-nhi.json`.

Chạy lại `init` bất cứ lúc nào để **cập nhật** — thao tác idempotent, không nhân đôi block.

## Tùy chọn

```
init --dry-run        # chỉ in kế hoạch, không ghi gì
init --force          # khi marker CLAUDE.md hỏng: chuẩn hóa lại (có backup)
init --target <path>  # thư mục đích (mặc định: thư mục hiện tại)
init --help
```

Exit code: `0` OK · `1` lỗi I/O/quyền/target · `2` marker CLAUDE.md hỏng · `3` tham số sai.

## Yêu cầu

- **Node.js ≥ 18** (dùng API `fs` built-in; gói **không có dependency**, không bước build).

## Bảo mật — đọc trước khi cài

`npx github:...` sẽ **tải và chạy mã từ GitHub**. Nội dung cài (skills + block `CLAUDE.md`) trở thành **chỉ dẫn cho AI** trong mọi dự án cài nó. Vì vậy:

- ✅ Chỉ cài từ **nguồn chính thức**: `github:bvminh-dev/tieu-nhi`.
- ✅ **Pin commit** để cài một bản cố định, có thể kiểm chứng:
  ```bash
  npx github:bvminh-dev/tieu-nhi#<commit-sha> init
  ```
- ✅ Dùng `--dry-run` để xem trước những gì sẽ ghi.
- ✅ Review diff khi cập nhật lên bản mới.

Công cụ chỉ ghi trong `.claude/` và vùng marker của `CLAUDE.md` thuộc thư mục đích (jail theo `realpath`); không đi theo symlink; không gọi shell; không có script `postinstall`/`prepare`.

## Khôi phục / gỡ

- Mỗi lần ghi đè đều có backup tại `.claude/.tieu-nhi-backup/<timestamp>/` — copy ngược lại để khôi phục.
- Gỡ block khỏi `CLAUDE.md`: xóa đoạn giữa `<!-- tieu-nhi:start -->` và `<!-- tieu-nhi:end -->`.
- Nên thêm `.claude/.tieu-nhi-backup/` vào `.gitignore`.

> Lệnh `uninstall` tự động sẽ có ở bản sau (manifest `.claude/.tieu-nhi.json` đã ghi sẵn danh sách file để hỗ trợ).

## Phát triển

```bash
npm test   # node --test (unit + integration sandbox)
```

Mã nguồn theo pipeline `resolve → plan → apply`: [src/resolver.js](src/resolver.js) · [src/planner.js](src/planner.js) · [src/claudemd.js](src/claudemd.js) · [src/paths.js](src/paths.js) · [src/backup.js](src/backup.js) · [src/writer.js](src/writer.js) · [src/manifest.js](src/manifest.js). Tài liệu thiết kế đầy đủ ở `.spec/`.
