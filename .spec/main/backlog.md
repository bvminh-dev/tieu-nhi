# Backlog — tieu-nhi (pipeline tài liệu-trước cho Claude Code)

> Tài liệu **sống** (không phải delta, không bất biến). Cập nhật bởi `/tn-backlog`; trạng thái
> story được `/tn-yeu-cau` và `/tn-bao-cao` cập nhật ngược. Quy ước: `.spec/integration/CONVENTION.md` mục 10.
>
> Cập nhật: `2026-09-05` · Nguồn gần nhất: `/tn-backlog` (lần đầu — trước đó dự án không dùng backlog)

# 1. Mục Tiêu & Impact Map

> Goal → Actor → Impact → Epic. Deliverable không truy được ngược lên Goal thì không được vào backlog.

| Goal (KPI đo được) | Actor | Impact mong muốn | Epic phục vụ |
|---|---|---|---|
| **G1 — Không tính năng nào được coi là xong khi chưa chạy thật ít nhất một lần.** KPI: **0** tính năng có ô `code: done` trong `registry.md` mà E2E của nó còn `BLOCKED` | Người dùng toolkit · Maintainer | Tin được rằng `blocked`/`--archive`/`/tn-kiem-tra`/nâng cấp quy ước **thật sự chạy**, chứ không chỉ *được đặc tả đúng* | `E-bao-chung-thuc-thi` |
| **G2 — Người dùng cài, cập nhật và gỡ toolkit an toàn, kiểm chứng được nguồn.** KPI: vòng đời cài đặt đủ 4 thao tác (cài · cập nhật · nâng cấp quy ước · gỡ); **0** thao tác ghi ngoài `.claude/**` + vùng marker `CLAUDE.md` | Người dùng toolkit | Không kẹt khi lên bản mới, không mất tuỳ biến, gỡ sạch được | `E-tin-cay-phan-phoi` |
| **G3 — Backlog và tài liệu nói đúng sự thật theo thời gian.** KPI: `/tn-kiem-tra` trên repo ⇒ **0 lệch `[HIGH]`**; **0** story `done` không truy được về `<id>` | Người dùng toolkit | Tri thức hệ thống không trôi khỏi thực tế khi dự án chạy nhiều năm | `E-bao-chung-thuc-thi` (một phần) |

**Ghi chú truy vết `[MEDIUM]`:** **G1 cắt ngang cả hai epic.** Story
`S-20260905143410-nang-cap-quy-uoc-chay-that` và `S-20260905143415-test-tren-linux-macos` phục vụ
**G1** nhưng nằm trong feature `cai-dat-thu-vien` thuộc `E-tin-cay-phan-phoi`. Đây là hệ quả của
việc Feature chỉ có **một** Epic cha (quy ước mục 10) trong khi mục tiêu "chứng minh đã chạy thật"
áp lên **mọi** feature. Ghi rõ ở đây thay vì bẻ cong cây tổ chức cho vừa mục tiêu.

**Ngoài phạm vi (đã chốt với người dùng, 2026-09-05):**

1. **Đồng bộ Jira/Azure DevOps** — `.spec/` là nguồn sự thật duy nhất. Bonus: tránh biến
   instruction injection từ hệ ngoài thành rủi ro `[HIGH]` (hiện đang là `[LOW]` vì dữ liệu do
   chính người dùng viết).
2. **Tách backlog thành nhiều file theo epic/năm** — giữ mô hình một-file tới khi thật sự chạm
   ngưỡng (~1.000 story). Nợ có chủ đích, đã ghi ở `tech.md`.
3. **Mở rộng `/tn-kiem-tra` sang lệch nội dung** — giữ giới hạn hiện tại: chỉ phủ **lệch liên kết**.
4. **Đổi ADR sang đánh số timestamp** — chấp nhận ADR-008/009/010 mang hai nghĩa ở hai feature.
5. **`chay-tu-dong` / lệnh `/tn-tu-dong`** — xem cảnh báo `[HIGH]` ở mục 10.

# 2. Backbone Hành Trình Người Dùng

> Các hoạt động chính theo trình tự thời gian (Story Mapping). Dùng để phát hiện bước bị hụt.

