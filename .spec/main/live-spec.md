# Live-spec — main (nhật ký as-built hợp nhất)

## [2026-06-25] /tn-yeu-cau (i-001)
- Tính năng mới `cai-dat-thu-vien`: bộ cài tieu-nhi qua `npx github:bvminh-dev/tieu-nhi`, scaffold `.claude/` + chèn block `CLAUDE.md` (marker idempotent), backup khi đụng file. frd: approved, open_questions=0. Bước kế: /tn-thiet-ke i-001.

## [2026-06-25] /tn-thiet-ke (i-001)
- Kiến trúc `cai-dat-thu-vien`: **CLI scaffolder zero-dependency, no-build** (Node≥18), 7 module (resolve→plan→apply). An toàn: marker idempotent fail-safe + backup timestamp + ghi nguyên tử + whitelist owned + chống path traversal. Manifest `.claude/.tieu-nhi.json`. ADR-001..010. tech: approved, open_questions=0. Đã tạo `sad.md`. Bước kế: /tn-bao-mat i-001.

## [2026-06-25] /tn-bao-mat (i-001)
- Bảo mật `cai-dat-thu-vien`: threat model CLI cục bộ. Trọng yếu: CRITICAL path traversal + CLAUDE.md tampering ngoài marker; HIGH supply-chain RCE (npx) + symlink + instruction injection; MEDIUM command-injection/root/audit. Mitigation: jail realpath + whitelist owned + marker fail-safe + lstat chống symlink + chỉ fs API + không lifecycle script + pin commit SHA + cảnh báo root + manifest. security: approved, oq=0. Đã tạo `main/security.md`. Bước kế: /tn-kiem-thu i-001.

## [2026-06-25] /tn-kiem-thu (i-001)
- Test `cai-dat-thu-vien`: 22 test case mô tả-bằng-lời + Decision Table (xử lý CLAUDE.md theo marker; collision file owned/symlink) + State Transition + Boundary/EP. E2E data-testid KHÔNG áp dụng (CLI không UI) → neo bằng exit code (0/1/2/3) + token stdout + manifest + chuỗi marker. Bug tiềm ẩn: CRITICAL merge ăn nội dung ngoài marker + path traversal/symlink; HIGH idempotency + ghi nguyên tử. test: approved, oq=0. Bước kế: /tn-ke-hoach i-001.

## [2026-06-25] /tn-ke-hoach (i-001)
- Plan `cai-dat-thu-vien`: 14 task (T1–T14), đường găng T1→T4→T5→T6→T10→T12; T4 path-safety chặn mọi I/O. Tiêu chí Done gồm checklist security (jail path, fail-safe marker, no shell/lifecycle, pin SHA) + idempotency + test đồng bộ asset↔CLAUDE.md. plan: approved, oq=0 (không cascade). Bước kế: /tn-code i-001.

## [2026-06-25] /tn-code (i-001)
- Hiện thực `cai-dat-thu-vien`: CLI scaffolder zero-dependency hoàn chỉnh (T1–T14). Cấu trúc `bin/cli.js` + `src/{cli,install,resolver,planner,claudemd,paths,backup,writer,manifest,reporter,errors}.js` + `assets/claude-block.md` + `test/` + `README.md` + `package.json`. An toàn: jail realpath + chống symlink + marker fail-safe + ghi nguyên tử + không shell/lifecycle. `node --test` 25/25 PASS; binary chạy đúng đầu-cuối (idempotent, giữ nội dung user, backup). code: done. Bước kế: /tn-bao-cao i-001.

## [2026-06-25] /tn-bao-cao (i-001)
- Chạy test `cai-dat-thu-vien`: `node --test` 25/25 PASS. 22 TC thiết kế → 20 PASS · 0 FAIL · 2 BLOCKED (TC-19 ngắt-khi-ghi, TC-20 Node<18 — hạn chế runtime, không phải lỗi). Không defect. Đề xuất GO. report: draft. Bước kế: /tn-review i-001.

## [2026-06-25] /tn-review (i-001)
- Review `cai-dat-thu-vien`: phát hiện **BUG-001 [MEDIUM]** — resolver phân phối rác `.DS_Store`/artifact `.tieu-nhi*` (macOS + self-hosting). Đã ghi bugfix.md → rule vào CLAUDE.md → sửa (ignore-list trong walkFiles) → re-verify `npm test` **26/26 PASS**. Không còn bug CRITICAL/HIGH. review=done. **PIPELINE i-001 HOÀN TẤT** (frd→tech→security→test→plan→code→report→review).

## [2026-09-05] /tn-yeu-cau → /tn-bao-cao (i-20260905125211-phan-ra-backlog)
- Thêm **bước 0.5** vào pipeline: skill `phan-ra-backlog` + lệnh `/tn-backlog` → sinh `main/backlog.md` (Epic `E-<slug>` → Feature `F-<slug>` → Story `S-<slug>-<nn>`). **Story là đơn vị chọn vào integration** (`/tn-yeu-cau --stories`); **KHÔNG có tầng Task** (thuộc `plan.md`). Nền: BABOK Functional Decomposition + SAFe + Story/Impact Mapping + INVEST/SPIDR + WBS 100% rule + DDD.
- `CONVENTION.md`: **thêm mục 10** (backlog, DoR, chủ sở hữu trạng thái) + sửa mục 1/2/3/4/5.6/8. Đồng bộ 3 bản nhúng. Nối `/tn-yeu-cau` (nhánh 1a/1b) và `/tn-bao-cao` (đóng story khi PASS). Bước 0.5 **tùy chọn, không chặn** ⇒ tương thích ngược (ADR-012).
- **Đóng nợ kỹ thuật `[HIGH]` có từ i-001:** thêm test tự động đối chiếu 3 bản `CONVENTION` nhúng với bản chuẩn (kiểm ngược: làm lệch ⇒ đỏ). Thêm test chặn `.spec/` lọt vào gói phân phối và test payload bước 0.5.
- Bỏ số liệu viết cứng "9 command + 7 skill" khỏi tài liệu as-built `cai-dat-thu-vien` (auto-discover là nguồn sự thật).
- **Lệch quy trình (ghi nhận trung thực):** nội dung T1–T7 được làm TRƯỚC khi có `<id>`; integration tạo **hồi tố**. Đã thêm **luật sắt** vào block phân phối + 3 rule vào `CLAUDE.md` để chặn tái diễn.
- Test: `npm test` **27 PASS / 2 FAIL / 1 BLOCKED**; 2 FAIL là `EPERM` symlink trên Windows — **đã chứng minh có sẵn trên cây sạch**. Không defect chức năng. Không có locator (không UI).

