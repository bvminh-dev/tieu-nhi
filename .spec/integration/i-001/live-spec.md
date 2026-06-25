# Live-spec — i-001 (cai-dat-thu-vien)

## [2026-06-25] /tn-yeu-cau (i-001)
- Skill dùng: phan-tich-nghiep-vu (quét 16 khía cạnh + template 19 mục).
- Việc đã làm: bootstrap `.spec/` (CONVENTION, registry, main/feature-index); phân tích yêu cầu "đóng gói tieu-nhi để dự án khác cài như thư viện"; ghi `frd.md` (approved, open_questions=0).
- Quyết định/giả định:
  - Phân phối qua **GitHub + npx** (`npx github:bvminh-dev/tieu-nhi <lệnh>`), không thường trú node_modules.
  - Cài = CLI scaffolder copy `.claude/commands/tn-*` + `.claude/skills/**` vào dự án đích; chèn block pipeline vào `CLAUDE.md` giữa marker idempotent `tieu-nhi:start/end`.
  - Xung đột file `.claude/`: backup rồi ghi đè (theo whitelist file thuộc tieu-nhi).
  - Phạm vi = `.claude/` + nội dung `CLAUDE.md`; KHÔNG gồm `.spec/`.
- Lệch so với plan/spec: ban đầu người dùng gọi `/tn-thiet-ke` nhưng chưa có frd → chuyển về `/tn-yeu-cau` (bước 1) đúng pipeline.
- Kết quả test/locator/bug: chưa (mới bước FRD). Rủi ro nổi bật: CRITICAL mất nội dung CLAUDE.md đích (giảm thiểu bằng marker), HIGH supply-chain do npx chạy mã từ GitHub.

## [2026-06-25] /tn-thiet-ke (i-001)
- Skill dùng: thiet-ke-he-thong (quét 28 khía cạnh + 7 mục bắt buộc + template 28 mục).
- Việc đã làm: thiết kế kiến trúc CLI scaffolder; ghi `tech.md` (approved, open_questions=0); tạo `main/sad.md`; cascade `tech.md` lên feature.
- Quyết định/giả định (ADR-001..010): GitHub+npx; CLI scaffolder copy vào `.claude/`; **zero-dependency, no-build** (Node≥18, JS thuần, `bin`+shebang); asset template riêng cho managed block; marker idempotent + fail-safe; backup timestamp; whitelist owned file (auto-discover); manifest `.claude/.tieu-nhi.json`; ghi nguyên tử; i-001 chỉ giao `init` (+`--dry-run`/`--force`/`--target`), `uninstall` để sau.
- Module: source-resolver · planner · backup-manager · file-writer · claudemd-merger · manifest-manager · reporter.
- Lệch so với plan/spec: không.
- Kết quả test/locator/bug: chưa. Rủi ro trọng yếu: CRITICAL tampering ngoài marker/path traversal; HIGH supply-chain (npx RCE) & whitelist; tech debt: đồng bộ template block ↔ pipeline.

## [2026-06-25] /tn-bao-mat (i-001)
- Skill dùng: bao-mat-he-thong (quét 28 khía cạnh + 4 mục bắt buộc + template 27 mục, STRIDE/OWASP).
- Việc đã làm: threat model CLI scaffolder; ghi `security.md` (approved, open_questions=0); cascade lên feature + tạo `main/security.md`.
- Quyết định/giả định: phần lớn mục web/IAM/multi-tenant "Không áp dụng". Threat thực: CRITICAL Path Traversal + CLAUDE.md tampering ngoài marker; HIGH supply-chain RCE (npx) + symlink follow + instruction injection (block/skills là chỉ dẫn AI); MEDIUM command injection (nếu shell-out) + root/sudo + audit.
- Mitigation chốt cho /tn-code: jail ghi trong realpath(target) + whitelist owned + từ chối `..`/absolute; chỉ ghi giữa 1 cặp marker + fail-safe; lstat chống symlink + ghi nguyên tử; chỉ fs API không shell-out; không lifecycle script + engines.node>=18; pin commit SHA + nguồn chính thức; cảnh báo root; manifest lưu lịch sử; gợi ý .gitignore backup.
- Lệch so với plan/spec: không.
- Kết quả test/locator/bug: chưa. Bước kế: /tn-kiem-thu i-001.