| # | Hoạt động | Actor | Feature phủ | Lỗ hổng |
|---|---|---|---|---|
| 1 | Chọn nguồn & phiên bản toolkit để tin | Người dùng | `F-cai-dat-thu-vien` | `[HIGH]` chỉ có khuyến nghị trong README, công cụ **không** cho biết đang cài ref nào → `S-...143411` |
| 2 | Cài vào dự án (`npx ... init`) | Người dùng | `F-cai-dat-thu-vien` | `[MEDIUM]` không cảnh báo khi cài nhầm thư mục (không phải gốc dự án) → `S-...143412` |
| 3 | Khởi tạo tài liệu (`/tn-khoi-tao` hoặc greenfield) | Người dùng | `F-cai-dat-thu-vien` | Không phát hiện |
| 4 | Lập backlog (`/tn-backlog`) | Người dùng | `F-phan-ra-backlog` | Không phát hiện |
| 5 | Chạy pipeline một thay đổi (`/tn-yeu-cau` → `/tn-review`) | Người dùng · Agent | (toàn bộ lệnh `tn-*`) | Không phát hiện |
| 6 | Kiểm tài liệu còn nhất quán (`/tn-kiem-tra`) | Người dùng | `F-kiem-tra-nhat-quan` | `[HIGH]` **chưa từng chạy thật trên backlog** → `S-...143401` |
| 7 | Bảo trì backlog theo thời gian (`blocked`, `--archive`) | Người dùng | `F-phan-ra-backlog` | `[HIGH]` **cả hai chưa từng chạy thật** → `S-...143405`, `S-...143407` |
| 8 | Cập nhật toolkit lên bản mới (nâng cấp quy ước) | Người dùng | `F-cai-dat-thu-vien` | `[HIGH]` 4/6 nhánh chưa chạy thật; CONVENTION vừa lên v3 ⇒ mọi dự án cài v2 **sẽ bị DỪNG** → `S-...143410` |
| 9 | **Gỡ toolkit khỏi dự án** | Người dùng | *(chưa có)* | `[MEDIUM]` **bước bị hụt hẳn** — README ghi "sẽ có ở bản sau" từ i-001 → `S-...143413` |
| 10 | Tự động hoá vòng lặp (`/tn-tu-dong`) | Người dùng | `F-chay-tu-dong` | **Cố ý để trống** — xem mục 10 |

# 3. Cây Backlog

```
E-bao-chung-thuc-thi   Chứng minh thứ đã làm thực sự chạy      [P0] [CRITICAL]
├── F-kiem-tra-nhat-quan  Soi nhất quán tri thức hệ thống
│   ├── S-20260905143401-kiem-tra-chay-that-r1-r8   Chạy thật R1–R8 trên backlog thật   [P0] ready
│   ├── S-20260905143402-phan-biet-dang-lam-do      Phân biệt "đang làm dở" vs "bỏ quên" [P2] ready
│   ├── S-20260905143403-soi-frontmatter-mau-thuan  Soi frontmatter tự mâu thuẫn         [P2] ready
│   └── S-20260905143404-loc-bao-cao-theo-muc       Lọc báo cáo theo mức rủi ro          [P3] draft
└── F-phan-ra-backlog     Phân rã & vận hành backlog
    ├── S-20260905143405-blocked-chay-that          Vòng đời `blocked` chạy thật         [P0] ready
    ├── S-20260905143407-archive-chay-that          `--archive` chạy thật (gồm ngắt)     [P0] ready
    ├── S-20260905143408-nguong-nhac-archive        Ngưỡng nhắc archive                  [P2] ready
    └── S-20260905143409-phuc-hoi-tu-archive        Phục hồi story từ archive            [P3] draft

E-tin-cay-phan-phoi    Vòng đời cài đặt đáng tin cậy           [P1] [HIGH]
└── F-cai-dat-thu-vien    Bộ cài tieu-nhi qua npx
    ├── S-20260905143410-nang-cap-quy-uoc-chay-that Nâng cấp quy ước chạy thật (B1–B6)   [P0] ready
    ├── S-20260905143411-biet-phien-ban-nguon       Biết & pin được phiên bản nguồn      [P1] ready
    ├── S-20260905143412-canh-bao-sai-thu-muc       Cảnh báo cài nhầm thư mục            [P1] ready
    ├── S-20260905143413-go-toolkit                 Gỡ toolkit khỏi dự án                [P2] ready
    ├── S-20260905143414-xac-minh-payload           Xác minh payload bằng checksum       [P2] draft
    └── S-20260905143415-test-tren-linux-macos      Bộ test xanh trên Linux/macOS        [P1] ready
```

# 4. Epic

| ID | Tên | Goal phục vụ | Ưu tiên | Rủi ro | Feature con | Trạng thái |
|---|---|---|---|---|---|---|
| `E-bao-chung-thuc-thi` | Chứng minh thứ đã làm thực sự chạy | G1, G3 | `P0` | `[CRITICAL]` — 4 tính năng đang mang nhãn `done` mà chưa chạy thật lần nào; nếu chúng hỏng thì cả pipeline mất tin cậy | `F-kiem-tra-nhat-quan`, `F-phan-ra-backlog` | active |
| `E-tin-cay-phan-phoi` | Vòng đời cài đặt đáng tin cậy | G2 (+ G1 qua 2 story) | `P1` | `[HIGH]` — thiếu hẳn bước gỡ; CONVENTION v3 có thể làm kẹt dự án đã cài v2 | `F-cai-dat-thu-vien` | active |

- `[MEDIUM]` **`E-tin-cay-phan-phoi` chỉ có 1 feature con** — theo checklist #4 đây là dấu hiệu
  *"epic thừa"*. Giữ nguyên vì goal G2 khác hẳn G1 về bản chất (vòng đời cài đặt vs bảo chứng thực
  thi) và sẽ có feature thứ hai khi tách phần *phát hành/versioning* ra khỏi *bộ cài*. Ghi nhận
  thay vì bịa thêm feature cho đủ hình.

# 5. Feature

