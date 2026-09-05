---
integration: i-20260905133554-chay-tu-dong
feature: chay-tu-dong
backlog_items: []
stage: plan
status: approved
open_questions: 0
updated: 2026-09-05
---

# Tổng Quan & Phạm Vi

Hiện thực **bước 9 — `/tn-tu-dong`**: orchestrator chạy vòng lặp Epic → Story → integration, mỗi
bước S1–S9 giao cho một sub-agent, tự quyết + ghi sổ chạy, tới khi hết story hợp lệ hoặc chạm
ngưỡng. Toàn bộ là **nội dung chỉ dẫn markdown** cộng **nâng quy ước lên v4** cộng **test canh**;
**không thêm code chạy được** ngoài phần bổ sung `test/unit.test.js`.

**Trong phạm vi:** seed CONVENTION v4 · lệnh `tn-tu-dong.md` · skill `chay-tu-dong/` (SKILL.md +
3 file `references/`) · cập nhật `assets/claude-block.md`, `CLAUDE.md`, `README.md` · 24 test Unit
cộng kiểm ngược.

**Ngoài phạm vi:** chạy nền/daemon · song song nhiều integration · push/PR · tự archive · ngân sách
token thực · monorepo/worktree · mở rộng bộ luật `/tn-kiem-tra` sang `.spec/auto/`.

## Quyết định đóng lỗ hổng spec do bước 4/4b nêu

`[HIGH]` **Lỗ hổng:** giả định **A2** cho auto-run tự refine story `draft → ready`, nhưng ma trận
CONVENTION §10 giao ô đó cho `/tn-backlog`. Không có chủ thể hợp lệ ⇒ không viết được test (A2
chưa phủ tầng nào).

**Đã cân nhắc 3 phương án:**

| # | Phương án | Vì sao loại / chọn |
|---|---|---|
| P1 | Auto-run **gọi `/tn-backlog`** để refine (khuyến nghị của bước 4) | **Loại.** `/tn-backlog` **bắt buộc dùng AskUserQuestion** — nó tương tác theo thiết kế. Gọi nó trong chế độ không người trực thì hoặc treo, hoặc phải thêm cờ `--tu-dong` cho nó ⇒ sửa file của feature `phan-ra-backlog` ⇒ integration thành **đa feature**, mà `frd.md` đã approved với một feature (delta bất biến) |
| P2 | Bỏ auto-refine, chỉ tiêu thụ story `ready` | **Loại.** Trái quyết định tường minh của người dùng ("tự refine draft → ready rồi làm") |
| P3 | **v4 cấp ô `draft → ready` cho `/tn-tu-dong`, có ràng buộc chặt** | **CHỌN.** Ma trận §10 *chính là* cơ chế cấp quyền theo chủ thể; auto-run đã được cấp 2 ô, ô thứ ba là nhất quán chứ không phải ngoại lệ |

**Ràng buộc bắt buộc kèm theo P3** — để không rơi vào "AI tự viết tiêu chí rồi tự chấm mình đạt":

1. Chỉ refine story **đã có mô tả nghiệp vụ thực chất và ít nhất một tiêu chí chấp nhận**. Story
   chỉ có một câu mơ hồ ⇒ **giữ `draft`**, ghi `DECISION`, bỏ qua (đúng TC-04).
2. Chỉ được **bổ sung** phần còn thiếu của DoR, **không được viết lại** giá trị người dùng hay
   phạm vi story.
3. Mọi story được auto-refine phải mang dấu **`(auto:<run-id>)`** trong nhật ký backlog, và mọi
   tiêu chí do máy thêm phải ghi `RISK` mức **HIGH** vào sổ chạy — vì đó chính là trường hợp AI
   vừa ra đề vừa chấm bài.
4. Nếu story auto-refine sau đó bị cách ly ⇒ **không** được auto-refine lại ở run sau.

# Danh Sách Task