## [2026-09-05] /tn-review (i-20260905125211-phan-ra-backlog)
- Skill dùng: `review-code` (checklist 28 khía cạnh, 7 mục ⚠️ BẮT BUỘC).
- Việc đã làm: review diff của `<id>` — **12 phát hiện: 4 HIGH · 5 MEDIUM · 3 LOW**, không có CRITICAL. Ghi `bugfix.md` → thêm 7 rule vào `CLAUDE.md` → mới sửa (đúng thứ tự lệnh).
- Bug nặng nhất: **BUG-002** story ID dùng số thứ tự tăng dần ⇒ trùng khi hai branch cùng thêm — **lặp lại đúng bài học đã ghi ở CONVENTION mục 8 từ i-001**; **BUG-005** `backlog_items` chỉ ghi ở `frd.md` mà bước 7 đọc ở doc khác ⇒ story không bao giờ đóng được (đứt mạch chức năng chính); **BUG-003** bootstrap "nếu chưa có" ⇒ dự án cài bản cũ không bao giờ nhận CONVENTION mới; **BUG-004** hướng dẫn khôi phục mâu thuẫn với bảng idempotency trong cùng file.
- Quyết định/giả định: story ID chuyển sang `S-<yyyyMMddHHmmss>-<slug-story>` (cùng cơ chế `<id>`); CONVENTION lên **phiên bản 2** + cơ chế kiểm phiên bản; mở đường giải cứu `in-integration → ready`.
- Lệch so với plan/spec: `<id>` BẤT BIẾN ⇒ mọi sửa tài liệu chỉ áp dụng ở `.spec/main/**` kèm ghi chú `> [<id>] thay thế: ...`; delta giữ nguyên làm hồ sơ lịch sử.
- Kết quả test/locator/bug: `npm test` **28 PASS / 2 FAIL (môi trường) / 1 BLOCKED**. 12/12 bug đã sửa. Hai test mới được **kiểm ngược**: xoá heading nhúng ⇒ đỏ; thêm `"**/*"` vào `files` ⇒ đỏ (bản cũ đều xanh giả).

## [2026-09-05] /tn-yeu-cau (i-20260905132658-kiem-tra-nhat-quan)
- Skill dùng: `phan-tich-nghiep-vu` (checklist 16 khía cạnh · BABOK v3 · template 19 mục).
- Việc đã làm: phân tích 4 **Đề Xuất Cải Tiến** đang bị chôn trong delta bất biến của `i-20260905125211-phan-ra-backlog`; tạo `<id>` **đa feature** + `frd.md`; cascade **fan-out** về 3 thư mục `main/feature/` (CONVENTION mục 5.6).
  - **PV1** `/tn-kiem-tra` — feature MỚI `kiem-tra-nhat-quan`.
  - **PV2** trích CONVENTION ra một nguồn duy nhất — feature `cai-dat-thu-vien`.
  - **PV3** trạng thái `blocked` · **PV4** archive thủ công — feature `phan-ra-backlog`.
- Quyết định/giả định (chốt qua `AskUserQuestion`, 4/4 chọn phương án khuyến nghị):
  - **1 integration đa feature** thay vì tách 2–3. Lý do: cả 4 cùng sửa `CONVENTION.md` + cùng một bộ test; PV3 phụ thuộc PV2, làm ngược thứ tự phải sửa tay 4 bản sao.
  - `/tn-kiem-tra` **read-only tuyệt đối**, **không** làm gate ⇒ giữ tương thích ngược, và triệt tiêu mọi rủi ro dữ liệu của PV1.
  - `blocked` là **cặp đóng `ready ⇄ blocked`**, lý do BẮT BUỘC; `--stories` từ chối story `blocked`.
  - Archive **thủ công** `--archive` + **tombstone 1 dòng**; không bao giờ tự động di chuyển dữ liệu.
  - (A1) Không cần sửa `discoverOwnedFiles()` — auto-discover theo ADR-007 đã phủ. (A2) Repo giữ **2** bản CONVENTION: 1 seed phân phối + 1 bản thể hiện tự-lưu-trữ; test phải canh 2 bản khớp nhau.
- Lệch so với plan/spec:
  - Repo **thay đổi giữa phiên** (`/tn-review` của integration trước hoàn tất: BUG-001…006, CONVENTION lên **phiên bản 2**, story ID đổi sang timestamp, mở đường giải cứu `in-integration → ready`). Đã **đọc lại** và sửa `frd.md` cho khớp trước khi cascade — ma trận trạng thái, cơ chế kiểm phiên bản.
  - Phát hiện thêm 2 lỗ hổng `[HIGH]` **không có trong 4 đề xuất gốc**: (a) PV2 **xoá mất mốc so sánh** của cơ chế kiểm phiên bản ("bản nhúng trong lệnh" biến mất ⇒ lá chắn ngừng hoạt động trong im lặng); (b) PV3 đẩy CONVENTION lên phiên bản 3 ⇒ **mọi dự án đã cài bản 2 bị DỪNG** mà chưa có luồng nâng cấp.
- Kết quả test/locator/bug: chưa chạy test (bước 1 chỉ sinh tài liệu). Không có locator (không UI).
  - **Bằng chứng nhu cầu PV1 tìm thấy ngay trong repo:** BUG-002 cascade định dạng story ID mới nhưng **bỏ sót 2 chỗ** vẫn còn `S-<slug>-<nn>` — `.spec/main/feature/phan-ra-backlog/tech.md` và `.claude/skills/phan-ra-backlog/references/babok-safe-storymapping.md`. Ghi nhận thêm: loại lệch này R1–R8 **không bắt được** (soi liên kết, không soi trôi nội dung) — đã ghi làm giới hạn phạm vi có chủ đích.

