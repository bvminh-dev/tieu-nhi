# SAD — Solution Architecture Document (hợp nhất)

> Trạng thái kiến trúc hợp nhất hiện hành của hệ thống. Mỗi integration cascade tóm tắt kiến trúc vào đây.

## Tổng quan hệ thống

**tieu-nhi** là bộ toolkit pipeline tài liệu-trước (skills + slash-command `tn-*` + `CLAUDE.md`) cho Claude Code, đồng thời **tự phân phối được** cho dự án khác.

## Kiến trúc theo tính năng

### cai-dat-thu-vien — Bộ cài qua npx (GitHub) · (i-001)

- **Kiểu:** CLI scaffolder Node.js **zero-dependency, no-build**, phân phối qua GitHub, chạy bằng `npx github:bvminh-dev/tieu-nhi[#tag] init`.
- **Nhiệm vụ:** copy `.claude/commands/tn-*` + `.claude/skills/**` vào dự án đích; chèn **managed block** vào `CLAUDE.md` theo marker idempotent `<!-- tieu-nhi:start/end -->`.
- **Module:** `source-resolver` · `planner` (thuần, hỗ trợ `--dry-run`) · `backup-manager` · `file-writer` (ghi nguyên tử) · `claudemd-merger` (ACL, fail-safe marker hỏng) · `manifest-manager` (`.claude/.tieu-nhi.json`) · `reporter`.
- **An toàn dữ liệu (CRITICAL):** chỉ ghi trong `.claude/` + vùng marker của cwd target; backup trước ghi đè; chống path traversal; whitelist owned file.
- **Bảo mật (HIGH):** `npx` = thực thi mã từ xa → pin commit/tag + nguồn chính thức + zero-dependency.
- **ADR chính:** ADR-001 (GitHub+npx) · ADR-002 (scaffolder) · ADR-003 (zero-dep/no-build) · ADR-004 (asset template cho block) · ADR-005 (marker idempotent fail-safe) · ADR-006 (backup timestamp) · ADR-007 (whitelist owned) · ADR-008 (manifest) · ADR-009 (ghi nguyên tử) · ADR-010 (chỉ `init` ở i-001).
- `(i-20260905132658-kiem-tra-nhat-quan)` **Bổ sung:** **seed CONVENTION** `.claude/tieu-nhi/CONVENTION.md` là **nguồn duy nhất** — 3 khối nhúng bị xoá hẳn (ADR-014) · mốc kiểm phiên bản quy ước đổi sang seed, nâng cấp bằng cờ `--nang-cap-quy-uoc` ở **command** (installer **KHÔNG** được ghi `.spec/` — ADR-016) · `validateSource()` bắt buộc có seed + kiểm nội dung tối thiểu (ADR-017) · test **đảo vai**: canh "chỉ được có 1 bản" thay vì "4 bản khớp nhau" (ADR-021).
- Chi tiết: [feature/cai-dat-thu-vien/tech.md](feature/cai-dat-thu-vien/tech.md).

### phan-ra-backlog — Bước 0.5 phân rã backlog · (i-20260905125211-phan-ra-backlog)

