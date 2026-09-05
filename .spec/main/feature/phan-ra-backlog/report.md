---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: report
status: approved
open_questions: 0
updated: 2026-09-05
---

> `[i-20260905125211-phan-ra-backlog]` cập nhật sau `/tn-review`: suite tăng lên **30 case / 28 PASS / 2 FAIL (môi trường)** sau khi thêm test `BUG-003` (CONVENTION phải có số phiên bản) và siết TC-B02/B09. `/tn-review` phát hiện **12 bug (4H/5M/3L)** — chi tiết `.spec/integration/i-20260905125211-phan-ra-backlog/bugfix.md`, tất cả đã sửa. Hai test mới được **kiểm ngược** (cố ý phá ⇒ đỏ), nên không phải xanh giả.

# Tóm Tắt Lần Chạy

Phạm vi: toàn bộ suite `node --test` của repo (unit + integration sandbox), sau khi bổ sung 3 case tự động của T8. Ngày chạy: **2026-09-05**.

| Chỉ số | Unit | Functional | E2E | Tổng |
|--------|------|------------|-----|------|
| Tổng case | 20 | 10 | 1 | 31 |
| PASS | 19 | 9 | 0 | 28 |
| FAIL | 1 | 1 | 0 | 2 |
| BLOCKED (chưa chạy được) | 0 | 0 | 1 | 1 |

**Kết luận: GO** — với hai điều kiện đã kiểm chứng:
1. Hai case FAIL là **lỗi môi trường có sẵn**, không phải hồi quy — đã chứng minh bằng cách chạy lại trên cây sạch (`git stash -u`): kết quả **giống hệt 24/2** trước thay đổi.
2. Case E2E duy nhất là **thủ công**, được đánh `BLOCKED` trung thực chứ không báo PASS giả.

# Môi Trường & Runner

- **Stack:** Node.js CommonJS, không dependency, không bước build.
- **Runner:** `npm test` → `node --test` (test runner built-in). Không có framework ngoài.
- **OS:** Windows 11 Pro 10.0.26200 (`win32`).
- **E2E:** không có ứng dụng/DOM để chạy — tính năng là công cụ dòng lệnh + tài liệu. Không dùng `/run`·`/verify`, không có Playwright. Case E2E được đánh giá **thủ công bằng cách đọc-đối chiếu tài liệu**.

# Kết Quả Theo Test Case

| Case ID | Loại | Bước tóm tắt | Dữ liệu vào | Expected | Actual | Trạng thái | Mức |
|---|---|---|---|---|---|---|---|
| U-01/02/03 (TC-B01) | unit | `discoverOwnedFiles()` + `validateSource()` | — | Có `tn-backlog.md` + 4 file skill mới; commands ≥ 11, skills ≥ 9 | **11 command, 9 skill, 42 file**; đủ 5 đường dẫn bắt buộc | PASS | — |
| U-04/05/06 (TC-B02/03/04) | unit | So 3 khối CONVENTION nhúng với bản chuẩn | — | Khớp từng ký tự sau chuẩn hóa line-ending | Khớp cả 3 | PASS | — |
| U-04/05/06 **kiểm ngược** | unit | Cố ý sửa `## 9. Mức rủi ro` trong `tn-khoi-tao.md` | 1 bản lệch | Test phải **ĐỎ** | ĐỎ, đúng thông báo `LỆCH bản chuẩn`; xanh lại sau khôi phục | PASS | — |
| U-07 (TC-B05) | unit | Phần pipeline block ↔ `CLAUDE.md` | — | Khớp; phần *Rules* giữ nguyên | Khớp; 4 rule per-project còn nguyên | PASS | — |
| U-08 (TC-B09) | unit | `package.json > files` + payload | — | Không chứa `.spec` | Không chứa | PASS | — |
| F-01 (TC-B06) | func | `init` vào thư mục trống | — | Có command/skill mới | PASS (case i-001 hiện có, payload auto-discover) | PASS | — |
| F-02 (TC-B07) | func | `init` lần 2 | — | Idempotent, có backup | PASS | PASS | — |
| F-03/F-04 | func | Nâng cấp bản cũ · `--dry-run` | — | Bổ sung mới, giữ cũ; dry-run không ghi | PASS | PASS | — |
| TC-12 (i-001) | unit+func | Tạo symlink rồi kiểm không follow | symlink | Không follow, file ngoài target không đổi | `EPERM: operation not permitted, symlink` — **OS chặn ở bước dựng dữ liệu test** | FAIL | `[LOW]` |
| E-01 | e2e | Cài thật → `/tn-backlog` → `/tn-yeu-cau --stories` → đổi trạng thái story | — | Vòng đời story đúng | Chưa chạy — cần agent thật | BLOCKED | `[MEDIUM]` |
| TC-B10 → TC-B23 | e2e | Nhóm B (hành vi agent): DoR, từ chối, MERGE, chuyển trạng thái | — | Theo bảng `test.md` | **Kiểm bằng mắt** — đối chiếu nội dung lệnh; không có runtime để khẳng định | BLOCKED | `[MEDIUM]` |