| ID | Tên (năng lực) | Epic cha | Bounded context | Thư mục `main/feature/` | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| `F-kiem-tra-nhat-quan` | Soi nhất quán tri thức hệ thống (read-only) | `E-bao-chung-thuc-thi` | Consistency Audit | **đã có** | `P0` | đang mở rộng |
| `F-phan-ra-backlog` | Phân rã & vận hành backlog Epic→Feature→Story | `E-bao-chung-thuc-thi` | Backlog Planning | **đã có** | `P0` | đang mở rộng |
| `F-cai-dat-thu-vien` | Cài / cập nhật / gỡ toolkit vào dự án đích | `E-tin-cay-phan-phoi` | Distribution | **đã có** | `P1` | đang mở rộng |
| `F-chay-tu-dong` | *(cố ý không đưa vào backlog lần này — mục 10)* | — | — | **đã có** | — | ngoài backlog |

# 6. Story

> Một bảng cho **mỗi feature**. Mỗi story là **lát cắt dọc** — nếu tên story là tên tầng kỹ thuật
> thì đó là task, phải cắt lại.

## `F-kiem-tra-nhat-quan` — Soi nhất quán tri thức hệ thống

| ID | Story (giá trị người dùng) | Tiêu chí chấp nhận (tóm tắt) | Ưu tiên | Ước lượng | Phụ thuộc | Kỹ thuật cắt | Trạng thái | Integration | Cập nhật |
|---|---|---|---|---|---|---|---|---|---|
| `S-20260905143401-kiem-tra-chay-that-r1-r8` | Là người dùng, tôi chạy `/tn-kiem-tra` trên dự án **có backlog thật** và nhận báo cáo lệch đúng luật, đúng mức — để tin được tài liệu của mình | 1) cây `.spec/` sạch ⇒ in *"nhất quán"*, 0 lệch; 2) (ngoại lệ) dựng cây cố ý gãy **từng** luật R1–R8 ⇒ mỗi ca báo **đúng mã luật + đúng mức**; 3) R1 phân mức theo DT-1 (`done`/`in-integration` ⇒ HIGH · chỉ `draft`/`ready`/`blocked` ⇒ MEDIUM); 4) `i-000` **được miễn trừ** ở R4; 5) `backlog.md` hỏng cấu trúc ⇒ báo HIGH, **dừng phần backlog**, phần khác vẫn kiểm; 6) **cross-cutting:** ảnh chụp `.spec/` trước/sau **giống hệt** (read-only); 7) báo cáo in rõ giới hạn *"không phủ lệch nội dung"* | `P0` | M | — | SPIDR: Rules | ready | — | 2026-09-05 |
| `S-20260905143402-phan-biet-dang-lam-do` | Là người dùng có nhiều integration chạy song song, tôi không bị `/tn-kiem-tra` báo nhiễu cho feature **đang làm dở giữa pipeline** | 1) feature có dòng `registry.md` với ô stage còn `—` ⇒ xếp *"đang làm dở"*, **không** báo MEDIUM; 2) (ngoại lệ) feature **không có** dòng registry nào ⇒ vẫn báo `[MEDIUM]` *"bị bỏ quên"*; 3) báo cáo nêu rõ hai loại khác nhau | `P2` | S | — | SPIDR: Rules | ready | — | 2026-09-05 |
| `S-20260905143403-soi-frontmatter-mau-thuan` | Là người dùng, tôi được cảnh báo khi một doc có frontmatter **tự mâu thuẫn**, để không đi tiếp trên nền sai | 1) `status: approved` mà `open_questions > 0` ⇒ báo `[HIGH]`; 2) `stage` không khớp tên file ⇒ `[MEDIUM]`; 3) (ngoại lệ) doc thiếu hẳn frontmatter ⇒ `[HIGH]`, nêu tên file; 4) **cross-cutting:** vẫn read-only | `P2` | S | — | SPIDR: Data | ready | — | 2026-09-05 |
| `S-20260905143404-loc-bao-cao-theo-muc` | Là người dùng dự án lớn, tôi lọc báo cáo lệch theo mức rủi ro để đọc được phần quan trọng | 1) `--muc HIGH` chỉ in lệch HIGH+; 2) (ngoại lệ) mức không hợp lệ ⇒ báo lỗi, không chạy im lặng | `P3` | S | `S-...143401` | SPIDR: Interfaces | **draft** — thiếu DoR #2: chưa chốt ngưỡng backlog bao lớn thì lọc mới đáng, và có cần lọc theo luật (R1–R8) chứ không chỉ theo mức không | — | 2026-09-05 |

## `F-phan-ra-backlog` — Phân rã & vận hành backlog

