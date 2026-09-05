---
integration: i-20260905133554-chay-tu-dong
feature: chay-tu-dong
backlog_items: []
stage: frd
status: approved
open_questions: 0
updated: 2026-09-05
---

> Bản hợp nhất (main). Nguồn: `i-20260905133554-chay-tu-dong` — tính năng **mới**, chưa có bản
> hợp nhất trước đó nên tạo từ delta (CONVENTION mục 5.1). Kế thừa CONVENTION **v3**; feature này
> đề xuất nâng lên **v4** (mục 13: sổ chạy tự động + quyền đổi trạng thái story của `/tn-tu-dong`).

# Tóm Tắt Tính Năng

Thêm **bước 9 — chạy tự động (`/tn-tu-dong`)** vào toolkit `tieu-nhi`: một **orchestrator** nhận
danh sách **Epic**, tự lấy story trong các epic đó ra, tự gom thành integration, rồi chạy trọn 9
bước `/tn-yeu-cau → /tn-thiet-ke → /tn-bao-mat → /tn-kiem-thu → /tn-sinh-test → /tn-ke-hoach →
/tn-code → /tn-bao-cao → /tn-review` cho từng integration, **lặp tới khi hết story hợp lệ hoặc
chạm ngưỡng dừng**. Mỗi bước chạy bằng một **sub-agent riêng**; mọi quyết định mơ hồ do AI tự
quyết và **bắt buộc ghi vào sổ chạy** `.spec/auto/run-<ts>.md`.

Phạm vi giao hàng: 1 lệnh `.claude/commands/tn-tu-dong.md` · 1 skill `.claude/skills/chay-tu-dong/`
(SKILL.md + references) · nâng seed `.claude/tieu-nhi/CONVENTION.md` lên **v4** (mục 13 mới: sổ
chạy + quyền đổi trạng thái của auto-run) · cập nhật `assets/claude-block.md`, `CLAUDE.md`,
`README.md`.

**NGOÀI phạm vi lần này:** chạy nền/daemon ngoài phiên Claude Code; chạy song song nhiều
integration; tự push/tự mở PR; tự archive backlog (CONVENTION §10.1 quy định archive là **thủ
công, không bao giờ tự động** — auto-run tuyệt đối không đụng).

# Mục Tiêu Nghiệp Vụ

- **Business Goal**: rút thời-gian-chờ-người khỏi pipeline. Hiện mỗi story tốn 9 lần người gõ lệnh
  cộng nhiều lần trả lời câu hỏi làm rõ; với backlog vài chục story thì chi phí điều phối lớn hơn
  chi phí làm.
- **Business Value**: một lệnh tiêu thụ hết một epic; người dùng chuyển từ *người vận hành pipeline*
  sang *người duyệt kết quả* — đọc sổ chạy và sổ rủi ro thay vì ngồi canh từng bước.
- **KPI kỳ vọng**: (1) số story `ready → done` trong một run; (2) tỉ lệ integration PASS ngay vòng
  đầu; (3) số quyết định tự ra ở mức HIGH/CRITICAL trên mỗi integration — **càng thấp càng tốt**,
  đây là chỉ số đo mức độ backlog viết đủ rõ; (4) thời gian trung bình một integration.
- **Assumptions (giả định đang dựa vào — đã chốt với người dùng 2026-09-05 qua AskUserQuestion):**
  - **A1 `[CRITICAL]` — Tự duyệt toàn bộ.** Trong chế độ auto, chính sub-agent đặt `status:
    approved` cho tài liệu do chính nó viết. **Người dùng đã được cảnh báo và xác nhận chọn phương
    án này.** Hệ quả phải ghi thẳng ra: gate CONVENTION §4 ("không code khi còn open question")
    **trở thành hình thức** trong chế độ auto — đây là **self-approval**, đúng thứ mà skill
    `bao-mat-he-thong` của chính dự án luôn gắn CRITICAL. Biện pháp bù (không chặn luồng): mọi
    quyết định tự ra được chấm mức rủi ro; mức HIGH/CRITICAL vào **sổ rủi ro** của run và in ở
    báo cáo cuối để người dùng soát hậu kiểm.
  - **A2 — Story `draft` được auto-refine.** Auto-run tự bổ sung cho đủ 6 điều DoR rồi mới đưa vào
    integration; phần tự viết ghi rõ là giả định trong sổ chạy. Hệ quả: **AI vừa viết tiêu chí
    chấp nhận vừa tự kiểm mình đạt tiêu chí đó** — ghi nhận là rủi ro có chủ đích.
  - **A3 — Sửa tối đa 2 vòng rồi cách ly.** Vòng sửa = `bugfix → code lại → test lại`.
  - **A4 — Commit thẳng nhánh hiện tại**, mỗi integration hoàn tất = 1 commit checkpoint. Không
    tạo nhánh, **không push**, không đụng remote.
  - **A5 — Working tree phải sạch trước khi run.** Suy ra từ A4: commit checkpoint trên nhánh đang
    đứng sẽ nuốt luôn thay đổi chưa commit của người dùng. Tree bẩn ⇒ từ chối chạy, in hướng dẫn.
  - **A6 — Song song hạn chế**: `/tn-bao-mat` và `/tn-kiem-thu` chạy song song sau khi có `tech.md`;
    mọi thứ khác tuần tự; các integration tuần tự.
  - **A7 — Ngưỡng dừng mặc định**: tối đa 10 integration/run · circuit breaker 3 integration lỗi
    liên tiếp · tối đa 2 vòng tự sửa · dừng tự nhiên khi hết story hợp lệ.
  - **A8 — Không đẻ trạng thái story mới.** Dùng đúng ma trận CONVENTION v3 §10.

