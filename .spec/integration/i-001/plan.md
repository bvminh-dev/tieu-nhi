---
integration: i-001
feature: cai-dat-thu-vien
stage: plan
status: approved
open_questions: 0
updated: 2026-06-25
---

# Tổng Quan & Phạm Vi

Hiện thực **CLI scaffolder `tieu-nhi`** (Node.js, zero-dependency, no-build) phân phối qua GitHub + `npx`. Lệnh `init` copy `.claude/commands/tn-*` + `.claude/skills/**` vào dự án đích và chèn **managed block** vào `CLAUDE.md` theo marker idempotent; backup file owned bị ghi đè; ghi manifest. (Bám `frd.md` — phạm vi i-001: `init` + cờ `--dry-run`/`--force`/`--target`/`--help`; `uninstall`/`status` để integration sau.)

**Cấu trúc code dự kiến:**
```
package.json                 # bin, engines>=18, KHÔNG lifecycle script (T1)
bin/cli.js                   # entry + shebang (T10)
src/paths.js                 # path-safety jail (T4)
src/resolver.js              # định vị asset + whitelist auto-discover (T2)
src/planner.js               # tính InstallPlan (thuần) (T5)
src/claudemd.js              # marker parse + merge fail-safe (T6)
src/backup.js                # backup timestamp (T7)
src/writer.js                # ghi nguyên tử, symlink-safe (T8)
src/manifest.js              # .tieu-nhi.json (T9)
src/reporter.js              # stdout tokens + summary (T11)
assets/claude-block.md       # nguồn managed block (T3)
test/                        # unit + integration sandbox (T12)
README.md                    # nguồn chính thức, pin SHA, prerequisite (T13)
```
> Các đường dẫn `.claude/commands`, `.claude/skills` là **asset nguồn của chính repo** (source of truth — ADR-004).

# Danh Sách Task

