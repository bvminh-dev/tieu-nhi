# tieu-nhi

Bộ **pipeline tài liệu-trước** (documentation-first) cho Claude Code: toàn bộ slash-command `tn-*` + skill + **seed quy ước** + một block hướng dẫn trong `CLAUDE.md`. Gói này cho phép **cài toàn bộ toolkit vào một dự án khác** bằng một lệnh `npx`.

Pipeline: `/tn-khoi-tao` (brownfield) · `/tn-backlog` (Epic → Feature → Story) · `/tn-yeu-cau` → `/tn-thiet-ke` → `/tn-bao-mat` → `/tn-kiem-thu` → `/tn-sinh-test` → `/tn-ke-hoach` → `/tn-code` → `/tn-bao-cao` → `/tn-review`. Ngoài chuỗi gate còn có `/tn-tu-dong` — **tùy chọn**, chạy tự động cả vòng lặp Epic → Story → integration (xem cảnh báo bên dưới); và `/tn-kiem-tra` — **tùy chọn, read-only**, soi nhất quán tài liệu bất kỳ lúc nào. Chi tiết từng bước nằm trong block `CLAUDE.md` được cài vào dự án đích.

> Danh sách lệnh/skill được **auto-discover** từ `.claude/` lúc đóng gói (ADR-007) — tài liệu này cố ý **không** ghi số lượng: con số viết cứng sẽ lệch ngay lần bổ sung kế tiếp.

## Cài nhanh

Tại thư mục gốc của dự án đích, chạy:

```bash
npx github:bvminh-dev/tieu-nhi init
```

Lệnh sẽ:
- copy `.claude/commands/tn-*`, `.claude/skills/**` và **seed quy ước** `.claude/tieu-nhi/CONVENTION.md` vào `.claude/` của dự án đích;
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

## Chạy tự động — đọc trước khi dùng

`/tn-tu-dong <E-slug>,...` chạy trọn pipeline cho từng lô story **không có người duyệt từng bước**,
sửa mã nguồn thật và tạo commit trên nhánh hiện tại. Trước khi dùng:

- ✅ **Commit sạch trước khi chạy** — lệnh từ chối chạy nếu working tree bẩn, vì mỗi integration
  kết thúc bằng một commit trên nhánh bạn đang đứng.
- ✅ **Chạy thử `--thu-kho`** (dry-run, không ghi gì) rồi `--chi-mot` (một integration) trước khi
  thả chạy dài.
- ⚠️ **Chế độ mặc định là tự duyệt**: agent tự đặt `approved` cho tài liệu chính nó viết, nên gate
  "không code khi còn open question" **trở thành hình thức**. Đây là lựa chọn có chủ đích — bù lại,
  mọi quyết định tự ra mức HIGH/CRITICAL được ghi vào **sổ chạy** `.spec/auto/run-<ts>.md` và công
  bố ở báo cáo cuối. **Hãy đọc diff trước khi push.** Cờ `--kiem-duyet` khôi phục cổng người.
- ✅ **Hoàn tác**: mỗi integration là đúng một commit ⇒ `git revert <sha>`. Dừng khẩn cấp: ngắt
  phiên Claude Code.
- ✅ Auto-run **không bao giờ** push, mở PR, publish, deploy, tự nâng cấp quy ước, hay archive backlog.
- ⚠️ Nội dung backlog được coi là **dữ liệu không tin cậy** (có thể nhập từ Jira/CSV). Nếu backlog
  của bạn đến từ nguồn ngoài, hãy soát trước — nó chảy vào một agent có quyền ghi file.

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