# Luồng Chính

1. **Tiền kiểm (fail fast, trước khi ghi bất cứ thứ gì).** Kiểm: `.spec/main/backlog.md` tồn tại ·
   CONVENTION bản thể hiện khớp seed (bảng §11) · working tree Git sạch (A5) · các epic ID đầu vào
   tồn tại · không có run nào đang `running`. Hỏng bất kỳ điểm nào ⇒ **DỪNG, không ghi gì**.
2. **Mở sổ chạy.** Sinh `<run-id>` = `r-<yyyyMMddHHmmss>`, tạo `.spec/auto/run-<yyyyMMddHHmmss>.md`
   trạng thái `running`, ghi: epic đầu vào, ngưỡng đang áp dụng, commit HEAD lúc bắt đầu (mốc
   rollback), phiên bản CONVENTION.
3. **Phân giải Epic → Story.** Đọc `backlog.md` **HỢP** `backlog-archive.md` (CONVENTION §10.1 —
   thiếu archive sẽ báo lệch giả). Đường phân giải: Epic `E-<slug>` → các Feature thuộc epic đó →
   các bảng story ở mục 6 → story. Lọc lấy `ready`; `draft` → auto-refine (A2) rồi mới lấy;
   `blocked`/`in-integration`/`done`/`dropped` → **bỏ qua**, ghi lý do bỏ qua vào sổ.
4. **Xếp hàng đợi.** Sắp theo (a) thứ tự ưu tiên trong backlog, (b) **phụ thuộc story**: story phụ
   thuộc story chưa `done` và không nằm trong hàng đợi ⇒ đẩy xuống cuối; nếu phụ thuộc vòng ⇒
   cách ly cả cụm, ghi sổ.
5. **Gom lô.** Mỗi lô = **1 feature + 3–8 story của chính feature đó** (CONVENTION §2). Feature có
   hơn 8 story ready ⇒ cắt thành nhiều lô theo thứ tự hàng đợi. Feature có 1–2 story ⇒ vẫn chạy
   (3–8 là *mặc định*, không phải sàn cứng). **Không bao giờ trộn 2 feature vào một lô** —
   auto-run không được tự quyết ngoại lệ đa-feature vì nó kéo theo cascade fan-out (CONVENTION §5.6).
6. **Chạy một integration** (lặp cho từng lô):
   - **S1** `/tn-yeu-cau --stories …` → `frd.md`; sinh `<id>`, story `ready → in-integration`.
   - **S2** `/tn-thiet-ke <id>` → `tech.md`.
   - **S3 ∥ S4** `/tn-bao-mat` và `/tn-kiem-thu` **song song** → `security.md`, `test.md`.
   - **S5** `/tn-sinh-test <id>` → phân tầng test (append `test.md`).
   - **S6** `/tn-ke-hoach <id>` → `plan.md`.
   - **S7** `/tn-code <id>` → code + back-prop locator.
   - **S8** `/tn-bao-cao <id>` → chạy test thật → `report.md`; PASS ⇒ story `in-integration → done`.
   - **S9** `/tn-review <id>` → review; có bug ⇒ `bugfix.md` + rule vào `CLAUDE.md`.

   Sau **mỗi** bước: orchestrator **xác minh đầu ra** (mục *Validation Còn Thiếu*), ghi checkpoint
   vào sổ chạy, rồi mới sang bước sau.
7. **Chốt integration.** Report PASS và review không còn bug HIGH/CRITICAL ⇒ **commit checkpoint**
   (A4), ghi kết quả vào sổ, `<id>` sang `hoàn tất`.
8. **Lặp** về bước 6 với lô kế tiếp, cho tới khi hàng đợi rỗng hoặc chạm ngưỡng (A7).
9. **Đóng sổ.** Trạng thái run `completed`/`stopped-budget`/`stopped-breaker`; in **báo cáo cuối**:
   story done · story bị cách ly kèm lý do · **sổ rủi ro** (mọi quyết định tự ra mức HIGH/CRITICAL)
   · danh sách commit checkpoint · việc người cần làm tiếp.

# Luồng Thay Thế

- **`--tiep-tuc <run-id>` (resume).** Phiên Claude Code đứt giữa chừng ⇒ chạy lại đọc sổ, xác định
  bước dở dang cuối, **tra bảng idempotency** (L2) để biết bước đó chạy lại được hay phải gỡ tay,
  rồi tiếp tục. Không có đường này thì mọi lần đứt phiên đều để lại rác.
- **`--kho <n>` / `--toi-da <n>` (ngưỡng tùy biến).** Ghi đè A7 cho một run.
- **`--thu-kho` (dry-run).** Chỉ in kế hoạch: epic → story → lô → thứ tự, **không ghi gì, không
  đụng Git**. Bắt buộc phải có: đây là lệnh sửa code hàng loạt không người trực.
