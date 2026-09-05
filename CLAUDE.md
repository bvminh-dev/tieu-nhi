## Pipeline tài liệu-trước (documentation-first)

Dự án theo quy trình **tài liệu là tài sản chính, code là bước cuối**. Mọi tài liệu nằm trong
`.spec/`. Mỗi yêu cầu/thay đổi = 1 "integration" `<id>` = `i-<yyyyMMddHHmmss>-<slug>` (delta, bất biến sau khi approved);
`.spec/main/` là trạng thái hợp nhất hiện hành — **copy `.spec/main/` là clone được tri thức hệ thống**.

**Luật sắt:**
- **MỌI thay đổi đều phải đi qua pipeline `/tn-*`** — kể cả khi người dùng nói "làm đi", "làm luôn", "gấp". Câu đó là chấp thuận **nội dung**, KHÔNG phải miễn trừ **quy trình**. Chưa có `<id>` thì tạo `<id>` và bắt đầu từ `/tn-yeu-cau`; không code trước rồi tài liệu hóa sau.
- Mỗi tính năng phải có đủ: `frd.md` · `tech.md` · `security.md` · `test.md` · `plan.md` · `report.md` · `live-spec.md`.
- **KHÔNG code khi còn open question** — `/tn-code` có gate cứng, chặn nếu bất kỳ doc nào chưa `approved` hoặc còn `open_questions > 0`.
- Quy ước đầy đủ (cấu trúc, frontmatter, gate, cascade, live-spec, locators, registry) ở `.spec/integration/CONVENTION.md` — mọi lệnh phải đọc trước khi chạy.

**Pipeline (lệnh từng bước, prefix `tn-`):**

| Bước | Lệnh | Skill | Đầu ra |
|------|------|-------|--------|
| 0 (brownfield) | `/tn-khoi-tao` | `khoi-tao-tai-lieu` | `.spec/main/` as-built + baseline i-000 |
| 0.5 (tùy chọn) | `/tn-backlog` | `phan-ra-backlog` | `backlog.md` — cây **Epic → Feature → Story** + ưu tiên |
| 1 | `/tn-yeu-cau` | `phan-tich-nghiep-vu` | `frd.md` (hỏi làm rõ trước khi chốt) |
| 2 | `/tn-thiet-ke` | `thiet-ke-he-thong` | `tech.md` → `sad.md` |
| 3 | `/tn-bao-mat` | `bao-mat-he-thong` | `security.md` |
| 4 | `/tn-kiem-thu` | `kiem-thu-phan-mem` | `test.md` (test design: condition/scenario/case + E2E Locators, mô tả bằng lời) |
| 4b | `/tn-sinh-test` | `sinh-test-cases` | phân tầng **Unit/Functional/E2E** + ma trận truy vết (append vào `test.md`) |
| 5 | `/tn-ke-hoach` | (tổng hợp) | `plan.md` (task + phụ thuộc + tiêu chí Done) |
| 6 | `/tn-code` | (hiện thực) | code + back-prop locator |
| 7 | `/tn-bao-cao` | `chay-kiem-thu` | `report.md` (chạy thật, expected vs actual) |
| 8 | `/tn-review` | `review-code` | review; bug → `bugfix.md` + rule (mục dưới) → sửa sau |
| 9 (tùy chọn) | `/tn-tu-dong` | `chay-tu-dong` | **chạy tự động**: Epic → Story → integration theo vòng lặp, mỗi bước 1 sub-agent, tự quyết + sổ chạy `.spec/auto/` |
| — (tùy chọn) | `/tn-kiem-tra` | (không) | báo cáo lệch backlog ↔ `main/feature/` ↔ `registry.md` — **read-only**, không phải gate |

Test case mô tả **bằng lời** (Bước/Dữ liệu vào/Kết quả mong đợi); e2e dùng `data-testid`, **không sinh code Playwright/Cypress**. Bước 4 thiết kế test (condition/scenario/case + Locators); bước 4b phân rã thành **3 tầng test pyramid** (Unit nhiều → Functional vừa → E2E ít) kèm ma trận truy vết về FRD (chỉ chạy khi `test.md` đã `approved`).

