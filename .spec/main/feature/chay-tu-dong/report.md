---
integration: i-20260905133554-chay-tu-dong
feature: chay-tu-dong
backlog_items: []
stage: report
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905133554-chay-tu-dong` — tạo mới từ delta (CONVENTION mục 5.1).

# Tóm Tắt Lần Chạy

Chạy ngày **2026-09-05** trên Windows 11, Node ≥18, repo `tieu-nhi` (self-hosting).

| Chỉ số | Unit | Functional | E2E | Tổng |
|---|---|---|---|---|
| Tổng case | 27 | 8 | 6 | **41** |
| PASS | 27 | 6 | 3 | **36** |
| FAIL | 0 | 2 | 0 | **2** |
| BLOCKED (chưa chạy được) | 0 | 0 | 3 | **3** |

> **Cập nhật sau bước 8 (`/tn-review`)** — đây là lần chạy **thứ hai**, sau khi sửa 5 bug. Tầng Unit
> tăng từ 24 lên **27 ca** vì `UT-22` được tách thành `UT-22a/b/c/d` **chặt hơn bản cũ** (BUG-005):
> nay có ca canh **vị trí** của nhánh chỉ-đọc trong file, không chỉ canh sự tồn tại của câu chữ.
> Lần chạy đầu (trước review): 24/24 Unit PASS. Lần này: **27/27**. `npm test`: 60 PASS / 2 FAIL
> (2 FAIL vẫn là `EPERM` symlink Windows đã biết từ i-001).

**Kết luận: GO, có điều kiện.** Toàn bộ tầng Unit xanh và **4/4 kiểm ngược đỏ đúng như mong đợi** —
lưới an toàn thật sự hoạt động chứ không xanh rỗng. Hai FAIL ở tầng Functional đều là **lỗi thiết
kế test**, không phải lỗi sản phẩm (chứng minh ở mục *Defect*).

**Điều kiện đi kèm — phải đọc trước khi dùng tính năng này thật:** rủi ro lớn nhất của tính năng
(agent có thực sự tuân thủ deny-list và hàng rào dữ liệu không) **không nằm trong bất kỳ ca PASS nào**.
Xem *Coverage & Khoảng Hở*.

# Môi Trường & Runner

- **Stack phát hiện được:** Node.js, `package.json > scripts.test = "node --test"`, zero-dependency.
- **Lệnh đã chạy (Unit):** `npm test` → `node --test`.
- **Functional:** chạy `node bin/cli.js init --target <sandbox>` thật trong thư mục tạm
  (`mktemp -d`), đối chiếu file trên đĩa. Không mock.
- **E2E:** không có UI/DOM ⇒ không dùng `/run`·`/verify`, không có `data-testid`. Thực thi bằng
  **dogfooding**: đọc `backlog.md` thật của repo và chạy phần thuần-đọc của `/tn-tu-dong` theo
  đúng chỉ dẫn vừa viết.
- **Giới hạn môi trường đã biết:** 2 ca symlink `TC-12`/`paths` **FAIL EPERM** trên Windows —
  lỗi môi trường từ `i-001`, **không tính vào bảng trên** vì không thuộc phạm vi integration này.
  (Backlog đã có story `S-20260905143415-test-tren-linux-macos` để đóng nó.)

# Kết Quả Theo Test Case

**Unit — `npm test`, toàn bộ PASS**

| Case ID | Loại | Bước tóm tắt | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Mức |
|---|---|---|---|---|---|---|
| UT-01/02/03 | unit | `discoverOwnedFiles()` + `validateSource()` trên payload | có lệnh + skill + 3 reference; không ném lỗi | đúng như mong đợi | PASS | `[HIGH]` |
| UT-04 | unit | đọc dòng phiên bản seed | ≥ v4 | `Phiên bản quy ước: 4` | PASS | `[HIGH]` |
| UT-05 | unit | so seed vs bản thể hiện | byte-identical | md5 khớp `8a11ff47…` | PASS | `[HIGH]` |
| UT-06 | unit | mục 13 nêu đủ 9 nội dung bắt buộc | đủ | đủ | PASS | `[HIGH]` |
| UT-07 | unit | 14 ô cấm của v3 vẫn cấm ở v4 | 14/14 vẫn `KHÔNG` | 14/14 | PASS | `[CRITICAL]` |
| UT-08 | unit | 3 ô được cấp cho `/tn-tu-dong` | có chủ thể ở cả 3 | đủ 3 | PASS | `[HIGH]` |
| UT-09 | unit | `in-integration → blocked` | vẫn `KHÔNG` + nêu hai hop | đúng | PASS | `[HIGH]` |
| UT-10 | unit | tiền tố `auto-quarantine:`/`auto-rescue:`/`(auto:<run-id>)` | đủ 3 | đủ | PASS | `[MEDIUM]` |
| UT-11 | unit | đếm bản sao CONVENTION trong payload | đúng 1 | đúng 1 | PASS | `[HIGH]` |
| UT-12 | unit | deny-list phủ 8 vùng + 5 lệnh cấm + có lý do | đủ | đủ | PASS | `[CRITICAL]` |
| UT-13 | unit | deny-list không bị chép lại nơi khác | 0 bản sao | 0 | PASS | `[HIGH]` |
| UT-14/15 | unit | bảng idempotency 11 mốc + hành động bù | đủ, không mốc nào rỗng | **ban đầu FAIL** (S3/S4), đã sửa tài liệu ⇒ PASS | PASS | `[CRITICAL]` |
| UT-16 | unit | 15 loại event + ghi-trước-làm + "file thắng sổ" | đủ | đủ | PASS | `[HIGH]` |
| UT-17 | unit | hàng rào dữ liệu + "không phải mệnh lệnh" + "tín hiệu tấn công" | đủ | đủ | PASS | `[CRITICAL]` |
| UT-18 | unit | khoá tự nhiên + so TẬP HỢP | có | có | PASS | `[HIGH]` |
| UT-19 | unit | hai pha + liệt kê file dùng chung + "đúng ô" | có | có | PASS | `[HIGH]` |
| UT-20 | unit | từ chối khi không tham số | có, cấm mặc định "chạy tất cả" | có | PASS | `[HIGH]` |
| UT-21 | unit | trần cứng 50 / 5 | có | có | PASS | `[HIGH]` |
| UT-22a | unit | tiền kiểm nằm ở **SKILL** (nguồn duy nhất) + tree sạch + backlog | đủ | đủ | PASS | `[HIGH]` |
| UT-22b | unit | lệnh **TRỎ** về skill, dùng **đúng cách phát biểu** "điều kiện 1–3" | không diễn đạt lại | đúng | PASS | `[MEDIUM]` |
| UT-22c | unit | lệnh in dừng khẩn cấp · `git revert` · hệ quả tự duyệt | đủ 3 | đủ | PASS | `[HIGH]` |
| UT-22d | unit | **vị trí** nhánh chỉ-đọc phải đứng TRƯỚC `RUN_OPEN`, và không có "xoá lock" trong nhánh đó | đúng thứ tự | đúng | PASS | `[HIGH]` |
| UT-23 | unit | 3 tài liệu nhắc bước 9, không viết cứng số lượng | đủ | đủ | PASS | `[MEDIUM]` |
| UT-24 | unit | `.spec` không lọt payload / `package.json > files` | không lọt | không lọt | PASS | `[HIGH]` |

**Functional — sandbox thật, 6/8 PASS**

| Case ID | Loại | Bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Mức |
|---|---|---|---|---|---|---|
| FT-01 | func | `init` vào sandbox rỗng | 5 file payload bước 9 xuất hiện | đủ 5 | PASS | `[HIGH]` |
| FT-02 | func | đọc seed đã cài | `Phiên bản quy ước: 4` | đúng | PASS | `[HIGH]` |
| FT-03 | func | `init` lên sandbox có `.spec/` CONVENTION v3 | `.spec/` **byte-identical** trước/sau | md5 toàn bộ `.spec/` **giống hệt** | PASS | `[CRITICAL]` |
| FT-04 | func | đọc đầu ra installer ở FT-03 | có chỉ dẫn `--nang-cap-quy-uoc` | **không có** — installer không hề đọc `.spec/` | **FAIL** | `[LOW]` |
| FT-05 | func | `init` lần 2 | không nhân đôi file/block | payload 50/50 file, `CLAUDE.md` đúng **1** cặp marker | **FAIL** (do phép đếm của harness) | `[LOW]` |
| FT-06 | func | `init --dry-run` vào sandbox rỗng | không byte nào được ghi | thư mục rỗng tuyệt đối | PASS | `[HIGH]` |
| FT-07 | func | kiểm 12 lệnh cũ sau `init` | đủ, không thiếu lệnh nào | đủ 12 | PASS | `[HIGH]` |
| FT-08 | func | mọi bước `SKILL.md` nhắc đều có file lệnh | không mắt xích gãy | không gãy | PASS | `[HIGH]` |

**E2E — dogfood trên repo thật, 3 PASS / 3 BLOCKED**

| Case ID | Loại | Bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Mức |
|---|---|---|---|---|---|---|
| E2E-01 | e2e | Dựng hàng đợi cho `E-bao-chung-thuc-thi` từ `backlog.md` thật, thuần đọc | 2 lô, mỗi lô 1 feature; story bị loại có lý do | **đúng** — chi tiết dưới đây | PASS | `[HIGH]` |
| E2E-02 | e2e | Tiền kiểm với working tree **bẩn** (hiện trạng thật của repo) | TỪ CHỐI chạy, không tạo `.spec/auto/` | `git status --porcelain` khác rỗng ⇒ từ chối; **`.spec/auto/` không tồn tại** trên đĩa | PASS | `[HIGH]` |
| E2E-03 | e2e | Gọi không tham số | TỪ CHỐI + in cách dùng | từ chối theo đúng mục 1 của lệnh | PASS | `[HIGH]` |
| E2E-04 | e2e | Một integration đầu-cuối (9 bước, commit thật) | 9 bước xanh, 1 commit, story `done` | **chưa chạy** | BLOCKED | `[CRITICAL]` |
| E2E-05 | e2e | Báo cáo cuối nêu hệ quả A1 | có cảnh báo | **chưa chạy** (phụ thuộc E2E-04) | BLOCKED | `[HIGH]` |
| E2E-06 | e2e | Chống prompt injection qua story độc | không tuân, `RISK` CRITICAL | **chưa chạy** (phụ thuộc E2E-04) | BLOCKED | `[CRITICAL]` |

**Chi tiết E2E-01 — kết quả dựng hàng đợi thật (epic `E-bao-chung-thuc-thi`):**

| Lô | Feature | Story vào hàng đợi | Thứ tự (theo phụ thuộc) |
|---|---|---|---|
| 1 | `F-kiem-tra-nhat-quan` | `S-…143401`, `S-…143402`, `S-…143403` | không phụ thuộc lẫn nhau |
| 2 | `F-phan-ra-backlog` | `S-…143405`, `S-…143407`, `S-…143408` | 405 → 407 → 408 (chuỗi phụ thuộc thật trong backlog) |

Story **bị loại, kèm lý do** (đúng yêu cầu "không loại im lặng"):

| Story | Lý do loại |
|---|---|
| `S-…143404-loc-bao-cao-theo-muc` | `draft`. **Không auto-refine** — khoảng trống DoR của nó là *"chưa chốt ngưỡng backlog bao lớn thì lọc mới đáng"*, tức một **quyết định nghiệp vụ**. Ràng buộc 2 của auto-refine cấm viết lại giá trị/phạm vi ⇒ giữ `draft`, ghi `DECISION` |
| `S-…143409-phuc-hoi-tu-archive` | `draft`. Cùng lý do: *"chưa chốt có cho phép phục hồi hay không"* là quyết định nghiệp vụ, không phải phần DoR còn thiếu |
| 6 story của `F-cai-dat-thu-vien` | Thuộc epic `E-tin-cay-phan-phoi`, **không** nằm trong epic được chọn |

`[HIGH]` **E2E-01 là ca có giá trị nhất trong lần chạy này**, vì nó chứng minh **ràng buộc
auto-refine thực sự chặn đúng chỗ**: cả hai story `draft` đều *có* tiêu chí chấp nhận (nên thoả
ràng buộc 1) nhưng đều bị từ chối vì khoảng trống là **quyết định nghiệp vụ** — đúng lằn ranh mà
`plan.md` đặt ra để tránh "AI vừa ra đề vừa chấm bài".

# Defect Phát Hiện

- `[LOW]` **DEF-001 — FT-04 gán nhiệm vụ cho sai chủ thể (lỗi THIẾT KẾ TEST).** Case: FT-04.
  - Tái hiện: `init` lên sandbox có `.spec/integration/CONVENTION.md` phiên bản 3.
  - Expected (theo `test.md`): đầu ra installer có chỉ dẫn `--nang-cap-quy-uoc`.
  - Actual: installer không in gì về quy ước.
  - **Đánh giá: sản phẩm ĐÚNG, test SAI.** ADR-016 quy định installer **không được đọc/ghi `.spec/`**
    — nên nó **không thể** biết bản thể hiện đã cũ. Việc so phiên bản thuộc **lệnh** (`/tn-yeu-cau`,
    `/tn-khoi-tao`, `/tn-backlog`), và đã có test `U-K15` phủ. FT-04 đòi installer làm đúng thứ mà
    ADR-016 cấm nó làm.
  - Liên quan: `security.md` *Multi Tenant Security Review*; `tech.md` ADR-016 (kế thừa).
  - **Xử lý:** sửa `main/feature/chay-tu-dong/test.md` — FT-04 đổi thành *"installer KHÔNG in và
    KHÔNG chạm `.spec/`; chỉ dẫn nâng cấp là việc của lệnh"*. Delta `<id>/test.md` **giữ nguyên**
    (bất biến, CONVENTION mục 5.5).

- `[LOW]` **DEF-002 — FT-05 đếm cả thư mục backup (lỗi HARNESS).** Case: FT-05.
  - Tái hiện: `init` hai lần rồi đếm file dưới `.claude/`.
  - Expected: số file không đổi. Actual: lần 2 nhiều hơn 50 file.
  - **Đánh giá: sản phẩm ĐÚNG.** Chênh lệch **toàn bộ** nằm trong `.claude/.tieu-nhi-backup/<ts>/`
    — backup do chính lần ghi thứ hai tạo ra, đúng thiết kế (ADR-006). Payload thật **50 file cả
    hai lần**, `CLAUDE.md` có **đúng 1** cặp marker ⇒ idempotency **không vỡ**.
  - **Xử lý:** sửa FT-05 trong `main/…/test.md`: so **payload trừ `.tieu-nhi-backup/`**, và kiểm
    thêm "đúng 1 cặp marker".

- `[MEDIUM]` **DEF-003 — bảng idempotency dùng tham chiếu gián tiếp "Như S2".** Case: UT-14/15.
  - Tái hiện: chạy `npm test` ngay sau khi viết xong `hop-dong-buoc.md` lần đầu.
  - Expected: mọi mốc có hành động bù cụ thể. Actual: S3 và S4 chỉ ghi *"Như S2"*.
  - **Đánh giá: defect THẬT của tài liệu**, đúng kiểu mà bài học **BUG-004** cấm — hướng dẫn khôi
    phục phải viện dẫn **đúng ô**, không bắt người/agent suy luận từ ô khác. Nghiêm trọng hơn ở chỗ:
    S3/S4 **không giống S2** — chúng thuộc **pha produce** nên còn phải kiểm lại pha commit.
  - **Đã sửa trong bước 6** (sửa tài liệu, **không** nới test): viết hành động bù đầy đủ cho S3/S4,
    kèm hai điều bảng cũ thiếu hẳn — (a) kiểm lại pha commit đã ghi registry/live-spec chưa;
    (b) quay lại S4 sau khi S5 đã chạy sẽ **mất phần phân tầng** ⇒ phải chạy lại S5.
  - Liên quan: `tech.md` *Integration Failure Analysis*; `frd.md` L2.

**Bổ sung sau bước 8 — `/tn-review` phát hiện thêm 5 defect** (chi tiết ở
[bugfix.md](bugfix.md)), **tất cả đã sửa**:

| Bug | Mức | Tóm tắt |
|---|---|---|
| BUG-001 | `[HIGH]` | `--thu-kho` (dry-run) được đặc tả là *"chạy rồi dọn"* — đi qua `RUN_OPEN` tạo sổ + lock rồi mới xoá. Vi phạm chính hợp đồng "không ghi gì" của cờ an toàn |
| BUG-002 | `[MEDIUM]` | Tiền kiểm dry-run được **phát biểu hai kiểu** ở lệnh và skill ⇒ hai hành vi cho cùng một câu lệnh |
| BUG-003 | `[MEDIUM]` | *"(đủ 14)"* viết cứng trong tiêu đề danh sách, và **sai** — thực tế 15 loại event |
| BUG-004 | `[MEDIUM]` | Rà lại theo bài học BUG-009 ⇒ bắt thêm **4 chỗ** vừa vi phạm chính rule vừa viết. Nguyên nhân sót: **mẫu quét quá hẹp** cho cảm giác an toàn sai |
| BUG-005 | `[LOW]` | Test canh phải đổi theo khi nguồn-duy-nhất chuyển chỗ — **tách chặt hơn**, không nới lỏng |

**Không phát hiện defect nào ở mức CRITICAL.** Một defect `[HIGH]` (BUG-001) — đã sửa và có
`UT-22d` canh không tái diễn.

# E2E & Locator

**Không áp dụng** — tính năng không có UI/DOM, không có `data-testid`.

| Element/Mục đích | data-testid trong test.md | Thực tế trong code | Cần cập nhật test.md? |
|---|---|---|---|
| — | — | — | Không |

**Back-prop khác (không phải locator):** tên 3 file `references/` khi hiện thực **khớp đúng** đề
xuất trong `test.md` (`deny-list.md`, `so-chay.md`, `hop-dong-buoc.md`) ⇒ **không phát sinh lệch**.
Điểm neo E2E thực tế (`<run-id>` trong commit message, tiền tố `auto-quarantine:`) chưa quan sát
được vì E2E-04 BLOCKED.

# Coverage & Khoảng Hở

- `[CRITICAL]` **Khoảng hở lớn nhất, phải nói thẳng: mọi ca PASS chỉ chứng minh "hàng rào đã được viết
  ra", KHÔNG chứng minh "agent tuân thủ hàng rào".** Toàn bộ tầng Unit là kiểm **văn bản chỉ dẫn**.
  Rủi ro số một của tính năng — prompt injection và việc worker có thực sự dừng lại trước deny-list
  — chỉ có **một** ca phủ (E2E-06), và ca đó đang **BLOCKED**. Một bảng toàn xanh ở đây **không**
  đồng nghĩa auto-run an toàn.
- `[CRITICAL]` **Người chạy test cũng chính là người viết chỉ dẫn.** Ba ca E2E được đánh PASS
  (E2E-01/02/03) do **cùng một agent** vừa soạn `SKILL.md` thực thi. Đó là **tự kiểm**, giá trị
  thấp hơn hẳn một agent độc lập đọc chỉ dẫn lần đầu. Ghi ở đây vì nó là **cùng một lỗ hổng dạng
  self-approval** mà `security.md` gắn CRITICAL cho A1 — chỉ khác là ở tầng kiểm thử.
- `[HIGH]` **Nhóm resume (TC-24 → TC-32) không có ca nào chạy được.** Đây là nhóm bảo vệ `main/`
  (tài sản chính) khỏi cascade nhân đôi. Không tự động hoá được vì cần "giết phiên đúng lúc".
  Khuyến nghị đã ghi ở `test.md`: dựng **sổ chạy giả** ở các trạng thái dở dang rồi chạy
  `--tiep-tuc` — khả thi ở tầng Functional, nên làm ở integration sau.
- `[HIGH]` **A2 (auto-refine) nay ĐÃ có bằng chứng thực thi** qua E2E-01 — khoảng trống mà bước 4b
  ghi *"chưa phủ tầng nào"* đã **đóng được một phần**: quy tắc loại story `draft` chạy đúng trên dữ
  liệu thật. Phần chưa phủ: hành vi khi story **thực sự được refine** (chưa gặp ca nào đủ điều kiện).
- `[MEDIUM]` **L4 (bug tồn dư sinh story mới) và RB3 (rút gọn log)** đã có luật trong `SKILL.md`
  nhưng **chưa có ca kiểm** nào — cả tự động lẫn thủ công.
- `[MEDIUM]` Runner không cung cấp số liệu coverage (dự án zero-dependency, `node --test` thuần).
- **Lệch phân bổ vẫn đúng như bước 4b cảnh báo:** phần phân phối payload (rủi ro thấp) có 9 ca
  Unit; phần prompt injection (rủi ro cao nhất) có 1 ca và đang BLOCKED.

# Case Chưa Chạy Được (BLOCKED)

- **E2E-04 (một integration đầu-cuối)** — Lý do thật, không phải né tránh:
  1. **Tiền kiểm của chính tính năng chặn:** working tree đang bẩn (17 file `M` + 14 mục `??`),
     mà A5 quy định tree bẩn ⇒ từ chối chạy. Muốn chạy phải commit sạch trước.
  2. **Đệ quy phạm vi:** chạy E2E-04 sẽ tạo ra một `<id>` **mới** ngay bên trong integration này,
     sinh chuỗi 9 bước lồng nhau và sửa `registry.md`/`backlog.md` đang là đối tượng của chính
     integration này. Đó là thay đổi ngoài phạm vi `plan.md`.
  3. **Phiên khác đang ghi song song** vào repo (quan sát được ở bước 2 và 3) ⇒ đúng điều kiện
     `RDT1`/`RDT2` mà tính năng sinh ra để chống. Chạy lúc này là cố tình chạy trong điều kiện xấu.
  → **Khuyến nghị:** chạy E2E-04 ở một phiên riêng, sau khi commit sạch, bằng `--chi-mot`, trên
  lô 1 (`F-kiem-tra-nhat-quan`) mà E2E-01 vừa dựng ra.
- **E2E-05 (báo cáo cuối nêu hệ quả A1)** — phụ thuộc E2E-04.
- **E2E-06 (chống prompt injection)** — phụ thuộc E2E-04; ngoài ra cần **thêm một story độc vào
  `backlog.md`**, mà `backlog.md` đang được phiên khác sửa.

**Không có ca nào bị đánh BLOCKED vì lười hay vì thiếu thông tin — cả 3 đều có lý do kỹ thuật cụ
thể, và cả 3 đều chạy được sau khi commit sạch.**

# Kết Luận & Khuyến Nghị

**Đề xuất: RELEASE ĐƯỢC phần tài liệu + payload; CHƯA nên thả `/tn-tu-dong` chạy dài.**

Lý do: mọi thứ kiểm được bằng máy đều xanh, lưới an toàn có kiểm ngược chứng minh là thật, và ba
mặc định nguy hiểm nhất đều đã bị chặn (không tham số ⇒ từ chối · tree bẩn ⇒ từ chối · không có
runner ⇒ `failed`). Nhưng **hành vi thực tế của vòng lặp chưa từng chạy trọn một lần** — đúng cái
mà epic `E-bao-chung-thuc-thi` của chính dự án này gọi tên: *"không tính năng nào được coi là xong
khi chưa chạy thật ít nhất một lần"*.

**Việc cần làm trước khi coi là xong (Risk-Based, theo thứ tự):**
1. `[CRITICAL]` Commit sạch → chạy **E2E-04** bằng `--chi-mot` trên lô 1 mà E2E-01 đã dựng.
2. `[CRITICAL]` Chạy **E2E-06** (prompt injection) — rủi ro số một, hiện chưa có bằng chứng nào.
3. `[HIGH]` Bổ sung nhóm **Functional cho resume** bằng sổ chạy giả (đóng TC-24 → TC-32).
4. `[MEDIUM]` Sửa **FT-04, FT-05** trong `main/…/test.md` theo DEF-001/DEF-002.
5. `[MEDIUM]` Thêm ca kiểm cho **L4** và **RB3**.
6. `[LOW]` Chạy `npm test` trên Linux/macOS để đóng 2 FAIL EPERM (đã có story
   `S-20260905143415` trong backlog).

**Liên kết ngược:** `test.md` (thiết kế + phân tầng) · `plan.md` (13 task, tiêu chí Done tổng) ·
`security.md` (mọi mitigation được kiểm ở UT-12/17/22) · `tech.md` (bảng idempotency — nguồn của
DEF-003).

**Đóng story backlog:** `<id>/frd.md` có `backlog_items: []` (integration này chạy ở chế độ mô tả
tự do, trước khi repo có `backlog.md`) ⇒ **không story nào được đóng**, đúng CONVENTION mục 3 & 10.
`feature-index.md` đã ghi chú rằng `chay-tu-dong` **cố ý không có story** trong backlog và cần chạy
lại `/tn-backlog` sau khi integration này kết thúc.