- **`--chi-mot`.** Chạy đúng 1 integration rồi dừng — dùng để soi hành vi trước khi thả chạy dài.
- **Không còn story hợp lệ ngay từ đầu** ⇒ in lý do theo từng story (bị bỏ qua vì trạng thái gì),
  gợi ý `/tn-backlog`, kết thúc `completed` với 0 integration. **Không** tạo integration rỗng.

# Luồng Ngoại Lệ

- **Một bước sub-agent thất bại / trả sai định dạng** ⇒ retry **1 lần** cùng bước với chỉ dẫn
  chặt hơn; vẫn hỏng ⇒ integration `failed`, vào luồng cách ly.
- **Test đỏ ở S8** ⇒ vòng sửa: `/tn-review` khoanh lỗi → sửa → chạy lại S8. Tối đa **2 vòng** (A3).
- **Hết vòng sửa** ⇒ **cách ly**: (1) `git reset` mềm về commit checkpoint gần nhất để code đỏ
  không tích lũy sang integration sau; (2) story đi đường **`in-integration → ready → blocked`**
  (đường vòng mà ma trận CONVENTION §10 chỉ đích danh), ô trạng thái ghi
  `blocked — auto-quarantine: <lý do ngắn> (<run-id>/<id>)`; (3) ghi sổ đầy đủ; (4) chạy tiếp lô sau.
- **3 integration lỗi liên tiếp** ⇒ **circuit breaker**: dừng cả run, trạng thái `stopped-breaker`.
  Lý do: ba lần liên tiếp hầu như luôn là lỗi môi trường (test runner hỏng, thiếu dependency), chạy
  tiếp chỉ nhân rác.
- **Chạm trần số integration** ⇒ dừng có trật tự `stopped-budget`, in lệnh resume.
- **Người dùng bấm dừng giữa chừng** ⇒ sổ chạy ở lại trạng thái `running` với checkpoint cuối;
  lần sau `--tiep-tuc` gỡ tiếp. **Không** có tiến trình nền nào còn sống sau khi phiên đóng.
- **CONVENTION lệch phiên bản giữa chừng run** (người khác nâng cấp song song) ⇒ dừng cuối
  integration đang chạy, không bắt đầu lô mới.

# Logic Còn Thiếu

- `[CRITICAL]` **L1 — Ai duyệt tài liệu trong chế độ auto.** Đã chốt A1 (tự duyệt toàn bộ). Cần
  ghi tường minh trong `tech.md`: sub-agent đặt `approved` **và đồng thời bắt buộc** ghi mọi giả
  định đã dùng để "đóng" câu hỏi mở, kèm mức rủi ro. Nếu không ràng buộc, `approved` trở thành ô
  trống không mang thông tin. _(Business Rules Analysis)_
- `[CRITICAL]` **L2 — Bảng idempotency cho từng bước.** `/tn-yeu-cau` **không idempotent**: chạy
  lại sinh `<id>` mới theo timestamp ⇒ nhân bản integration, nhân bản dòng registry, và **cascade
  MERGE hai lần vào `main/`** (hỏng tri thức hệ thống). Bài học BUG-004 nói rõ: hướng dẫn khôi
  phục phải viện dẫn đúng ô trong bảng idempotency. Phải có bảng: bước nào replay an toàn, bước
  nào phải gỡ tay trước khi replay.
- `[HIGH]` **L3 — Hợp đồng đầu vào/đầu ra của mỗi sub-agent.** Do A6 cho S3∥S4 chạy song song, mà
  hai lệnh gốc **cùng ghi** `registry.md`, `<id>/live-spec.md`, `main/live-spec.md` ⇒ chạy song
  song y nguyên lệnh gốc sẽ **mất ghi**. Hệ quả thiết kế: auto-run **không được gọi thẳng lệnh
  gốc** cho hai bước này; sub-agent chỉ ghi doc riêng cộng cascade file riêng của nó, còn **ghi
  vào file dùng chung do orchestrator làm, tuần tự, sau khi cả hai trả về**.
- `[HIGH]` **L4 — Bug HIGH/CRITICAL từ `/tn-review` đi đâu.** Hiện `/tn-review` ghi `bugfix.md` cộng
  rule rồi "sửa sau". Trong auto-run "sửa sau" không có ai làm ⇒ bug bốc hơi. Phải: bug còn lại sau
  vòng sửa **sinh story mới** trong backlog (ID `S-<ts>-<slug>`, trạng thái `draft`, ghi nguồn
  `<id>`), để lần chạy sau nhặt lên.
- `[HIGH]` **L5 — Quy tắc gom lô khi số story lẻ.** Feature có đúng 1 story ready: chạy hay chờ gom
  thêm? Chốt: **chạy ngay** — chờ gom là đường dẫn tới story không bao giờ được làm.
- `[MEDIUM]` **L6 — Định nghĩa "hết".** "Chạy đến khi xong thì thôi" = hết story **hợp lệ trong các
  epic được chọn**, KHÔNG phải hết mọi story trong backlog. Story bị cách ly không làm run chạy mãi
  vì `blocked` bị `/tn-yeu-cau --stories` từ chối.
