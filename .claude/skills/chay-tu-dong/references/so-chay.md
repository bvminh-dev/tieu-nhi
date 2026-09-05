# Sổ chạy `.spec/auto/run-<ts>.md` — định dạng, event, resume, lock

> **Bất biến nền của toàn bộ tính năng:** ngữ cảnh của agent **KHÔNG** phải trạng thái bền vững.
> Một run kéo dài nhiều giờ, có thể bị nén ngữ cảnh hoặc đứt phiên. Thứ gì cần sống sót thì phải
> nằm **trên đĩa**, ở dạng đọc lại được bằng máy. Sổ chạy là chỗ đó.
>
> **Bất biến thứ hai, quan trọng không kém:** khi sổ chạy mâu thuẫn với hiện trạng file,
> **hiện trạng file thắng**. Sổ là *ý định và lịch sử*, không phải *sự thật hiện tại*. Đảo ngược
> quy tắc này là con đường thẳng tới việc resume ghi đè lên công việc đã hoàn thành.

## 1. Vị trí & vòng đời

- Một run = **một** file `.spec/auto/run-<yyyyMMddHHmmss>.md`. `<run-id>` = `r-<yyyyMMddHHmmss>`.
- Lock: `.spec/auto/.lock` — tạo ở `RUN_OPEN`, **xoá ở `RUN_CLOSE`**.
- Sổ **vào Git** cùng commit checkpoint: nó là bằng chứng cho các commit do máy tạo.
- **Không bao giờ tự xoá** sổ cũ. Dọn (nếu cần) là thao tác thủ công của người.

## 2. Cấu trúc file

Hai phần, và **chỉ phần 2 được ghi tiếp**:

```markdown
# Run r-<ts>

- epic: E-a, E-b
- ngưỡng: toi-da=10 · vong-sua=2 · breaker=3
- HEAD lúc bắt đầu: <sha>          ← mốc rollback
- CONVENTION: v4                    ← ngữ cảnh để đọc lại sổ này về sau
- người khởi động: <git config user.name>
- trạng thái: running

## Sự kiện

<ts> | <loại> | <id hoặc —> | <nội dung>
<ts> | <loại> | <id hoặc —> | <nội dung>
...
```

**Header chỉ được ghi lại đúng hai lần:** lúc `RUN_OPEN` và lúc đóng run (đổi dòng `trạng thái`).
Mọi thứ khác **chỉ append** vào mục *Sự kiện*.

`[Vì sao một dòng-sự-kiện chứ không phải nhiều section]` — append vào cuối file là thao tác ghi
duy nhất an toàn khi có thể bị ngắt bất kỳ lúc nào. Nếu chia thành nhiều bảng, mỗi lần cập nhật
một bảng ở giữa file là một lần đọc-sửa-ghi cả file — ngắt giữa chừng thì mất sổ. Với dòng-sự-kiện,
ngắt giữa chừng chỉ hỏng **dòng cuối**; bỏ dòng đó là sổ lại hợp lệ. Mọi bảng trong báo cáo cuối
là **view dẫn xuất**, tính lại từ dòng sự kiện.

## 3. Danh sách loại event

> Bảng dưới là danh sách **đầy đủ** — không loại nào là tùy chọn. Lưu ý `BREAKER_TRIP` và
> `BUDGET_STOP` nằm chung một hàng nhưng là **hai loại riêng**. (Không ghi số lượng vào tiêu đề:
> một hàng có thể chứa hai mục, và con số viết cứng sẽ sai ngay khi bảng đổi — BUG-003.)

| # | Loại | Khi nào | Nội dung bắt buộc |
|---|---|---|---|
| 1 | `RUN_OPEN` | mở run | epic, ngưỡng, HEAD, phiên bản CONVENTION |
| 2 | `QUEUE_BUILT` | dựng xong hàng đợi | số lô, thứ tự, **và danh sách story BỊ LOẠI kèm lý do từng story** |
| 3 | `INTEG_BEGIN` | trước khi gọi S1 | **tập story của lô** — đây là *khoá tự nhiên*, phải ghi TRƯỚC khi gọi S1 |
| 4 | `STEP_BEGIN` | trước mỗi bước | mã bước (S1..S9), `<id>` |
| 5 | `STEP_END` | sau cổng xác minh | `ok` hoặc `fail` + lý do; file đã ghi |
| 6 | `DECISION` | mỗi lần AI tự quyết một điểm mơ hồ | điều mơ hồ · phương án chọn · **lý do** · mức rủi ro |
| 7 | `RISK` | `DECISION` mức HIGH/CRITICAL, hoặc chạm vùng cấm, hoặc bất thường | mô tả · mức · bước |
| 8 | `FIX_ROUND` | mỗi vòng sửa | số vòng hiện tại / trần |
| 9 | `QUARANTINE` | mỗi **hop** của việc cách ly | hop 1 (`→ready`) hoặc hop 2 (`→blocked`) + lý do |
| 10 | `RESCUE` | auto-rescue story kẹt | story · `<id>` bị bỏ · lý do |
| 11 | `COMMIT` | tạo commit checkpoint | **SHA** + `<id>` |
| 12 | `INTEG_END` | kết thúc một integration | `passed` / `failed` / `quarantined` |
| 13 | `BREAKER_TRIP` / `BUDGET_STOP` | chạm ngưỡng | bộ đếm tại thời điểm dừng |
| 14 | `RUN_CLOSE` | đóng run | trạng thái cuối + tóm tắt |

