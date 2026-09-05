---
integration: i-20260905132658-kiem-tra-nhat-quan
features: [kiem-tra-nhat-quan, phan-ra-backlog, cai-dat-thu-vien]
feature: kiem-tra-nhat-quan
backlog_items: []
stage: review
status: approved
open_questions: 0
updated: 2026-09-05
---

# Tóm Tắt Review

Skill: `review-code` (28 khía cạnh, 7 mục ⚠️ BẮT BUỘC). Phạm vi: diff của `<id>` —
`src/resolver.js` · `.claude/commands/{tn-kiem-tra,tn-backlog,tn-yeu-cau,tn-khoi-tao}.md` ·
`.claude/tieu-nhi/CONVENTION.md` · `.spec/integration/CONVENTION.md` · `test/unit.test.js` ·
`.claude/skills/phan-ra-backlog/**` · `assets/claude-block.md` · `CLAUDE.md` · `README.md`.

**6 phát hiện: 1 HIGH · 2 MEDIUM · 3 LOW. Không có CRITICAL.**

**Nhận định xuyên suốt:** bốn trong sáu bug (K01, K02, K03, K06) cùng **một nguyên nhân gốc** —
thêm một **nguồn dữ liệu mới** (`backlog-archive.md`) và một **trạng thái mới** (`blocked`) nhưng
chỉ cập nhật *nơi sinh ra chúng*, không rà **mọi nơi đọc/mô tả** chúng. Tôi đã nhận ra rủi ro này
đúng một lần — viết hẳn vào `tech.md` rằng `/tn-kiem-tra` **bắt buộc** phải nạp archive kẻo báo lệch
giả — rồi **không áp cùng lập luận đó cho `/tn-backlog` và `/tn-yeu-cau`**, dù chúng đọc cùng dữ
liệu. Nhận diện đúng rủi ro ở một chỗ **không** đồng nghĩa đã xử lý nó ở mọi chỗ.

Trả lời 5 câu hỏi bắt buộc của skill:

| Câu hỏi | Trả lời |
|---|---|
| Điều gì hỏng đầu tiên? | **BUG-K01** — lần chạy `/tn-backlog` đầu tiên **sau** một lần `--archive` |
| Điều gì khó bảo trì nhất? | Quy ước sống ở **2 file** (seed ↔ bản thể hiện) phải đồng bộ tay; test bắt được nhưng không ngăn được |
| Điều gì gây mất dữ liệu? | Không có. `--archive` đã có write-ahead + idempotent + cổng cấu trúc (ADR-019/020) |
| Điều gì gây downtime? | Không áp dụng — không có dịch vụ chạy liên tục |
| Điều gì phải trả nợ sau? | `backlog-archive.md` không có vòng đời tiếp theo; ADR trùng số giữa các feature |

---

# BUG-K01 `[HIGH]` — `/tn-backlog` không đọc `backlog-archive.md` ⇒ tái tạo story đã xong

**Vị trí:** `.claude/commands/tn-backlog.md` mục 1 (*Đọc trạng thái hiện có*), và mục 2 (*Thu hồi
việc đang thất lạc*).

**Triệu chứng:** mục 1 chỉ ghi *"Nếu `.spec/main/backlog.md` đã tồn tại → đọc toàn bộ"*. Sau khi
`--archive` chuyển story `done` sang `backlog-archive.md` (chỉ để lại tombstone), lần chạy
`/tn-backlog` kế tiếp **không thấy** story đó nữa. Mục 2 quét các mục *Còn Thiếu* trong `frd.md` —
những mục ấy vẫn còn nguyên trong tài liệu — và sẽ sinh **story ứng viên mới** cho đúng việc đã làm
xong.