| Task | Mô tả | Phụ thuộc | Tham chiếu (frd/tech/security/test) | Tiêu chí Done |
|------|-------|-----------|--------------------------------------|----------------|
| **T1** | `package.json`: `bin:{tieu-nhi}`, `engines.node>=18`, `type`, **không** `postinstall`/`prepare`; shebang `#!/usr/bin/env node` ở entry | — | tech ADR-003; security *Misconfiguration*, *Zero Trust*; test TC-20 | npx git chạy `init` không cần build; `npm pkg get scripts` không có lifecycle; chạy Node<18 báo lỗi rõ |
| **T2** | `resolver.js`: định vị package root (asset `.claude/**`), **auto-discover whitelist owned** (9 command `tn-*` + 7 skill toàn cây); validate toàn vẹn nguồn | T1 | frd *BR owned*; tech ADR-007, *Source of Truth*; security *Asset Inventory*; test TC-16 | Trả danh sách file owned đầy đủ; thiếu file nguồn → throw; không hardcode danh sách ngoài asset |
| **T3** | `assets/claude-block.md`: nội dung managed block (đoạn pipeline phát hành) tách khỏi CLAUDE.md dev của repo | T1 | tech ADR-004, *Tech Debt*; test *Missing Coverage* (đồng bộ) | Block có nội dung pipeline chuẩn; là nguồn duy nhất cho phần chèn |
| **T4** | `paths.js`: jail mọi dest trong `realpath(target)`; từ chối `..`/absolute; `lstat` phát hiện & chặn follow symlink | T1 | tech *Permission Scope*; security *Path Traversal (CRITICAL)*, *Symlink (HIGH)*, *Injection*; test TC-11, TC-12, TC-15 | Unit test: input `../`, absolute, symlink → đều bị từ chối; dest hợp lệ → pass |
| **T5** | `planner.js` (THUẦN, không I/O): tính `InstallPlan` = {copy list, collisions, chế độ CLAUDE.md theo Decision Table, backup dự kiến}; dùng cho `--dry-run` | T2,T3,T4 | tech *Aggregate InstallPlan*, *plan/apply tách*; test Decision Table (CLAUDE.md + collision), TC-10 | Unit test phủ R1–R5 (CLAUDE.md) & F1–F4 (file); không chạm filesystem |
| **T6** | `claudemd.js`: parse marker **nghiêm ngặt** (đúng 1 cặp, đúng thứ tự); insert/update; **fail-safe abort** khi hỏng; `--force` chuẩn hóa; giữ nội dung ngoài marker (UTF-8/CRLF) | T4 | frd Edge (marker hỏng); tech ADR-005, *ACL merger*; security *CLAUDE.md tampering (CRITICAL)*; test TC-03/04/07/08/09, edge CRLF/false-marker | Unit test: 5 rule + false-marker + CRLF; **không bao giờ** ghi ngoài marker; broken→exit 2 |
| **T7** | `backup.js`: backup file owned bị ghi đè vào `.claude/.tieu-nhi-backup/<ts>/`; chống đụng tên trong cùng giây (counter) | T4 | tech ADR-006, *Data Lifecycle*; security *Data Leakage (LOW)*; test TC-05, edge timestamp | Backup đúng cây; nhiều lần/giây không mất; in đường dẫn |
| **T8** | `writer.js`: ghi **nguyên tử** (temp + rename), symlink-safe (unlink trước), chỉ `fs` API — **không** shell-out | T4 | tech ADR-009, *Integration Failure*; security *Command Injection (MEDIUM)*; test TC-12, TC-13, TC-19 | Ngắt giữa chừng không để file nửa vời; không dùng `child_process`; symlink không bị follow |
| **T9** | `manifest.js`: đọc/ghi `.claude/.tieu-nhi.json` (version/commit nguồn, `files[]`, `installedAt`, lịch sử cài) | T4 | tech ADR-008; security *Audit (MEDIUM)*, *IR*; test TC-17 | Manifest đúng schema; phản ánh lần cài; hỗ trợ truy vết |
| **T10** | `bin/cli.js` + arg parse thuần (`init`, `--dry-run`, `--force`, `--target`, `--help`); orchestrate resolve→plan→apply; **exit code chuẩn** (0/1/2/3); cảnh báo khi `uid==0`; check Node | T5,T6,T7,T8,T9 | frd Luồng chính/thay thế/ngoại lệ; tech *API/CLI contract*; security *Least Privilege (root)*; test TC-01/02/10/13/14/15/18/20/22 | Tất cả TC luồng pass trong sandbox; exit code đúng bảng; root→cảnh báo |
| **T11** | `reporter.js`: in summary + **token máy-đọc** (`tieu-nhi:installed/backup/dry-run/warn-root`) ra stdout/stderr | T10 | test *E2E Locators* (neo CLI); tech *Observability* | Token xuất đúng ngữ cảnh; summary liệt kê copy/backup/chế độ CLAUDE.md |
| **T12** | Test: unit (`paths`,`planner`,`claudemd`,`backup`,`manifest`) + integration sandbox (chạy CLI trong thư mục tạm) + **test đồng bộ asset block ↔ CLAUDE.md repo** + bất biến "không ghi ngoài target" | T1–T11 | test toàn bộ TC + *Missing Coverage*; security *Asset no-secret* | Chạy được bằng test runner; phủ CRITICAL/HIGH; CI xanh |
| **T13** | `README.md`: nguồn chính thức `bvminh-dev/tieu-nhi`, khuyến nghị `npx github:...#<sha> init` (pin), prerequisite Node≥18, cảnh báo supply-chain/instruction-injection, hướng dẫn khôi phục từ backup | T10 | frd *Đề xuất*; security *Supply-chain (HIGH)*, *Instruction injection (HIGH)*, *IR* | README đủ mục; có cảnh báo + cách pin + cách rollback thủ công |
| **T14** | Gợi ý/ghi `.gitignore` cho `.claude/.tieu-nhi-backup/` (mặc định: in gợi ý, không tự ghi) | T7,T10 | frd OQ#3; security *Data Leakage (LOW)*; test Security TC | Cài xong in gợi ý gitignore backup |

# Đồ Thị Phụ Thuộc

```
T1 ─┬─ T2 ─┐
    ├─ T3 ─┼─ T5 ─┬─ T6 ─┐
    └─ T4 ─┘      │       ├─ T10 ─┬─ T11
       T4 ───────►├─ T7 ──┤       ├─ T13
       T4 ───────►├─ T8 ──┤       └─ T14
       T4 ───────►└─ T9 ──┘
                          T10 ─► (tất cả) ─► T12
```

