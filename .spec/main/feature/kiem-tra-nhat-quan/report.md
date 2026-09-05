---
integration: i-20260905132658-kiem-tra-nhat-quan
feature: kiem-tra-nhat-quan
backlog_items: []
stage: report
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905132658-kiem-tra-nhat-quan`. Integration **đa feature** — bộ test chạy **một lượt** cho cả 4
> phạm vi (chung một runner, chung một lưới an toàn), nên báo cáo đầy đủ giữ ở feature chính này.
> Phần kết quả thuộc hai feature kia được tóm tắt trong `report.md` của chúng.

# Tóm Tắt Kết Quả

| Tầng | Tổng | PASS | FAIL | BLOCKED |
|---|---|---|---|---|
| **Unit** (`npm test`) | 38 | **36** | **2** (môi trường) | 0 |
| **Functional** (CLI thật, sandbox) | 5 | **5** | 0 | 0 |
| **Kiểm ngược** (test phải đỏ khi cố ý làm hỏng) | 4 | **4** | 0 | 0 |
| **E2E** (thủ công qua agent) | 8 | **1** | 0 | **7** |
| **Tổng** | **55** | **46** | **2** | **7** |

**Kết luận:** không có defect chức năng. Hai FAIL là lỗi **môi trường Windows** đã biết từ i-001
(`EPERM` khi tạo symlink), đã chứng minh tồn tại trên cây sạch. 7 BLOCKED là các E2E cần một dự án
có `backlog.md` thật — repo này **chưa dùng backlog**, nên không dựng được tiền đề mà không bịa dữ
liệu. **Không báo PASS giả cho bất kỳ ca nào.**

# Môi Trường Chạy

- OS: Windows 11 Pro 10.0.26200 · Node ≥ 18 · runner `node --test` (`npm test`).
- Sandbox functional: thư mục tạm trong scratchpad, xoá sạch trước mỗi lần.
- Lệnh chạy: `npm test` · `node bin/cli.js init --target <sandbox> [--dry-run]`.

# Unit — `npm test`

**Lệnh:** `npm test` → `# tests 38 · pass 36 · fail 2`

| ID | Test | Expected | Actual | KQ |
|---|---|---|---|---|
| U-K01/02 | payload chứa `tn-kiem-tra.md` + seed | có cả hai | có cả hai | **PASS** |
| U-K03 | seed khớp `.spec/integration/CONVENTION.md` | khớp từng ký tự | khớp | **PASS** |
| U-K04 | **không** lệnh nào nhúng lại CONVENTION | offenders = `[]` | `[]` | **PASS** |
| U-K05/06/07 | `validateConventionSeed` từ chối seed thiếu/rỗng/không phiên bản | ném `CliError` cả 3 ca | ném cả 3 | **PASS** |
| U-K08 | seed ngoài `commands/` và `skills/`, không phá phép đếm | `validateSource` chạy bình thường | bình thường | **PASS** |
| U-K09 | payload không có đường ghi ngoài `.claude/**` | `outside = []` | `[]` | **PASS** |
| U-K10/11/12 | `/tn-kiem-tra` nêu đủ R1–R8, read-only, nạp archive, miễn trừ `i-000`, nêu giới hạn | đủ 6 điều kiện | đủ | **PASS** |
| U-K13/14 | CONVENTION có `blocked` + ma trận + `--archive` + tombstone + **thứ tự ghi** + idempotent + cổng cấu trúc | đủ 8 dấu hiệu | đủ | **PASS** |
| U-K15 | 3 lệnh bootstrap trỏ **seed**, có `--nang-cap-quy-uoc`, **không** còn "bản nhúng trong lệnh" | đủ 4 điều kiện × 3 lệnh | đủ | **PASS** |
| U-K18 | README không viết cứng số lượng command/skill | `hits = []` | `[]` | **PASS** |
| TC-B01 | payload đủ lệnh/skill (kiểm **thuộc tính**, không kiểm con số) | `commands == cmdOnDisk`, `skills == skillOnDisk` | bằng nhau | **PASS** |
| TC-B09 | `.spec/` không lọt vào gói | `bad = []`, payload không có `.spec` | đạt | **PASS** |
| BUG-003 | CONVENTION có dòng phiên bản | có | có (v3) | **PASS** |
| — | 23 test kế thừa (paths/claudemd/planner/resolver/BUG-001…) | PASS | PASS | **PASS** |
| **TC-12** (unit) | phát hiện symlink | tạo được symlink để kiểm | **`EPERM: operation not permitted, symlink`** | **FAIL — môi trường** |
| **TC-12** (integration) | dest là symlink → không follow | như trên | **`EPERM`** | **FAIL — môi trường** |