**Tác động:** backlog phình lại bằng **việc trùng**; hai story ID khác nhau cho cùng một việc; người
dùng có thể chọn story trùng vào integration mới và làm lại việc đã xong. Đây là **idempotency bug**
(checklist #7): chạy lại lệnh trên cùng trạng thái **không** cho kết quả như nhau.

**Nguyên nhân gốc:** `tech.md` mục *Historical Data Analysis* ghi rõ *"`backlog-archive.md` là dữ
liệu lịch sử **vẫn phải đọc**"* và `[HIGH]` *"`/tn-kiem-tra` bắt buộc phải nạp archive"* — nhưng câu
đó chỉ được áp cho **một** lệnh. `/tn-backlog` cũng đọc cùng tập dữ liệu và **không** được cập nhật.
Thêm nguồn dữ liệu mới mà không rà **mọi nơi đọc** nó.

**Cách sửa:** mục 1 phải nạp **`backlog.md` ∪ `backlog-archive.md`** làm một tập story duy nhất; mục
2 khi sinh story ứng viên phải đối chiếu với **cả** tập hợp đó, thấy tombstone/story đã `done` cho
cùng nguồn thì **bỏ qua**, không tạo mới.

**Phòng ngừa tái diễn:** thêm một **nguồn dữ liệu** = phải liệt kê **mọi lệnh đọc** nó trước khi
đóng task; không dừng ở lệnh vừa sinh ra nó. Đã rút thành rule.

---

# BUG-K02 `[MEDIUM]` — `/tn-yeu-cau --stories` báo sai bản chất cho story đã archive

**Vị trí:** `.claude/commands/tn-yeu-cau.md` mục 1a dòng 20 và mục 1b dòng 37.

**Triệu chứng:** cả hai chỉ đọc `.spec/main/backlog.md`. Gõ `--stories <ID-đã-archive>` sẽ rơi vào
nhánh **"không tồn tại"** và in danh sách story `ready` — trong khi sự thật là *"story này đã `done`
và được archive ở `<id>`"*. Mục 1b (mô tả tự do) tệ hơn: không thấy story cũ trong archive nên
**thêm story mới** cho việc đã xong.

**Tác động:** thông báo lỗi **sai bản chất** (đúng loại lỗi mà chính integration này vừa sửa bằng
bảng 4 ca ở PV3 — nay lại hở ca thứ 5: *đã archive*); và ở mục 1b là dữ liệu trùng.

**Nguyên nhân gốc:** cùng gốc BUG-K01. CONVENTION mục 10.1 **đã** viết luật đúng — *"mọi lệnh đối
chiếu story phải nạp `backlog.md` HỢP `backlog-archive.md`"* — nhưng luật nằm ở tài liệu chung mà
**chỉ dẫn của từng lệnh không nhắc lại**, nên khi thi hành sẽ bị bỏ qua.

**Cách sửa:** mục 1a và 1b nạp hợp hai file; bổ sung **ca thứ 5** vào bảng thông báo lỗi: *đã
`done` và archive ở `<id>`* — nêu rõ `<id>` để người dùng truy được.

**Phòng ngừa tái diễn:** luật ở CONVENTION mà lệnh phải thi hành thì **chỉ dẫn của lệnh phải nhắc
lại tại điểm thi hành** — đặt luật ở tài liệu chung là cần, chưa đủ.

---

# BUG-K06 `[MEDIUM]` — `--archive` không nói rõ có ghi `live-spec.md` không

**Vị trí:** `.claude/commands/tn-backlog.md` — phần mở đầu (*"`--archive` → **chỉ** chạy mục 5b,
bỏ qua phân rã"*) so với mục 6 (*Đồng bộ + ghi nhận*, nơi có lệnh append `live-spec.md`).

**Triệu chứng:** chữ *"chỉ chạy mục 5b"* để ngỏ việc mục 6 có chạy hay không. Người thi hành có thể
hiểu là bỏ luôn mục 6 ⇒ một thao tác **ghi và di chuyển dữ liệu** không để lại dấu vết trong nhật ký
as-built cấp dự án.

**Tác động:** lỗ hổng **observability/audit** (checklist #21) đúng vào thao tác rủi ro nhất của PV4.
`security.md` xếp *Repudiation* của archive ở `[MEDIUM]` và yêu cầu ghi nhật ký; nhật ký hai đầu
trong `backlog.md`/`backlog-archive.md` đã có, nhưng `live-spec.md` thì mơ hồ.

**Nguyên nhân gốc:** thêm một **chế độ chạy nhánh** vào lệnh đã có mà không nói rõ nhánh đó đi qua
những mục nào — mô tả bằng phủ định (*"bỏ qua phân rã"*) thay vì bằng danh sách khẳng định.

**Cách sửa:** ghi tường minh đường đi của chế độ `--archive`: **mục 0 → mục 5b → mục 6 → mục 7**,
bỏ qua mục 1–5.

**Phòng ngừa tái diễn:** thêm chế độ chạy nhánh ⇒ liệt kê **khẳng định** các mục nó đi qua.

---

# BUG-K03 `[LOW]` — Luật R1 mô tả không nhất quán giữa `frd.md` và CONVENTION/lệnh

**Vị trí:** `.spec/main/feature/kiem-tra-nhat-quan/frd.md` (bảng *Business Rule Còn Thiếu*, dòng R1)
so với `.spec/integration/CONVENTION.md` mục 12 và `.claude/commands/tn-kiem-tra.md`.

**Triệu chứng:** `frd.md` viết R1 = *"Mọi `F-<slug>` **có story `done`** ⇒ tồn tại thư mục"*;
CONVENTION và lệnh viết *"có story `done` **hoặc `in-integration`**"*. `test.md` (DT-1) thì có đủ ba
nhánh R1a/R1b/R1c.

**Tác động:** thấp — bản thi hành (lệnh + CONVENTION) đã đúng và rộng hơn. Nhưng đây **chính xác là
"lệch nội dung"** mà `/tn-kiem-tra` **không** bắt được: mọi liên kết vẫn đúng, chỉ chữ khác nhau.
Trớ trêu là nó xuất hiện ngay trong tài liệu của tính năng sinh ra để chống lệch.

**Nguyên nhân gốc:** luật được **viết ba lần** (frd tóm tắt · test chi tiết · CONVENTION thi hành).
Cùng loại nợ "một nội dung nhiều nơi" mà PV2 vừa trả cho CONVENTION — nay tái xuất ở tầng luật.

**Cách sửa:** sửa dòng R1 ở `main/feature/kiem-tra-nhat-quan/frd.md` cho khớp bản thi hành (delta
`<id>/frd.md` **bất biến**, không sửa — CONVENTION mục 5.5).

**Phòng ngừa tái diễn:** bản thi hành (CONVENTION + lệnh) là nguồn sự thật của luật; tài liệu khác
**tóm tắt và trỏ tới**, không phát biểu lại đầy đủ.

---

# BUG-K04 `[LOW]` — Seed và bản thể hiện lệch line-ending (LF vs CRLF)

**Vị trí:** `.claude/tieu-nhi/CONVENTION.md` (**LF**) vs `.spec/integration/CONVENTION.md`
(**CRLF**).

**Triệu chứng:** hai file được tuyên bố *"khớp nguyên văn"* nhưng **khác nhau ở mức byte**. Test
U-K03 chuẩn hoá `\r\n → \n` trước khi so nên vẫn xanh (đúng thiết kế, tránh lệch giả trên Windows),
nhưng `diff` thô, checksum, hay bất kỳ so sánh byte nào sẽ báo khác.

**Tác động:** thấp. Rủi ro thật là ở **tương lai**: nếu sau này thêm kiểm tra bằng checksum/chữ ký
payload (khuyến nghị `[MEDIUM]` của `security.md`) thì hai file lệch byte sẽ làm cơ chế đó sai ngay.

**Nguyên nhân gốc:** script sinh `.spec/integration/CONVENTION.md` mở file **không** đặt
`newline=''` (Python trên Windows dịch `\n` → `\r\n`), còn script sinh seed thì có. Hai công cụ
khác nhau, hai quy ước ghi khác nhau, không có chuẩn chung.

**Cách sửa:** thống nhất **LF** cho cả hai; cân nhắc `.gitattributes` với `*.md text eol=lf` để
git chuẩn hoá thay vì dựa vào kỷ luật của người ghi.

**Phòng ngừa tái diễn:** file phải "khớp nguyên văn" thì chuẩn hoá line-ending ở **nguồn ghi**,
đừng chỉ chuẩn hoá ở chỗ so sánh.

---

# BUG-K05 `[LOW]` — `validateConventionSeed` ném lỗi thô khi seed biến mất giữa chừng

**Vị trí:** `src/resolver.js` — `validateConventionSeed()`, dòng `fs.readFileSync(assetAbs(...))`.

**Triệu chứng:** hàm kiểm `ownedFiles.includes(...)` (danh sách chụp từ trước) rồi mới đọc đĩa. Nếu
file bị xoá/khoá giữa `discoverOwnedFiles()` và `validateSource()`, `readFileSync` ném `ENOENT`/
`EACCES` **thô** thay vì `CliError`.

**Tác động:** thấp và hiếm (cửa sổ mili-giây, chạy cục bộ). Nhưng người dùng nhận **stack trace** JS
thay vì thông báo tiếng Việt, và exit code không đi qua đường `CliError` đã chuẩn hoá của
`src/cli.js`. Đây là **Integration Failure gap** (checklist #16) ở mức nhỏ.

**Nguyên nhân gốc:** kiểm sự tồn tại bằng **danh sách trong bộ nhớ**, hành động bằng **đĩa** — TOCTOU
cổ điển; không bọc I/O.

**Cách sửa:** bọc `readFileSync` trong `try/catch`, ném lại `CliError` với thông điệp nêu rõ đường
dẫn và gợi ý cài lại.

**Phòng ngừa tái diễn:** mọi I/O trong `src/` đi ra ngoài phải kết thúc bằng `CliError` — không để
lỗi thô lọt tới người dùng.

---

# Không Phát Hiện

- **Transaction Boundary** (#6): `--archive` đã có write-ahead đúng thứ tự (ADR-019). Không phát hiện.
- **Concurrency** (#8): không có cơ chế khoá — đã ghi làm rủi ro đã biết ở `frd`/`security`, không
  phải bug mới của diff này.
- **Secure Coding**: không secret, không shell-out, không đường dẫn ghép từ dữ liệu người dùng.
  Ranh giới ghi **không bị nới** — U-K09 + F-K03 + F-K05 đã chứng minh bằng thực thi.
- **Performance / N+1 / Scalability của code**: `src/` chỉ thêm một lần đọc file lúc cài. Không phát hiện.
- **Testability**: cải thiện — 4/4 test bắt buộc đã được kiểm ngược thật.

# Back-prop Locator

**Không áp dụng** — không có UI/DOM/`data-testid`. `/tn-code` không tạo locator nào, `test.md` không
cần cập nhật ngược.

# Trạng Thái Sửa

| Bug | Mức | Trạng thái |
|---|---|---|
| BUG-K01 | `[HIGH]` | ✅ đã sửa |
| BUG-K02 | `[MEDIUM]` | ✅ đã sửa |
| BUG-K06 | `[MEDIUM]` | ✅ đã sửa |
| BUG-K03 | `[LOW]` | ✅ đã sửa (ở `main/`, delta giữ nguyên) |
| BUG-K04 | `[LOW]` | ✅ đã sửa (thống nhất LF + `.gitattributes`) |
| BUG-K05 | `[LOW]` | ✅ đã sửa |