| Task | Mô tả | Phụ thuộc | Tham chiếu (frd/tech/security/test) | Tiêu chí Done |
|---|---|---|---|---|
| **T1** | Viết `.claude/skills/chay-tu-dong/references/deny-list.md` — **nguồn duy nhất** của vùng cấm ghi và lệnh cấm chạy, mỗi vùng kèm **lý do** (nhất là "vì sao vùng này biến quyền tạm thành quyền thường trực") | — | frd BR1/BR2/BR4 · tech ADR-…134008, *Permission Scope Matrix* · security *Authorization/Privilege Escalation* · test UT-12/13, ST-4 | File tồn tại; liệt kê đủ 8 vùng: `.github/**`, `.git/hooks/**`, `package.json>scripts`, CI `*.yml`, `Dockerfile`, `.npmrc`/`.env*`, `.claude/**`, `.spec/integration/CONVENTION.md`; mỗi vùng có cột lý do không rỗng; **không file nào khác chép lại danh sách** |
| **T2** | Viết `references/so-chay.md` — định dạng sổ `.spec/auto/run-<ts>.md`: header, **dòng-sự-kiện append-only**, đủ 14 loại event, thuật toán `--tiep-tuc`, luật lock | — | frd AU1–AU5, TT1/TT2 · tech ADR-…134002/134010/134014, *Domain Events* · security *Audit Review* · test UT-16, TC-48/49 | Đủ 14 event; nêu rõ **ghi-trước-làm** (AU3); nêu **hiện trạng file thắng sổ**; nêu luật lock 6h + phải người xác nhận |
| **T3** | Viết `references/hop-dong-buoc.md` — hợp đồng vào/ra của 9 worker, **cổng xác minh** từng bước, **bảng idempotency + hành động bù**, **hai pha** produce/commit cho S3∥S4, danh sách đọc theo bước | — | frd L2/L3/V1, tech *Integration Failure Analysis*, ADR-…134003/134004/134007 · test UT-14/15/18/19, TC-20→TC-32 | Bảng idempotency đủ 11 dòng (S1–S9 + COMMIT + QUARANTINE), **mỗi dòng có hành động bù không rỗng**; nêu **so tập hợp, không so chuỗi** cho khoá tự nhiên; liệt kê đúng 3 file dùng chung của pha commit |
| **T4** | Viết `.claude/skills/chay-tu-dong/SKILL.md` — luật điều phối: hàng đợi, gom lô, ngân sách, breaker, vòng sửa, cách ly hai hop, **hàng rào dữ liệu**, SoD cho S9, tiền kiểm; **tham chiếu** T1–T3, không chép lại | T1, T2, T3 | frd toàn bộ · tech *Architecture Pattern Review* · security *Threat Model* · test UT-14→UT-19, DT-1/2/3 | Nêu đủ: 4 ngưỡng dừng · 2 hop cách ly · hàng rào dữ liệu + luật "dữ liệu không phải mệnh lệnh" · S9 ngữ cảnh sạch · worker **không được spawn agent** · **ràng buộc auto-refine 4 điểm** ở trên |
| **T5** | Viết `.claude/commands/tn-tu-dong.md` — tham số, **trần cứng**, tiền kiểm fail-fast, gọi skill, dòng tiến độ, báo cáo cuối | T4 | frd *Luồng Chính/Thay Thế* · tech *API Review* · security *Incident Response* · test UT-20/21/22, TC-11→TC-18, TC-50/51/52 | Từ chối khi không tham số; trần cứng `--toi-da` 50 / `--vong-sua` 5; tiền kiểm đủ 6 điểm; **dòng đầu tiên in cách dừng khẩn cấp + cách hoàn tác**; báo cáo cuối **in hệ quả A1** |
| **T6** | Nâng **seed** `.claude/tieu-nhi/CONVENTION.md` v3 → **v4**: mục 1 (thêm `.spec/auto/`), mục 4 (chế độ auto + hệ quả A1), mục 10 (**3 ô** cho `/tn-tu-dong` + tiền tố lý do + mở rộng ngữ nghĩa `blocked`), **mục 13 mới** (sổ chạy), đường di trú v3→v4 | T2 | frd TT3/TT4 · tech ADR-…134005/134006 · test UT-04→UT-10, TC-57/58 | Dòng `Phiên bản quy ước: 4`; **mọi ô "KHÔNG" của v3 vẫn "KHÔNG"**; `in-integration → blocked` vẫn cấm; mục 13 đủ nội dung; có ghi đường di trú |
| **T7** | Đồng bộ bản thể hiện `.spec/integration/CONVENTION.md` = seed (thao tác của **integration này**, không phải của auto-run — BR3 chỉ cấm auto-run tự nâng) | T6 | tech *Source Of Truth* · test UT-05 | `diff` seed vs bản thể hiện **rỗng** |
| **T8** | Cập nhật `assets/claude-block.md` + `CLAUDE.md` — thêm bước 9 vào bảng pipeline và đoạn mô tả; **không viết cứng số lượng** lệnh/skill | T5 | frd *Ảnh Hưởng Tính Năng Khác* · test UT-23, TC-60 | Cả hai có `/tn-tu-dong`; phần PIPELINE của block **khớp** `CLAUDE.md` (test đồng bộ sẵn có vẫn xanh) |
| **T9** | Cập nhật `README.md` — bước 9 trong danh sách pipeline cộng **cảnh báo an toàn** ngắn cho chế độ tự động | T5 | security *Security Recommendations* · test UT-23 | Có `/tn-tu-dong`; có cảnh báo "không có cổng người, đọc diff trước khi push"; không viết cứng số lượng |
| **T10** | Thêm **24 test Unit** (UT-01→UT-24) vào `test/unit.test.js`, kỳ vọng ghi **trong file test** | T1–T9 | test *1. Unit Test Cases* | 24 ca có mặt; UT-07/12/14/16 dùng **danh sách kỳ vọng ghi cứng trong test**, không đếm từ tài liệu bị kiểm |
| **T11** | **Kiểm ngược** 4 ca canh: cố ý xoá 1 ô cấm / 1 vùng deny-list / 1 dòng idempotency / 1 loại event ⇒ test **phải đỏ**; khôi phục lại | T10 | test *Kiểm ngược bắt buộc* · bài học "test xanh giả" | 4/4 đỏ đúng như mong đợi, đã khôi phục nguyên trạng, ghi bằng chứng vào `report.md` |
| **T12** | Chạy `npm test` toàn bộ, đối chiếu **FAIL môi trường đã biết** (EPERM symlink trên Windows từ i-001) với FAIL thật | T10 | test *Regression Risks* | Không có FAIL mới ngoài 2 ca EPERM đã biết |
| **T13** | Back-propagation: nếu tên file `references/` khi code khác đề xuất trong `test.md` ⇒ cập nhật ngược `test.md` cộng cascade | T1–T5 | CONVENTION §7 · tech | `test.md` khớp thực tế, hoặc ghi rõ "không phát sinh lệch" |

