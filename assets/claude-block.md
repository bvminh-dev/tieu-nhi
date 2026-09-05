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

_(chưa có rule)_