**Về 2 FAIL:** Windows không cho tạo symlink nếu không bật Developer Mode / chạy quyền cao.
`fs.symlinkSync` ném `EPERM` **ngay ở bước dựng tiền đề**, trước khi chạm code của tính năng. Đây là
lỗi đã được ghi nhận và chứng minh trên cây sạch ở integration trước — **không phải regression**.

# Functional — CLI thật trên sandbox

| ID | Bước | Expected | Actual | KQ |
|---|---|---|---|---|
| F-K04 | `init --target <trống> --dry-run` | liệt kê `tn-kiem-tra.md` + `tieu-nhi/CONVENTION.md`, **không ghi gì** | in đúng 2 dòng `[write]`; thư mục đích **0 entry** | **PASS** |
| F-K01 | `init` vào thư mục trống | 2 file mới tồn tại ở đích; seed khớp nguyên văn | tồn tại; `diff` → **khớp** | **PASS** |
| F-K02 | `init` lần 2 | idempotent, marker `CLAUDE.md` không nhân đôi, có backup | `tieu-nhi:start` = **1**; backup = **1** | **PASS** |
| F-K03 | `init` lên bản cũ có file riêng + `.spec/` đã tuỳ biến | thêm file mới, **giữ** file riêng, **KHÔNG đụng** `.spec/` | `my-own.md` còn; `.spec/integration/CONVENTION.md` **byte-identical** trước/sau | **PASS** |
| F-K05 | `init` khi payload **thiếu seed** | thất bại có kiểm soát, exit ≠ 0, **không ghi gì** vào đích | `❌ Asset nguồn thiếu seed quy ước…`, **exit=1**, đích **0 entry** | **PASS** |

> **F-K03 là bằng chứng trực tiếp cho ADR-016** (`[CRITICAL]` trong `security.md`): bộ cài **không**
> ghi vào `.spec/` của dự án đích, kể cả khi ở đó có `CONVENTION.md` phiên bản cũ hơn seed. Ranh
> giới quyền ghi **không bị nới**.

# Kiểm Ngược — 4 test bắt buộc

> Bài học từ integration trước: test **xanh giả** cho tới khi kiểm ngược. Mỗi ca: cố ý làm hỏng →
> chạy test → **phải đỏ** → khôi phục → xác nhận `npm test` trở lại 36/2.

| ID | Cố ý làm hỏng | Expected | Actual | KQ |
|---|---|---|---|---|
| U-K03 | Sửa `# CONVENTION` → `# CONVENTIONX` trong seed | test **đỏ** | **đỏ** | **PASS** |
| U-K04 | Nhúng lại khối `### NỘI DUNG CONVENTION.md` vào `tn-yeu-cau.md` | test **đỏ** | **đỏ** | **PASS** |
| TC-B09 | Thêm `".spec"` vào `package.json > files` | test **đỏ** | **đỏ** | **PASS** |
| U-K09 | Thêm `rels.push(".spec/integration/CONVENTION.md")` vào `discoverOwnedFiles()` | test **đỏ** | **đỏ** | **PASS** |

Sau khi khôi phục cả 4: `git diff --stat` không còn dấu vết đột biến; `npm test` = **36 PASS / 2
FAIL** như trước.

> U-K09 đáng chú ý: trước khi kiểm ngược, nó **trông như** một tautology (`walkFiles` chỉ duyệt
> `.claude/` nên `outside` luôn rỗng). Kiểm ngược chứng minh nó **thật sự** bắt được khi ai đó thêm
> một đường ghi khác — tức là nó có giá trị làm hàng rào cho ADR-016, không phải test trang trí.

# E2E — thủ công qua agent