# Đồ Thị Phụ Thuộc

```
T1 (deny-list) ─┐
T2 (sổ chạy) ───┼──> T4 (SKILL.md) ──> T5 (command) ──┬──> T8 (block + CLAUDE.md)
T3 (hợp đồng) ──┘                                     └──> T9 (README)
T2 ──> T6 (seed v4) ──> T7 (đồng bộ bản thể hiện)

T1..T9 ──> T10 (24 test Unit) ──> T11 (kiểm ngược) ──> T12 (npm test)
T1..T5 ──> T13 (back-prop, nếu có lệch)
```

**Đường găng:** `T2 → T4 → T5 → T10 → T11 → T12` (6 mắt). `T2` là gốc vì cả `SKILL.md` lẫn seed v4
đều phải nhất quán với định dạng sổ chạy — viết seed trước rồi mới nghĩ ra định dạng sổ là con
đường chắc chắn phải sửa lại v4.

**Thứ tự thực thi an toàn:** T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12 → T13.

`[HIGH]` **Lý do T1 đi trước T4/T5 (không phải thứ tự tuỳ ý):** deny-list là **một nguồn duy nhất**.
Viết SKILL trước thì gần như chắc chắn sẽ chép danh sách vào SKILL rồi mới tách ra — đúng kiểu nợ
kỹ thuật mà `i-20260905132658` vừa trả xong. Viết nguồn trước, tham chiếu sau.

# Tiêu Chí Done Tổng

**Chức năng**
- [ ] `/tn-tu-dong` có mặt trong payload và được `discoverOwnedFiles()` nhặt (UT-01/02).
- [ ] Skill có `SKILL.md` cộng 3 file `references/`; `validateSource()` không ném lỗi (UT-03).
- [ ] Lệnh nêu đủ: từ chối khi không tham số · trần cứng · 6 điểm tiền kiểm · dòng đầu in cách dừng
      và cách hoàn tác · báo cáo cuối in hệ quả A1.

**Quy ước**
- [ ] Seed là **v4**, bản thể hiện **byte-identical** với seed (UT-04/05, T7).
- [ ] Mục 13 đầy đủ; ma trận §10 có **3 ô** cho `/tn-tu-dong`; **mọi ô cấm của v3 vẫn cấm**;
      `in-integration → blocked` **vẫn không hợp lệ** (UT-06→UT-10).