`<id>` = ID integration dạng `i-<yyyyMMddHHmmss>-<slug>` (timestamp tới giây ⇒ duy nhất kể cả khi làm song song nhiều branch); chi tiết ở `.spec/integration/CONVENTION.md` mục 8.

**Backlog (bước 0.5, tùy chọn):** `/tn-backlog` phân rã dự án thành **Epic** (`E-<slug>`, đo bằng KPI) → **Feature** (`F-<slug>`, trùng thư mục `main/feature/<slug>/`) → **Story** (`S-<yyyyMMddHHmmss>-<slug-story>` — cùng cơ chế `<id>`, tránh trùng khi làm song song; có tiêu chí chấp nhận pass/fail). Epic/Feature là đơn vị **tổ chức**; **Story là đơn vị chọn vào integration**: `/tn-yeu-cau --stories S-<ts>-<slug>,...`. Mặc định 1 integration = **1 feature + 3–8 story** của feature đó (gộp khi chung thiết kế + chung rủi ro bảo mật + chung bộ test). **KHÔNG có tầng Task** trong backlog — task là đầu ra duy nhất của `plan.md`. Story phải đủ **Definition of Ready** mới được chọn; chi tiết ở CONVENTION mục 10. Story đủ DoR nhưng **bị chặn bởi yếu tố ngoài** mang trạng thái `blocked — <yếu tố chờ>` (khác hẳn `draft` = chưa đủ DoR) và bị `/tn-yeu-cau --stories` **từ chối**. Backlog dài thì `/tn-backlog --archive` chuyển story `done`/`dropped` sang `main/backlog-archive.md`, để lại **tombstone 1 dòng** — thủ công, không bao giờ tự động.

**Chạy tự động (bước 9, tùy chọn):** `/tn-tu-dong <E-slug>,...` nhận danh sách **Epic**, tự lấy story `ready` (story `draft` có thể được auto-refine theo ràng buộc hẹp ở CONVENTION mục 10), tự gom lô **1 feature + 3–8 story**, rồi chạy trọn 9 bước cho từng lô — **mỗi bước một sub-agent** — cho tới khi hết story hoặc chạm ngưỡng. Mô hình **Orchestrator–Worker + write-ahead log**: agent chính chỉ điều phối/xác minh/ghi sổ; mọi trạng thái cần sống sót nằm ở **sổ chạy** `.spec/auto/run-<ts>.md` (append-only) để `--tiep-tuc` được sau khi đứt phiên. Có ngân sách, circuit breaker, vòng tự sửa, và **cách ly** story hỏng bằng đường vòng `in-integration → ready → blocked` (tiền tố `auto-quarantine:`). ⚠️ **Chế độ mặc định là tự duyệt**: sub-agent tự đặt `approved` cho tài liệu chính nó viết ⇒ gate "không code khi còn open question" **trở thành hình thức** — đây là lựa chọn có chủ đích, bù lại bằng **sổ rủi ro** công bố ở báo cáo cuối; cờ `--kiem-duyet` khôi phục cổng người. Auto-run **không bao giờ** push, publish, deploy, tự nâng cấp quy ước, hay `--archive`. Chi tiết ở CONVENTION mục 13.

**Kiểm nhất quán (tùy chọn):** `/tn-kiem-tra` soi backlog ↔ `main/feature/` ↔ `registry.md` ↔ `feature-index.md` theo 8 luật, in bảng lệch kèm lệnh khắc phục. **READ-ONLY tuyệt đối** — không ghi file nào, **không** phải gate. Nó phủ *lệch liên kết*, không phủ *lệch nội dung*.

**Quy ước là một nguồn duy nhất:** nội dung `CONVENTION.md` được phát hành qua seed `.claude/tieu-nhi/CONVENTION.md`; lệnh bootstrap so **dòng phiên bản** của bản thể hiện `.spec/integration/CONVENTION.md` với seed — seed mới hơn thì **DỪNG + in diff**, chỉ áp dụng khi chạy lại với `--nang-cap-quy-uoc` (có backup bản cũ trước). Không lệnh nào được nhúng lại nguyên văn CONVENTION.