| ID | Story (giá trị người dùng) | Tiêu chí chấp nhận (tóm tắt) | Ưu tiên | Ước lượng | Phụ thuộc | Kỹ thuật cắt | Trạng thái | Integration | Cập nhật |
|---|---|---|---|---|---|---|---|---|---|
| `S-20260905143405-blocked-chay-that` | Là người dùng, tôi đánh dấu story đang chờ yếu tố ngoài và hệ thống **thật sự ngăn** tôi chọn nhầm nó vào integration | 1) `ready → blocked` kèm lý do ⇒ ô trạng thái thành `blocked — <yếu tố chờ>`, nhật ký mục 10 có dòng mới; 2) `--stories` với story `blocked` ⇒ **TỪ CHỐI** và in **lý do chặn + yếu tố chờ**; 3) gỡ về `ready` ⇒ chọn được; 4) (ngoại lệ) 4 chuyển lậu bị chặn: `draft→blocked`, `blocked→in-integration`, `in-integration→blocked`, `done→*`; 5) (ngoại lệ) danh sách lẫn 1 story `blocked` ⇒ **từ chối toàn bộ**, không xử lý một phần; 6) **cross-cutting:** đặt `blocked` bỏ trống lý do ⇒ `/tn-kiem-tra` báo R6 | `P0` | M | — | SPIDR: Paths | ready | — | 2026-09-05 |
| `S-20260905143407-archive-chay-that` | Là người dùng, tôi archive story đã xong để backlog gọn mà **vẫn truy được** về `<id>` đã làm nó | 1) `--archive` ⇒ story vào `backlog-archive.md`, `backlog.md` còn **tombstone 1 dòng**, nhật ký ở **cả hai** file; 2) (ngoại lệ) **ngắt sau bước ghi archive** ⇒ chạy lại nhận ra ID đã có, **không nhân đôi**, chỉ ghi nốt tombstone; 3) (ngoại lệ) `backlog.md` hỏng cấu trúc ⇒ **TỪ CHỐI ghi**, file **nguyên vẹn**; 4) (ngoại lệ) không có story `done`/`dropped` ⇒ thông báo, **không tạo file rỗng**; 5) chỉ `done`/`dropped` bị chuyển, 4 trạng thái kia nguyên vẹn; 6) **cross-cutting:** sau archive, `/tn-kiem-tra` **không** báo dương tính giả (R7/R8 sạch) | `P0` | M | `S-...143405` | SPIDR: Paths | ready | — | 2026-09-05 |
| `S-20260905143408-nguong-nhac-archive` | Là người dùng, tôi được nhắc *"backlog quá dài, cân nhắc archive"* trước khi nó thành vấn đề | 1) vượt ngưỡng ⇒ `/tn-kiem-tra` và `/tn-backlog` in gợi ý kèm số story `done`; 2) (ngoại lệ) dưới ngưỡng ⇒ **im lặng**, không làm nhiễu; 3) ngưỡng ghi trong CONVENTION, không viết cứng rải rác | `P2` | S | `S-...143407` | SPIDR: Rules | ready | — | 2026-09-05 |
| `S-20260905143409-phuc-hoi-tu-archive` | Là người dùng, tôi phục hồi một story đã archive khi cần làm lại việc đó | 1) phục hồi ⇒ story về `backlog.md`, tombstone bị gỡ, nhật ký cả hai file; 2) (ngoại lệ) ID đã tồn tại ở `backlog.md` ⇒ từ chối (R8) | `P3` | M | `S-...143407` | SPIDR: Paths | **draft** — thiếu DoR #2 và Business Rule: **chưa chốt** có cho phép phục hồi hay không (mục *Business Rule Còn Thiếu* của `phan-ra-backlog/frd.md`); nếu không cho thì story này `dropped` | — | 2026-09-05 |

## `F-cai-dat-thu-vien` — Cài / cập nhật / gỡ toolkit