- `[MEDIUM]` **L7 — Chống lặp vô hạn.** Story bị cách ly rồi được `/tn-backlog` trả về `ready` và
  lại hỏng y hệt: cần đếm số lần một story đã bị cách ly (ghi trong sổ chạy); quá 2 lần ⇒ không
  đưa vào hàng đợi nữa, báo trong báo cáo cuối.

# Business Rule Còn Thiếu

- `[CRITICAL]` **BR1** — Auto-run **KHÔNG BAO GIỜ** được: `git push`, tạo/đóng PR, publish package,
  chạy script deploy, sửa file ngoài `.spec/`, `.claude/`, và vùng code mà `plan.md` chỉ định.
  Phải là **deny-list tường minh** trong skill, không phải hiểu ngầm.
- `[CRITICAL]` **BR2** — Auto-run **KHÔNG** được archive backlog (CONVENTION §10.1: thủ công tuyệt
  đối) và **KHÔNG** được xóa dòng story.
- `[HIGH]` **BR3** — Auto-run **KHÔNG** tự nâng cấp CONVENTION. Lệch phiên bản ⇒ dừng, báo người
  dùng chạy lệnh bootstrap với `--nang-cap-quy-uoc` (CONVENTION §11 quy định nâng cấp là việc của
  lệnh bootstrap, có backup trước).
- `[HIGH]` **BR4** — Một run chỉ đụng **một** repo/thư mục dự án đang đứng; không `--target` sang
  chỗ khác.
- `[MEDIUM]` **BR5** — Mỗi integration đúng **một** commit checkpoint, thông điệp commit chứa
  `<id>` cộng `<run-id>` để truy vết ngược; không amend, không rebase.
- `[MEDIUM]` **BR6** — Auto-run không tự đổi ngưỡng của chính nó giữa run.

# Validation Còn Thiếu

- `[HIGH]` **V1 — Xác minh đầu ra mỗi bước ("verify, don't trust").** Sub-agent có thể trả lời
  "đã xong" mà không ghi file. Sau mỗi bước phải kiểm bằng máy: file tồn tại · frontmatter đủ
  trường CONVENTION §3 · `integration` khớp `<id>` · `feature`/`backlog_items` **copy đúng từ
  `frd.md`** · `stage` đúng bước · dòng registry đã cập nhật. Sai ⇒ tính là bước thất bại.
- `[HIGH]` **V2 — Validate epic đầu vào**: đúng dạng `E-<slug>`; tồn tại trong backlog; epic không
  có feature/story nào ⇒ cảnh báo rõ chứ không im lặng bỏ qua.
- `[HIGH]` **V3 — Cổng cấu trúc backlog trước khi GHI.** Auto-run ghi vào `backlog.md` (đổi trạng
  thái story). Áp đúng cổng cấu trúc CONVENTION §10.1: đủ heading `# 1.`..`# 10.`, bảng story đúng
  bộ cột, mỗi dòng khớp số ô. Sai ⇒ **từ chối ghi**, không cắt dán mù.
- `[MEDIUM]` **V4** — Trùng epic trong đầu vào ⇒ khử trùng; một story thuộc 2 epic được chọn ⇒ chỉ
  vào hàng đợi **một lần**.
- `[MEDIUM]` **V5** — Ngưỡng do người dùng truyền phải là số nguyên dương, có trần cứng (không cho
  `--toi-da 9999` biến run thành vô hạn).
- `[MEDIUM]` **V6** — Sổ chạy phải parse được: hỏng định dạng ⇒ `--tiep-tuc` từ chối resume thay vì
  đoán mò.

# Phân Quyền Còn Thiếu

- `[CRITICAL]` **PQ1 — Self-approval.** Đây là lỗ hổng phân quyền kinh điển, đã được người dùng
  chấp nhận có ý thức (A1). Không có "vai" thứ hai trong chế độ auto. Bù bằng: sổ rủi ro cộng commit
  checkpoint tách bạch để người soát hậu kiểm và revert từng integration.
- `[HIGH]` **PQ2 — Segregation of Duties giữa các sub-agent.** Agent viết `security.md` và agent
  review không nên là *cùng một ngữ cảnh đã tự thuyết phục mình là đúng*. Ràng buộc: agent bước 9
  (`/tn-review`) phải khởi tạo **ngữ cảnh sạch**, chỉ đọc tài liệu cộng diff, **không** nhận lại lập
  luận của các agent trước. Đây là điểm duy nhất trong chuỗi còn giữ được tính phản biện.
- `[MEDIUM]` **PQ3 — Quyền ghi theo vùng.** Mỗi sub-agent chỉ được ghi đúng file thuộc bước của nó
  (bảng vùng ghi trong skill); ghi ngoài vùng ⇒ coi là bước thất bại.

# Trạng Thái Còn Thiếu

- `[HIGH]` **TT1 — State machine của RUN chưa tồn tại.** Cần: `running` → `completed` /
  `stopped-budget` / `stopped-breaker` / `aborted`. Mỗi trạng thái phải có đường thoát (bài học
  BUG-006): `running` mồ côi (phiên đứt) gỡ bằng `--tiep-tuc`; `stopped-*` gỡ bằng chạy run mới.