## [2026-09-05] /tn-thiet-ke (i-20260905132658-kiem-tra-nhat-quan)
- Skill dùng: `thiet-ke-he-thong` (checklist 28 khía cạnh · TOGAF/DDD/C4/STRIDE/ISO 25010 · 7 mục BẮT BUỘC).
- Việc đã làm: ghi `tech.md` (28 mục) + cascade fan-out `main/feature/{kiem-tra-nhat-quan,cai-dat-thu-vien,phan-ra-backlog}/tech.md` và `main/sad.md`. **8 ADR mới: ADR-014…ADR-021** (đánh số toàn cục tiếp từ 013).
- Quyết định/giả định:
  - **ADR-014** seed CONVENTION đặt ở `.claude/tieu-nhi/CONVENTION.md` — dưới `.claude/` để `discoverOwnedFiles()` tự nhặt, **ngoài** `commands/` và `skills/` để không thành lệnh rác và không làm `validateSource()` báo skill thiếu `SKILL.md`.
  - **ADR-015** `/tn-kiem-tra` read-only **vì lý do domain**, không phải vì thận trọng: *Consistency Audit* không sở hữu dữ liệu nào.
  - **ADR-016** mốc kiểm phiên bản đổi sang seed; nâng cấp bằng `--nang-cap-quy-uoc` **ở command** — **CẤM** cho installer ghi `.spec/` (giữ ranh giới giảm nhẹ Path Traversal mức CRITICAL của i-001).
  - **ADR-018** lý do chặn ghi **ngay trong ô trạng thái** (`blocked — <yếu tố chờ>`) thay vì thêm cột thứ 10 cho một trạng thái hiếm.
  - **ADR-019** `--archive` ghi archive **TRƯỚC**, tombstone **SAU**, idempotent replay ⇒ ngắt giữa chừng chỉ **dư**, không **mất**.
  - **ADR-020** cổng kiểm cấu trúc trước khi `--archive` được ghi.
  - **ADR-021** test **đảo vai**: chặn *tái xuất hiện* khối nhúng, thay vì canh 4 bản khớp nhau.
- Lệch so với plan/spec:
  - Phát hiện `[CRITICAL]` khi quét Permission Scope: nếu để installer ghi `.spec/` cho tiện nâng cấp quy ước thì **phá ranh giới ghi `.claude/`** — đã cấm bằng ADR-016.
  - **Sửa 2 chỗ lệch nội dung tồn đọng** (sót cascade BUG-002): `main/feature/phan-ra-backlog/tech.md` và `.claude/skills/phan-ra-backlog/references/babok-safe-storymapping.md` còn định dạng story ID cũ. Ghi chú kèm dấu vết `(<id>)`; **không** sửa `live-spec.md` (nhật ký append-only, không viết lại lịch sử).
  - Nợ ghi nhận: ADR **trùng số giữa các feature** (ADR-008/009/010 mang hai nghĩa) — integration này đánh số toàn cục để không làm nặng thêm; chuyển sang `ADR-<yyyyMMddHHmmss>` là việc để lại.
- Kết quả test/locator/bug: chưa chạy test (bước 2 chỉ sinh tài liệu). Không có locator (không UI).

## [2026-09-05] /tn-bao-mat (i-20260905132658-kiem-tra-nhat-quan)
- Skill dùng: `bao-mat-he-thong` (template 27 mục · STRIDE · OWASP · Zero Trust).
- Việc đã làm: ghi `security.md` (27 mục) + cascade fan-out về `main/feature/{kiem-tra-nhat-quan,cai-dat-thu-vien,phan-ra-backlog}/security.md` và `main/security.md`.
- Quyết định/giả định:
  - Khung tham chiếu: **không** phải web/API/multi-tenant ⇒ ghi rõ "Không áp dụng" cho phần lớn mục OWASP web/IAM thay vì bịa lỗ hổng. Ba bề mặt thật: **chỉ dẫn-cho-AI (supply chain)** · **ranh giới quyền ghi file** · **rò rỉ dữ liệu kinh doanh trong `.spec/`**.
  - Threat nặng nhất là `[CRITICAL]` **có điều kiện**: nới quyền ghi installer sang `.spec/` để "tiện nâng cấp quy ước" ⇒ phá biện pháp giảm nhẹ Path Traversal của i-001. Đã cấm bằng ADR-016 + khuyến nghị **test canh ranh giới ghi**.
  - `[HIGH]` **PV2 làm bề mặt supply chain "phẳng" hơn** — trước phải sửa 3 command (diff to, dễ thấy), nay sửa 1 file nhỏ. Đây là **cái giá của maintainability**, được bù bằng ADR-021 + ADR-017 + khuyến nghị pin commit; đề xuất dài hạn: checksum/chữ ký payload.
  - `[HIGH]` **"Test xanh giả"** được xếp là *Security Misconfiguration*, không chỉ là lỗi kỹ thuật: nguy hiểm hơn không có test vì tạo cảm giác an toàn sai.
  - PV1 read-only ⇒ **Least Privilege xuất sắc**, rủi ro dữ liệu = 0; đổi lại **Continuous Validation hở** (lệnh không tự chạy). Chấp nhận có chủ đích để giữ tương thích ngược.
- Lệch so với plan/spec: không có. Threat `[HIGH]` "3 bản CONVENTION nhúng lệch nhau" của integration trước được đánh dấu **ĐÃ ĐÓNG TẬN GỐC** (xoá khối nhúng), không chỉ giảm nhẹ bằng test.
- Kết quả test/locator/bug: chưa chạy test (bước 3 chỉ sinh tài liệu). Không có locator (không UI).

## [2026-09-05] /tn-kiem-thu + /tn-sinh-test (i-20260905132658-kiem-tra-nhat-quan)
- Skill dùng: `kiem-thu-phan-mem` (template 19 muc, ISTQB) roi `sinh-test-cases` (test pyramid + ma tran truy vet).
- Viec da lam: ghi `test.md` — **53 test case (TC-K01…K53)** + 3 Decision Table + State Transition Matrix 6 trang thai + Permission Matrix; phan tang **19 Unit / 5 Functional / 8 E2E thu cong** + ma tran truy vet. Cascade fan-out: ban day du ve `main/feature/kiem-tra-nhat-quan/test.md`, phan PV2 ve `cai-dat-thu-vien/test.md`, phan PV3+PV4 ve `phan-ra-backlog/test.md`.
- Quyet dinh/gia dinh:
  - **Tang phan chia theo HIEN VAT, khong theo don vi code**: hien vat tinh (file/noi dung/hang so/cau truc) -> Unit tu dong; hanh vi CLI -> Functional; hanh vi agent -> E2E **thu cong**.
  - Voi tang chi dan (PV1/PV3/PV4) chuyen tu *"kiem hanh vi"* sang **kiem tinh day du cua chi dan** (U-K10…U-K16): chi dan co neu du R1-R8 khong, co khang dinh read-only khong, co neu dung thu tu ghi khong. Nho vay day kim tu thap day gap doi integration truoc (19 vs 9) ma khong bia test gia.
  - **4 test BAT BUOC kiem nguoc** truoc khi tin: U-K03 (sua 1 ky tu seed) · U-K04 (nhung lai khoi) · U-K17 (them `.spec` vao `files`) · U-K09 (them mot duong ghi ngoai `.claude/`).
