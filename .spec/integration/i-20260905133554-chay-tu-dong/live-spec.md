---
integration: i-20260905133554-chay-tu-dong
feature: chay-tu-dong
backlog_items: []
updated: 2026-09-05
---

# Live-spec — nhật ký as-built (i-20260905133554-chay-tu-dong)

## [2026-09-05] /tn-yeu-cau (i-20260905133554-chay-tu-dong)
- Skill dùng: `phan-tich-nghiep-vu` (BABOK, checklist 16 khía cạnh, template 21 mục).
- Việc đã làm: tạo `<id>` + `frd.md`; cascade tạo mới `main/feature/chay-tu-dong/frd.md`; thêm dòng
  `chay-tu-dong` vào `feature-index.md`; thêm dòng `<id>` vào `registry.md` (ô `frd = approved`).
- Chế độ chạy: **1b — mô tả tự do**. Dự án chưa có `.spec/main/backlog.md` nên `backlog_items: []`
  và không có bước cập nhật trạng thái story.
- Quyết định/giả định (8 câu hỏi chặn, chốt qua **AskUserQuestion 2 vòng**):
  - **A1 `[CRITICAL]` Tự duyệt toàn bộ** — người dùng được cảnh báo tường minh rằng đây là
    **self-approval** và gate CONVENTION §4 sẽ thành hình thức trong chế độ auto, **vẫn chọn**.
    Ghi thành giả định có chủ đích trong `frd.md`, bù bằng **sổ rủi ro** không chặn luồng.
  - A2 auto-refine story `draft` · A3 sửa tối đa 2 vòng rồi cách ly · A4 commit thẳng nhánh hiện
    tại · **A5 (BA tự suy ra, người dùng không nêu)** bắt buộc working tree sạch — hệ quả bắt buộc
    của A4 · A6 song song S3∥S4 · A7 bốn ngưỡng dừng · A8 không đẻ trạng thái story mới.