- **Đường găng (critical path):** `T1 → T4 → T5 → T6 → T10 → T12`.
- **T4 là khoá an toàn** — chặn T5/T6/T7/T8/T9 (mọi I/O phải đi qua path-safety).
- T2, T3 chạy song song sau T1. T6/T7/T8/T9 song song sau khi có T4 (+T5 cho luồng apply).
- T13, T14 sau T10; T12 sau cùng.

# Tiêu Chí Done Tổng (Checklist nghiệm thu)

**An toàn dữ liệu & bảo mật (bắt buộc — chặn release):**
- [ ] Không bao giờ ghi ra ngoài `realpath(target)`; từ chối `..`/absolute (T4) — *security Path Traversal CRITICAL*.
- [ ] Không follow symlink; ghi nguyên tử (T8) — *Symlink/Reliability HIGH*.
- [ ] CLAUDE.md: chỉ ghi giữa đúng 1 cặp marker; marker hỏng → abort exit 2, không ghi mù (T6) — *tampering CRITICAL*.
- [ ] Chỉ `fs` API, **không** shell-out; **không** lifecycle script (T1,T8) — *Command Injection/Misconfig*.
- [ ] README có nguồn chính thức + khuyến nghị pin `#<sha>` + cảnh báo instruction-injection (T13) — *Supply-chain HIGH*.
- [ ] Cảnh báo khi chạy root (T10) — *Least Privilege*.

**Hành vi & idempotency:**
- [ ] `init` lần 2 cho kết quả file giống hệt; block không nhân đôi (T6,T10) — TC-02/04.
- [ ] Giữ nguyên nội dung ngoài marker & file không-owned (T5,T6) — TC-03/06.
- [ ] `--dry-run` không ghi gì (T5,T10) — TC-10.
- [ ] Backup file owned bị ghi đè + manifest đúng (T7,T9) — TC-05/17.

**Kiểm thử & truy vết:**
- [ ] Mọi Test Case TC-01..22 có cách kiểm chứng (unit/sandbox/integration) (T12).
- [ ] Có test đồng bộ asset block ↔ CLAUDE.md repo (T12) — *Missing Coverage HIGH*.
- [ ] Exit code & token stdout đúng bảng E2E Locators (T11) — back-prop test.md nếu lệch.
- [ ] Bất biến: checksum cây ngoài target không đổi sau mọi lần chạy (T12).

**Quy trình:**
- [ ] Không còn open question chặn (đã =0 ở cả 4 doc upstream).
- [ ] Back-prop: nếu T11 đổi token/exit code khác đề xuất → cập nhật ngược `test.md` (+cascade) theo CONVENTION §7.

# Rủi Ro & Giả Định

**Giả định (từ frd):** Node≥18 (A1); repo cho phép npx fetch (A2); phạm vi = `.claude/`+`CLAUDE.md`, không gồm `.spec/` (A3); self-hosting một nguồn sự thật (A4).

**Rủi ro (từ tech/security/test):**
- `[CRITICAL]` Merge CLAUDE.md sai → mất nội dung user. Giảm thiểu: T6 fail-safe + T7 backup + test CRLF/false-marker.
- `[CRITICAL]` Path traversal/symlink ghi ngoài target. Giảm thiểu: T4 + T8 + test bất biến.
- `[HIGH]` Supply-chain (npx RCE). Giảm thiểu: T1 zero-dep/no-script + T13 pin SHA + nguồn chính thức.
- `[HIGH]` Tech-debt đồng bộ asset block ↔ pipeline. Giảm thiểu: T3 nguồn tách bạch + T12 test đồng bộ.
- `[MEDIUM]` Lấy nhầm phiên bản nếu không pin. Giảm thiểu: T13 hướng dẫn `#<sha>` + T9 manifest ghi commit.
- `[MEDIUM]` Windows CRLF/path. Giảm thiểu: T4/T6 dùng path util + giữ EOL; T12 unit test path.

**Open question không chặn (chuyển sang `/tn-code` chốt + back-prop):** quy tắc chuẩn hóa khi marker hỏng + `--force` (TC-09: giữ cặp đầu / gộp / xóa-rồi-chèn) — *đề xuất mặc định: xóa toàn bộ marker cũ rồi chèn lại 1 cặp chuẩn, có backup*. Auto-discover vs hardcode whitelist → đã chốt auto-discover (T2).