- Lech so voi plan/spec:
  - **Ghi thang gioi han that**: phan lon gia tri nghiep vu (PV1/PV3/PV4) nam o tang chi dan nen **khong test tu dong nao chung minh duoc agent lam dung** — 8/8 E2E la thu cong. Day la gioi han kien truc cua ca du an, khong rieng integration nay; chon noi thang thay vi ep ra hinh kim tu thap dep.
  - **Hai hang ma tran truy vet khong co test nao**: rui ro dong thoi (khong co co che khoa de kiem) va hieu nang/context tren backlog lon. Ghi ro o *Missing Test Coverage*, khong giau.
- Ket qua test/locator/bug: chua chay (buoc 4/4b chi thiet ke). **E2E Locators: Khong ap dung** — khong co UI, khong co DOM, khong sinh code Playwright/Cypress.

## [2026-09-05] /tn-ke-hoach (i-20260905132658-kiem-tra-nhat-quan)
- Skill dung: (tong hop frd + tech + security + test).
- Viec da lam: ghi `plan.md` — **8 task T1..T8** + do thi phu thuoc + tieu chi Done tung task + tieu chi Done ca integration + bang rui ro thuc thi.
- Quyet dinh/gia dinh:
  - **T2 va T3 la CAP khong tach roi** (ADR-014 + ADR-021): cam commit trang thai xoa khoi nhung ma chua doi test — luc do test dem embedder = 0 nen **tu PASS rong**, luoi an toan tat trong khi bang test van xanh.
  - **T1 truoc moi thu**: chot noi dung quy uoc moi trong MOT ban truoc khi co ai tro toi, neu khong lai phai sua 4 ban nhu cu.
  - T2 ghi ro **"CAM"** them duong ghi ngoai `.claude/**` + `CLAUDE.md` vao installer (ADR-016, muc `[CRITICAL]`), va co **U-K09 test canh** — quyet dinh kien truc phai co test, khong chi la loi hua.
  - T6 buoc chi dan **giai thich VI SAO** thu tu ghi (archive truoc, tombstone sau), khong chi liet ke — vi dao thu tu la mat du lieu that.
  - T7 buoc ghi `BLOCKED` + ly do cho E2E thu cong khong chay duoc; **cam bao PASS gia**.
- Lech so voi plan/spec: khong co. `plan.md` **KHONG cascade** (CONVENTION muc 5) — chi ton tai trong `<id>`.
- Ket qua test/locator/bug: chua chay (buoc 5 chi lap ke hoach).

## [2026-09-05] /tn-code (i-20260905132658-kiem-tra-nhat-quan)
- Skill dung: (hien thuc theo plan.md). Gate cung da mo: frd/tech/security/test/plan deu `approved`, `open_questions: 0`.
- Viec da lam: **8/8 task T1-T8**.
  - **T1** CONVENTION len **phien ban 3**: them `blocked` + ma tran chuyen 6 trang thai · muc **10.1 archive** (cong cau truc, thu tu ghi, idempotent, tombstone) · muc **11 seed & nang cap quy uoc** · muc **12 kiem nhat quan (R1-R8)**.
  - **T2** Tao seed `.claude/tieu-nhi/CONVENTION.md`; **xoa han** 3 khoi nhung; thay bang thu tuc bootstrap + kiem phien ban 6 nhanh; `validateSource()` goi `validateConventionSeed()` moi. Ba lenh giam **141/165/171 -> 64/88/100 dong**.
  - **T3** Doi vai test (ADR-021): tu "canh 3 ban nhung khop nhau" sang **chan tai xuat hien** khoi nhung + so seed voi ban the hien + kiem ranh gioi ghi + kiem tinh day du chi dan.
  - **T4** Lenh `/tn-kiem-tra` read-only voi R1-R8, DT-1, mien tru `i-000`, nap archive, neu gioi han pham vi.
  - **T5** `blocked` vao `/tn-backlog` (muc 4c), `/tn-yeu-cau` (bang 4 ca loi), template backlog, SKILL.md.
  - **T6** `--archive` vao `/tn-backlog` (muc 5b) + bang tombstone rieng trong template.
  - **T7/T8** chay test + dong bo `claude-block.md` / `CLAUDE.md` / `README.md`.
- Quyet dinh/gia dinh:
  - Vi tri seed **`.claude/tieu-nhi/`** — kiem chung thuc te: duoc `discoverOwnedFiles()` nhat tu dong (khong sua resolver phan phan phoi), khong thanh slash-command, khong lam `validateSource()` bao "skill thieu SKILL.md".
  - `validateConventionSeed()` kiem **ca noi dung** (khong rong · co tieu de · **co dong phien ban**), khong chi su ton tai — seed rong van "ton tai" nhung sinh `.spec/` khong hop dong.
  - **KHONG** sua `src/paths.js`, `src/planner.js`, `src/writer.js` — ranh gioi ghi giu nguyen `.claude/**` + vung marker `CLAUDE.md` (ADR-016).
- Lech so voi plan/spec:
  - **README da duoc `/tn-review` cua integration truoc sua bo so viet cung** — no `[MEDIUM]` cua T8 da dong san; buoc nay chi them dong ve `/tn-kiem-tra` + seed va **them test U-K18 canh** de khong tai dien.
  - **TC-B01 bo nguong so viet cung** (`commands >= 11`, `skills >= 9`) — doi sang kiem THUOC TINH (so lenh/skill trong payload phai bang so tren dia). Cung rule "khong viet cung so luong", ap dung cho ca test chu khong chi tai lieu.
  - **Su co trong luc thi cong:** lo chay lai script cascade lam khoi test bi append hai lan vao 2 file `main/feature/*/test.md`; da phat hien va cat bo ban trung ngay.