- **Kiểu:** **không có code chạy được** — nội dung chỉ dẫn (markdown) + thay đổi **quy ước**. Bộ máy thực thi là agent, nên "kiến trúc" ở đây = **hợp đồng dữ liệu giữa các lệnh**.
- **Thành phần:** lệnh `/tn-backlog` · skill `phan-ra-backlog` (checklist 14 khía cạnh + bản đồ BABOK/SAFe/Story Mapping/INVEST/SPIDR + template 10 mục) · `CONVENTION.md` mục 10.
- **Hai bounded context:** *Backlog Planning* (`main/backlog.md` — cái gì cần làm, thứ tự nào) ‖ *Integration Delivery* (`integration/<id>/` — một lần thay đổi được đặc tả ra sao). Giao diện giữa hai bên **đúng hai trường**: `backlog_items` và cột `Integration`.
- **Data ownership (không ô nào hai chủ):** `/tn-backlog` giữ draft↔ready + dropped · `/tn-yeu-cau` giữ →in-integration · `/tn-bao-cao` giữ →done · `/tn-ke-hoach` giữ **task** (backlog KHÔNG có tầng Task).
- **ADR chính:** ADR-008 (không tầng Task) · ADR-009 (Story là đơn vị chọn vào integration) · ADR-010 (backlog sống ở `main/`, **ngoại lệ duy nhất** của luật cascade) · ADR-011 (`F-<slug>` = tên thư mục feature, khóa nối) · ADR-012 (bước 0.5 tùy chọn ⇒ tương thích ngược) · ADR-013 (mặc định 1 feature/integration).
- `(i-20260905132658-kiem-tra-nhat-quan)` **Bổ sung:** trạng thái **`blocked`** (cặp đóng `ready ⇄ blocked`, lý do ghi ngay trong ô trạng thái — ADR-018) · **archive thủ công** `--archive` → `main/backlog-archive.md` + **tombstone** trong `backlog.md`, theo **write-ahead + idempotent replay** (ADR-019) · **cổng cấu trúc** trước mọi thao tác ghi vào `backlog.md` (ADR-020). Aggregate mới: **BacklogArchive**.
- **Nợ kỹ thuật đã đóng:** `CONVENTION.md` nhân bản ở 3 lệnh — nay có **test tự động đối chiếu** với bản chuẩn.
- Chi tiết: [feature/phan-ra-backlog/tech.md](feature/phan-ra-backlog/tech.md).

### kiem-tra-nhat-quan — Lệnh `/tn-kiem-tra` soi nhất quán · (i-20260905132658-kiem-tra-nhat-quan)

- **Kiểu:** chỉ dẫn markdown cho agent, **không có code chạy được**.
- **Mẫu kiến trúc:** **Read-only Checker / Linter** tách hẳn khỏi mọi lệnh ghi.
- **Domain:** *Consistency Audit* — domain Supporting **không sở hữu dữ liệu nào**; đây là **lý do kiến trúc** (không phải sở thích) để lệnh read-only: cho nó ghi là phá Data Ownership của 3 domain kia.
- **Bất biến:** không có mũi tên ghi nào đi ra từ lệnh này; **không** làm gate chặn lệnh khác.
- **Bộ luật R1–R8** đối chiếu `backlog.md` ∪ `backlog-archive.md` ↔ `main/feature/` ↔ `registry.md` ↔ `feature-index.md`; diễn đạt theo **khoá logic**, không theo vị trí cột.
- **Giới hạn phạm vi có chủ đích:** phủ **lệch liên kết**, KHÔNG phủ **lệch nội dung** (định dạng ID cũ, thuật ngữ lỗi thời).
- **ADR chính:** ADR-015 (read-only tuyệt đối, không làm gate).
- Chi tiết: [feature/kiem-tra-nhat-quan/tech.md](feature/kiem-tra-nhat-quan/tech.md).

### chay-tu-dong — Bước 9 `/tn-tu-dong` chạy tự động theo vòng lặp · (i-20260905133554-chay-tu-dong)