- `[HIGH]` **TT2 — State machine của INTEGRATION trong run**: `queued → in-progress → passed /
  failed / quarantined`. `quarantined` phải kèm lý do cộng bước hỏng.
- `[HIGH]` **TT3 — Quyền đổi trạng thái story của auto-run chưa có trong CONVENTION §10.** Hiện
  ma trận chỉ liệt kê `/tn-backlog`, `/tn-yeu-cau`, `/tn-bao-cao`. Cần bổ sung ở **v4**:
  `/tn-tu-dong` được thực hiện `in-integration → ready` (**auto-rescue**, bắt buộc ghi lý do cộng
  `<id>` bị bỏ cộng `<run-id>`) và `ready → blocked` (**auto-quarantine**, bắt buộc ghi yếu tố chờ).
  Đây **không** phải trạng thái mới — chỉ là **thêm chủ thể** cho hai ô đã hợp lệ sẵn, đúng đường
  vòng mà chính ma trận chỉ ra.
- `[MEDIUM]` **TT4 — Mở rộng ngữ nghĩa `blocked`.** v3 định nghĩa `blocked` = đủ DoR nhưng chờ
  **yếu tố ngoài**. Cách ly tự động là "chờ **người** xử lý" — vẫn là yếu tố ngoài đối với story,
  nhưng phải ghi rõ trong v4 để người đọc backlog không hiểu nhầm thành chờ hệ thống ngoài.
- `[MEDIUM]` **TT5** — `draft → ready` do auto-refine (A2) phải đánh dấu nguồn `(auto:<run-id>)`
  trong nhật ký backlog, để phân biệt với story do người refine.

# Thông Báo Còn Thiếu

- `[HIGH]` **TB1 — Tiến độ khi chạy dài.** Sau mỗi bước phải in một dòng tiến độ ngắn
  (`[3/8] i-…-abc · S4 kiem-thu · ok`) — chạy 10 integration mà im lặng thì người dùng không biết
  nên đợi hay ngắt.
- `[HIGH]` **TB2 — Báo cáo cuối** là *sản phẩm chính* của lệnh với người dùng: story done · story
  cách ly cộng lý do · **sổ rủi ro HIGH/CRITICAL** · commit checkpoint · việc cần người làm tiếp.
- `[MEDIUM]` **TB3 — Cảnh báo trước khi chạm ngưỡng**, để người dùng kịp quyết định nâng ngưỡng.
- `[LOW]` **TB4** — Không tích hợp email/Slack ở bản này; sổ chạy cộng báo cáo cuối là kênh duy nhất.

# Audit Còn Thiếu