- Ket qua test/locator/bug: `npm test` **36 PASS / 2 FAIL**. Hai FAIL la `EPERM` symlink tren Windows — **loi moi truong da biet tu i-001**, khong phai defect cua integration nay. **4 test bat buoc kiem nguoc deu DO khi co y lam hong** (chi tiet o `report.md`). Khong co locator (khong UI).

## [2026-09-05] /tn-bao-cao (i-20260905132658-kiem-tra-nhat-quan)
- Skill dung: `chay-kiem-thu` (chay that + so expected vs actual, gan defect theo muc rui ro).
- Viec da lam: ghi `report.md` + cascade fan-out ve `main/feature/kiem-tra-nhat-quan/report.md` (ban day du) va tom tat ket qua ve `cai-dat-thu-vien/report.md` (PV2) + `phan-ra-backlog/report.md` (PV3+PV4).
- Ket qua test/locator/bug: **55 ca — 46 PASS / 2 FAIL (moi truong) / 7 BLOCKED**.
  - Unit `npm test`: **36 PASS / 2 FAIL**. Hai FAIL = `EPERM` symlink tren Windows, da biet tu i-001, **khong phai regression**.
  - Functional CLI that tren sandbox: **5/5 PASS**. **F-K03 la bang chung truc tiep cho ADR-016**: `init` len du an co `.spec/integration/CONVENTION.md` phien ban cu **KHONG dung toi `.spec/`** (byte-identical truoc/sau).
  - **Kiem nguoc 4/4 do dung nhu mong doi.** U-K09 dang chu y: truoc khi kiem nguoc no *trong nhu* tautology; kiem nguoc chung minh no that su la hang rao cho ADR-016.
  - **E-K01 dogfooding: 0 lech `[HIGH]`** -> **dat KPI** cua frd. `.spec/` khong doi truoc/sau (bang chung read-only).
- Quyet dinh/gia dinh:
  - **7/8 E2E ghi `BLOCKED`, khong bao PASS gia.** Ly do that: repo chua dung `backlog.md` nen khong dung duoc tien de ma khong bia du lieu. Cai da kiem la *chi dan co neu dung va du luat*, **khong tuong duong** voi *agent thuc thi dung* — ghi thang trong `report.md`.
  - **KPI dat:** so ban sao nguyen van CONVENTION trong payload **4 -> 1**.
- Lech so voi plan/spec:
  - Trong luc dogfood, lenh `grep -o 'i-[0-9A-Za-z-]*'` gõ tay bao **duong tinh gia** mot `<id>` ten `i-dat-thu-vien` (khop vao giua chuoi `cai-dat-thu-vien`). Loi cua lenh go tay, khong phai cua repo — nhung **minh hoa dung ly do** chi dan bat dien dat luat theo **khoa logic**. Da ghi vao *Khuyen nghi* cua report.
  - `main/feature/kiem-tra-nhat-quan/` thieu `report.md` luc chay E-K01 -> dung nhu mong doi (buoc 6 chua co report), da duoc cascade cua chinh buoc 7 dong lai.
- Back-prop locator: **Khong ap dung** — khong co UI/DOM/`data-testid`.

## [2026-09-05] /tn-yeu-cau (i-20260905133554-chay-tu-dong)
- Skill dung: `phan-tich-nghiep-vu`.
- Viec da lam: tinh nang MOI `chay-tu-dong` (buoc 9 — lenh `/tn-tu-dong`: vong lap tu dong
  Epic -> Story -> integration, moi buoc 1 sub-agent, tu quyet + ghi so chay `.spec/auto/`).
  Tao `frd.md`, cascade tao moi `main/feature/chay-tu-dong/frd.md`, them dong vao `feature-index.md`
  va `registry.md`. Du an chua co `backlog.md` nen `backlog_items: []`.
- Quyet dinh/gia dinh: 8 cau hoi chan chot qua AskUserQuestion 2 vong. Dang chu y:
  - **A1 `[CRITICAL]` Tu duyet toan bo** — nguoi dung DA duoc canh bao day la **self-approval** va
    gate CONVENTION muc 4 se thanh hinh thuc trong che do auto, va **van chon**. Bu bang **so rui ro**
    (moi quyet dinh tu ra muc HIGH/CRITICAL vao bao cao cuoi) — khong chan luong, dung y nguoi dung.
  - **A5 (BA tu suy ra)**: bat buoc working tree sach truoc khi chay — he qua bat buoc cua A4
    (commit thang nhanh hien tai se nuot thay doi chua commit cua nguoi dung).
- Lech so voi plan/spec: giua buoi phan tich, `i-20260905132658-kiem-tra-nhat-quan` hien thuc xong
  va CONVENTION len **v3**. Hai dieu chinh: (1) khong tu dinh nghia trang thai cach ly rieng nua —
  ke thua `blocked` cua v3, chi **them chu the** `/tn-tu-dong` cho hai o da hop le trong ma tran
  (`in-integration -> ready` auto-rescue, `ready -> blocked` auto-quarantine); (2) muc tieu nang
  quy uoc doi tu v3 sang **v4**, va sua **seed** `.claude/tieu-nhi/CONVENTION.md` chu khong nhung
  lai vao lenh (CONVENTION muc 11).
- Ket qua test/locator/bug: chua ap dung (buoc 1). Khong co UI ⇒ khong co `data-testid`.