## [2026-06-25] /tn-kiem-thu (i-001)
- Skill dùng: kiem-thu-phan-mem (quét 20 khía cạnh + ISTQB + template 19 mục).
- Việc đã làm: thiết kế test cho CLI scaffolder; ghi `test.md` (approved, oq=0); cascade lên feature. 22 test case (TC-01..22) mô tả bằng lời + Decision Table (CLAUDE.md + file collision) + State Transition + Boundary + EP.
- Quyết định/giả định: API/XSS/CSRF/SSO/Notification/multi-tenant "Không áp dụng". E2E `data-testid` KHÔNG áp dụng (CLI không UI) → thay bằng neo CLI: exit code (0/1/2/3) + token stdout (tieu-nhi:installed/backup/dry-run/warn-root) + manifest + chuỗi marker.
- Bug tiềm ẩn trọng yếu: CRITICAL merge CLAUDE.md ăn nội dung ngoài marker (false-marker/CRLF) + path traversal/symlink; HIGH không idempotent (block nhân đôi) + ghi không nguyên tử; coverage hở: đồng bộ asset block↔CLAUDE.md repo (cần test), Windows CRLF/path.
- Lệch so với plan/spec: không.
- Kết quả test/locator/bug: chưa chạy (mới thiết kế). Bước kế: /tn-ke-hoach i-001.

## [2026-06-25] /tn-ke-hoach (i-001)
- Skill dùng: (tổng hợp, không skill).
- Việc đã làm: gate 4 doc đều approved/oq=0; tổng hợp `plan.md` (approved, oq=0). 14 task (T1–T14) có input/output + file dự kiến + tham chiếu ngược (frd/tech/security/test) + tiêu chí Done.
- Quyết định/giả định: đường găng T1→T4→T5→T6→T10→T12; T4 (path-safety) là khoá chặn mọi I/O; T3 asset block tách + T12 test đồng bộ chống tech-debt. plan KHÔNG cascade.
- Open question không chặn chuyển /tn-code: quy tắc chuẩn hóa marker hỏng khi `--force` (đề xuất: xóa hết rồi chèn 1 cặp chuẩn + backup).
- Lệch so với plan/spec: không.
- Kết quả test/locator/bug: chưa. Bước kế: /tn-code i-001 (gate cứng — đã hết open question chặn).

## [2026-06-25] /tn-code (i-001)
- Gate cứng: PASS (5 doc approved, oq=0).
- Việc đã làm (theo task ID):
  - T1 `package.json` (bin `tieu-nhi`, engines node>=18, KHÔNG postinstall/prepare, chỉ script `test`).
  - T3 `assets/claude-block.md` (managed block tách khỏi CLAUDE.md dev).
  - T4 `src/paths.js` + `src/errors.js` (jail realpath, từ chối `..`/absolute, lstat chống symlink; exit code 1/2/3).
  - T2 `src/resolver.js` (auto-discover owned từ `.claude/**`, validate toàn vẹn nguồn, đọc block template).
  - T6 `src/claudemd.js` (marker parse nghiêm ngặt R1–R5, fail-safe abort exit 2, force-normalize: xóa hết→chèn 1 cặp).
  - T5 `src/planner.js` (thuần; F1–F4 + chế độ CLAUDE.md; dùng cho dry-run).
  - T7 `src/backup.js` (timestamp + counter chống đụng tên), T8 `src/writer.js` (ghi nguyên tử temp+rename, unlink symlink, chỉ fs API).
  - T9 `src/manifest.js` (`.claude/.tieu-nhi.json` + history), T11 `src/reporter.js` (token: installed/backup/dry-run/warn-root).
  - T10 `src/install.js` (orchestrate resolve→plan→apply) + `src/cli.js` + `bin/cli.js` (shebang, parse thuần, exit code, cảnh báo root, check Node).
  - T13 `README.md` (nguồn chính thức, pin SHA, prerequisite, cảnh báo supply-chain/instruction-injection, khôi phục). T14 gợi ý `.gitignore` backup (trong reporter).
  - T12 `test/unit.test.js` + `test/integration.test.js`.