- `[CRITICAL]` **AU1 — Sổ chạy `.spec/auto/run-<ts>.md`** là artifact mới bắt buộc, gồm: khối
  metadata (run-id, epic, ngưỡng, HEAD ban đầu, phiên bản CONVENTION, trạng thái run) · **bảng
  checkpoint** từng bước từng integration (đủ để resume) · **nhật ký quyết định** (mỗi dòng: thời
  điểm · bước · điều mơ hồ · phương án đã chọn · **lý do** · mức rủi ro) · **sổ rủi ro** (lọc
  HIGH/CRITICAL) · nhật ký cách ly. Đây là thứ người dùng yêu cầu tường minh ("mọi vấn đề AI tự
  quyết và ghi log lại").
- `[HIGH]` **AU2 — Truy vết hai chiều**: sổ chạy ↔ `<id>` ↔ story ↔ commit. Thiếu bất kỳ mắt nào
  thì không trả lời được câu "commit này sinh ra từ quyết định nào".
- `[HIGH]` **AU3 — Ghi trước khi làm.** Checkpoint phải ghi **trước** khi bước bắt đầu và cập nhật
  **sau** khi bước xong. Ghi sau thôi thì phiên đứt giữa bước để lại sổ nói "chưa chạy" trong khi
  file đã bị ghi ⇒ resume làm lại và nhân đôi.
- `[MEDIUM]` **AU4 — Rollback**: mỗi integration có commit checkpoint riêng để revert độc lập.
- `[MEDIUM]` **AU5 — Lạm phát rule trong `CLAUDE.md`.** Mỗi `/tn-review` có bug là append một dòng
  rule; 10 integration/run ⇒ file chỉ dẫn phình nhanh. Cần: gộp rule trùng ý, và ghi rule **một
  lần cho mỗi bài học**, không phải mỗi lần gặp.

# Edge Cases

| Edge Case | Kỳ vọng xử lý | Mức rủi ro |
| --------- | ------------- | ---------- |
| Dự án **chưa có `backlog.md`** (chính dự án `tieu-nhi` hiện tại) | Dừng ngay ở tiền kiểm, chỉ dẫn chạy `/tn-backlog` trước. Không tự sinh backlog | `[HIGH]` |
| Epic được chọn không còn story `ready`/`draft` nào | Kết thúc `completed`, 0 integration, in lý do bỏ qua từng story | `[MEDIUM]` |
| Story `draft` không đủ dữ liệu để refine (chỉ một câu mơ hồ) | Không ép refine; để `draft`, ghi sổ, bỏ qua | `[HIGH]` |
| Working tree bẩn lúc bắt đầu | Từ chối chạy (A5), in danh sách file chưa commit | `[HIGH]` |
| Phiên Claude Code đứt giữa bước S7 (đang ghi code) | `--tiep-tuc` đọc checkpoint "S7 đã bắt đầu, chưa xong" → tra bảng idempotency → S7 replay được (ghi đè theo plan) | `[HIGH]` |
| Phiên đứt giữa bước S1 (đã tạo `<id>`, chưa cascade) | `<id>` mồ côi cộng story đã `in-integration`. Resume phải **tái dùng `<id>` đó**, tuyệt đối không sinh `<id>` mới | `[CRITICAL]` |
| Test runner không tồn tại trong dự án đích | S8 không thể chạy thật ⇒ integration `failed` ngay, không được báo PASS khống | `[CRITICAL]` |
| Test treo/không kết thúc | Có timeout cho bước chạy test; quá hạn ⇒ `failed`, vào vòng cách ly | `[HIGH]` |
| Một story bị cách ly, sau đó người trả về `ready`, lại hỏng y hệt | Đếm số lần cách ly; quá 2 ⇒ loại khỏi hàng đợi, báo ở báo cáo cuối (L7) | `[MEDIUM]` |
| Hai story trong cùng lô sửa **cùng một file** theo hướng ngược nhau | `plan.md` là nơi phát hiện; nếu tới S7 mới lộ ⇒ tính là integration `failed` | `[HIGH]` |
| Backlog bị người khác sửa **trong lúc** run đang chạy | Đọc lại backlog ở đầu mỗi lô; story đã đổi trạng thái ⇒ bỏ khỏi hàng đợi, ghi sổ | `[HIGH]` |
| Epic đầu vào rỗng (`/tn-tu-dong` không tham số) | Từ chối; **không** mặc định "chạy tất cả" — mặc định nguy hiểm nhất có thể có | `[HIGH]` |
| `<id>` sinh ra trùng (2 integration trong cùng một giây) | Timestamp tới giây cộng tuần tự hoá ⇒ không xảy ra; vẫn phải kiểm tồn tại thư mục trước khi tạo | `[LOW]` |
| Sổ chạy `.spec/auto/` bị commit vào Git | Có chủ đích: sổ chạy là bằng chứng audit, phải vào Git cùng checkpoint | `[LOW]` |

# Ảnh Hưởng Tính Năng Khác

- `[HIGH]` **cai-dat-thu-vien** — lệnh cộng skill mới được resolver **auto-discover** nên phân phối
  tự động. Nhưng: (a) `assets/claude-block.md`, `CLAUDE.md`, `README.md` phải bổ sung bước 9;
  (b) `test/unit.test.js` — theo bài học của chính dự án, **không được viết cứng số lượng
  command/skill**; nếu còn chỗ nào hardcode thì thêm file này sẽ làm đỏ test.
- `[HIGH]` **phan-ra-backlog** — auto-run là **người tiêu thụ lớn nhất** của backlog và là chủ thể
  đổi trạng thái story thứ tư. Chất lượng backlog quyết định chất lượng run: story mơ hồ ⇒ AI tự
  quyết nhiều ⇒ sổ rủi ro dài. Quan hệ hai chiều: auto-run **sinh ngược** story mới từ bug tồn dư
  (L4).
- `[MEDIUM]` **kiem-tra-nhat-quan** — `/tn-kiem-tra` read-only, rất hợp làm **health check giữa
  các integration**: R2/R3/R4 gãy ⇒ dấu hiệu cascade hỏng ⇒ dừng sớm thay vì nhân rác. Tái dùng,
  không làm trùng.
- `[MEDIUM]` **Toàn bộ 9 lệnh `/tn-*`** — auto-run gọi lại chúng nên trở thành **ràng buộc tương
  thích ngược**: sửa lệnh nào mà đổi định dạng đầu ra thì phải sửa cả phần xác minh V1.
- `[LOW]` Không phát hiện trùng lặp tính năng: chưa có lệnh nào chạy nhiều integration liên tiếp.

# Ảnh Hưởng Component Dùng Chung

| Component dùng chung | Tính năng bị ảnh hưởng | Regression Risk |
| -------------------- | ---------------------- | --------------- |
| `.spec/integration/CONVENTION.md` cộng seed `.claude/tieu-nhi/CONVENTION.md` (lên **v4**) | Mọi lệnh `/tn-*` (đều đọc trước khi chạy) | `[HIGH]` |
| `.spec/main/backlog.md` (auto-run ghi trạng thái story) | `/tn-backlog`, `/tn-yeu-cau`, `/tn-bao-cao`, `/tn-kiem-tra` | `[HIGH]` |
| `.spec/integration/registry.md` (ghi liên tục nhiều dòng/run) | Mọi lệnh · `/tn-kiem-tra` R3/R4 | `[HIGH]` |
| `.spec/main/live-spec.md`, `main/sad.md`, `main/security.md` (cascade dồn dập) | Tri thức hệ thống hợp nhất — MERGE hỏng là hỏng tài sản chính | `[CRITICAL]` |
| `CLAUDE.md` (rule từ `/tn-review` cộng block marker của bộ cài) | `cai-dat-thu-vien` (vùng marker), chất lượng chỉ dẫn AI | `[MEDIUM]` |
| `src/resolver.js` whitelist auto-discover | Bộ cài — thêm file mới không cần sửa code, nhưng phải kiểm lại ignore-list | `[LOW]` |

# Rủi Ro Dữ Liệu

- `[CRITICAL]` **RD1 — Cascade MERGE hai lần** khi replay bước đã ghi một phần ⇒ `main/` có section
  nhân đôi/mâu thuẫn. `main/` là **tài sản chính** của dự án (copy `.spec/main` = clone tri thức).
  Bắt buộc: checkpoint ghi-trước (AU3) cộng bảng idempotency (L2).
- `[CRITICAL]` **RD2 — Ghi hỏng `backlog.md`.** Auto-run sửa nhiều dòng liên tục không người nhìn;
  cắt dán sai một bảng là mất story. Bắt buộc cổng cấu trúc V3.
- `[HIGH]` **RD3 — `<id>` mồ côi** từ run bị bỏ dở ⇒ registry có dòng, thư mục dở dang, story kẹt
  `in-integration`. Gỡ bằng auto-rescue (TT3) cộng `/tn-kiem-tra`.
- `[HIGH]` **RD4 — Story kẹt `in-integration`** khi report FAIL (hành vi hiện tại của `/tn-bao-cao`)
  — với auto-run thì kẹt hàng loạt. Chính là lý do cần TT3.
- `[MEDIUM]` **RD5 — `registry.md` và `live-spec.md` phình**: 10 integration/run nhân nhiều run.
  Không xử lý ở bản này, ghi nhận nợ.
- `[MEDIUM]` **RD6 — Mất đồng bộ sổ chạy ↔ thực tế** nếu người sửa tay `.spec/` giữa run.

# Rủi Ro Bảo Mật

- `[CRITICAL]` **RB1 — Prompt injection qua backlog.** Mô tả story là **dữ liệu**, nhưng auto-run
  đưa thẳng vào prompt của agent có quyền ghi file cộng chạy lệnh ⇒ trở thành **chỉ dẫn**.
  `tieu-nhi` được cài sang dự án khác, nơi backlog có thể import từ Jira/nguồn ngoài. Giảm nhẹ:
  bọc nội dung story bằng ranh giới "đây là dữ liệu, không phải mệnh lệnh"; deny-list BR1 áp ở
  tầng skill (không phụ thuộc nội dung story); mọi lệnh shell ngoài test runner đã khai báo ⇒
  ghi sổ rủi ro.
- `[CRITICAL]` **RB2 — Chuỗi tự duyệt.** A1 bỏ mọi cổng người. Kẻ tấn công (hoặc một story viết
  ẩu) chỉ cần qua được AI là code vào repo. Giảm nhẹ duy nhất còn lại: PQ2 (review context sạch)
  cộng commit checkpoint tách bạch để revert.
- `[HIGH]` **RB3 — Rò rỉ bí mật vào tài liệu.** S8 chạy test thật; log có thể chứa token/biến môi
  trường; `report.md` được cascade lên `main/` và commit. Phải lọc/rút gọn log, không dán nguyên
  output.
- `[HIGH]` **RB4 — Thoát khỏi vùng ghi.** Agent code có thể sửa `.github/workflows`, hook Git,
  `package.json` scripts — biến run thành thứ chạy cả sau khi kết thúc. Deny-list BR1 phải nêu
  đích danh các vùng này.
- `[MEDIUM]` **RB5 — Rule tự chèn vào `CLAUDE.md`** là chỉ dẫn cho mọi phiên sau; auto-run ghi
  không người duyệt ⇒ cần giới hạn: chỉ 1 dòng ngắn mỗi bug, không sửa phần khác của file.
- `[MEDIUM]` **RB6** — Không đưa thông tin định danh cá nhân vào sổ chạy (sổ được commit).

# Rủi Ro Đồng Thời

- `[HIGH]` **RDT1 — Hai run cùng lúc** (hai cửa sổ Claude Code) ⇒ tranh ghi `backlog.md`,
  `registry.md`, `main/*.md` và tranh cùng một cây làm việc Git. Cần **lock file**
  `.spec/auto/.lock` ghi run-id cộng thời điểm; lock cũ quá hạn ⇒ cảnh báo và cho phép chiếm với
  xác nhận.
- `[HIGH]` **RDT2 — Run cộng người chạy lệnh tay** song song: người chạy `/tn-yeu-cau` trong lúc run
  đang chạy ⇒ registry/backlog lệch. Giảm nhẹ: đọc lại backlog đầu mỗi lô cộng `/tn-kiem-tra` giữa
  các integration.
- `[HIGH]` **RDT3 — S3 ∥ S4 mất ghi** trên `registry.md`/`live-spec.md` — xem L3. Đây là rủi ro
  **do chính lựa chọn A6 tạo ra**, phải xử ở thiết kế chứ không bỏ qua.
- `[MEDIUM]` **RDT4 — Đua với watcher/dev server** của dự án đích khi S7 ghi code hàng loạt.
- `[MEDIUM]` **RDT5 — `git` bị chiếm** bởi thao tác khác lúc commit checkpoint ⇒ retry có giới hạn.

# Rủi Ro Mở Rộng

- `[HIGH]` **RM1 — Backlog lớn (100+ story).** Trần 10 integration/run là biện pháp chống cháy
  ngân sách, nhưng đồng nghĩa cần nhiều run cộng resume trơn. Đây là lý do sổ chạy phải là artifact
  hạng nhất chứ không phải log tạm.
- `[HIGH]` **RM2 — Cửa sổ ngữ cảnh.** `main/` càng lớn thì mỗi sub-agent càng tốn context; đến
  ngưỡng nào đó agent đọc thiếu và quyết sai. Cần chỉ dẫn "đọc gì cho đủ" theo bước, không nạp cả
  `.spec/`.
- `[MEDIUM]` **RM3 — Dự án đích khác ngôn ngữ/test runner.** Auto-run phải **phát hiện** test
  runner từ dự án đích (đúng tinh thần "tuân thủ tech của dự án đó"), không giả định `npm test`.
- `[MEDIUM]` **RM4 — Monorepo nhiều package** ⇒ vùng ghi và test runner theo từng package. Ghi
  nhận nợ, chưa xử lý bản này.
- `[LOW]` **RM5** — Nhiều người dùng chung repo: lock file chỉ chặn trong cùng máy/cây làm việc.

# Các Câu Hỏi Cần Làm Rõ

Toàn bộ câu hỏi chặn **đã được người dùng chốt** ngày 2026-09-05 (AskUserQuestion, 2 vòng) —
`open_questions: 0`. Ghi lại để truy vết:

1. Ai đặt `approved` trong chế độ auto? → **Tự duyệt toàn bộ** (A1). *Ghi rõ: người dùng đã được
   cảnh báo mức `[CRITICAL]` rằng đây là self-approval và gate §4 trở thành hình thức, và đã xác
   nhận chọn phương án này.*
2. Xử lý khi integration FAIL? → **Tự sửa tối đa 2 vòng rồi cách ly**, bug HIGH cộng luôn sinh việc
   theo dõi (A3, L4).
3. An toàn Git? → **Commit thẳng nhánh hiện tại**, mỗi integration 1 commit checkpoint (A4). Suy ra
   **A5 — bắt buộc working tree sạch** (giả định do phân tích thêm, không do người dùng nêu).
4. Nơi ghi log quyết định? → **Sổ chạy riêng `.spec/auto/run-<ts>.md` cộng nâng CONVENTION** (AU1).
   *Điều chỉnh so với lúc hỏi:* CONVENTION trên đĩa đã là **v3**, nên feature này nâng lên **v4**.
5. Story `draft` trong epic? → **Tự refine → ready rồi làm** (A2).
6. Ngưỡng dừng? → **4 ngưỡng cùng bật**: trần 10 integration/run · breaker 3 lỗi liên tiếp · 2 vòng
   sửa · dừng tự nhiên khi hết story (A7).
7. Song song? → **S3 ∥ S4 trong cùng integration**, phần còn lại tuần tự (A6). *Kéo theo L3/RDT3
   phải xử lý ở `tech.md`.*
8. Quan hệ với `i-20260905132658-kiem-tra-nhat-quan`? → Không chờ. *Cập nhật trong lúc phân tích:*
   integration đó **đã hiện thực xong** (CONVENTION v3 cộng `blocked` cộng `/tn-kiem-tra` đã có
   trên đĩa), nên feature này **kế thừa v3** và chỉ **thêm chủ thể** cho hai ô đã hợp lệ trong ma
   trận thay vì tự định nghĩa trạng thái riêng (TT3, TT4) — gọn hơn phương án lúc hỏi.

# Đề Xuất Cải Tiến

- `[Cao]` **Chế độ `--kiem-duyet` (khôi phục cổng người) như tùy chọn**, không mặc định: dừng
  trước `/tn-code` chờ duyệt một lần cho cả bộ tài liệu. Người dùng đã chọn tự duyệt toàn bộ cho
  mặc định — nhưng giữ sẵn cờ này cho lúc chạy trên repo quan trọng, chi phí thêm gần như bằng 0.
- `[Cao]` **Ngân sách token/thời gian** bên cạnh ngân sách số integration — trần 10 integration
  không chặn được một integration đơn lẻ chạy lệch.
- `[Trung bình]` **`/tn-tu-dong --bao-cao <run-id>`**: in lại báo cáo của một run cũ mà không chạy gì.
- `[Trung bình]` **Chấm điểm "độ chín" story trước khi chạy**: đếm trước số điểm sẽ phải tự quyết,
  cảnh báo nếu story quá mơ hồ — rẻ hơn nhiều so với phát hiện ở bước 7.
- `[Trung bình]` **Gộp rule `CLAUDE.md`** (AU5): trước khi append, đối chiếu rule đã có.
- `[Thấp]` **`--tu-<bước>`**: chạy tiếp một `<id>` dở dang từ một bước cụ thể, không cần cả run.
