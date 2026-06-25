# Live-spec — main (nhật ký as-built hợp nhất)

## [2026-06-25] /tn-yeu-cau (i-001)
- Tính năng mới `cai-dat-thu-vien`: bộ cài tieu-nhi qua `npx github:bvminh-dev/tieu-nhi`, scaffold `.claude/` + chèn block `CLAUDE.md` (marker idempotent), backup khi đụng file. frd: approved, open_questions=0. Bước kế: /tn-thiet-ke i-001.

## [2026-06-25] /tn-thiet-ke (i-001)
- Kiến trúc `cai-dat-thu-vien`: **CLI scaffolder zero-dependency, no-build** (Node≥18), 7 module (resolve→plan→apply). An toàn: marker idempotent fail-safe + backup timestamp + ghi nguyên tử + whitelist owned + chống path traversal. Manifest `.claude/.tieu-nhi.json`. ADR-001..010. tech: approved, open_questions=0. Đã tạo `sad.md`. Bước kế: /tn-bao-mat i-001.

## [2026-06-25] /tn-bao-mat (i-001)
- Bảo mật `cai-dat-thu-vien`: threat model CLI cục bộ. Trọng yếu: CRITICAL path traversal + CLAUDE.md tampering ngoài marker; HIGH supply-chain RCE (npx) + symlink + instruction injection; MEDIUM command-injection/root/audit. Mitigation: jail realpath + whitelist owned + marker fail-safe + lstat chống symlink + chỉ fs API + không lifecycle script + pin commit SHA + cảnh báo root + manifest. security: approved, oq=0. Đã tạo `main/security.md`. Bước kế: /tn-kiem-thu i-001.

## [2026-06-25] /tn-kiem-thu (i-001)
- Test `cai-dat-thu-vien`: 22 test case mô tả-bằng-lời + Decision Table (xử lý CLAUDE.md theo marker; collision file owned/symlink) + State Transition + Boundary/EP. E2E data-testid KHÔNG áp dụng (CLI không UI) → neo bằng exit code (0/1/2/3) + token stdout + manifest + chuỗi marker. Bug tiềm ẩn: CRITICAL merge ăn nội dung ngoài marker + path traversal/symlink; HIGH idempotency + ghi nguyên tử. test: approved, oq=0. Bước kế: /tn-ke-hoach i-001.

## [2026-06-25] /tn-ke-hoach (i-001)
- Plan `cai-dat-thu-vien`: 14 task (T1–T14), đường găng T1→T4→T5→T6→T10→T12; T4 path-safety chặn mọi I/O. Tiêu chí Done gồm checklist security (jail path, fail-safe marker, no shell/lifecycle, pin SHA) + idempotency + test đồng bộ asset↔CLAUDE.md. plan: approved, oq=0 (không cascade). Bước kế: /tn-code i-001.

## [2026-06-25] /tn-code (i-001)
- Hiện thực `cai-dat-thu-vien`: CLI scaffolder zero-dependency hoàn chỉnh (T1–T14). Cấu trúc `bin/cli.js` + `src/{cli,install,resolver,planner,claudemd,paths,backup,writer,manifest,reporter,errors}.js` + `assets/claude-block.md` + `test/` + `README.md` + `package.json`. An toàn: jail realpath + chống symlink + marker fail-safe + ghi nguyên tử + không shell/lifecycle. `node --test` 25/25 PASS; binary chạy đúng đầu-cuối (idempotent, giữ nội dung user, backup). code: done. Bước kế: /tn-bao-cao i-001.

## [2026-06-25] /tn-bao-cao (i-001)
- Chạy test `cai-dat-thu-vien`: `node --test` 25/25 PASS. 22 TC thiết kế → 20 PASS · 0 FAIL · 2 BLOCKED (TC-19 ngắt-khi-ghi, TC-20 Node<18 — hạn chế runtime, không phải lỗi). Không defect. Đề xuất GO. report: draft. Bước kế: /tn-review i-001.

## [2026-06-25] /tn-review (i-001)
- Review `cai-dat-thu-vien`: phát hiện **BUG-001 [MEDIUM]** — resolver phân phối rác `.DS_Store`/artifact `.tieu-nhi*` (macOS + self-hosting). Đã ghi bugfix.md → rule vào CLAUDE.md → sửa (ignore-list trong walkFiles) → re-verify `npm test` **26/26 PASS**. Không còn bug CRITICAL/HIGH. review=done. **PIPELINE i-001 HOÀN TẤT** (frd→tech→security→test→plan→code→report→review).