## Rules / Bài học kinh nghiệm

> `/tn-review` append vào đây mỗi khi phát hiện bug — 1 dòng rule rút kinh nghiệm để lần sau không lặp lại (kèm `(<id>)`).

- Khi quét thư mục để copy/phân phối file, LUÔN có ignore-list (`.DS_Store`, `Thumbs.db`, artifact runtime như `.tieu-nhi.json`/`.tieu-nhi-backup`) — đừng giả định thư mục nguồn "sạch", nhất là trên macOS và khi self-hosting (i-001).
- **MỌI thay đổi đều phải đi qua pipeline `/tn-*`, không có ngoại lệ.** Người dùng nói "làm đi", "ok làm luôn", "gấp lắm" **KHÔNG** phải là giấy phép bỏ qua bước — đó là chấp thuận *nội dung*, không phải miễn trừ *quy trình*. Thấy yêu cầu chưa có `<id>` thì tạo `<id>` và chạy từ `/tn-yeu-cau`, rồi mới code (i-20260905125211-phan-ra-backlog).
- Khi một hằng số/số lượng phụ thuộc nội dung thư mục (số command, số skill, số file), **đừng viết cứng vào tài liệu** — hãy diễn đạt theo cách không phụ thuộc con số và để code auto-discover là nguồn sự thật; số viết cứng sẽ lệch ngay lần bổ sung kế tiếp (i-20260905125211-phan-ra-backlog).
- Khi một nội dung bị **nhân bản** ở nhiều nơi (vd `CONVENTION.md` nhúng trong nhiều lệnh), phải có **test tự động đối chiếu** với bản chuẩn ngay khi tạo bản sao thứ hai — không dựa vào việc "nhớ sửa cả hai" (i-20260905125211-phan-ra-backlog).
- Định danh mới (story, entity, mã bất kỳ) phải dùng **đúng cơ chế đã có trong CONVENTION** — timestamp tới giây + slug, **KHÔNG số thứ tự tăng dần**; số thứ tự sẽ trùng khi hai branch cùng thêm (BUG-002, i-20260905125211-phan-ra-backlog).
- Hợp đồng dùng chung (CONVENTION, schema, config chuẩn) phải có **số phiên bản + đường di trú** ngay từ khi tạo; bootstrap kiểu "nếu chưa có thì tạo" khiến dự án đã cài bản cũ **không bao giờ** nhận bản mới (BUG-003, i-20260905125211-phan-ra-backlog).
- Hướng dẫn khôi phục sự cố phải **viện dẫn đúng ô trong bảng idempotency**, không suy luận chung — hướng dẫn "cứ chạy lại" cho một lệnh KHÔNG idempotent làm hỏng thêm (BUG-004, i-20260905125211-phan-ra-backlog).
- Thêm một trường liên kết giữa các bước (vd `backlog_items`) thì phải **đi thử toàn tuyến từ nơi ghi tới nơi đọc** — ghi ở `frd.md` mà bước 7 đọc ở `report.md` thì mạch đứt im lặng (BUG-005, i-20260905125211-phan-ra-backlog).
- Mọi state machine phải có **đường thoát cho luồng đứt giữa chừng**; ô "cấm" chỉ được điền sau khi trả lời "nếu hỏng giữa chừng thì ai gỡ?" (BUG-006, i-20260905125211-phan-ra-backlog).
- Test phải kiểm **thuộc tính cần bảo đảm**, không kiểm hình dạng dữ liệu hiện tại; và **không được suy ra phạm vi kiểm từ chính dữ liệu đang bị kiểm** (BUG-007/008, i-20260905125211-phan-ra-backlog).
- Khi rút ra một rule mới, phải **rà lại toàn bộ thay đổi trong chính integration đó** xem có chỗ nào vừa vi phạm (BUG-009, i-20260905125211-phan-ra-backlog).
- Thêm một **nguồn dữ liệu mới** (file, bảng, trạng thái) ⇒ phải liệt kê và cập nhật **MỌI nơi ĐỌC** nó, không dừng ở nơi vừa sinh ra nó. Nhận diện đúng rủi ro ở một chỗ KHÔNG đồng nghĩa đã xử lý ở mọi chỗ — đã viết hẳn "phải nạp archive kẻo báo lệch giả" cho `/tn-kiem-tra` rồi vẫn quên áp cho `/tn-backlog` và `/tn-yeu-cau` (i-20260905132658-kiem-tra-nhat-quan).
- Luật đặt ở tài liệu chung (CONVENTION) là **cần nhưng chưa đủ**: chỉ dẫn của từng lệnh phải **nhắc lại luật tại đúng điểm thi hành**, nếu không lúc chạy sẽ bị bỏ qua (i-20260905132658-kiem-tra-nhat-quan).
- Thêm một **chế độ chạy nhánh** (cờ `--x`) vào lệnh đã có ⇒ mô tả bằng **danh sách khẳng định các mục nó đi qua**, không mô tả bằng phủ định ("bỏ qua phần…") — phủ định để ngỏ việc ghi nhật ký/đồng bộ có chạy hay không (i-20260905132658-kiem-tra-nhat-quan).
- Bản **thi hành** (CONVENTION + file lệnh) là nguồn sự thật của luật; tài liệu khác **tóm tắt và trỏ tới**, KHÔNG phát biểu lại đầy đủ — phát biểu lại là tạo bản sao thứ hai của cùng một luật (i-20260905132658-kiem-tra-nhat-quan).
- Hai file được tuyên bố "khớp nguyên văn" ⇒ chuẩn hoá **line-ending tại nguồn ghi**, đừng chỉ chuẩn hoá ở chỗ so sánh; test xanh nhưng lệch byte sẽ phá mọi cơ chế checksum/chữ ký về sau (i-20260905132658-kiem-tra-nhat-quan).
- Mọi I/O trong `src/` phải kết thúc bằng `CliError` — kiểm sự tồn tại bằng danh sách trong bộ nhớ rồi hành động trên đĩa là TOCTOU, lỗi thô sẽ lọt tới người dùng kèm stack trace thay vì thông báo có exit code chuẩn (i-20260905132658-kiem-tra-nhat-quan).
- Khi bỏ một cơ chế nhân bản, **đổi test sang chặn tái xuất hiện** — test cũ đếm bản sao sẽ đếm được 0 và **tự PASS rỗng**, lưới an toàn tắt trong khi bảng test vẫn xanh (i-20260905132658-kiem-tra-nhat-quan).
- **Test chưa kiểm ngược là test chưa đáng tin.** Cố ý làm hỏng ⇒ phải đỏ, rồi mới khôi phục. Một test trông như tautology vẫn có thể là hàng rào thật — chỉ kiểm ngược mới phân biệt được (i-20260905132658-kiem-tra-nhat-quan).
- Nhánh **chỉ-đọc** (`--dry-run`, `--thu-kho`, lệnh xem báo cáo) phải được đặc tả là **nhánh rẽ TRƯỚC mọi thao tác ghi**, không bao giờ là "chạy như luồng thường rồi dọn dẹp sau" — dọn dẹp vẫn là **đã ghi**, và đứt phiên giữa chừng để lại rác đúng bằng cờ mà người dùng bật lên *để cho an toàn* (BUG-001, i-20260905133554-chay-tu-dong).
- Một luật xuất hiện ở **hai file** (lệnh + skill, README + doc) thì một bên phải **TRỎ** sang bên kia, tuyệt đối không **phát biểu lại bằng lời khác** — hai câu văn ngắn không ai coi là "nhân bản", nhưng chúng vẫn lệch nhau và tạo hai hành vi cho cùng một lệnh (BUG-002, i-20260905133554-chay-tu-dong).
- Rule "không viết cứng số lượng" áp cho **cả danh sách nằm trong một tài liệu**, không chỉ số file trong thư mục: đừng ghi "(đủ N)" vào tiêu đề của chính danh sách đó — một hàng bảng có thể chứa hai mục, và con số sai khiến người đọc tưởng có mục thừa/tùy chọn (BUG-003, i-20260905133554-chay-tu-dong).
