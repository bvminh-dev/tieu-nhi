---
integration: i-20260905133554-chay-tu-dong
feature: chay-tu-dong
backlog_items: []
stage: report
status: approved
open_questions: 0
updated: 2026-09-05
---

# Bugfix — i-20260905133554-chay-tu-dong

> Review bước 8 chạy theo đúng nguyên tắc **SoD** mà chính integration này đặt ra cho worker S9:
> chỉ đọc **tài liệu và diff**, không dựa vào lập luận của các bước trước. Điều đó có ý nghĩa thật
> ở đây — cả ba bug dưới đây đều là **mâu thuẫn giữa hai file do cùng một lượt viết ra**, loại lỗi
> mà đọc lại bằng chính mạch suy nghĩ cũ sẽ không thấy.
>
> Không có bug nào ở tầng logic sản phẩm, vì tính năng này **không có code chạy được**. Nhưng với
> một tính năng mà "sản phẩm" **chính là chỉ dẫn cho agent**, thì **mâu thuẫn trong chỉ dẫn ĐÚNG
> LÀ bug thực thi** — agent đọc file nào trước sẽ hành xử khác nhau.

## BUG-001 `[HIGH]` — Dry-run vẫn ghi file: `--thu-kho` được đặc tả là "chạy rồi dọn"

- **Vị trí:** `.claude/commands/tn-tu-dong.md:54-56` (mục 3, bước 1–2).
- **Triệu chứng:** Bước 1 nói `RUN_OPEN` **mở sổ** `.spec/auto/run-<ts>.md` và **tạo lock**; bước 2
  nói `--thu-kho` *"dừng tại đây: in kế hoạch, **xoá lock**, không ghi sổ"*. Nghĩa là đường dry-run
  đi qua thao tác **tạo file + tạo lock** rồi mới dọn.
- **Mâu thuẫn trực tiếp với ba chỗ khác trong cùng bộ tài liệu:**
  - `tn-tu-dong.md:29` — bảng tham số: `--thu-kho` = *"in kế hoạch, **không ghi gì**, không đụng Git"*.
  - `tn-tu-dong.md:40` — *"`--bao-cao` và `--thu-kho` không ghi gì; **chạy được cả khi lock đang bị
    giữ**"*. Không thể vừa "chạy được khi lock đang bị giữ" vừa "tạo lock ở bước 1".
  - `test.md` TC-02 / FT-06 / E2E-01 — kỳ vọng `git status` **sạch tuyệt đối** sau khi chạy.
- **Nguyên nhân gốc:** mục 3 của lệnh được viết theo **trình tự thời gian của luồng chính**
  (`RUN_OPEN` → hàng đợi → …) rồi mới **chèn** dry-run vào giữa như một điểm thoát. Nhánh chỉ-đọc
  bị mô tả như *"luồng ghi có dọn dẹp về sau"* thay vì *"nhánh riêng, rẽ trước mọi thao tác ghi"*.
  Dọn dẹp sau khi ghi **vẫn là đã ghi**: đứt phiên đúng giữa hai bước để lại sổ và lock mồ côi —
  chính thứ mà lệnh này phải chặn, do một cờ mà người dùng bật lên **để cho an toàn**.
- **Tác động:** `--thu-kho` là **biện pháp an toàn đầu tiên** người dùng dùng trước khi thả auto-run
  chạy dài. Nó vi phạm chính hợp đồng "không ghi gì" ⇒ mất tác dụng làm lưới an toàn, và có thể để
  lại lock chặn oan run sau.
- **Cách sửa:** tách **nhánh chỉ-đọc rẽ TRƯỚC `RUN_OPEN`**: `--thu-kho` và `--bao-cao` đi đường
  riêng, **không** mở sổ, **không** tạo lock, **không** xoá gì. Ghi thành bất biến tường minh trong
  lệnh để lần sau không ai chèn lại thao tác ghi vào trước nhánh này.
- **Phòng ngừa tái diễn:** rule đã thêm vào `CLAUDE.md`.

## BUG-002 `[MEDIUM]` — Cùng một luật, hai file phát biểu khác nhau (tiền kiểm của dry-run)

- **Vị trí:** `.claude/commands/tn-tu-dong.md:44` (mục 2) vs `.claude/skills/chay-tu-dong/SKILL.md:47`.
- **Triệu chứng:**
  - Lệnh: *"Chạy **đủ 6 điểm** ở mục 1 của skill trước khi ghi bất cứ thứ gì"* — không nêu ngoại lệ.
  - Skill: *"`--thu-kho` (dry-run) **chỉ cần điều kiện 1–3**; nó thuần đọc."*
- **Hệ quả thực thi:** agent đọc **lệnh** trước sẽ **từ chối dry-run khi working tree bẩn**; agent
  đọc **skill** trước sẽ cho chạy. Hai hành vi khác nhau cho cùng một câu lệnh — và ca hay gặp nhất
  chính là *tree bẩn* (đó là lý do người ta chạy dry-run).
