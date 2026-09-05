# live-spec — i-20260905132658-kiem-tra-nhat-quan

> Nhật ký as-built của integration này (CONVENTION mục 6). Append xuống cuối.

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