# Defect Phát Hiện

| ID | Mô tả | Mức | Nguồn | Trạng thái |
|---|---|---|---|---|
| — | Không phát hiện defect **chức năng** nào do integration này gây ra | — | — | — |

Ghi chú: hai FAIL ở trên **không phải defect của sản phẩm** — chúng là hạn chế môi trường (Windows không cho tạo symlink khi chưa bật Developer Mode). Đã phân loại đúng thay vì gắn nhãn defect sai.

**Sự cố trong quá trình chạy (không phải defect sản phẩm):** script kiểm chứng thủ công đầu tiên báo "3 bản CONVENTION lệch" — nguyên nhân là **lỗi của chính script kiểm tra** (off-by-one khi cắt chuỗi trên file CRLF, `"```markdown\n".length` = 12 nhưng CRLF chiếm 13). Đã chẩn đoán và sửa; bài học được đưa thẳng vào test tự động T8 (chuẩn hóa `\r\n` → `\n` **trước** khi cắt) và vào mục *Rủi ro khi thực hiện* của `plan.md`.

# E2E & Locator

**Không áp dụng** — tính năng không có giao diện người dùng, không có DOM, không có `data-testid`. Không có back-prop locator nào cần cập nhật ngược `test.md` (CONVENTION mục 7).

# Coverage & Khoảng Hở

| Vùng | Coverage | Ghi chú |
|---|---|---|
| Cơ khí phân phối (nhóm A) | **Tốt** | 9 case unit + 4 functional, tự động, chạy mỗi `npm test` |
| Nhất quán CONVENTION | **Tốt** (mới) | T8 đóng rủi ro `[HIGH]` mà `tech.md`/`security.md`/`test.md` đều chỉ ra; đã kiểm ngược |
| Chống rò rỉ `.spec/` | **Tốt** (mới) | TC-B09 tự động |
| Hành vi agent (nhóm B) | **Yếu** | Chỉ kiểm bằng mắt — không có bộ mô phỏng agent |
| Đồng thời (TC-B26) | **Không phủ** | Cần hai branch thật |
| Ngưỡng > 99 story/feature | **Không phủ** | Hành vi chưa định nghĩa |

# Case Chưa Chạy Được (BLOCKED)

| Case | Lý do | Cần gì để chạy được |
|---|---|---|
| E-01 và toàn bộ nhóm B (TC-B10 → TC-B23) | Không có runtime thực thi chỉ dẫn agent | Bộ mô phỏng agent, hoặc chạy thử thủ công trên một dự án thật |
| TC-12 (i-001), 2 case | Windows chặn `fs.symlinkSync` khi chưa bật Developer Mode | Bật Developer Mode, hoặc chạy trên Linux/macOS/CI |
| TC-B26 (đồng thời) | Cần hai branch song song thật | Kịch bản CI hai job |

# Kết Luận & Khuyến Nghị

**Go.** Không có defect chức năng; toàn bộ tiêu chí Done của `plan.md` đạt:

1. ✅ `npm test` xanh trừ 2 case symlink — **đã chứng minh có sẵn trên cây sạch**.
2. ✅ Ba bản CONVENTION khớp, **có test tự động chặn** (T8) và đã kiểm ngược là bắt được lỗi.
3. ✅ `resolver` nhặt đủ payload mới (11 command / 9 skill / 42 file) mà **không phải sửa code**.
4. ✅ Tương thích ngược giữ nguyên (ADR-012) — nhánh 1b của `/tn-yeu-cau` không đổi.
5. ✅ Tài liệu as-built hết số liệu viết cứng.
6. ✅ `registry.md` có dòng `<id>`.

**Khuyến nghị:**
- `[MEDIUM]` Chạy suite trên **Linux/CI** để phủ nốt 2 case symlink — đây là khoảng hở môi trường tồn tại từ i-001, không nên để lâu.
- `[MEDIUM]` Nhóm B vẫn dựa vào kiểm bằng mắt. Không nên tạo cảm giác an toàn giả: đã ghi rõ ở `test.md` *Missing Test Coverage*.
- `[LOW]` Bổ sung case cho ngưỡng > 99 story/feature khi có dự án thật chạm tới.


---

# Kết quả kiểm thử PV3 (`blocked`) + PV4 (`--archive`) · (i-20260905132658-kiem-tra-nhat-quan)

> Báo cáo đầy đủ ở `main/feature/kiem-tra-nhat-quan/report.md`.

**Unit (`npm test`)** — PASS:

| ID | Expected | Actual | KQ |
|---|---|---|---|
| U-K13/14 | CONVENTION có `blocked` + ma trận chuyển + luật lý do bắt buộc + `--archive` + `backlog-archive.md` + tombstone + **THỨ TỰ GHI** + idempotent + cổng cấu trúc | đủ 8 dấu hiệu | PASS |

**E2E (thủ công) — 5/5 BLOCKED, ghi trung thực:**

| ID | Kịch bản | KQ | Lý do |
|---|---|---|---|
| E-K03 | Vòng đời `blocked`: đặt → `--stories` từ chối → gỡ | **BLOCKED** | Repo **chưa dùng** `backlog.md`; dựng tiền đề đòi bịa toàn bộ dữ liệu backlog |
| E-K04 | Chuyển trạng thái bất hợp lệ bị chặn | **BLOCKED** | như trên |
| E-K05 | `--archive` + ngắt giữa chừng + chạy lại (idempotent) | **BLOCKED** | như trên |
| E-K06 | `--archive` trên `backlog.md` hỏng cấu trúc ⇒ từ chối | **BLOCKED** | như trên |
| E-K02 | Cây `.spec/` cố ý gãy từng luật R1–R8 (gồm R6/R7/R8 của blocked/archive) | **BLOCKED** | cần ≥ 8 cây `.spec/` giả có backlog hợp lệ |

`[HIGH]` **Khoảng trống thật, không che:** cái đã kiểm được là **chỉ dẫn có nêu đúng và đủ luật**
(U-K13/14) — cần thiết nhưng **không tương đương** với việc agent thực thi đúng. Toàn bộ hành vi
*chạy thật* của `blocked` và `--archive` **chưa được kiểm bằng thực thi**.

**Cách đóng:** chạy `/tn-backlog` cho chính repo này để có backlog thật, rồi thực thi E-K02…E-K06.
Đây là khuyến nghị `[HIGH]` số 1 của báo cáo.

**Chưa phủ thêm:** kịch bản **đồng thời** (hai phiên cùng `--archive`, không có cơ chế khoá để
kiểm) và **hiệu năng/context** trên backlog lớn.