| ID | Kịch bản | KQ | Ghi chú |
|---|---|---|---|
| **E-K01** | Dogfooding `/tn-kiem-tra` trên chính repo này | **PASS** | Chi tiết dưới |
| E-K02 | Dựng cây `.spec/` cố ý gãy từng luật R1–R8 | **BLOCKED** | Cần dựng ≥ 8 cây `.spec/` giả có `backlog.md` hợp lệ. Repo chưa dùng backlog ⇒ phải bịa toàn bộ dữ liệu; chưa làm. |
| E-K03 | Vòng đời `blocked` (đặt → từ chối `--stories` → gỡ) | **BLOCKED** | Cần `backlog.md` có story thật. |
| E-K04 | Chuyển trạng thái bất hợp lệ bị chặn | **BLOCKED** | Như trên. |
| E-K05 | `--archive` + ngắt giữa chừng + chạy lại | **BLOCKED** | Như trên. |
| E-K06 | `--archive` trên `backlog.md` hỏng cấu trúc | **BLOCKED** | Như trên. |
| E-K07 | Nâng cấp quy ước (DỪNG + diff → cờ → backup + ghi) | **BLOCKED** *(một phần đã kiểm gián tiếp)* | Nhánh **B1** (copy khi chưa có) và **"không ghi đè `.spec/`"** đã được F-K01/F-K03 kiểm thật. Các nhánh B2/B4/B5/B6 cần agent chạy lệnh `/tn-*` trong dự án đích — chưa chạy. |
| E-K08 | Tương thích ngược: dự án không dùng backlog | **PASS** *(gián tiếp)* | E-K01 chạy trên repo **không có** `backlog.md`: lệnh vẫn chạy, in "backlog: không dùng", chỉ áp R4/R5 — đúng hành vi thiết kế. |

## E-K01 — chi tiết dogfooding

**Nguồn nạp:** `backlog.md` **không tồn tại** → in *"backlog: không dùng"*, bỏ qua R1/R2/R3/R6/R7/R8.
`main/feature/` = 3 thư mục · `registry.md` = 3 integration · `feature-index.md` = 3 dòng.

| Luật | Đối tượng | Expected | Actual | KQ |
|---|---|---|---|---|
| **R4** | `i-001` | có thư mục delta | có | ✅ |
| **R4** | `i-20260905125211-phan-ra-backlog` | có thư mục delta | có | ✅ |
| **R4** | `i-20260905132658-kiem-tra-nhat-quan` | có thư mục delta | có | ✅ |
| **R4** | `i-000` | **miễn trừ** | không xuất hiện trong registry ⇒ không áp dụng | ✅ |
| **R5** | `cai-dat-thu-vien` · `phan-ra-backlog` · `kiem-tra-nhat-quan` | có dòng trong `feature-index.md` | cả 3 có | ✅ |
| *bổ sung* | `main/feature/kiem-tra-nhat-quan/` | có đủ `frd`/`tech`/`security`/`test`/`report` | **thiếu `report.md`** | ⚠️ `[MEDIUM]` |

**Tổng: 0 lệch `[HIGH]`** → **đạt KPI** của `frd.md`.

Một `[MEDIUM]`: `main/feature/kiem-tra-nhat-quan/report.md` chưa tồn tại tại thời điểm chạy — **đúng
như mong đợi**, vì lệnh chạy ở bước 6 còn `report.md` sinh ra ở bước 7. Đã được cascade của chính
bước này đóng lại.

**Bằng chứng read-only:** ảnh chụp `.spec/` (43 file, md5 tổng hợp) **không đổi** trước và sau khi
chạy các phép đối chiếu. Không file nào bị tạo/sửa/xoá.

**Phát hiện phụ đáng ghi:** lần trích `<id>` đầu tiên tôi dùng `grep -o 'i-[0-9A-Za-z-]*'` và nó
báo lệch `[HIGH]` cho một `<id>` tên `i-dat-thu-vien` — **dương tính giả**, do regex khớp vào giữa
chuỗi `cai-dat-thu-vien`. Đây là lỗi của lệnh gõ tay, không phải của repo, nhưng nó **minh hoạ đúng
lý do** chỉ dẫn bắt diễn đạt luật theo **khoá logic** chứ không theo khớp chuỗi thô. Đã ghi vào
*Khuyến nghị*.

# Đối Chiếu Tiêu Chí Done (`plan.md`)