**Bộ đếm sống trong sổ, không sống trong ngữ cảnh** — số integration đã chạy, số fail liên tiếp,
số vòng sửa. Giữ trong đầu thì sau một lần nén ngữ cảnh, circuit breaker reset ngầm và run chạy mãi.

## 4. Luật ghi-trước-làm (write-ahead)

Với **mọi** bước: ghi `STEP_BEGIN` **trước khi** bắt đầu, ghi `STEP_END` **sau khi** cổng xác minh
xong. Ghi sau thôi thì phiên đứt giữa bước để lại sổ nói "chưa chạy" trong khi file đã bị ghi ⇒
resume làm lại ⇒ **nhân đôi**.

Với cách ly: **hai hop = hai event `QUARANTINE` riêng**. Đứt giữa hai hop là kịch bản có thật
(story đã `ready` nhưng chưa `blocked`); chỉ khi tách event mới biết phải đi nốt hop nào.

## 5. Thuật toán `--tiep-tuc <run-id>`

1. Đọc sổ; **dòng cuối hỏng thì bỏ dòng đó** (ngắt giữa chừng), sổ vẫn hợp lệ.
   Sổ không parse được hoặc 0 event ⇒ **TỪ CHỐI resume**, không đoán mò.
2. Trạng thái header là `completed`/`stopped-*` ⇒ **TỪ CHỐI**: run đã đóng, hãy mở run mới.
3. Tìm `INTEG_BEGIN` cuối cùng chưa có `INTEG_END` tương ứng ⇒ đó là lô dở dang.
4. **Nhận diện `<id>` bằng khoá tự nhiên:** tìm integration có `frd.md` với `backlog_items` **bằng
   đúng tập story** ghi trong `INTEG_BEGIN`. **So TẬP HỢP, không so chuỗi** — thứ tự phần tử có thể
   khác. Bất biến dựa vào: một story chỉ nằm trong **một** integration đang sống.
5. Tìm `STEP_BEGIN` cuối cùng chưa có `STEP_END` ⇒ bước dở dang.
6. **Tra đúng ô** trong bảng idempotency ở `hop-dong-buoc.md` để biết bước đó replay được hay phải
   gỡ tay trước. **Tuyệt đối không** ra hướng dẫn chung chung kiểu "cứ chạy lại" — với bước không
   idempotent thì chạy lại làm hỏng thêm.
7. Đối chiếu sổ với hiện trạng file. **Lệch thì tin file**, ghi một `DECISION` nói rõ đã tin gì.
8. Chạy tiếp; bộ đếm ngân sách/breaker **tiếp tục đúng số cũ** đọc từ sổ.

## 6. Lock

- `RUN_OPEN` tạo `.spec/auto/.lock` chứa `<run-id>`, thời điểm, tên máy.
- Lock tồn tại và sổ tương ứng **chưa** `RUN_CLOSE`:
  - event cuối **< 6 giờ** ⇒ **TỪ CHỐI** run mới, in `<run-id>` đang giữ.
  - event cuối **≥ 6 giờ** ⇒ coi là **lock mồ côi**: cảnh báo và **bắt buộc hỏi người xác nhận**
    mới được chiếm. Không bao giờ tự chiếm.
- Không dùng PID: không có tiến trình nền nào để "chết cùng lock", nên vòng đời lock phải dựa trên
  **bằng chứng trong sổ**.
- `--thu-kho` và `--bao-cao` **thuần đọc** ⇒ chạy được kể cả khi lock đang bị giữ.

## 7. Báo cáo cuối (view dẫn xuất, tính từ dòng sự kiện)

Bắt buộc có:
1. Story **done** (kèm `<id>` và commit SHA).
2. Story **bị cách ly** kèm lý do và bước hỏng; story **bị loại khỏi hàng đợi** kèm lý do.
3. **Sổ rủi ro** — mọi `RISK` mức HIGH/CRITICAL.
4. Danh sách **commit checkpoint**.
5. Việc **người** cần làm tiếp.
6. **Hệ quả của chế độ tự duyệt** (khi chạy mặc định, không có `--kiem-duyet`), nguyên văn ý:
   *chế độ này không có cổng người; N quyết định mức HIGH/CRITICAL đã do AI tự ra; hãy đọc diff
   trước khi push.* Đây là thông tin **phải công bố**, không được giấu trong tài liệu.

## 8. Giảm thiểu dữ liệu

- Ghi **ID story + tóm tắt một dòng**, **không** chép nguyên mô tả story: sổ được commit, và mô tả
  có thể chứa KPI/chiến lược nội bộ.
- Không ghi email hay đường dẫn tuyệt đối chứa tên người. `git config user.name` là đủ để truy vết.
- Sổ **không được mã hoá** và **không phải** chỗ chứa thông tin nhạy cảm: ai đọc được repo thì đọc
  được sổ.
