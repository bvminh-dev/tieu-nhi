---
integration: i-001
feature: cai-dat-thu-vien
stage: report
status: draft
open_questions: 0
updated: 2026-06-25
---

# Tóm Tắt Lần Chạy

- **Phạm vi:** CLI `tieu-nhi init` (scaffolder zero-dependency). Chạy ngày 2026-06-25 trên Node v20.20.1 (darwin).
- **Runner:** `npm test` → `node --test` (built-in, zero-dep). **25/25 assertion PASS, 0 FAIL.**
- **Đối chiếu 22 test case thiết kế (test.md):** **20 PASS · 0 FAIL · 2 BLOCKED.**
- **Kết luận go/no-go:** **GO (có điều kiện)** — toàn bộ case CRITICAL/HIGH (an toàn đường dẫn, fail-safe marker, idempotency, giữ nội dung user, backup) đã PASS thật. 2 BLOCKED là hạn chế môi trường runtime, không phải lỗi; đã xác minh bằng review code + giả lập một phần.

| Chỉ số | Unit | Functional (sandbox) | E2E/CLI (binary) | Tổng (theo TC thiết kế) |
|--------|------|----------------------|------------------|--------------------------|
| Tổng case | 15 | 10 | 5 (thủ công) | 22 |
| PASS | 15 | 10 | 5 | 20 |
| FAIL | 0 | 0 | 0 | 0 |
| BLOCKED (chưa chạy được) | 0 | 0 | 0 | 2 |

> Ghi chú: 25 assertion tự động (15 unit + 10 functional) cùng phủ 22 TC thiết kế; cột "Tổng theo TC" gộp theo Case ID của test.md (một số TC được phủ ở cả unit lẫn functional).

# Môi Trường & Runner

- **Stack:** Node.js v20.20.1, CLI CommonJS zero-dependency, no-build.
- **Lệnh chạy:** `npm test` (= `node --test`) — phát hiện từ `package.json` scripts.test.
- **Test tự động:** `test/unit.test.js` (15) + `test/integration.test.js` (10, chạy `install.runInit` thật trong thư mục tạm `os.tmpdir()`).
- **E2E/CLI:** CLI **không có UI** → thực thi **binary thật** (`node bin/cli.js …`) + đánh giá thủ công theo neo CLI (exit code + token stdout). Không sinh code Playwright/Cypress (đúng CONVENTION §7).
- **BLOCKED do môi trường:** không thể chạy Node<18 trên runtime hiện tại (TC-20); không thể giả lập kill-mid-write một cách xác định (TC-19) — xác minh bằng review thiết kế ghi nguyên tử.

# Kết Quả Theo Test Case

| Case ID | Loại | Bước tóm tắt | Dữ liệu vào | Expected | Actual | Trạng thái | Mức |
|---------|------|--------------|-------------|----------|--------|------------|-----|
| TC-01 | func | init dự án trống | — | tạo .claude 9+7, CLAUDE.md có block, manifest | đúng (35 file, manifest hợp lệ) | PASS | — |
| TC-02 | func | init 2 lần | — | idempotent, 1 cặp marker | CLAUDE.md lần 2 == lần 1, 1 cặp | PASS | — |
| TC-03 | func/unit | CLAUDE.md no-marker | nội dung user | chèn block, giữ nội dung | "Quy ước riêng" còn nguyên | PASS | — |
| TC-04 | unit | marker hợp lệ | block cũ | update idempotent | mode=update, không nhân đôi | PASS | — |
| TC-05 | func | owned file đã có | bản cũ user | backup + ghi đè | backupDir chứa bản cũ | PASS | — |
| TC-06 | func | file không-owned | my-custom.md | giữ nguyên | nội dung "CỦA TÔI" còn nguyên | PASS | — |
| TC-07 | func/unit | marker thiếu end | broken | abort exit 2, không ghi | throw exit 2, CLAUDE.md không đổi | PASS | — |
| TC-08 | unit | 2 cặp marker | hỏng | abort exit 2 | throw exit 2 | PASS | — |
| TC-09 | unit | marker hỏng + --force | hỏng | chuẩn hóa 1 cặp | mode=force-normalize, 1 cặp | PASS | — |
| TC-10 | func | --dry-run | — | in plan, không ghi | token dry-run, không tạo .claude/CLAUDE.md | PASS | — |
| TC-11 | unit | tên asset `../` | path độc | từ chối | assertSafeRelative throw | PASS | — |
| TC-12 | func/unit | dest là symlink | link ra ngoài | không follow, file ngoài không đổi | secret ngoài giữ nguyên, dest thành file thật | PASS | — |
| TC-13 | cli | target read-only | chmod 555 | exit 1, không file rác | exit 1, không tạo .claude | PASS | — |
| TC-14 | cli | --target khác | path hợp lệ | ghi d1, cwd không đụng | d1 có .claude, cwd sạch, keep.txt còn | PASS | — |
| TC-15 | func | --target không tồn tại | path sai | exit 1 | CliError exit 1 | PASS | — |
| TC-16 | unit/cli | toàn vẹn nguồn | thiếu SKILL.md | abort | happy: validate OK; neg: throw "thiếu SKILL.md" | PASS | — |
| TC-17 | func | đọc manifest | — | có version/files/installedAt | manifest đúng schema, files có CLAUDE.md | PASS | — |
| TC-18 | cli | chạy root | getuid=0 (giả lập) | cảnh báo | token warn-root xuất hiện | PASS | — |
| TC-19 | — | ngắt khi ghi | kill | không file nửa vời | **chưa chạy được** (không giả lập kill xác định); thiết kế temp+rename đã review | BLOCKED | `[MEDIUM]` |
| TC-20 | — | Node < 18 | node 16 | từ chối | **chưa chạy được** (runtime là Node 20); logic checkNodeVersion có sẵn | BLOCKED | `[LOW]` |
| TC-21 | func | cài lại asset y hệt | trùng | idempotent | idempotent PASS; **không** có tối ưu skip-backup (vẫn backup) | PASS | `[LOW]` |
| TC-22 | cli | --help | — | in help, exit 0 | exit 0, in đầy đủ help | PASS | — |