| Tiêu chí | KQ | Bằng chứng |
|---|---|---|
| 8/8 task đạt Done riêng | ✅ | T1…T8 hoàn tất |
| `npm test` — test mới PASS, FAIL duy nhất là `EPERM` | ✅ | 36/2, cả 2 FAIL là `EPERM` |
| 4 test bắt buộc **kiểm ngược thật** | ✅ | 4/4 đỏ khi làm hỏng |
| `grep` khối nhúng trong `.claude/commands/` = 0 | ✅ | 0 kết quả; U-K04 canh |
| Bản sao nguyên văn CONVENTION trong payload = **1** | ✅ | chỉ `.claude/tieu-nhi/CONVENTION.md` — **KPI: 4 → 1** |
| `/tn-kiem-tra` trên repo ⇒ 0 lệch `[HIGH]`, `.spec/` không đổi | ✅ | E-K01 |
| Ranh giới ghi installer không đổi | ✅ | U-K09 + F-K03 + F-K05 |
| Cascade fan-out đủ 3 `main/feature/` + `sad` + `security` + `feature-index` | ✅ | xem `live-spec.md` |
| `registry.md` + `live-spec.md` cập nhật | ✅ | — |

# Defect

**Không có defect chức năng.**

| ID | Mô tả | Mức | Trạng thái |
|---|---|---|---|
| ENV-01 | 2 test symlink FAIL `EPERM` trên Windows | `[LOW]` — môi trường | **Đã biết từ i-001**, không sửa trong integration này. Chạy trên Linux/macOS hoặc bật Developer Mode để phủ. |

# Coverage Chưa Phủ (ghi trung thực)

- `[HIGH]` **7/8 E2E BLOCKED** — mọi hành vi *chạy thật* của `blocked`, `--archive`, và các nhánh
  B2/B4/B5/B6 của luồng nâng cấp quy ước **chưa được kiểm bằng thực thi**. Cái đã kiểm là **chỉ dẫn
  có nêu đúng và đủ luật** (U-K10…U-K16) — cần thiết nhưng **không tương đương**.
  *Nguyên nhân:* repo chưa dùng `backlog.md`, dựng tiền đề đòi bịa toàn bộ dữ liệu backlog.
  *Cách đóng:* chạy `/tn-backlog` cho chính repo này rồi thực thi E-K02…E-K06 trên backlog thật.
- `[MEDIUM]` **Kịch bản đồng thời** (hai phiên cùng `--archive`) — không có cơ chế khoá để kiểm.
- `[MEDIUM]` **Hiệu năng/context** của `/tn-kiem-tra` trên backlog lớn — chưa đo.
- `[LOW]` 2 ca symlink chưa phủ trên môi trường này.

# Back-prop Locator

**Không áp dụng** — không có UI, không có DOM, không có `data-testid` (CONVENTION mục 7). Không có
locator nào cần cập nhật ngược về `test.md`.

# Khuyến Nghị

1. `[HIGH]` **Chạy `/tn-backlog` cho chính repo này**, rồi thực thi E-K02…E-K06 để đóng 7 E2E
   BLOCKED. Đây là khoảng trống lớn nhất còn lại, và cũng là cách đưa các mục *Còn Thiếu* đang thất
   lạc trong delta vào backlog.
2. `[MEDIUM]` Chạy `npm test` trên **Linux/macOS** (hoặc CI) để phủ 2 ca symlink — hiện chưa bao giờ
   được kiểm trên môi trường cho phép tạo symlink.
3. `[MEDIUM]` Khi hiện thực bộ luật `/tn-kiem-tra` ở tầng thực thi, **tuyệt đối không** trích `<id>`
   hay `<slug>` bằng khớp chuỗi thô — dùng khoá logic có ranh giới rõ. Bằng chứng thực tế đã gặp
   ngay trong lần dogfood đầu tiên.
4. `[LOW]` Cân nhắc thêm ca kiểm ngược cho U-K15 (xoá `--nang-cap-quy-uoc` khỏi một lệnh ⇒ phải đỏ)
   để nâng số test có bảo chứng từ 4 lên 5.

---

# Chạy Lại Sau `/tn-review` (bước 8 → sửa 6 bug)