| ID | Story (giá trị người dùng) | Tiêu chí chấp nhận (tóm tắt) | Ưu tiên | Ước lượng | Phụ thuộc | Kỹ thuật cắt | Trạng thái | Integration | Cập nhật |
|---|---|---|---|---|---|---|---|---|---|
| `S-20260905143410-nang-cap-quy-uoc-chay-that` | Là người dùng đã cài bản cũ, tôi cập nhật toolkit và **được dẫn qua** việc nâng cấp quy ước mà **không mất tuỳ biến** của mình | 1) bản thể hiện cũ hơn seed ⇒ **DỪNG** + in **diff** + gợi ý cờ, **không** ghi đè; 2) chạy lại có `--nang-cap-quy-uoc` ⇒ backup `.bak-<ts>` **trước** (nội dung là bản **CŨ**), ghi bản mới, append `live-spec.md`; 3) (ngoại lệ) cùng phiên bản ⇒ no-op, **không** backup thừa, **không** ghi đè bản đã tuỳ biến; 4) (ngoại lệ) seed cũ hơn ⇒ cảnh báo, **KHÔNG** hạ cấp; 5) (ngoại lệ) thiếu dòng phiên bản ⇒ DỪNG; 6) **cross-cutting:** không thao tác nào ghi ra ngoài `.claude/**` + `.spec/integration/CONVENTION.md` | `P0` | M | — | SPIDR: Paths | ready | — | 2026-09-05 |
| `S-20260905143411-biet-phien-ban-nguon` | Là người dùng, tôi biết **chính xác** mình đang cài phiên bản/commit nào và được cảnh báo nếu cài từ ref di động | 1) `init` in rõ nguồn + ref/commit đang cài, ghi vào manifest; 2) (ngoại lệ) cài từ nhánh mặc định (ref di động) ⇒ **cảnh báo** kèm gợi ý `#<sha>`; 3) `--dry-run` cũng in thông tin này; 4) **cross-cutting:** đây là kiểm soát supply-chain, không được im lặng | `P1` | M | — | SPIDR: Rules | ready | — | 2026-09-05 |
| `S-20260905143412-canh-bao-sai-thu-muc` | Là người dùng lỡ chạy `init` ở nhầm thư mục, tôi **được cảnh báo trước khi có gì bị ghi** | 1) thư mục đích không có dấu hiệu gốc dự án (`.git`/`package.json`/tương đương) ⇒ **cảnh báo + hỏi xác nhận** trước khi ghi; 2) (ngoại lệ) `--dry-run` vẫn cảnh báo nhưng không hỏi; 3) đã là gốc dự án ⇒ im lặng, không làm phiền; 4) **cross-cutting:** giữ nguyên jail `realpath(target)`, không nới ranh giới ghi | `P1` | S | — | SPIDR: Rules | ready | — | 2026-09-05 |
| `S-20260905143413-go-toolkit` | Là người dùng muốn thôi dùng toolkit, tôi **gỡ sạch bằng một lệnh** và khôi phục được `CLAUDE.md` như trước | 1) `uninstall` xoá đúng các file trong manifest, gỡ khối giữa marker, **giữ nguyên** phần `CLAUDE.md` của dự án; 2) (ngoại lệ) file đã bị người dùng sửa ⇒ **hỏi** trước khi xoá, không xoá mù; 3) (ngoại lệ) không có manifest ⇒ từ chối, hướng dẫn gỡ tay; 4) `--dry-run` liệt kê thứ sẽ xoá; 5) **cross-cutting:** không đụng `.spec/` — tài liệu là tài sản của dự án | `P2` | M | — | SPIDR: Paths | ready | — | 2026-09-05 |
| `S-20260905143414-xac-minh-payload` | Là người dùng, tôi xác minh payload cài về **đúng bản maintainer phát hành** | 1) `init` kiểm checksum payload, lệch ⇒ **từ chối cài**; 2) (ngoại lệ) thiếu file checksum ⇒ cảnh báo rõ, để người dùng quyết | `P2` | L | `S-...143411` | SPIDR: Spike | **draft** — thiếu DoR #2 và #6: chưa chốt **ai ký / ký bằng gì / verify ở đâu**; `npx github:` không có kênh phân phối chữ ký sẵn ⇒ cần **spike** trước khi ước lượng | — | 2026-09-05 |
| `S-20260905143415-test-tren-linux-macos` | Là maintainer, tôi biết bộ test xanh trên **Linux/macOS** chứ không chỉ Windows, để không phát hành bản hỏng ở nền tảng khác | 1) chạy `npm test` trên Linux hoặc macOS ⇒ **2 ca symlink `TC-12` PASS** (hiện `FAIL EPERM` trên Windows); 2) (ngoại lệ) nếu FAIL thật ⇒ ghi defect, **không** đổ cho môi trường; 3) kết quả ghi vào `report.md` của integration tương ứng | `P1` | S | — | SPIDR: Interfaces | ready | — | 2026-09-05 |

### Đã archive (tombstone)

Không phát hiện — chưa lần archive nào. Bảng sẽ xuất hiện khi chạy `/tn-backlog --archive`.

# 7. Cross-cutting & Ràng Buộc Phi Chức Năng

> ⚠️ Các mục này **không** được là story riêng ở cuối backlog — chúng là tiêu chí chấp nhận **bên
> trong** từng story. Bảng này ghi rõ mỗi ràng buộc áp vào những story nào.

| Ràng buộc | Áp dụng cho story | Biểu hiện trong tiêu chí chấp nhận |
|---|---|---|
| **Ranh giới quyền ghi** (`.claude/**` + marker `CLAUDE.md`; **cấm** ghi `.spec/` từ bộ cài — ADR-016) | `S-...143410`, `S-...143411`, `S-...143412`, `S-...143413`, `S-...143414` | AC nêu rõ phạm vi ghi; `uninstall` **không đụng** `.spec/` |
| **Read-only tuyệt đối** của `/tn-kiem-tra` (ADR-015) | `S-...143401`, `S-...143402`, `S-...143403`, `S-...143404` | AC bắt buộc: ảnh chụp `.spec/` trước/sau **giống hệt** |
| **Không mất dữ liệu khi ghi** (write-ahead + idempotent + cổng cấu trúc — ADR-019/020) | `S-...143407`, `S-...143409` | AC có ca **ngắt giữa chừng** và ca **cấu trúc hỏng** |
| **Audit / truy vết** | `S-...143405`, `S-...143407`, `S-...143409`, `S-...143410`, `S-...143413` | Mọi thao tác ghi đều append nhật ký (backlog **hai đầu**, hoặc `live-spec.md`) |
| **Supply chain** (nguồn chính thức, pin commit, review diff) | `S-...143411`, `S-...143414` | Cảnh báo ref di động; từ chối payload lệch checksum |
| **Dữ liệu kinh doanh trong `.spec/`** (backlog chứa KPI chưa công bố) | `S-...143401`, `S-...143402`, `S-...143403` | Báo cáo in ra stdout ⇒ nhắc cân nhắc trước khi chia sẻ log |
| **Không viết cứng số lượng** command/skill (auto-discover là nguồn sự thật) | `S-...143411`, `S-...143413` | Tài liệu & test diễn đạt theo thuộc tính, không theo con số |
| **Tương thích ngược** | tất cả | Dự án không dùng backlog/archive/blocked vẫn chạy y như cũ |