- **Kiểu:** chỉ dẫn markdown cho agent, **không có code chạy được** (như hai feature trên).
- **Mẫu kiến trúc:** **Orchestrator–Worker (Supervisor)** + **Write-Ahead Log** + **Saga/compensation** + **Circuit Breaker**. Orchestrator (agent chính) **không làm việc chuyên môn** — chỉ sắp thứ tự, xác minh, ghi sổ; mỗi bước S1–S9 giao cho một sub-agent vô trạng thái nhận đủ đầu vào **từ file**.
- **Domain mới:** *Autonomous Delivery* (Supporting) — sở hữu **duy nhất** `.spec/auto/**` (sổ chạy `run-<ts>.md` + `.lock`). Mọi thay đổi khác đi qua lệnh chủ sở hữu ⇒ thừa hưởng cổng an toàn sẵn có thay vì dựng lại (ADR-20260905134005).
- **Bất biến nền:** ngữ cảnh agent KHÔNG phải trạng thái bền vững — thứ cần sống sót phải nằm trên đĩa; và **hiện trạng file luôn thắng sổ chạy** (sổ là *ý định & lịch sử*, không phải *sự thật hiện tại*).
- **Idempotency/resume:** `<id>` của một lô nhận diện bằng **khoá tự nhiên = tập story** trong `frd.md.backlog_items` ⇒ S1 replay được **mà không phải sửa `/tn-yeu-cau`** (ADR-20260905134003). Bảng idempotency S1–S9 + hành động bù nằm ở `tech.md`.
- **Song song có kiểm soát:** S3∥S4 theo **hai pha** produce (ghi file rời nhau) → commit (Orchestrator ghi `registry.md` + `live-spec.md` tuần tự) — vì hai lệnh gốc cùng ghi 3 file dùng chung (ADR-20260905134004).
- **Cách ly:** dùng đường vòng `in-integration → ready → blocked` mà ma trận CONVENTION v3 §10 chỉ đích danh, lý do có tiền tố `auto-quarantine:` — **không** thêm trạng thái thứ 7 (ADR-20260905134006).
- **Nợ có ý thức `[CRITICAL]`:** mặc định **tự duyệt toàn bộ** ⇒ gate CONVENTION §4 thành hình thức ở chế độ auto (quyết định của người dùng, đã được cảnh báo). Phản biện còn lại: S9 chạy **ngữ cảnh sạch** + sổ rủi ro + commit tách bạch để revert; cờ `--kiem-duyet` khôi phục cổng người (ADR-20260905134016, -11).
- **ADR chính:** ADR-20260905134001 … -134016 (16 ADR). Lưu ý **hệ mã ADR đổi sang timestamp** — ADR-001…021 là **legacy, đóng băng** (ADR-20260905134013).
- Chi tiết: [feature/chay-tu-dong/tech.md](feature/chay-tu-dong/tech.md).

## Nguyên tắc kiến trúc chung
- Một nguồn sự thật cho nội dung phát hành (asset trong repo, pin theo git ref).
- Idempotent + fail-safe cho mọi thao tác ghi vào dự án đích.
- Nội dung bị nhân bản ở nhiều nơi PHẢI có test tự động đối chiếu với bản chuẩn ngay khi có bản sao thứ hai. (i-20260905125211-phan-ra-backlog)
- Số lượng phụ thuộc nội dung thư mục (số command/skill/file) KHÔNG viết cứng vào tài liệu — auto-discover là nguồn sự thật. (i-20260905125211-phan-ra-backlog)
- Nội dung dùng chung phải có **một nguồn duy nhất** và được **tham chiếu**, không nhân bản — test tự động chỉ *phát hiện* lệch, không *ngăn* được nó. Khi bỏ một cơ chế nhân bản, phải đổi test sang **chặn tái xuất hiện**, nếu không test sẽ tự pass rỗng. (i-20260905132658-kiem-tra-nhat-quan)
- Domain **không sở hữu dữ liệu** thì **không được quyền ghi**. (i-20260905132658-kiem-tra-nhat-quan)
- Thao tác chạm **hai file** trong một hành động nghiệp vụ phải **write-ahead + idempotent**: ghi bản đích trước, sửa bản nguồn sau; ngắt giữa chừng chỉ được phép **dư**, không được phép **mất**. (i-20260905132658-kiem-tra-nhat-quan)
- Mọi thao tác **ghi** vào tài liệu có cấu trúc phải qua **cổng kiểm cấu trúc** trước; đọc sai thì chạy lại được, ghi sai thì mất dữ liệu. (i-20260905132658-kiem-tra-nhat-quan)
- Ngu canh cua agent **KHONG phai trang thai ben vung**: thu gi can song sot qua nen ngu canh / dut phien phai nam **tren dia**, dang doc lai duoc bang may. (i-20260905133554-chay-tu-dong)
- Voi moi co che khoi phuc: **hien trang file thang so/nhat ky**. So la *y dinh va lich su*, khong phai *su that hien tai* — dao nguoc la duong thang toi viec resume ghi de len viec da xong. (i-20260905133554-chay-tu-dong)
- **Khong tin loi agent, chi tin file tren dia**: moi buoc giao cho sub-agent phai co **cong thoat kiem bang may**, va cong chi duoc bam **hop dong CONVENTION** (ten truong frontmatter, cot registry), khong bam van phong tung lenh. (i-20260905133554-chay-tu-dong)
- Dinh danh moi (ADR, story, integration) dung **timestamp toi giay**, khong dung so thu tu tang dan; day cu giu nguyen, dong bang. (i-20260905133554-chay-tu-dong)