## [2026-09-05] /tn-review (i-20260905132658-kiem-tra-nhat-quan)
- Skill dung: `review-code` (28 khia canh, 7 muc BAT BUOC).
- Viec da lam: review diff -> **6 phat hien: 1 HIGH · 2 MEDIUM · 3 LOW**, khong co CRITICAL. Ghi `bugfix.md` -> them **8 rule** vao `CLAUDE.md` -> **roi moi sua** (dung thu tu lenh). Chay lai `npm test` + kiem nguoc + cap nhat `report.md`.
- Bug nang nhat: **BUG-K01 `[HIGH]`** — `/tn-backlog` khong doc `backlog-archive.md` nen sau mot lan `--archive`, muc 2 (*thu hoi viec that lac*) se **tai tao story cho viec da lam xong** (idempotency bug: chay lai ra ket qua khac). **BUG-K02** cung goc: `/tn-yeu-cau --stories` bao story da archive la *"khong ton tai"*. **BUG-K06**: `--archive` mo ta duong di bang phu dinh nen de ngo viec co ghi `live-spec.md` khong.
- Nguyen nhan goc chung (4/6 bug): them **nguon du lieu moi** (`backlog-archive.md`) va **trang thai moi** (`blocked`) nhung chi cap nhat *noi sinh ra chung*, khong ra **moi noi doc/mo ta** chung. Da viet han vao `tech.md` rang `/tn-kiem-tra` **bat buoc** phai nap archive keo bao lech gia — roi **khong ap cung lap luan do cho `/tn-backlog` va `/tn-yeu-cau`**. Nhan dien dung rui ro o mot cho KHONG dong nghia da xu ly no o moi cho.
- Quyet dinh/gia dinh:
  - BUG-K03 sua o `main/feature/kiem-tra-nhat-quan/frd.md`, **khong** sua delta (CONVENTION muc 5.5 — `<id>` bat bien).
  - BUG-K04 thong nhat **LF** cho ca seed lan ban the hien + them `.gitattributes` — chuan hoa tai **nguon ghi**, khong chi o cho so sanh; nay hai file **khop tung byte** (`cmp` sach), don duong cho checksum/chu ky payload sau nay.
  - Khong chay lai Functional/E2E: 6 bug nam o chi dan markdown / line-ending / xu ly loi I/O, khong dung luong cai dat ma F-K01..F-K05 da kiem.
- Lech so voi plan/spec:
  - **Phat hien khong thuoc `<id>` nay:** E-K01 chay lai thay `main/feature/chay-tu-dong/` chi co `frd.md`. No do `i-20260905133554-chay-tu-dong` tao trong mot **phien chay song song**, dang o trang thai "xong buoc 1, chua toi buoc 2" — **hop le, khong phai defect**, va khong phai viec cua `<id>` nay de sua. Ghi nhan trung thuc trong `report.md`.
  - Tinh co lai la mot diem du lieu cho chinh PV1: `/tn-kiem-tra` **can phan biet** *feature dang lam do giua pipeline* voi *feature bi bo quen* — hien ca hai deu ra `[MEDIUM]` nhu nhau. Da them thanh khuyen nghi thu 5.
- Ket qua test/locator/bug: `npm test` **36 PASS / 2 FAIL** (khong regression); **kiem nguoc 4/4 van do**; seed va ban the hien **khop tung byte**. **6/6 bug da sua**, khong con bug HIGH/CRITICAL ton dong. Khong co locator (khong UI).

## [2026-09-05] /tn-thiet-ke (i-20260905133554-chay-tu-dong)
- Skill dung: `thiet-ke-he-thong`.
- Viec da lam: `tech.md` (16 ADR) + cascade `main/feature/chay-tu-dong/tech.md` + muc feature moi
  trong `sad.md` + 4 nguyen tac kien truc chung.
- Quyet dinh/gia dinh:
  - **ADR-20260905134003**: bo y dinh them co `--id` cho `/tn-yeu-cau` (se bien integration thanh
    **da feature** trong khi `frd.md` da approved voi 1 feature). Thay bang **khoa tu nhien = tap
    story** trong `frd.md.backlog_items` ⇒ S1 replay duoc ma **khong sua lenh nao dang co**.
  - **ADR-20260905134013**: ADR moi dung `ADR-<yyyyMMddHHmmss>`; day `ADR-001..021` **dong bang**
    (so thu tu tang dan la thu rule BUG-002 cam).
  - **ADR-20260905134005**: domain moi *Autonomous Delivery* chi so huu `.spec/auto/**`; moi thay
    doi khac phai di qua lenh chu so huu.
- Lech so voi plan/spec: phat hien **phien khac dang ghi song song** vao repo giua chung (CONVENTION
  len v3, `feature-index.md`/`registry.md` doi) — bang chung thuc te cho rui ro RDT2 va nhu cau
  lock file (ADR-20260905134014).
- Ket qua test/locator/bug: chua ap dung (buoc 2).