- **Nguyên nhân gốc:** luật được **phát biểu lại bằng lời khác** ở file thứ hai thay vì **trỏ** về
  một nguồn. Đây đúng là dạng nợ mà `i-20260905132658` vừa trả xong cho `CONVENTION.md` — lần này
  tái diễn ở quy mô nhỏ hơn nên dễ lọt: hai câu văn ngắn, không ai nghĩ là "nhân bản".
- **Tác động:** hành vi không tất định giữa các lần chạy; và nó **che mất BUG-001** — người đọc
  lệnh sẽ tin dry-run có đủ 6 cổng nên "chắc chắn an toàn".
- **Cách sửa:** lệnh **trỏ** sang skill cho danh sách tiền kiểm và **nêu rõ ngoại lệ dry-run** ngay
  tại chỗ, thay vì phát biểu một phiên bản rút gọn mâu thuẫn.
- **Phòng ngừa tái diễn:** rule đã thêm vào `CLAUDE.md`.

## BUG-003 `[MEDIUM]` — Số lượng viết cứng trong tiêu đề, và viết SAI

- **Vị trí:** `.claude/skills/chay-tu-dong/references/so-chay.md:48` —
  `## 3. Danh sách loại event (đủ 14)`.
- **Triệu chứng:** bảng có **15** loại event (`BREAKER_TRIP` và `BUDGET_STOP` nằm chung một hàng
  nhưng là **hai** loại). Tiêu đề nói 14.
- **Bằng chứng:** liệt kê thực tế — `RUN_OPEN` `QUEUE_BUILT` `INTEG_BEGIN` `STEP_BEGIN` `STEP_END`
  `DECISION` `RISK` `FIX_ROUND` `QUARANTINE` `RESCUE` `COMMIT` `INTEG_END` `BREAKER_TRIP`
  `BUDGET_STOP` `RUN_CLOSE` = **15**.