- Lệch so với plan/spec — **hai điều chỉnh giữa chừng do đĩa thay đổi trong lúc phân tích**:
  1. Lúc đặt câu hỏi, `i-20260905132658-kiem-tra-nhat-quan` mới có `frd.md`; giữa buổi thì
     integration đó **hiện thực xong**, CONVENTION lên **v3** (có `blocked`, ma trận chuyển trạng
     thái, seed `.claude/tieu-nhi/CONVENTION.md`, `/tn-kiem-tra`). Phương án đã chốt ở câu 8 ("tự
     định nghĩa trạng thái cách ly riêng") **không còn cần thiết** — đổi sang **kế thừa v3**, chỉ
     thêm **chủ thể** `/tn-tu-dong` cho hai ô đã hợp lệ (`in-integration → ready` auto-rescue,
     `ready → blocked` auto-quarantine). Chính ma trận v3 đã chỉ đích danh đường vòng này.
  2. Câu 4 chốt "nâng CONVENTION" khi bản trên đĩa còn là v2 ⇒ nay mục tiêu là **v4**, và phải sửa
     **seed** `.claude/tieu-nhi/CONVENTION.md` chứ không nhúng lại vào lệnh (CONVENTION §11 —
     nhân bản là nợ kỹ thuật đã trả).
- Kết quả test/locator/bug: chưa áp dụng (bước 1). Không có UI ⇒ không có `data-testid`.

## [2026-09-05] /tn-thiet-ke (i-20260905133554-chay-tu-dong)
- Skill dùng: `thiet-ke-he-thong` (TOGAF + DDD + C4 + STRIDE + ISO 25010, template 28 mục).
- Việc đã làm: ghi `tech.md` (16 ADR); cascade tạo mới `main/feature/chay-tu-dong/tech.md` + thêm
  mục feature vào `main/sad.md` + 4 nguyên tắc kiến trúc chung; registry ô `tech = approved`.
- Quyết định/giả định — **hai quyết định làm đổi phạm vi so với dự kiến ở bước 1**:
  1. **ADR-20260905134003 — khoá tự nhiên = tập story.** Dự kiến ban đầu là thêm cờ `--id` cho
     `/tn-yeu-cau` để pre-allocate `<id>` (làm S1 idempotent). Bỏ, vì nó sửa file của feature
     `cai-dat-thu-vien` ⇒ biến integration này thành **đa feature**, mà `frd.md` đã approved với
     `feature: chay-tu-dong` (delta bất biến, CONVENTION mục 2). Thay bằng nhận diện `<id>` qua
     `frd.md.backlog_items` — dùng bất biến sẵn có "một story chỉ nằm trong một integration đang
     sống". **Không sửa lệnh nào đang có** ⇒ giữ được một feature.
  2. **ADR-20260905134013 — ADR đổi sang `ADR-<yyyyMMddHHmmss>`.** Dự án đang dùng `ADR-001..021`
     tăng dần, nhưng đó chính là kiểu định danh mà rule BUG-002 cấm, và template của skill cũng
     quy định timestamp. Chọn timestamp, **đóng băng** dãy cũ (giống cách xử `i-001`).
- Lệch so với plan/spec: **phát hiện phiên khác đang ghi song song vào repo** (CONVENTION lên v3,
  `feature-index.md`, `registry.md` đổi giữa chừng). Đây đúng là rủi ro **RDT2** vừa ghi trong
  `tech.md` — ghi nhận như bằng chứng thực tế cho luận điểm cần lock file (ADR-20260905134014).
- Kết quả test/locator/bug: chưa áp dụng (bước 2). Không có UI ⇒ không có `data-testid`.

## [2026-09-05] /tn-bao-mat (i-20260905133554-chay-tu-dong)
- Skill dùng: `bao-mat-he-thong` (STRIDE + OWASP + Zero Trust, template 27 mục).
- Việc đã làm: ghi `security.md`; cascade tạo `main/feature/chay-tu-dong/security.md` + thêm mục
  vào `main/security.md`; **ghi chú thay thế** (CONVENTION mục 5.2) lên hai dòng `[LOW]` cũ ở mục
  `phan-ra-backlog` và `kiem-tra-nhat-quan`; registry ô `security = approved`.
- Quyết định/giả định:
  - **Kích hoạt đánh giá lại đã được hai integration trước ghi sẵn điều kiện.** Cả hai đều viết
    *"prompt injection qua backlog: `[LOW]`, đánh giá lại `[HIGH]` nếu nhập backlog từ hệ ngoài"*.
    Integration này làm điều kiện đó đủ **và vượt xa dự liệu** — không chỉ nguồn dữ liệu có thể từ
    ngoài, mà **người tiêu thụ** dữ liệu nay có quyền ghi file + chạy shell. Nâng thẳng lên
    **`[CRITICAL]`**, không dừng ở `[HIGH]`.
  - **Mức rủi ro phụ thuộc quyền của người tiêu thụ, không phụ thuộc bản thân dữ liệu.** Vì vậy
    `/tn-kiem-tra` (read-only) vẫn giữ `[LOW]` — ghi rõ trong ghi chú thay thế để không ai nâng
    nhầm cả hệ.
  - **Nói thẳng khoảng cách "scope dự kiến" vs "scope thực tế"** trong *Permission Scope Review*
    thay vì giấu: chủ thể bị giới hạn cũng chính là chủ thể kiểm tra giới hạn, nên khoảng cách đó
    **chính là** rủi ro tồn dư của tính năng.
  - 3 câu hỏi bảo mật chốt bằng giả định (không quét secret trong diff · không cấm repo public ·
    không ký sổ chạy) — đều **không** làm đổi kiến trúc.
- Lệch so với plan/spec: giữa bước này, phiên khác **đã tạo `.spec/main/backlog.md`** và ghi chú
  rằng `chay-tu-dong` **cố ý không có story** trong backlog. Không mâu thuẫn với `frd.md`
  (`backlog_items: []`), nhưng làm mất hiệu lực một edge case đã ghi ở bước 1 ("dự án chưa có
  backlog") — nay dogfooding tính năng này **là khả thi**, sẽ tận dụng ở bước 7.
- Kết quả test/locator/bug: chưa áp dụng (bước 3). Không có UI ⇒ không có `data-testid`.

## [2026-09-05] /tn-kiem-thu (i-20260905133554-chay-tu-dong)
- Skill dùng: `kiem-thu-phan-mem` (ISTQB: BVA, EP, Decision Table, State Transition; template 19 mục).
- Việc đã làm: ghi `test.md` — 60 test case + 8 nhóm biên + 3 decision table + ma trận trạng thái
  (run · story · integration) + ma trận quyền theo chủ thể + 11 ca bảo mật + 6 ca đồng thời;
  cascade `main/feature/chay-tu-dong/test.md`; registry ô `test = approved`.
- Quyết định/giả định:
  - **Nói trước ranh giới kiểm được / không kiểm được.** Tầng Unit ở đây chỉ chứng minh **luật đã
    được viết ra**, KHÔNG chứng minh **agent tuân thủ luật**. Ghi thành giả định nền để `report.md`
    không được phép trình một bảng xanh trông mạnh hơn thực tế.
  - **Áp lại bài học i-20260905132658 (test xanh giả):** mọi test canh hàng rào phải kiểm **thuộc
    tính**, không kiểm **hình dạng văn bản**, và phải có **kiểm ngược** (cố ý xoá một vùng khỏi
    deny-list ⇒ test phải đỏ).
  - **Mỗi ô ❌ trong ma trận quyền phải có ca chứng minh bị chặn** — ô không được kiểm là ô sẽ bị
    nới lặng lẽ ở integration sau.
  - E2E Locators: **không áp dụng** (không có UI). Thay bằng **khoá logic ổn định** làm điểm neo:
    `<run-id>`, loại event, tiền tố `auto-quarantine:`/`auto-rescue:`, `<id>` trong registry.
- Lệch so với plan/spec — **bước này phát hiện một lỗ hổng spec thật, ghi ở *Missing Test Coverage***:
  **`[HIGH]` auto-refine `draft → ready` (A2) chưa có chủ thể hợp lệ.** Ma trận CONVENTION giao ô
  `draft → ready` cho `/tn-backlog`, nhưng A2 lại để auto-run tự làm. `frd.md`/`tech.md` đều không
  nêu ai thực hiện. **Bắt buộc giải ở bước 5** trước khi code; khuyến nghị: auto-refine **gọi
  `/tn-backlog`** thay vì tự ghi — giữ nguyên ma trận và đúng nguyên tắc "domain không sở hữu thì
  không được ghi". Không tính vào `open_questions` vì không cần người dùng quyết (chế độ tự quyết),
  nhưng **phải** được đóng tường minh ở `plan.md`.
- Kết quả test/locator/bug: chưa chạy (bước 4 là thiết kế). Dự đoán 11 bug tiềm ẩn, 2 mức CRITICAL
  (cascade nhân đôi khi resume · sinh `<id>` thứ hai do so chuỗi thay vì so tập hợp).

## [2026-09-05] /tn-sinh-test (i-20260905133554-chay-tu-dong)
- Skill dùng: `sinh-test-cases` (Test Pyramid + ma trận truy vết).
- Việc đã làm: append 7 section phân tầng vào `test.md` (24 Unit / 8 Functional / 6 E2E = 38 ca);
  cascade lại `main/feature/chay-tu-dong/test.md`; registry ô `test` ghi chú "phân tầng xong".
- Quyết định/giả định:
  - **"Unit" ở đây kiểm payload + hợp đồng, không kiểm hàm nghiệp vụ** — tính năng không có code
    chạy được. Đây là tầng rẻ nhất *thực sự khả thi*, kế thừa đúng cách i-20260905132658 kiểm seed.
  - **Kỳ vọng phải nằm trong file test, không đọc từ tài liệu đang bị kiểm** (BUG-007/008). Ví dụ
    UT-12: danh sách vùng cấm chuẩn ghi cứng trong `test/unit.test.js`, không đếm từ `deny-list.md`
    — nếu đếm từ chính nó thì xoá một vùng vẫn xanh.
  - **4 ca bắt buộc kiểm ngược** (UT-07/12/14/16): cố ý làm hỏng ⇒ test phải đỏ.
- Lệch so với plan/spec — **hai phát hiện tự phản biện, ghi thẳng thay vì để bảng xanh che đi**:
  1. `[CRITICAL]` **Lệch phân bổ**: rủi ro số một (prompt injection) chỉ có **1 ca E2E** với 1 mẫu
     tấn công thô, trong khi phần phân phối payload — rủi ro thấp hơn nhiều — có 9 ca Unit. Kim tự
     tháp "khỏe mạnh" 63/21/16 **không** đồng nghĩa an toàn cao.
  2. `[HIGH]` **3 yêu cầu chưa phủ tầng nào**: A2 (auto-refine — vì *chưa có chủ thể*, hệ quả của
     lỗ hổng spec ở bước 4), L4 (bug tồn dư sinh story), RB3 (rút gọn log chống rò rỉ secret).
     A2 **không viết test được** cho tới khi `plan.md` quyết ai làm.
- Kết quả test/locator/bug: chưa chạy. E2E Locators vẫn "không áp dụng" (không có DOM) — điểm neo
  là khoá logic (`<run-id>`, loại event, tiền tố `auto-quarantine:`).

## [2026-09-05] /tn-ke-hoach (i-20260905133554-chay-tu-dong)
- Skill dùng: (tổng hợp 4 doc — không gọi skill riêng).
- Việc đã làm: ghi `plan.md` — 13 task, đồ thị phụ thuộc, đường găng 6 mắt, tiêu chí Done tổng
  (5 nhóm). `plan.md` **không cascade** (CONVENTION mục 5). Registry ô `plan = approved`.
- Quyết định/giả định — **đóng lỗ hổng spec mà bước 4 nêu** (`draft → ready` không có chủ thể):
  - Cân nhắc 3 phương án. **Loại P1** ("auto-refine gọi `/tn-backlog`" — chính là khuyến nghị của
    bước 4): `/tn-backlog` **bắt buộc dùng AskUserQuestion**, nó tương tác theo thiết kế; gọi trong
    chế độ không người trực thì hoặc treo, hoặc phải thêm cờ cho nó ⇒ sửa file của feature
    `phan-ra-backlog` ⇒ **đa feature**, mà `frd.md` đã approved với một feature.
  - **Loại P2** (bỏ auto-refine) vì trái quyết định tường minh của người dùng.
  - **Chọn P3**: v4 cấp ô `draft → ready` cho `/tn-tu-dong` — ma trận §10 *chính là* cơ chế cấp
    quyền theo chủ thể, auto-run đã có 2 ô nên ô thứ ba là nhất quán.
  - **4 ràng buộc bắt buộc kèm P3** để không rơi vào "AI tự ra đề rồi tự chấm": chỉ refine story
    đã có mô tả thực chất + ít nhất 1 tiêu chí chấp nhận · chỉ **bổ sung**, không viết lại giá trị
    /phạm vi · gắn dấu `(auto:<run-id>)` + ghi `RISK` mức HIGH · story auto-refine đã bị cách ly
    thì **không** được auto-refine lại.
- Lệch so với plan/spec: khuyến nghị của bước 4 (P1) **bị bác bỏ có lý do** — ghi lại đầy đủ để
  người đọc sau không tưởng là bỏ sót. Số ô quyền của auto-run trong ma trận: **2 → 3**.
- Kết quả test/locator/bug: chưa chạy. Thứ tự T1 trước T4/T5 là **có chủ đích** (viết nguồn duy
  nhất của deny-list trước, tham chiếu sau — tránh lặp lại nợ nhân bản vừa trả ở i-20260905132658).

## [2026-09-05] /tn-code (i-20260905133554-chay-tu-dong)
- Gate cứng: 5/5 doc `approved`, `open_questions: 0` → được phép code.
- Việc đã làm (13/13 task theo đúng thứ tự plan):
  - **T1–T3** `references/deny-list.md` · `so-chay.md` · `hop-dong-buoc.md` (viết **nguồn** trước,
    tham chiếu sau — có chủ đích để không lặp lại nợ nhân bản).
  - **T4–T5** `.claude/skills/chay-tu-dong/SKILL.md` · `.claude/commands/tn-tu-dong.md`.
  - **T6–T7** seed CONVENTION **v3 → v4** (mục 1 thêm `.spec/auto/` · mục 4 nêu hệ quả tự duyệt lên
    gate · mục 10 thêm chủ thể `/tn-tu-dong` vào **đúng 3 ô đã hợp lệ** + tiền tố lý do + mở rộng
    ngữ nghĩa `blocked` + 4 ràng buộc auto-refine · **mục 13 mới** · đường di trú v3→v4);
    đồng bộ bản thể hiện — md5 khớp.
  - **T8–T9** `assets/claude-block.md` + `CLAUDE.md` (dòng bước 9 + đoạn mô tả) · `README.md`
    (mục "Chạy tự động — đọc trước khi dùng").
  - **T10–T12** 24 test Unit (UT-01→UT-24) vào `test/unit.test.js`; `npm test`: **57 PASS / 2 FAIL**.
  - **T13** back-prop: tên file `references/` khớp đúng đề xuất trong `test.md` ⇒ **không lệch**.
- Quyết định/giả định:
  - Không sửa bất kỳ lệnh `/tn-*` nào đang có ⇒ giữ integration ở **một feature** đúng như `frd.md`.
  - Payload mới được `discoverOwnedFiles()` **auto-discover**, không phải sửa `src/resolver.js`.
- Lệch so với plan/spec — **test bắt được một lỗi thật của chính tài liệu vừa viết**:
  UT-14/15 **đỏ** vì ô S3/S4 trong bảng idempotency ghi *"Như S2"*. Đó đúng là kiểu **suy luận
  gián tiếp** mà bài học BUG-004 cấm: agent resume ở S3 phải tự luận từ ô khác. **Sửa tài liệu,
  không sửa test** — viết hành động bù đầy đủ cho S3/S4, và nhân đó bổ sung hai điều bảng cũ thiếu:
  (a) S3/S4 thuộc **pha produce** nên phải kiểm lại **pha commit** đã ghi registry/live-spec chưa;
  (b) quay lại S4 sau khi S5 đã chạy sẽ **mất phần phân tầng** ⇒ phải chạy lại S5.
- Kết quả test/locator/bug: `npm test` **57 PASS / 2 FAIL**. Hai FAIL là `EPERM` symlink trên
  Windows — **lỗi môi trường đã biết từ i-001**, không phải defect. **Kiểm ngược 4/4 đỏ đúng như
  mong đợi** (UT-07 mở ô cấm · UT-12 xoá `.github` · UT-14 xoá dòng QUARANTINE · UT-16 xoá
  `BREAKER_TRIP`), đã khôi phục nguyên trạng, md5 CONVENTION khớp lại. Không có locator (không UI).

## [2026-09-05] /tn-bao-cao (i-20260905133554-chay-tu-dong)
- Skill dùng: `chay-kiem-thu` (phát hiện runner + chạy thật + so expected vs actual + gắn defect).
- Việc đã làm: ghi `report.md`; cascade `main/feature/chay-tu-dong/report.md`; **sửa FT-04/FT-05 ở
  bản `main` của `test.md`** kèm ghi chú thay thế (delta `<id>/test.md` **giữ nguyên** — bất biến,
  CONVENTION mục 5.5); registry ô `report`.
- Kết quả test/locator/bug: **38 ca — 33 PASS / 2 FAIL / 3 BLOCKED**.
  - Unit `npm test`: **24/24 PASS**; ngoài ra 2 FAIL `EPERM` symlink là lỗi môi trường Windows đã
    biết từ i-001, không thuộc phạm vi integration này.
  - Functional (sandbox thật, không mock): **6/8 PASS**. **FT-03 là bằng chứng trực tiếp cho
    ADR-016**: `init` lên dự án có CONVENTION v3 **không chạm một byte nào** trong `.spec/`.
  - E2E dogfood: **3 PASS / 3 BLOCKED**.
  - **3 defect, không có defect nào HIGH/CRITICAL.**
- Quyết định/giả định:
  - **DEF-001/DEF-002 là lỗi THIẾT KẾ TEST, không phải lỗi sản phẩm** — và tôi ghi rõ như vậy thay
    vì "sửa cho xanh". FT-04 đòi **installer** in chỉ dẫn nâng cấp quy ước, đúng thứ **ADR-016 cấm
    nó làm** (installer không được đọc/ghi `.spec/`); FT-05 đếm cả `.tieu-nhi-backup/` nên báo đỏ
    giả — payload thật 50/50 file, `CLAUDE.md` đúng 1 cặp marker.
  - **DEF-003 là defect THẬT** của tài liệu, đã sửa ở bước 6 (bảng idempotency ghi "Như S2").
  - **E2E-01 là ca giá trị nhất**: chạy trên `backlog.md` thật, chứng minh **ràng buộc auto-refine
    chặn đúng chỗ** — cả hai story `draft` đều *có* tiêu chí chấp nhận (thoả ràng buộc 1) nhưng vẫn
    bị từ chối vì khoảng trống là **quyết định nghiệp vụ**, đúng lằn ranh `plan.md` đặt ra.
  - **Không báo PASS giả cho 3 ca E2E còn lại.** Lý do BLOCKED là kỹ thuật và cụ thể: tiền kiểm của
    chính tính năng chặn (tree bẩn) · chạy E2E-04 sẽ tạo `<id>` mới **lồng bên trong** integration
    này · phiên khác đang ghi song song.
  - **Tự thú một giới hạn:** ba ca E2E được đánh PASS do **chính agent vừa viết chỉ dẫn** thực thi
    ⇒ là **tự kiểm**, cùng dạng lỗ hổng self-approval mà `security.md` gắn CRITICAL cho A1, chỉ
    khác là ở tầng kiểm thử. Đã ghi vào *Coverage & Khoảng Hở*.
- Lệch so với plan/spec: `backlog_items: []` ⇒ **không story nào được đóng**, đúng CONVENTION mục
  3 & 10 (đọc từ `frd.md`, không đọc từ doc trung gian).

## [2026-09-05] /tn-review (i-20260905133554-chay-tu-dong)
- Skill dùng: `review-code` (góc nhìn Principal Engineer), chạy theo đúng **SoD** mà chính
  integration này đặt cho worker S9: chỉ đọc tài liệu + diff, không dựa vào lập luận các bước trước.
- Việc đã làm: ghi `bugfix.md` (**5 bug: 1H / 3M / 1L**) → append **3 rule** vào `CLAUDE.md` →
  **sau đó mới sửa** → chạy lại `/tn-bao-cao` cập nhật `report.md` + cascade. Registry ô `review`.
- Bug tìm thấy + quyết định sửa:
  - **BUG-001 `[HIGH]`** — `--thu-kho` (dry-run) được đặc tả là *"chạy rồi dọn"*: đi qua `RUN_OPEN`
    tạo sổ + lock rồi mới xoá. Mâu thuẫn với **ba chỗ khác** trong cùng bộ tài liệu, và phá đúng
    cái cờ mà người dùng bật lên **để cho an toàn**. → Tách **nhánh chỉ-đọc rẽ TRƯỚC `RUN_OPEN`**.
  - **BUG-002 `[MEDIUM]`** — tiền kiểm dry-run **phát biểu hai kiểu** ở lệnh và skill ⇒ agent đọc
    file nào trước sẽ hành xử khác. Đúng dạng nợ mà `i-20260905132658` vừa trả cho CONVENTION,
    tái diễn ở quy mô nhỏ nên dễ lọt. → Lệnh **trỏ** về skill, dùng **đúng cách phát biểu**.
  - **BUG-003 `[MEDIUM]`** — *"(đủ 14)"* viết cứng trong tiêu đề danh sách và **sai** (thực tế 15).
  - **BUG-004 `[MEDIUM]`** — rà lại theo bài học **BUG-009** ⇒ bắt thêm **4 chỗ vừa vi phạm chính
    rule vừa viết**. Bài học thứ cấp đáng giá hơn: **mẫu quét hẹp cho cảm giác an toàn sai** — lần
    quét đầu in "sạch" trong khi còn 4 chỗ, chỉ vì regex đòi có từ dẫn (`đủ|đúng|gồm`).
  - **BUG-005 `[LOW]`** — `UT-22` đỏ sau khi sửa BUG-002. **Không nới test**: tách thành
    `UT-22a/b/c/d` **chặt hơn**, thêm ca canh **thứ tự** (nhánh chỉ-đọc phải đứng trước `RUN_OPEN`).
- Quyết định/giả định:
  - Không sinh rule mới cho BUG-004/BUG-005 — chúng dùng lại đúng 3 rule đã ghi, tránh **lạm phát
    rule** trong `CLAUDE.md` (đúng khuyến nghị AU5 của chính `frd.md`).
  - Back-prop locator: **không áp dụng** (không có UI).
- Kết quả test/locator/bug: sau sửa, `npm test` **60 PASS / 2 FAIL** (2 FAIL = EPERM symlink
  Windows đã biết). Tổng ca theo `test.md`: **41 — 36 PASS / 2 FAIL (thiết kế test) / 3 BLOCKED**.
  **Đã sửa hết 5 bug**, không còn bug HIGH/CRITICAL tồn đọng.
- Giới hạn của chính lượt review này (ghi thẳng): người review là **chính agent đã viết chỉ dẫn**.
  Cả 5 bug đều thuộc loại **mâu thuẫn văn bản đối chiếu được**; loại bug cần **góc nhìn khác** —
  chỉ dẫn viết đúng nhưng dẫn agent tới hành vi sai — lượt này **không có khả năng phát hiện**.