# Defect Phát Hiện

> **Cập nhật sau `/tn-review` (2026-06-25):** review phát hiện **BUG-001 `[MEDIUM]`** (resolver phân phối rác/artifact). **Đã sửa + re-verify**, bộ test nâng lên **26/26 PASS** (thêm test hồi quy #26). Xem [bugfix.md](bugfix.md).
>
> - `[MEDIUM]` **BUG-001 — discoverOwnedFiles nuốt `.DS_Store`/`.tieu-nhi*`** — Case: review #Data Integrity
>   - Tái hiện: đặt `.DS_Store`/`.tieu-nhi.json` vào `.claude/` → bị copy sang target.
>   - Expected: bỏ qua / Actual (trước fix): bị phân phối. **Sau fix: bị bỏ qua (test #26 PASS).**
>   - Liên quan: [src/resolver.js:23](src/resolver.js#L23); frd giả định A4 (self-hosting).

**Test runner ban đầu (trước review): không phát hiện defect (0 FAIL).** Defect trên do review code phát hiện thêm, không phải từ chạy test.

Một **sai lệch nhỏ so với thiết kế (không phải defect)** cần ghi nhận:
- `[LOW]` **TC-21 — tối ưu "skip backup khi nội dung trùng" chưa được hiện thực.** Hiện `init` luôn tạo backup cho file owned đã tồn tại, kể cả khi nội dung không đổi. Kết quả vẫn idempotent (đúng yêu cầu bắt buộc); test.md nêu đây là lựa chọn "HOẶC" (tùy chọn). Tác động: backup tích lũy nhanh hơn. Đề xuất xử lý ở integration sau (so sánh hash trước khi backup) — liên quan frd *Đề xuất `--no-backup`*.

# E2E & Locator

CLI không có UI nên không dùng `data-testid`. Neo thực thi = exit code + token stdout. **Khớp đúng** bảng E2E Locators trong `test.md` → **không cần back-prop**.

| Element/Mục đích | Neo trong test.md | Thực tế trong code | Cần cập nhật test.md? |
|------------------|-------------------|--------------------|------------------------|
| Cài thành công | exit 0 | exit 0 (`bin/cli.js`) | Không |
| Marker hỏng | exit 2 | `CliError(...,2)` (claudemd.js) | Không |
| Lỗi I/O/quyền/target | exit 1 | `CliError(...,1)` (paths/install) | Không |
| Tham số sai | exit 3 | `CliError(...,3)` (cli.js) | Không |
| Đã cài | `tieu-nhi:installed` | reporter.installed | Không |
| Đã backup | `tieu-nhi:backup` | reporter.installed | Không |
| Dry-run | `tieu-nhi:dry-run` | reporter.dryRunPlan | Không |
| Cảnh báo root | `tieu-nhi:warn-root` | reporter.warnRoot | Không |
| Manifest | `.claude/.tieu-nhi.json` | manifest.write | Không |
| Marker block | `<!-- tieu-nhi:start/end -->` | claudemd.MARKER_* | Không |

# Coverage & Khoảng Hở

- `[MEDIUM]` **TC-19 (ghi nguyên tử khi bị ngắt):** chưa có test thực thi xác định; chỉ review thiết kế (temp+rename). Đề xuất: test bơm lỗi (inject) ở tầng writer cho integration sau.
- `[LOW]` **TC-20 (Node<18):** chưa chạy được trên runtime Node 20; nên thêm vào CI matrix có Node 16 để chạy thật.
- `[MEDIUM]` **Edge chưa tự động:** CRLF preservation, `CLAUDE.md` rỗng 0 byte, `.claude/` là file (không phải thư mục), đường dẫn target chứa khoảng trắng/Unicode, Windows path `\`. Logic có xử lý nhưng chưa có assertion riêng.
- `[LOW]` **Đồng bộ asset↔CLAUDE.md repo:** ĐÃ có test (unit #25) — PASS.
- Coverage số liệu: runner `node --test` không xuất coverage %; không bật `--experimental-test-coverage`.

# Case Chưa Chạy Được (BLOCKED)

- **TC-19** — Lý do: không giả lập được kill tiến trình giữa lúc ghi một cách xác định trong môi trường test hiện tại. Giảm rủi ro: thiết kế ghi temp+rename đã review; chạy lại `init` luôn hội tụ.
- **TC-20** — Lý do: runtime là Node v20.20.1, không có Node<18 để kiểm chứng nhánh từ chối. Logic `checkNodeVersion()` đã có; cần CI đa phiên bản để chạy thật.

# Kết Luận & Khuyến Nghị

- **Đề xuất: RELEASE được** cho phạm vi i-001. Mọi case rủi ro CRITICAL/HIGH (path traversal/jail, symlink, fail-safe marker, idempotency, giữ nội dung user, backup, exit code) đã **PASS bằng chạy thật**.
- **Trước khi pass hoàn toàn (không chặn release, ưu tiên Risk-Based):**
  1. `[MEDIUM]` Bổ sung test bơm lỗi cho ghi nguyên tử (đóng TC-19).
  2. `[MEDIUM]` Thêm test edge CRLF / CLAUDE.md rỗng / `.claude` là file.
  3. `[LOW]` CI matrix Node 16 + 18 + 20 (đóng TC-20).
  4. `[LOW]` Cân nhắc tối ưu skip-backup khi trùng nội dung (TC-21) + cờ `--no-backup`.
- **Liên kết ngược:** thiết kế test `test.md`; task & tiêu chí Done `plan.md` (T12 coverage). Các điểm trên chuyển `/tn-review` xem xét.


---

# Kết quả kiểm thử PV2 — seed CONVENTION một nguồn · (i-20260905132658-kiem-tra-nhat-quan)

> Báo cáo đầy đủ ở `main/feature/kiem-tra-nhat-quan/report.md`.

**Unit (`npm test`)** — tất cả PASS:

| ID | Expected | Actual | KQ |
|---|---|---|---|
| U-K01/02 | payload chứa `tn-kiem-tra.md` + seed | có cả hai | PASS |
| U-K03 | seed khớp `.spec/integration/CONVENTION.md` từng ký tự | khớp | PASS |
| U-K04 | **không** lệnh nào nhúng lại CONVENTION | offenders = `[]` | PASS |
| U-K05/06/07 | `validateConventionSeed` từ chối seed thiếu/rỗng/không dòng phiên bản | ném `CliError` cả 3 ca | PASS |
| U-K08 | seed ngoài `commands/` và `skills/`, không phá phép đếm | bình thường | PASS |
| U-K09 | payload không có đường ghi ngoài `.claude/**` | `[]` | PASS |
| U-K15 | 3 lệnh trỏ **seed**, có `--nang-cap-quy-uoc`, hết "bản nhúng trong lệnh" | đủ ×3 | PASS |
| U-K18 | README không viết cứng số lượng command/skill | `[]` | PASS |
| TC-B01 | kiểm **thuộc tính** (payload = số trên đĩa), bỏ ngưỡng số viết cứng | bằng nhau | PASS |

**Functional (CLI thật, sandbox)** — 5/5 PASS: `--dry-run` không ghi gì · `init` vào thư mục trống
(seed khớp nguyên văn) · `init` lần 2 idempotent (marker = 1, backup = 1) · `init` lên bản cũ **giữ
file riêng và KHÔNG đụng `.spec/`** · `init` khi thiếu seed **exit 1, không ghi gì**.

> **F-K03 là bằng chứng trực tiếp cho ADR-016** (`[CRITICAL]`): bộ cài không ghi vào `.spec/` của dự
> án đích, kể cả khi ở đó có `CONVENTION.md` phiên bản cũ hơn seed. `.spec/integration/CONVENTION.md`
> **byte-identical** trước/sau. Ranh giới quyền ghi **không bị nới**.

**Kiểm ngược (cố ý làm hỏng ⇒ phải đỏ) — 4/4 đỏ đúng như mong đợi:** sửa 1 ký tự seed · nhúng lại
khối CONVENTION · thêm `.spec` vào `package.json > files` · thêm đường ghi ngoài `.claude/` vào
`discoverOwnedFiles()`. U-K09 đáng chú ý: trước khi kiểm ngược nó *trông như* tautology; kiểm ngược
chứng minh nó thật sự là hàng rào cho ADR-016.

**KPI đạt:** số bản sao nguyên văn CONVENTION trong payload **4 → 1**.

**Chưa phủ:** nhánh B2/B4/B5/B6 của luồng nâng cấp quy ước (cần agent chạy lệnh `/tn-*` trong dự án
đích) — **BLOCKED**, không báo PASS giả. Nhánh B1 và luật "không ghi đè `.spec/`" đã kiểm thật.