## [2026-09-05] /tn-backlog
- Skill dùng: `phan-ra-backlog` (14 khía cạnh; 4 mục ⚠️ BẮT BUỘC #6 Vertical Slice · #9 100% rule & MECE · #12 Cross-cutting · #14 Traceability).
- Việc đã làm: **tạo mới** `.spec/main/backlog.md` (trước đó dự án không dùng backlog). **2 epic · 3 feature · 14 story** (`S-20260905143401…143415`), trạng thái **11 `ready` / 3 `draft`**. Đồng bộ ghi chú khoá nối vào `feature-index.md`. **KHÔNG** động `registry.md`.
- Quyết định/giả định (chốt qua `AskUserQuestion`):
  - **Goal chính G1 — "không tính năng nào được coi là xong khi chưa chạy thật ít nhất một lần"**, KPI: 0 tính năng `code: done` mà E2E còn `BLOCKED`. Lý do: 4 tính năng vừa làm (`blocked` · `--archive` · `/tn-kiem-tra` · nâng cấp quy ước) đang mang nhãn `done` trong registry nhưng **7/8 E2E là BLOCKED** — nhãn đó hiện chỉ có nghĩa *"đã viết xong chỉ dẫn"*.
  - **Walking skeleton = 4 story "chạy thật"** đúng bằng 4 khối E2E đang BLOCKED. Đây không phải "thêm test" mà là **xác minh rằng sản phẩm tồn tại** — nên tiêu chí chấp nhận viết theo **hành vi người dùng quan sát được**, không theo tên test (giữ luật vertical slice).
  - Thứ tự đợt: **N1 (`blocked` → `--archive`) → N2 (`/tn-kiem-tra` R1–R8) → N3 (nền phân phối)**. N1 trước vì N2 cần backlog thật có `blocked` + tombstone mới dựng đủ ca R6/R7/R8.
  - Ngoài phạm vi (4 mục): đồng bộ Jira/Azure · tách backlog nhiều file · mở rộng sang lệch nội dung · đổi ADR sang timestamp.
- Lệch so với plan/spec:
  - **`F-chay-tu-dong` bị loại khỏi backlog theo quyết định người dùng.** Tôi đã nêu trước rằng việc này **vi phạm luật 100% rule** (#9) và tạo đúng loại lệch mà `/tn-kiem-tra` sinh ra để bắt; người dùng vẫn chọn phương án đó. Đã ghi thành phát hiện `[HIGH]` ở mục 10 của backlog + ghi chú ở `feature-index.md`, kèm việc cần làm: **chạy lại `/tn-backlog` khi `i-20260905133554` kết thúc**, kẻo 4 mục `[CRITICAL]` của nó thất lạc vĩnh viễn.
  - **7 mục *Còn Thiếu* `[HIGH]` KHÔNG được tạo story** vì đã đóng trong chính integration vừa xong (ADR-016/017/020, ADR-007, `validateConventionSeed`, bộ luật R1–R8). Đã lập bảng đối chiếu tường minh trong mục 10 thay vì im lặng bỏ qua — đúng luật mục 2 của lệnh (chống mất tính idempotent).
  - Story ID bỏ trống `143406`: sinh loạt bằng `date +%Y%m%d%H%M%S` có hai lần rơi cùng giây; bỏ ID trùng thay vì tái dùng.
- Kết quả test/locator/bug: không áp dụng (bước 0.5 chỉ sinh tài liệu, không chạy test, không có locator).

## [2026-09-05] /tn-bao-mat (i-20260905133554-chay-tu-dong)
- Skill dung: `bao-mat-he-thong`.
- Viec da lam: `security.md` + cascade `main/feature/chay-tu-dong/security.md` + muc moi trong
  `main/security.md` + **ghi chu thay the** len 2 dong `[LOW]` cu (CONVENTION muc 5.2).
- Quyet dinh/gia dinh:
  - **Kich hoat danh gia lai co dieu kien**: hai integration truoc deu ghi *"prompt injection qua
    backlog: `[LOW]`, danh gia lai `[HIGH]` neu nhap backlog tu he ngoai"*. Dieu kien nay **da du
    va vuot xa du lieu** — nguoi TIEU THU du lieu nay co quyen ghi file + chay shell. Nang thang
    len **`[CRITICAL]`**.
  - **Muc rui ro phu thuoc QUYEN CUA NGUOI TIEU THU, khong phu thuoc ban than du lieu** ⇒
    `/tn-kiem-tra` (read-only) van giu `[LOW]`. Ghi ro de khong ai nang nham ca he.
  - Noi thang khoang cach "scope du kien" vs "scope thuc te": chu the bi gioi han **cung chinh la**
    chu the kiem tra gioi han ⇒ khoang cach do **chinh la** rui ro ton du.
- Lech so voi plan/spec: phien khac da tao `.spec/main/backlog.md` giua chung (ghi chu: `chay-tu-dong`
  **co y khong co story**). Khong mau thuan `frd.md`, nhung lam mat hieu luc edge case "du an chua co
  backlog" ⇒ dogfooding tinh nang nay nay **kha thi**, se tan dung o buoc 7.
- Ket qua test/locator/bug: chua ap dung (buoc 3).

## [2026-09-05] /tn-kiem-thu (i-20260905133554-chay-tu-dong)
- Skill dung: `kiem-thu-phan-mem` (ISTQB).
- Viec da lam: `test.md` — 60 test case + bien + 3 decision table + ma tran trang thai (run/story/
  integration) + ma tran quyen theo chu the + 11 ca bao mat + 6 ca dong thoi; cascade
  `main/feature/chay-tu-dong/test.md`.
- Quyet dinh/gia dinh:
  - **Noi truoc ranh gioi kiem duoc / khong kiem duoc**: tang Unit chi chung minh **luat da duoc
    viet ra**, KHONG chung minh **agent tuan thu luat**. Phai ghi thang vao `report.md`.
  - Ap lai bai hoc *test xanh gia*: test canh hang rao phai kiem **thuoc tinh**, khong kiem hinh
    dang van ban, va **bat buoc kiem nguoc**.
  - Moi o ❌ trong ma tran quyen phai co ca chung minh **bi chan**.
- Lech so voi plan/spec: **phat hien lo hong spec that** — `[HIGH]` auto-refine `draft -> ready`
  chua co **chu the hop le** trong ma tran CONVENTION (o do thuoc `/tn-backlog`, nhung gia dinh A2
  lai de auto-run tu lam; frd/tech deu khong neu ai lam). **Bat buoc dong o buoc 5**; khuyen nghi:
  auto-refine **goi `/tn-backlog`** thay vi tu ghi.
- Ket qua test/locator/bug: chua chay (buoc 4 la thiet ke). Du doan 11 bug tiem an, 2 muc CRITICAL.

## [2026-09-05] /tn-sinh-test (i-20260905133554-chay-tu-dong)
- Skill dung: `sinh-test-cases`.
- Viec da lam: phan tang `test.md` — **24 Unit / 8 Functional / 6 E2E = 38 ca** + ma tran truy vet;
  cascade lai `main/feature/chay-tu-dong/test.md`.
- Quyet dinh/gia dinh: "Unit" o day kiem **payload + hop dong** (khong co code chay duoc); **ky vong
  ghi cung trong file test**, khong doc tu tai lieu dang bi kiem (BUG-007/008); 4 ca **bat buoc kiem
  nguoc**.
- Lech so voi plan/spec — 2 phat hien tu phan bien:
  1. `[CRITICAL]` **Lech phan bo**: rui ro so mot (prompt injection) chi co **1 ca E2E**, trong khi
     phan phoi payload (rui ro thap hon) co 9 ca Unit. Kim tu thap 63/21/16 "khoe manh" **khong**
     dong nghia an toan cao — phai ghi vao `report.md`.
  2. `[HIGH]` 3 yeu cau **chua phu tang nao**: A2 (auto-refine — *chua co chu the*), L4 (bug ton du
     sinh story), RB3 (rut gon log).
- Ket qua test/locator/bug: chua chay.

## [2026-09-05] /tn-ke-hoach (i-20260905133554-chay-tu-dong)
- Viec da lam: `plan.md` — 13 task, do thi phu thuoc, duong gang `T2→T4→T5→T10→T11→T12`, tieu chi
  Done tong 5 nhom. `plan.md` khong cascade.
- Quyet dinh/gia dinh: **dong lo hong `draft -> ready`**. Loai P1 ("goi `/tn-backlog`" — khuyen nghi
  cua buoc 4) vi `/tn-backlog` **bat buoc AskUserQuestion**, khong dung duoc trong che do khong
  nguoi truc, va them co cho no se bien integration thanh **da feature**. Loai P2 (bo auto-refine)
  vi trai quyet dinh nguoi dung. **Chon P3**: v4 cap o `draft -> ready` cho `/tn-tu-dong`, kem
  **4 rang buoc** (chi refine story da co mo ta thuc chat + 1 tieu chi chap nhan · chi **bo sung**,
  khong viet lai gia tri/pham vi · gan dau `(auto:<run-id>)` + ghi `RISK` HIGH · da bi cach ly thi
  khong auto-refine lai). So o quyen cua auto-run: **2 → 3**.
- Lech so voi plan/spec: khuyen nghi cua buoc 4 **bi bac bo co ly do**, ghi lai day du.
- Ket qua test/locator/bug: chua chay.

## [2026-09-05] /tn-code (i-20260905133554-chay-tu-dong)
- Gate cung: 5/5 doc approved, 0 open question.
- Viec da lam: 13/13 task. Payload moi: lenh `tn-tu-dong.md` + skill `chay-tu-dong/` (SKILL.md + 3
  references: deny-list · so-chay · hop-dong-buoc). Seed CONVENTION **v3 -> v4** (muc 1 them
  `.spec/auto/`, muc 4 neu he qua tu duyet len gate, muc 10 them chu the `/tn-tu-dong` vao **dung 3 o
  da hop le** + tien to ly do + 4 rang buoc auto-refine, **muc 13 moi**, duong di tru). Cap nhat
  `claude-block.md`/`CLAUDE.md`/`README.md`. Them **24 test Unit**.
- Quyet dinh/gia dinh: **khong sua bat ky lenh `/tn-*` nao dang co** ⇒ giu integration o **mot
  feature** dung nhu frd. Payload moi duoc **auto-discover**, khong phai sua `resolver.js`.
- Lech so voi plan/spec: **test bat duoc loi that cua tai lieu vua viet** — UT-14/15 do vi o S3/S4
  trong bang idempotency ghi *"Nhu S2"*, dung kieu **suy luan gian tiep** ma BUG-004 cam. Sua **tai
  lieu**, khong sua test; nhan do bo sung 2 dieu bang cu thieu (S3/S4 thuoc pha produce nen phai
  kiem lai pha commit; quay lai S4 sau khi S5 chay se **mat phan phan tang**).
- Ket qua test/locator/bug: `npm test` **57 PASS / 2 FAIL** (2 FAIL = EPERM symlink Windows, loi
  moi truong da biet tu i-001). **Kiem nguoc 4/4 do dung nhu mong doi**, da khoi phuc. Khong locator.

## [2026-09-05] /tn-bao-cao (i-20260905133554-chay-tu-dong)
- Skill dung: `chay-kiem-thu`.
- Ket qua test/locator/bug: **38 ca — 33 PASS / 2 FAIL / 3 BLOCKED**. Unit **24/24 PASS**;
  Functional (sandbox that) **6/8**; E2E dogfood **3 PASS / 3 BLOCKED**. **3 defect, khong co
  HIGH/CRITICAL.**
- Quyet dinh/gia dinh:
  - **DEF-001/DEF-002 la loi THIET KE TEST, khong phai loi san pham** — ghi ro thay vi "sua cho
    xanh". FT-04 doi **installer** in chi dan nang cap quy uoc, dung thu **ADR-016 cam no lam**;
    FT-05 dem ca `.tieu-nhi-backup/` nen do gia (payload that 50/50, `CLAUDE.md` dung 1 cap marker).
  - **FT-03 la bang chung truc tiep cho ADR-016**: `init` len du an co CONVENTION v3 **khong cham
    mot byte nao** trong `.spec/`.
  - **E2E-01 (dogfood tren backlog that) chung minh rang buoc auto-refine chan dung cho**: hai story
    `draft` deu *co* tieu chi chap nhan nhung van bi tu choi vi khoang trong la **quyet dinh nghiep
    vu** — dung lan ranh `plan.md` dat ra de tranh "AI vua ra de vua cham bai".
  - **Tu thu gioi han:** 3 ca E2E PASS do **chinh agent vua viet chi dan** thuc thi ⇒ **tu kiem**,
    cung dang lo hong self-approval ma `security.md` gan CRITICAL cho A1.
  - **Khong bao PASS gia** cho 3 ca BLOCKED — ly do ky thuat cu the (tien kiem chan vi tree ban ·
    E2E-04 se tao `<id>` **long ben trong** integration nay · phien khac dang ghi song song).
- Lech so voi plan/spec: `backlog_items: []` ⇒ **khong story nao duoc dong**, dung CONVENTION muc 3 & 10.

## [2026-09-05] /tn-review (i-20260905133554-chay-tu-dong)
- Skill dung: `review-code`, chay theo dung **SoD** ma chinh integration nay dat cho worker S9.
- Viec da lam: `bugfix.md` (**5 bug: 1H/3M/1L**) → **3 rule** vao `CLAUDE.md` → **sau do moi sua** →
  chay lai `/tn-bao-cao` cap nhat `report.md`.
- Bug chinh:
  - **BUG-001 `[HIGH]`**: `--thu-kho` (dry-run) duoc dac ta la *"chay roi don"* — di qua `RUN_OPEN`
    tao so + lock roi moi xoa, pha dung cai co ma nguoi dung bat len **de cho an toan**.
  - **BUG-002 `[MEDIUM]`**: cung mot luat, **hai file phat bieu khac nhau** ⇒ hai hanh vi cho cung
    mot lenh.
  - **BUG-003 `[MEDIUM]`**: "(du 14)" viet cung trong tieu de va **sai** (thuc te 15).
  - **BUG-004 `[MEDIUM]`**: ra lai theo BUG-009 ⇒ **4 cho vua vi pham chinh rule vua viet**. Bai hoc
    thu cap: **mau quet hep cho cam giac an toan sai**.
  - **BUG-005 `[LOW]`**: test canh do sau khi nguon-duy-nhat chuyen cho ⇒ **tach chat hon**, khong noi long.
- Ket qua: `npm test` **60 PASS / 2 FAIL** (EPERM da biet). Tong **41 ca — 36 PASS / 2 FAIL (thiet
  ke test) / 3 BLOCKED**. **Da sua het 5 bug**, khong con HIGH/CRITICAL ton dong.
- Gioi han lượt review: nguoi review la **chinh agent da viet chi dan** ⇒ chi bat duoc **mau thuan
  van ban**, khong bat duoc loai bug can **goc nhin khac**.