# 8. Phụ Thuộc & Thứ Tự Đề Xuất

**Walking skeleton (`P0` — không có thì không tin được phần còn lại):**
`S-20260905143401-kiem-tra-chay-that-r1-r8` · `S-20260905143405-blocked-chay-that` ·
`S-20260905143407-archive-chay-that` · `S-20260905143410-nang-cap-quy-uoc-chay-that`

> **Vì sao đúng bốn story này là walking skeleton:** cả bốn tính năng đang mang nhãn `code: done`
> trong `registry.md` nhưng **chưa chạy thật lần nào** (7/8 E2E `BLOCKED`). Chừng nào chưa chạy,
> mọi ước lượng và mọi tính năng xây tiếp lên chúng đều **không đáng tin**. Đây không phải "thêm
> test" — đây là **xác minh rằng sản phẩm tồn tại**.

| Đợt | Story | Lý do xếp trước | Rủi ro nếu trễ |
|---|---|---|---|
| **1** | `S-...143405` → `S-...143407` | `--archive` cần story `done` để archive ⇒ phải có vòng đời trạng thái chạy trước. Cùng feature, chung thiết kế + chung bộ test | `[HIGH]` — hai tính năng vận hành backlog chưa bao giờ được chứng minh; lỗi thứ tự ghi của `--archive` là **mất dữ liệu** |
| **2** | `S-...143401` | Cần backlog thật (có sau đợt 1) để dựng đủ ca R1–R8, gồm R6/R7/R8 vốn phụ thuộc `blocked`/tombstone | `[HIGH]` — lệnh soi nhất quán mà chính nó chưa được soi |
| **3** | `S-...143410` | Độc lập; nhưng **cấp bách theo lịch**: CONVENTION vừa lên v3 ⇒ mọi dự án đã cài v2 sẽ bị DỪNG ngay lần chạy lệnh kế tiếp | `[CRITICAL]` nếu có người dùng ngoài đã cài v2 — họ **kẹt** cho tới khi luồng nâng cấp được chứng minh chạy |
| 4 | `S-...143415`, `S-...143411`, `S-...143412` | Nền phân phối; độc lập nhau, làm song song được | `[MEDIUM]` |
| 5 | `S-...143402`, `S-...143403`, `S-...143408`, `S-...143413` | Mở rộng sau khi nền đã vững | `[LOW]` |
| 6 | `S-...143404`, `S-...143409`, `S-...143414` | Còn `draft` — refine trước | `[LOW]` |

**Phụ thuộc ngoài:** `S-...143415` cần **máy/CI Linux hoặc macOS** — đây là phụ thuộc ngoài duy nhất
và là lý do 2 ca symlink chưa bao giờ được phủ. `S-...143414` cần chốt hạ tầng ký/phát hành.

**Phụ thuộc vòng phát hiện được:** Không phát hiện.

# 9. Đề Xuất Nhóm Story Cho Integration

> Mặc định: **1 feature + 3–8 story**. Chỉ gộp story khi **chung thiết kế + chung rủi ro bảo mật
> + chung bộ test**. Nhiều feature trong một integration là ngoại lệ, phải nêu lý do.

| Nhóm | Feature | Story | Lý do gộp | Đủ DoR? | Lệnh chạy |
|---|---|---|---|---|---|
| **N1** | `F-phan-ra-backlog` | `S-20260905143405-blocked-chay-that`, `S-20260905143407-archive-chay-that`, `S-20260905143408-nguong-nhac-archive` | Chung máy trạng thái story · chung file `backlog.md`/`backlog-archive.md` · chung bộ test E2E (đều cần dựng backlog thật) · chung rủi ro *mất dữ liệu khi ghi* | ✅ | `/tn-yeu-cau --stories S-20260905143405-blocked-chay-that,S-20260905143407-archive-chay-that,S-20260905143408-nguong-nhac-archive` |
| **N2** | `F-kiem-tra-nhat-quan` | `S-20260905143401-kiem-tra-chay-that-r1-r8`, `S-20260905143402-phan-biet-dang-lam-do`, `S-20260905143403-soi-frontmatter-mau-thuan` | Chung bộ luật đối chiếu · chung ràng buộc read-only · chung cách dựng cây `.spec/` giả để test | ✅ | `/tn-yeu-cau --stories S-20260905143401-kiem-tra-chay-that-r1-r8,S-20260905143402-phan-biet-dang-lam-do,S-20260905143403-soi-frontmatter-mau-thuan` |
| **N3** | `F-cai-dat-thu-vien` | `S-20260905143410-nang-cap-quy-uoc-chay-that`, `S-20260905143411-biet-phien-ban-nguon`, `S-20260905143412-canh-bao-sai-thu-muc`, `S-20260905143415-test-tren-linux-macos` | Chung `src/install.js` + `src/resolver.js` · chung threat model supply-chain + ranh giới ghi · chung sandbox functional test | ✅ | `/tn-yeu-cau --stories S-20260905143410-nang-cap-quy-uoc-chay-that,S-20260905143411-biet-phien-ban-nguon,S-20260905143412-canh-bao-sai-thu-muc,S-20260905143415-test-tren-linux-macos` |
| N4 | `F-cai-dat-thu-vien` | `S-20260905143413-go-toolkit` | Vòng đời gỡ — thiết kế và rủi ro khác hẳn N3 (xoá file vs ghi file) | ✅ nhưng **chỉ 1 story** ⇒ nên gộp thêm khi có story cùng chủ đề, hoặc chấp nhận chi phí 6 doc | `/tn-yeu-cau --stories S-20260905143413-go-toolkit` |
| N5 | hỗn hợp | `S-...143404`, `S-...143409`, `S-...143414` | — | ❌ cả ba còn `draft` | (refine bằng `/tn-backlog` trước) |