- **Nguyên nhân gốc:** đếm **số hàng của bảng** rồi viết vào tiêu đề, trong khi một hàng chứa hai
  loại. Đây là **chính xác cái bẫy** mà rule sẵn có của dự án cảnh báo (*"đừng viết cứng số lượng
  phụ thuộc nội dung"*) — rule cũ nói về **số file trong thư mục**, nên khi gặp **danh sách trong
  một tài liệu** thì không ai liên hệ.
- **Tác động:** một agent đọc *"đủ 14"* rồi đếm ra 15 sẽ kết luận có một loại **thừa/tùy chọn** và
  có thể bỏ qua nó. Bỏ `BUDGET_STOP` hay `BREAKER_TRIP` là mất khả năng phân biệt *"hết việc"* với
  *"bị chặn"* — đúng thứ mà `frd.md` TT1 đòi hỏi.
- **Lưu ý về lưới an toàn:** `UT-16` **không** bị lừa (kỳ vọng 15 loại nằm trong file test, không
  đọc từ tài liệu bị kiểm — đúng bài học BUG-007/008). Nhưng test chỉ bắt được *thiếu event*,
  **không** bắt được *con số sai trong văn bản*.
- **Cách sửa:** bỏ con số khỏi tiêu đề; diễn đạt theo cách không phụ thuộc số lượng.
- **Phòng ngừa tái diễn:** rule đã thêm vào `CLAUDE.md` (mở rộng rule sẵn có sang **danh sách trong
  cùng một tài liệu**, không chỉ số file trong thư mục).

## BUG-004 `[MEDIUM]` — Rà lại sau khi rút rule, và bắt thêm 4 chỗ vừa vi phạm chính rule đó

> Bài học **BUG-009** của dự án: *"khi rút ra một rule mới, phải rà lại toàn bộ thay đổi trong
> chính integration đó xem có chỗ nào vừa vi phạm"*. Áp dụng ngay sau khi ghi 3 rule ở trên.

Kết quả rà: **4 vi phạm còn sót trong chính đợt sửa vừa rồi.**

| # | Vị trí | Vi phạm rule | Đã sửa thành |
|---|---|---|---|
| 1 | `tn-tu-dong.md` mục 0 — *"đọc đủ **3 file** `references/`"* | rule BUG-003 (số lượng phụ thuộc nội dung thư mục) | *"đọc **TOÀN BỘ** thư mục `references/`"* |
| 2 | `tn-tu-dong.md` mục 4 — *"báo cáo cuối (đủ **6 phần**)"* | rule BUG-003 | *"**mọi** mục dưới đây, không bỏ mục nào"* |
| 3 | `SKILL.md` dòng mô tả reference — *"định dạng sổ, **14 loại event**, resume, lock"* | rule BUG-003, **và là con số SAI** (15) lặp lại lần thứ hai ở file khác | *"danh sách loại event"* |
| 4 | `hop-dong-buoc.md` mục 3 — *"cùng ghi **3 file** dùng chung"* (3 chỗ) | rule BUG-003 | *"các file dùng chung sau"* |

**Nguyên nhân gốc của việc sót:** mẫu quét đầu tiên là `(đủ|đúng|gồm) N <danh từ>` — nó **chỉ bắt
được con số có từ dẫn**. Ba trong bốn ca trên viết số **trần** ("3 file", "14 loại event") nên lọt.
Quét lại bằng mẫu rộng `[0-9]+ (file|loại|điểm|phần|vùng|reference)` mới thấy hết.

`[MEDIUM]` **Bài học thứ cấp, đáng giá hơn cả bốn ca trên:** khi rà quét để tự kiểm, **mẫu quét
hẹp cho cảm giác an toàn sai**. Lần quét đầu in ra *"không còn số lượng viết cứng"* trong khi vẫn
còn 4 chỗ. Một lần quét sạch **không** phải bằng chứng, nếu chưa kiểm rằng mẫu quét đủ rộng.

**Cách sửa:** đã sửa cả 4. Quét lại bằng mẫu rộng ⇒ sạch.

**Phòng ngừa tái diễn:** rule đã thêm vào `CLAUDE.md`.

## BUG-005 `[LOW]` — Test canh phải đổi theo khi nguồn-duy-nhất chuyển chỗ

- **Triệu chứng:** sau khi sửa BUG-002 (lệnh thôi nhắc lại tiền kiểm, trỏ về skill), `UT-22` **đỏ**
  vì nó kiểm chuỗi *"working tree sạch"* trong **file lệnh**.
- **Đây KHÔNG phải cớ để nới test.** Thuộc tính cần bảo đảm — *"tiền kiểm có nêu tree sạch và
  backlog"* — vẫn phải đúng; chỉ có **nơi phát biểu** đổi. Nới test (bỏ assertion) sẽ tắt lưới an
  toàn đúng lúc vừa đổi cấu trúc — chính là kiểu **"test xanh giả"** mà `i-20260905132658` đã trả giá.
- **Cách sửa:** tách `UT-22` thành 4 ca **chặt hơn bản cũ**:
  - `UT-22a` — tiền kiểm phải nằm ở **SKILL** (nguồn duy nhất).
  - `UT-22b` — lệnh phải **TRỎ** về skill **và dùng đúng cách phát biểu** *"điều kiện 1–3"*
    (canh trực tiếp rule BUG-002: cấm diễn đạt lại bằng lời khác).
  - `UT-22c` — lệnh phải in cách dừng khẩn cấp, `git revert`, và hệ quả tự duyệt.
  - `UT-22d` — **canh trực tiếp BUG-001**: vị trí của nhánh chỉ-đọc phải **đứng trước** `RUN_OPEN`
    trong file, và trong nhánh đó **không được** xuất hiện *"xoá lock"*.
- **Ghi nhận:** `UT-22d` là ca duy nhất trong cả bộ kiểm **thứ tự** của một luồng chứ không kiểm sự
  tồn tại của một câu chữ — nó sẽ đỏ nếu ai đó lại chèn thao tác ghi vào trước nhánh dry-run.

## Trạng thái sửa

| Bug | Mức | Đã sửa | Kiểm chứng |
|---|---|---|---|
| BUG-001 | `[HIGH]` | ✅ | Nhánh chỉ-đọc rẽ trước `RUN_OPEN`; bất biến ghi tường minh trong lệnh |
| BUG-002 | `[MEDIUM]` | ✅ | Lệnh trỏ sang skill + nêu ngoại lệ dry-run tại chỗ; hết phát biểu song song |
| BUG-003 | `[MEDIUM]` | ✅ | Bỏ số khỏi tiêu đề; `npm test` vẫn xanh (UT-16 không phụ thuộc con số) |
| BUG-004 | `[MEDIUM]` | ✅ | Rà lại theo BUG-009, sửa 4 chỗ còn sót; quét lại bằng mẫu rộng ⇒ sạch |
| BUG-005 | `[LOW]` | ✅ | `UT-22` tách thành `UT-22a/b/c/d`, **chặt hơn** bản cũ; thêm ca canh thứ tự nhánh chỉ-đọc |

**Không phát hiện bug mức CRITICAL.** Ba rule tương ứng đã append vào `CLAUDE.md` (BUG-004 và
BUG-005 dùng lại đúng ba rule đó, không sinh rule mới — tránh lạm phát rule, đúng khuyến nghị AU5).

**Điều review này KHÔNG phủ được (nói thẳng):** người review là **chính agent đã viết chỉ dẫn**.
SoD chỉ được giữ ở mức "ngữ cảnh sạch, chỉ đọc file và diff" — không phải một tác nhân độc lập
thật sự. Ba bug tìm được đều là **mâu thuẫn văn bản kiểm được bằng cách đối chiếu**; loại bug cần
**góc nhìn khác** (chỉ dẫn viết đúng nhưng dẫn agent tới hành vi sai) thì lượt review này **không
có khả năng phát hiện**. Đó là cùng một giới hạn đã ghi ở `report.md` mục *Coverage & Khoảng Hở*.