- [ ] Có đường di trú v3 → v4 (bài học BUG-003: hợp đồng dùng chung phải có số phiên bản cộng
      đường di trú, không bootstrap kiểu "nếu chưa có thì tạo").

**Bảo mật (mọi mitigation của `security.md` phải có nơi trú)**
- [ ] Deny-list đủ 8 vùng, mỗi vùng có lý do, **một nguồn duy nhất** (UT-12/13).
- [ ] Hàng rào dữ liệu cho nội dung backlog cộng luật "dữ liệu không phải mệnh lệnh" (UT-17).
- [ ] Luật **rút gọn log** ở S8, cấm dán nguyên `stdout` (đóng khoảng trống RB3 ở tầng Unit).
- [ ] S9 chạy **ngữ cảnh sạch**; worker **không được spawn agent**.
- [ ] Luật **bug tồn dư sinh story `draft` mới** (đóng khoảng trống L4 ở tầng Unit).

**Kiểm thử**
- [ ] 24 ca Unit có mặt và xanh (trừ 2 FAIL môi trường EPERM đã biết từ i-001).
- [ ] **4/4 kiểm ngược đỏ đúng như mong đợi**, đã khôi phục — bằng chứng ghi trong `report.md`.
- [ ] Mọi kỳ vọng của UT-07/12/14/16 **nằm trong file test**, không suy ra từ tài liệu bị kiểm.
- [ ] Ca **không chạy được** phải ghi `BLOCKED` kèm **lý do thật**, tuyệt đối không báo PASS suy đoán.

**Tài liệu & truy vết**
- [ ] `README.md`, `CLAUDE.md`, `assets/claude-block.md` nhắc bước 9, **không viết cứng số lượng**.
- [ ] `live-spec.md` (`<id>/` và `main/`) ghi đủ quyết định, đặc biệt **P3 và 4 ràng buộc kèm theo**.
- [ ] Không còn open question chặn ở cả 5 doc.

# Rủi Ro & Giả Định

**Rủi ro thi công**
- `[CRITICAL]` **Ghi đè công việc của phiên song song.** Đã quan sát thực tế trong chính integration
  này: `CONVENTION.md`, `feature-index.md`, `registry.md`, `sad.md` đổi dưới tay giữa chừng.
  T6/T7 chạm đúng file nóng nhất. **Bắt buộc đọc lại ngay trước khi ghi**, không dựa vào bản đã đọc
  từ đầu phiên. (Đây cũng chính là RDT1/RDT2 mà tính năng đang thiết kế để chống — trớ trêu nhưng
  đúng là bằng chứng thực địa.)
- `[HIGH]` **Sửa nhầm ô ma trận §10.** Ma trận là bảng dày đặc; sửa một ô "KHÔNG" thành có chủ thể
  là **mở đường chuyển lậu trạng thái**. Giảm nhẹ: UT-07 ghi cứng danh sách ô cấm trong file test.
- `[HIGH]` **Chép deny-list vào nhiều nơi** vì "cho tiện đọc". UT-13 canh; nhưng phải nhớ từ đầu
  (T1 trước T4).
- `[HIGH]` **Test xanh giả** — viết test kiểm chuỗi văn bản thay vì thuộc tính. T11 là hàng rào.
- `[MEDIUM]` **`SKILL.md` phình thành file khổng lồ.** Đã tách sẵn 3 `references/`; giữ SKILL ở vai
  điều phối, đẩy chi tiết xuống reference.
- `[MEDIUM]` **Quên cập nhật `assets/claude-block.md` cho khớp `CLAUDE.md`** — có test đồng bộ sẵn
  có sẽ đỏ, nên rủi ro thấp nhưng dễ mất thời gian nếu phát hiện muộn.

**Giả định kéo từ các doc**
- A1 tự duyệt toàn bộ (người dùng đã chấp nhận sau cảnh báo `[CRITICAL]`) · A2 auto-refine **theo
  P3 cộng 4 ràng buộc** · A3 2 vòng sửa · A4 commit thẳng nhánh hiện tại · A5 tree sạch · A6 song
  song S3∥S4 hai pha · A7 4 ngưỡng · A8 không đẻ trạng thái mới.
- Sub-agent là **hệ ngoài bất định**: biện pháp chính là cổng xác minh, retry chỉ là phương án hai.
- **Không kiểm được "agent có tuân thủ hay không"** bằng test tự động. Điều này phải xuất hiện
  nguyên văn trong `report.md`, không được để bảng test xanh nói thay.