- Kết quả chạy: `node --test` → **25/25 PASS**. Smoke binary: --help→0, bad flag→3, --dry-run không ghi, install giữ nội dung user + backup CLAUDE.md, idempotent (1 cặp marker sau 2 lần). Xác nhận: không postinstall/prepare, không child_process.
- Quyết định: chốt open question marker-hỏng+`--force` = **xóa toàn bộ marker cũ rồi chèn lại 1 cặp chuẩn (có backup)** (test TC-09 pass).
- Locator phát sinh: KHÔNG — token & exit code khớp đúng bảng E2E Locators trong test.md → không cần back-prop.
- Lệch so với plan: không (đủ T1–T14).
- Bước kế: /tn-bao-cao i-001.

## [2026-06-25] /tn-bao-cao (i-001)
- Skill dùng: chay-kiem-thu.
- Việc đã làm: chạy `npm test` (node --test) → 25/25 assertion PASS; kiểm chứng thủ công binary cho TC-13/14/16neg/18/22; ghi `report.md` (status draft, oq=0); cascade lên feature.
- Kết quả: 22 TC thiết kế → **20 PASS · 0 FAIL · 2 BLOCKED**. BLOCKED: TC-19 (ngắt khi ghi - không giả lập kill xác định, đã review temp+rename), TC-20 (Node<18 - runtime là Node 20). Không defect.
- Sai lệch nhỏ (không phải bug): TC-21 chưa có tối ưu skip-backup (vẫn idempotent). Coverage hở: CRLF/CLAUDE.md rỗng/.claude là file/Windows path chưa có assertion riêng.
- Locator: token & exit code khớp test.md → KHÔNG back-prop.
- Lệch so với plan: không.
- Bước kế: /tn-review i-001.

## [2026-06-25] /tn-review (i-001)
- Skill dùng: review-code (template 29 mục).
- Việc đã làm: review toàn bộ code i-001; phát hiện 1 bug MEDIUM + ghi bugfix.md → rule vào CLAUDE.md → sửa code → re-verify.
- Bug tìm thấy: **BUG-001 [MEDIUM]** `discoverOwnedFiles` (src/resolver.js) phân phối rác `.DS_Store`/artifact runtime `.tieu-nhi.json`/`.tieu-nhi-backup`. Root cause: walk không có ignore-list; nguy hiểm vì macOS sinh .DS_Store + self-hosting (A4) phân phối ngược ghi đè manifest target.
- Quyết định sửa: thêm ignore-list (IGNORE_FILES/IGNORE_DIRS) vào walkFiles; thêm test hồi quy #26; đổi test đồng bộ #25 sang so phần pipeline (Rules là per-project → block phát hành giữ rỗng, CLAUDE.md repo tích lũy rule riêng).
- Rule thêm vào CLAUDE.md: "Khi quét thư mục để copy/phân phối, LUÔN có ignore-list (.DS_Store/Thumbs.db/.tieu-nhi*) — đừng giả định nguồn sạch (i-001)".
- Phát hiện khác (không sửa, ghi nhận): MEDIUM non-atomic cross-file (ADR-010 hoãn rollback); LOW tmp sót khi rename lỗi.
- Re-verify: `npm test` → **26/26 PASS**. report.md + cascade đã cập nhật.
- Trạng thái cuối i-001: review=done, không còn bug CRITICAL/HIGH. PIPELINE i-001 HOÀN TẤT.