**Khuyến nghị thứ tự:** **N1 → N2 → N3**. N1 trước vì N2 cần backlog thật (có `blocked` + tombstone)
mới dựng đủ ca cho R6/R7/R8.

# 10. Phát Hiện Khi Phân Rã & Nhật Ký Thay Đổi

**Phát hiện:**

- `[HIGH]` **(Traceability #14 · 100% rule #9)** **`F-chay-tu-dong` bị cố ý loại khỏi backlog theo
  quyết định của người dùng (2026-09-05).** Thư mục `.spec/main/feature/chay-tu-dong/` **đang tồn
  tại** và có dòng trong `feature-index.md`, nhưng backlog không biết tới nó ⇒ backlog **không còn
  là bức tranh đầy đủ** của việc cần làm. Tôi đã nêu rủi ro này trước khi hỏi và người dùng vẫn
  chọn phương án đó; ghi lại ở đây để nó **không bị mất** thay vì im lặng chấp nhận.
  *Hệ quả cụ thể:* 4 mục `[CRITICAL]` của feature đó (self-approval · idempotency của `/tn-yeu-cau`
  · ai duyệt tài liệu trong chế độ auto · cấm `git push`/publish trong auto-run) **không** có story
  nào trong backlog. Chúng đang được integration song song `i-20260905133554-chay-tu-dong` xử lý.
  *Việc cần làm:* khi integration đó xong (hoặc bị bỏ dở), **chạy lại `/tn-backlog`** để đưa
  `F-chay-tu-dong` vào backlog. Nếu nó bị bỏ dở mà không ai chạy lại, 4 mục `[CRITICAL]` sẽ **thất
  lạc vĩnh viễn** — đúng loại vấn đề mà bước 0.5 sinh ra để chống. _(Functional Decomposition)_
- `[HIGH]` **(#14 Traceability)** **Bốn tính năng mang nhãn `code: done` trong `registry.md` nhưng
  chưa chạy thật lần nào** (`blocked` · `--archive` · `/tn-kiem-tra` · luồng nâng cấp quy ước) —
  7/8 E2E của `i-20260905132658` ghi `BLOCKED`. Nhãn `done` ở registry hiện chỉ có nghĩa *"đã viết
  xong chỉ dẫn"*, không có nghĩa *"đã chạy được"*. Đây là lý do G1 được chọn làm goal chính.
  _(Traceability)_
- `[MEDIUM]` **(#4 Functional Decomposition)** `E-tin-cay-phan-phoi` chỉ có **1 feature con** — dấu
  hiệu epic thừa. Giữ nguyên vì goal khác bản chất; sẽ tách feature *phát hành/versioning* khi
  `S-...143411` và `S-...143414` đủ lớn.
- `[MEDIUM]` **(#9 MECE)** **G1 cắt ngang hai epic** — `S-...143410` và `S-...143415` phục vụ G1
  nhưng nằm trong feature thuộc `E-tin-cay-phan-phoi`. Không bẻ cây tổ chức cho vừa; ghi rõ ở
  Impact Map.
- `[MEDIUM]` **(#3 Backbone)** **Bước 9 của hành trình (gỡ toolkit) bị hụt hẳn** từ i-001 — README
  ghi *"sẽ có ở bản sau"*. Đã thành `S-...143413`.
- `[MEDIUM]` **(#12 Cross-cutting)** Bốn story P0 đều là *"chạy thật cái đã đặc tả"*. Có nguy cơ bị
  đọc nhầm thành *"thêm test"* rồi bị hạ ưu tiên. Đã viết tiêu chí chấp nhận theo **hành vi người
  dùng quan sát được**, không theo tên test, đúng luật vertical slice.
- `[LOW]` **(#11 Sizing)** Phân bố story lệch nhẹ về `F-cai-dat-thu-vien` (6 story) — chấp nhận
  được, chưa tới ngưỡng "feature thực chất là epic" (>15).
- `[LOW]` **(#2 Actor)** Actor **Maintainer** chỉ có đúng một story (`S-...143415`). Không phải
  thừa actor: phần lớn việc của maintainer nằm ở chính pipeline `tn-*`, không cần story riêng.

**Story thu hồi từ `frd.md` hiện có** (mục *Còn Thiếu* bị chôn trong delta bất biến):

| Nguồn | Mục gốc | Story tạo ra |
|---|---|---|
| `main/feature/cai-dat-thu-vien/frd.md` | `[HIGH]` *Chưa định nghĩa phiên bản/tag mà `npx github:` sẽ fetch* (i-001) | `S-20260905143411-biet-phien-ban-nguon` |
| `main/feature/cai-dat-thu-vien/frd.md` | `[HIGH]` *Kiểm tra cwd hợp lệ… cảnh báo nếu không phải thư mục gốc dự án* (i-001) — phần "quyền ghi" **đã** làm (`fs.accessSync(W_OK)`), phần "cảnh báo sai thư mục" **chưa** | `S-20260905143412-canh-bao-sai-thu-muc` |
| `main/feature/cai-dat-thu-vien/frd.md` | `[MEDIUM]` *Chưa có lệnh gỡ/cleanup (`uninstall`)* (i-001) | `S-20260905143413-go-toolkit` |
| `main/feature/cai-dat-thu-vien/security.md` | `[MEDIUM]` *Cân nhắc checksum/chữ ký payload* | `S-20260905143414-xac-minh-payload` |
| `main/feature/kiem-tra-nhat-quan/frd.md` | `[MEDIUM]` *Chưa quy định có soi frontmatter mâu thuẫn không* | `S-20260905143403-soi-frontmatter-mau-thuan` |
| `main/feature/kiem-tra-nhat-quan/frd.md` | `[LOW]` *Cờ `--muc` lọc đầu ra* | `S-20260905143404-loc-bao-cao-theo-muc` |
| `main/feature/phan-ra-backlog/frd.md` | `[MEDIUM]` *Chưa có ngưỡng nhắc archive* | `S-20260905143408-nguong-nhac-archive` |
| `main/feature/phan-ra-backlog/frd.md` | `[LOW]` *Chưa quy định story archive có được phục hồi ngược không* | `S-20260905143409-phuc-hoi-tu-archive` |
| `i-20260905132658/report.md` | `[HIGH]` *7/8 E2E BLOCKED* · `[MEDIUM]` *chạy test trên Linux/macOS* · `[MEDIUM]` *phân biệt feature đang làm dở* | `S-...143401`, `S-...143405`, `S-...143407`, `S-...143410`, `S-...143415`, `S-...143402` |

**Mục *Còn Thiếu* đã đối chiếu và KHÔNG tạo story** (đã đóng — luật mục 2 của `/tn-backlog`):

| Nguồn | Mục | Đã đóng bởi |
|---|---|---|
| `cai-dat-thu-vien/frd.md` | `[HIGH]` *Bỏ khối nhúng làm mất mốc so sánh phiên bản* | CONVENTION v3 mục 11 + ADR-016 + test U-K15 |
| `cai-dat-thu-vien/frd.md` | `[HIGH]` *Chưa có luồng nâng cấp quy ước* | ADR-016 (`--nang-cap-quy-uoc`, 6 nhánh) — **đã đặc tả**, còn `S-...143410` để **chạy thật** |
| `cai-dat-thu-vien/frd.md` | `[HIGH]` *`validateSource()` phải bắt buộc có seed* | ADR-017 + `validateConventionSeed()` + U-K05/06/07 PASS |
| `cai-dat-thu-vien/frd.md` | `[HIGH]` *Quy tắc xác định file thuộc sở hữu tieu-nhi* | ADR-007 whitelist auto-discover (i-001, đã code) |
| `kiem-tra-nhat-quan/frd.md` | `[HIGH]` *Cách phát hiện `backlog.md` hỏng cấu trúc* | ADR-020 cổng cấu trúc + CONVENTION mục 10.1 |
| `kiem-tra-nhat-quan/frd.md` | `[HIGH]` *Bộ luật R1–R8 phải chốt dứt điểm* | `tech.md` + CONVENTION mục 12 + test U-K10/11/12 |
| `phan-ra-backlog/frd.md` | `[HIGH]` *Hỏng cấu trúc nâng lên HIGH vì `--archive` ghi* | ADR-020 |

**Nhật ký:**

## [2026-09-05] /tn-backlog
- **Tạo mới backlog** (trước đó dự án không dùng backlog — `backlog.md` chưa tồn tại, không có ID cũ để MERGE).
- Thêm epic: `E-bao-chung-thuc-thi`, `E-tin-cay-phan-phoi`.
- Thêm feature: `F-kiem-tra-nhat-quan`, `F-phan-ra-backlog`, `F-cai-dat-thu-vien` (cả ba đã có thư mục `main/feature/`).
- Thêm **14 story**: `S-20260905143401…143415` (bỏ `143406` — timestamp trùng giây khi sinh loạt).
- Trạng thái: **11 `ready`** · **3 `draft`** (`S-...143404`, `S-...143409`, `S-...143414` — lý do ghi trong ô Trạng thái). **0 `blocked`** · **0 `dropped`**.
- Quyết định người dùng chốt: goal chính **G1** · P0 = 4 story "chạy thật" · **loại `F-chay-tu-dong`** khỏi backlog lần này (rủi ro đã ghi ở *Phát hiện* `[HIGH]`) · 4 mục ngoài phạm vi.
- **KHÔNG** động vào `registry.md` — `/tn-backlog` không tạo integration.