`/tn-review` phát hiện **6 bug: 1 HIGH · 2 MEDIUM · 3 LOW** (chi tiết ở `bugfix.md`), đã ghi rule
vào `CLAUDE.md` **trước**, rồi mới sửa. Kết quả chạy lại:

| Hạng mục | Trước sửa | Sau sửa | KQ |
|---|---|---|---|
| `npm test` | 36 PASS / 2 FAIL | **36 PASS / 2 FAIL** | không regression; 2 FAIL vẫn là `EPERM` môi trường |
| Kiểm ngược 4 test bắt buộc | 4/4 đỏ | **4/4 đỏ** | lưới an toàn còn nguyên |
| Seed ↔ bản thể hiện | khớp **sau chuẩn hoá** (LF vs CRLF) | **khớp từng byte** (`cmp` sạch) | BUG-K04 đóng |
| `validateConventionSeed` khi seed biến mất | ném `ENOENT` thô | ném `CliError` + gợi ý cài lại | BUG-K05 đóng |

**Không cần chạy lại Functional/E2E:** 6 bug đều nằm ở *chỉ dẫn markdown* (K01/K02/K03/K06),
*line-ending* (K04) và *xử lý lỗi I/O* (K05) — không đụng luồng cài đặt mà F-K01…F-K05 đã kiểm.
Riêng K05 đổi **loại lỗi** ném ra chứ không đổi việc "thất bại và không ghi gì", nên kết luận của
F-K05 vẫn đúng.

## E-K01 chạy lại — có phát hiện mới, KHÔNG thuộc integration này

| Luật | Đối tượng | Actual | KQ |
|---|---|---|---|
| R5 | 4 thư mục `main/feature/` | cả 4 có dòng trong `feature-index.md` | ✅ |
| R4 | 4 dòng `registry.md` | cả 4 có thư mục delta | ✅ |
| *bổ sung* | `main/feature/kiem-tra-nhat-quan/` | nay **có đủ** `frd`/`tech`/`security`/`test`/`report` | ✅ (đã đóng) |
| *bổ sung* | **`main/feature/chay-tu-dong/`** | **chỉ có `frd.md`** — thiếu `tech`/`security`/`test`/`report` | ⚠️ `[MEDIUM]` |

**`chay-tu-dong` KHÔNG thuộc integration này.** Nó do `i-20260905133554-chay-tu-dong` tạo trong một
phiên làm việc **chạy song song**, xuất hiện giữa chừng (`registry.md` ghi `frd: approved`, các ô
còn lại `—`). Trạng thái *"mới xong bước 1, chưa tới bước 2"* là **hoàn toàn hợp lệ** — không phải
defect, và **không** phải việc của `<id>` này để sửa.

Đây lại là một điểm dữ liệu có ích cho chính PV1: `/tn-kiem-tra` **cần phân biệt** *"feature đang
làm dở giữa pipeline"* với *"feature bị bỏ quên"*. Với bộ luật hiện tại, cả hai đều ra `[MEDIUM]`
giống nhau ⇒ dự án có nhiều integration chạy song song sẽ thấy nhiễu. Đã ghi thành khuyến nghị.

**Tổng E-K01: 0 lệch `[HIGH]`** — **KPI vẫn đạt**.

## Kết quả cuối

| Tầng | Tổng | PASS | FAIL | BLOCKED |
|---|---|---|---|---|
| Unit | 38 | 36 | 2 (môi trường) | 0 |
| Functional | 5 | 5 | 0 | 0 |
| Kiểm ngược | 4 | 4 | 0 | 0 |
| E2E | 8 | 1 | 0 | 7 |
| **Tổng** | **55** | **46** | **2** | **7** |

**6/6 bug đã sửa. Không còn bug `HIGH`/`CRITICAL` tồn đọng.**

## Khuyến nghị bổ sung (từ lần chạy lại)

5. `[MEDIUM]` `/tn-kiem-tra` nên **phân biệt** *feature đang làm dở giữa pipeline* (có dòng
   `registry.md` với các ô stage còn `—`) với *feature bị bỏ quên*. Hiện cả hai ra `[MEDIUM]` như
   nhau ⇒ nhiễu khi nhiều integration chạy song song. Bằng chứng gặp thật: `chay-tu-dong`.
