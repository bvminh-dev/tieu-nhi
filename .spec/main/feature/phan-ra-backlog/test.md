---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: test
status: approved
open_questions: 0
updated: 2026-09-05
---

> `[i-20260905125211-phan-ra-backlog]` thay thế (sau /tn-review): mở đường `in-integration → ready` (BUG-006) — ma trận cũ khoá chết story khi integration bị bỏ dở. Story ID đổi sang `S-<yyyyMMddHHmmss>-<slug>` (BUG-002).

# Phân Tích Requirement

Đối tượng kiểm thử chia làm hai loại, cần hai cách kiểm khác nhau:

| Loại | Nội dung | Kiểm bằng |
|---|---|---|
| **A. Cơ khí phân phối** | File mới có được nhặt & copy đúng không; CONVENTION 3 bản có khớp không; block ↔ `CLAUDE.md` | **Tự động** (`node --test`) — đo được, phải xanh |
| **B. Chỉ dẫn cho agent** | Lệnh có kiểm DoR không, có TỪ CHỐI story `draft` không, có MERGE giữ ID không | **Kiểm tài liệu** — đọc & đối chiếu; **không** có runtime để chạy |

Loại B **không tự động hóa được** ở tầng này (không có bộ mô phỏng agent). Ghi nhận trung thực thay vì giả vờ có coverage.

# Test Conditions

| TCond | Điều kiện | Loại |
|---|---|---|
| TCond-01 | Nguồn phân phối chứa đủ command + skill mới | A |
| TCond-02 | Ba bản CONVENTION nhúng khớp bản chuẩn | A |
| TCond-03 | Phần pipeline của `assets/claude-block.md` khớp `CLAUDE.md` repo | A |
| TCond-04 | Cài vào dự án trống → có mặt skill/command mới | A |
| TCond-05 | Cài lại (idempotent) → không nhân đôi, không mất file | A |
| TCond-06 | Hành vi cũ không đổi khi dự án không dùng backlog | A+B |
| TCond-07 | Gate DoR: story `draft` bị từ chối | B |
| TCond-08 | MERGE backlog giữ nguyên ID & trạng thái | B |
| TCond-09 | Trạng thái story chuyển đúng chủ sở hữu (mục 10) | B |
| TCond-10 | Chọn story chéo feature → cảnh báo `[HIGH]` | B |

# Test Scenarios

- **TS-01** Phân phối: nguồn → validate → copy → dự án đích dùng được `/tn-backlog`.
- **TS-02** Nhất quán quy ước: sửa CONVENTION → 3 bản nhúng phải theo.
- **TS-03** Tương thích ngược: dự án đã cài bản cũ, không có `backlog.md` → `/tn-yeu-cau` chạy như trước.
- **TS-04** Vòng đời story: `draft` → `ready` → `in-integration` → `done`.
- **TS-05** Nhánh từ chối: story sai trạng thái/không tồn tại/chéo feature.

# Test Cases

| ID | Tiền đề | Bước | Dữ liệu vào | Kết quả mong đợi | Kỹ thuật |
|---|---|---|---|---|---|
| TC-B01 | Repo nguồn | Gọi `discoverOwnedFiles()` + `validateSource()` | — | Trả về **11 command, 9 skill**; danh sách chứa `tn-backlog.md` và 4 file `skills/phan-ra-backlog/**` | Use Case |
| TC-B02 | Repo nguồn | So khối nhúng trong `tn-yeu-cau.md` với `.spec/integration/CONVENTION.md` | — | Khớp **từng ký tự** sau khi chuẩn hóa line-ending | Equivalence |
| TC-B03 | Repo nguồn | Như TC-B02 cho `tn-khoi-tao.md` | — | Khớp | Equivalence |
| TC-B04 | Repo nguồn | Như TC-B02 cho `tn-backlog.md` | — | Khớp | Equivalence |
| TC-B05 | Repo nguồn | So phần pipeline `assets/claude-block.md` với `CLAUDE.md` | — | Khớp; phần *Rules* của `CLAUDE.md` **giữ nguyên**, không bị block ghi đè | Use Case |
| TC-B06 | Thư mục trống | Chạy `init` | — | `.claude/commands/tn-backlog.md` tồn tại; `.claude/skills/phan-ra-backlog/` có đủ SKILL.md + 2 references + 1 template | Use Case |
| TC-B07 | Đã cài | Chạy `init` lần 2 | — | Không nhân đôi block `CLAUDE.md`; file mới vẫn còn; có backup | Idempotency |
| TC-B08 | Đã cài bản cũ (không có backlog) | Chạy `init` | — | Bổ sung command/skill mới, **không xóa** command/skill cũ | Regression |
| TC-B09 | Repo nguồn | Kiểm `package.json > files` | — | **Không** chứa `.spec` (chặn rò rỉ backlog nội bộ — security khuyến nghị 2) | Negative |
| TC-B10 | Dự án không có `backlog.md` | `/tn-yeu-cau "mô tả tự do"` | mô tả | Chạy như cũ; `backlog_items: []`; không lỗi | Regression |
| TC-B11 | Backlog có `S-<ts>-x` trạng thái `draft` | `/tn-yeu-cau --stories S-<ts>-x` | story draft | **TỪ CHỐI**, in điều kiện DoR còn thiếu, không tạo `<id>` | Negative |
| TC-B12 | Backlog có `S-<ts>-x` `ready` | `/tn-yeu-cau --stories S-<ts>-x` | story ready | Tạo `<id>`; story → `in-integration`; cột Integration = `<id>`; `backlog_items` chứa `S-<ts>-x` | Use Case |
| TC-B13 | Story ID không tồn tại | `/tn-yeu-cau --stories S-00000000000000-khong-ton-tai` | ID sai | DỪNG; in danh sách story `ready` | Negative |
| TC-B14 | Story đã `done` | `/tn-yeu-cau --stories S-<ts>-x` | story done | DỪNG; báo `<id>` đã xử lý | Negative |
| TC-B15 | Chọn story thuộc 2 feature | `/tn-yeu-cau --stories S-<ts>-a,S-<ts2>-b` | 2 feature | Cảnh báo `[HIGH]` + hỏi xác nhận; mặc định đề nghị tách | Negative |
| TC-B16 | Backlog đã có `S-<ts>-x..03` | Chạy lại `/tn-backlog` | — | ID **không đổi**, trạng thái **không đổi**; story mới nhận ID timestamp mới | Idempotency |
| TC-B17 | một story bị bỏ | `/tn-backlog` đánh dropped | — | Dòng **vẫn còn** + lý do; story mới sau đó là ID timestamp mới, **không tái dùng** số cũ | State Transition |
| TC-B18 | `<id>` có `backlog_items`, test PASS | `/tn-bao-cao` | report PASS | Story → `done` | State Transition |
| TC-B19 | `<id>` có `backlog_items`, test FAIL | `/tn-bao-cao` | report FAIL | Story **giữ** `in-integration`; ghi lý do vào nhật ký | State Transition |
| TC-B20 | FRD dừng `needs-clarification` | `/tn-yeu-cau --stories S-<ts>-x` | còn open question | Story **giữ** `ready`, không đổi trạng thái | State Transition |

# Boundary Values

| Tham số | Dưới ngưỡng | Biên | Trên ngưỡng | Ghi chú |
|---|---|---|---|---|
| Số story / integration | 1–2 | **3** và **8** | ≥ 9 | Khuyến nghị, **không chặn cứng** — chỉ cảnh báo |
| Số feature / integration | — | **1** | ≥ 2 | ≥ 2 ⇒ cảnh báo `[HIGH]` + xác nhận |
| Số story / feature | 1 | — | > 15 | 1 ⇒ tầng feature thừa; > 15 ⇒ thực chất là epic |
| Số feature / epic | 1 | — | > 8 | Ngoài khoảng ⇒ nghi vấn chia sai tầng |
| `<nn>` trong story ID | `01` | `01`, `99` | `100` | Hai chữ số — **> 99 story/feature là chưa định nghĩa** ⇒ xem *Missing Test Coverage* |
| Điều kiện DoR | 5/6 | **6/6** | — | Đủ 6 mới `ready`; 5 vẫn là `draft` |

# Equivalence Partitions

| Phân vùng | Đại diện hợp lệ | Đại diện không hợp lệ |
|---|---|---|
| Trạng thái story khi chọn | `ready` | `draft`, `in-integration`, `done`, `dropped` |
| Định dạng story ID | `S-20260905125211-cai-dat` | `S-x`, `story-1`, `S-X-1` (hoa/1 chữ số) |
| Chế độ gọi `/tn-yeu-cau` | mô tả tự do · `--stories` | `--stories` rỗng |
| Sự tồn tại `backlog.md` | có · không (đều hợp lệ) | có nhưng hỏng cấu trúc |
| Nguồn phân phối | đủ command + skill | thiếu `SKILL.md` trong skill dir |

# Decision Table

| # | `backlog.md` tồn tại | Có `--stories` | Story `ready` | Cùng 1 feature | ⇒ Hành động |
|---|---|---|---|---|---|
| R1 | Không | Không | — | — | Chạy như cũ, `backlog_items: []` |
| R2 | Không | Có | — | — | DỪNG — chưa có backlog |
| R3 | Có | Không | — | — | Đối chiếu backlog; chưa có story ⇒ **bổ sung** story mới |
| R4 | Có | Có | Không | — | **TỪ CHỐI** — in DoR còn thiếu |
| R5 | Có | Có | Có | Có | ✅ Tạo `<id>`, story → `in-integration` |
| R6 | Có | Có | Có | Không | Cảnh báo `[HIGH]` + hỏi xác nhận |

# State Transition Matrix

| Từ \ Đến | draft | ready | in-integration | done | dropped |
|---|---|---|---|---|---|
| **draft** | — | `/tn-backlog` (đủ DoR) | ❌ **cấm** | ❌ cấm | `/tn-backlog` |
| **ready** | `/tn-backlog` (giả định sai) | — | `/tn-yeu-cau` (FRD approved) | ❌ cấm | `/tn-backlog` |
| **in-integration** | ❌ cấm | `/tn-backlog` **giải cứu** (khi `<id>` bị bỏ dở + người dùng xác nhận) | — | `/tn-bao-cao` (test PASS) | `/tn-backlog` |
| **done** | ❌ cấm | ❌ cấm | ❌ cấm | — | ❌ cấm |
| **dropped** | ❌ cấm (tạo ID mới) | ❌ cấm | ❌ cấm | ❌ cấm | — |

Chuyển bị cấm quan trọng nhất: **`in-integration` → `done` khi test FAIL** (TC-B19) và **`draft` → `in-integration`** (TC-B11).

# Permission Matrix

Không áp dụng — không có mô hình vai trò. Thay vào đó là **ma trận chủ sở hữu ghi** (CONVENTION mục 10), đã kiểm ở TC-B12/B18/B19: `/tn-backlog` (draft↔ready, dropped) · `/tn-yeu-cau` (→in-integration) · `/tn-bao-cao` (→done).

# Negative Test Cases

TC-B11 (story draft) · TC-B13 (ID không tồn tại) · TC-B14 (story done) · TC-B15 (chéo feature) · TC-B09 (`.spec` lọt vào gói phân phối) · thêm:

| ID | Bước | Kết quả mong đợi |
|---|---|---|
| TC-B21 | `backlog.md` hỏng cấu trúc (thiếu mục 6) → chạy `/tn-backlog` | **Không ghi mù**; báo người dùng sửa |
| TC-B22 | Đổi tên `main/feature/<slug>/` sau khi backlog tham chiếu | Báo gãy khóa nối `[HIGH]`, không tự đoán slug |
| TC-B23 | `--stories` rỗng | Báo tham số sai, không tạo `<id>` |

# Edge Cases

| Edge case | Kỳ vọng | Mức |
|---|---|---|
| Toàn bộ story của feature bị `dropped` | Feature rỗng — đánh dấu, **không xóa** | `[LOW]` |
| Story `dropped` được yêu cầu làm lại | Tạo **ID mới**, không tái dùng số | `[LOW]` |
| Backlog có feature chưa có thư mục `main/feature/` | Hợp lệ — `feature-index.md` ghi `chưa triển khai` | `[LOW]` |
| Hai phiên song song cùng sửa `backlog.md` | Conflict git **thấy được**, không mất dữ liệu ngầm | `[MEDIUM]` |
| Backlog > 150 story | Vẫn đúng, nhưng tốn context — ngưỡng cần xem lại thiết kế | `[MEDIUM]` |

# API Test Cases

Không áp dụng — không có API.

# Security Test Cases

| ID | Bước | Kết quả mong đợi | Nguồn |
|---|---|---|---|
| TC-B09 | Kiểm `package.json > files` | Không chứa `.spec` — backlog nội bộ **không** bị phân phối ngược | security: *Data Leakage* ⚠️ |
| TC-B24 | Kiểm nội dung skill/command mới | Không có secret, không lệnh shell, không script vòng đời, không dependency mới | security: *Attack Surface* |
| TC-B25 | Đối chiếu 3 bản CONVENTION (= TC-B02/03/04) | Khớp — chặn threat *Tampering* `[HIGH]` | security: khuyến nghị 1 |

# Concurrency Test Cases

| ID | Bước | Kết quả mong đợi |
|---|---|---|
| TC-B26 | Hai branch cùng chọn `S-<ts>-x` vào hai `<id>` khác nhau | `<id>` vẫn duy nhất (timestamp); conflict `backlog.md` hiện ra khi merge — **không** ghi đè im lặng |

# Integration Test Cases

TC-B06 (cài vào dự án trống) · TC-B07 (cài lại) · TC-B08 (nâng cấp từ bản cũ) — chạy trong sandbox tạm, đã có sẵn hạ tầng test từ i-001.

# Regression Risks

| Vùng | Rủi ro | Mức | Case chặn |
|---|---|---|---|
| `/tn-yeu-cau` | Thêm nhánh 1a/1b làm hỏng đường cũ | `[HIGH]` | TC-B10 |
| `CONVENTION.md` | 3 bản nhúng lệch ⇒ hai lệnh hiểu khác nhau | `[HIGH]` | TC-B02/03/04 |
| `assets/claude-block.md` ↔ `CLAUDE.md` | Sửa một bên quên bên kia | `[MEDIUM]` | TC-B05 |
| `resolver` | Auto-discover bỏ sót thư mục skill mới | `[MEDIUM]` | TC-B01 |
| Dự án đã cài bản cũ | Nâng cấp làm mất command/skill cũ | `[MEDIUM]` | TC-B08 |

# Missing Test Coverage

Ghi nhận trung thực các khoảng hở **không** được phủ ở integration này:

- `[HIGH]` **Toàn bộ nhóm B (hành vi agent)** — TC-B11 → TC-B23 là **kiểm tài liệu bằng mắt**, không có test tự động. Không có bộ mô phỏng agent để khẳng định lệnh sẽ tuân thủ.
- `[MEDIUM]` **TC-B02/03/04 chưa thành test tự động** trong `test/` — lần này kiểm bằng script chạy tay. Đây chính là khuyến nghị số 1 của cả `tech.md` lẫn `security.md`.
- `[MEDIUM]` Chưa phủ ngưỡng **> 99 story/feature** (`<nn>` hai chữ số) — hành vi chưa định nghĩa.
- `[LOW]` Chưa phủ `backlog.md` rất lớn (hiệu năng/context).
- `[LOW]` Hai case symlink (TC-12 của i-001) **không chạy được trên Windows** thiếu Developer Mode — môi trường, không phải hồi quy.

# Dự Đoán Bug Tiềm Ẩn

1. `[HIGH]` **CONVENTION lệch bản** ở lần sửa quy ước tiếp theo — người sửa quên 1 trong 3 bản nhúng. Xác suất cao vì không có gì chặn.
2. `[MEDIUM]` **Trạng thái story trôi** — người dùng sửa tay `backlog.md` giữa hai lệnh (giả định A3 của `frd.md` bị vi phạm).
3. `[MEDIUM]` **Số liệu "N command / M skill"** trong tài liệu tiếp tục lệch ở lần thêm skill sau.
4. `[LOW]` Story được đánh `done` trong khi test tương ứng thực ra `BLOCKED` — nếu lệnh đọc `report.md` không phân biệt PASS với BLOCKED.
5. `[LOW]` `--stories` viết hoa/sai định dạng rơi vào nhánh "không tồn tại", thông báo gây hiểu nhầm.

# Khuyến Nghị Kiểm Thử

1. `[HIGH]` **Biến TC-B02/03/04 thành test tự động** trong `test/unit.test.js` — rẻ, chặn được rủi ro hồi quy nặng nhất, và phủ luôn khuyến nghị bảo mật số 1.
2. `[MEDIUM]` Thêm assertion vào test hiện có: file skill/command mới phải có mặt sau `init` (TC-B06) và sau `init` lần 2 (TC-B07).
3. `[MEDIUM]` Thêm test khẳng định `package.json > files` không chứa `.spec` (TC-B09).
4. `[LOW]` Ghi rõ trong tài liệu rằng nhóm B là kiểm bằng mắt — tránh tạo cảm giác an toàn giả.

---

# E2E Locators

**Không áp dụng** — tính năng không có giao diện người dùng. Không có DOM, không có `data-testid`. Giữ mục này theo CONVENTION mục 7 để không mất cấu trúc template.

| Element / Mục đích | data-testid đề xuất | Ghi chú |
|---|---|---|
| — | — | Không áp dụng (công cụ dòng lệnh + tài liệu) |

---

# Phân Tầng Test Pyramid (bước 4b)

## Unit (nhiều — logic thuần, mili-giây)

| ID | Kiểm | Nguồn |
|---|---|---|
| U-01 | `discoverOwnedFiles()` chứa `tn-backlog.md` | TC-B01 |
| U-02 | `discoverOwnedFiles()` chứa đủ 4 file `skills/phan-ra-backlog/**` | TC-B01 |
| U-03 | `validateSource()` trả `{commands: 11, skills: 9}` | TC-B01 |
| U-04 | Khối nhúng `tn-yeu-cau.md` khớp CONVENTION chuẩn | TC-B02 |
| U-05 | Khối nhúng `tn-khoi-tao.md` khớp CONVENTION chuẩn | TC-B03 |
| U-06 | Khối nhúng `tn-backlog.md` khớp CONVENTION chuẩn | TC-B04 |
| U-07 | Phần pipeline block khớp `CLAUDE.md`; phần Rules giữ nguyên | TC-B05 |
| U-08 | `package.json > files` không chứa `.spec` | TC-B09 |
| U-09 | Skill mới không chứa secret/lệnh shell/dependency | TC-B24 |

## Functional (vừa — một tính năng qua CLI, hệ ngoài mock)

| ID | Kiểm | Nguồn |
|---|---|---|
| F-01 | `init` vào thư mục trống → có `tn-backlog.md` + cây skill mới | TC-B06 |
| F-02 | `init` lần 2 → idempotent, không nhân đôi block, có backup | TC-B07 |
| F-03 | `init` lên bản cũ → bổ sung mới, giữ nguyên cũ | TC-B08 |
| F-04 | `init --dry-run` → liệt kê file mới, **không ghi** | Regression i-001 |

## E2E (ít — luồng đầu-cuối)

| ID | Kiểm | Ghi chú |
|---|---|---|
| E-01 | Cài vào dự án thật → chạy `/tn-backlog` → `/tn-yeu-cau --stories ...` → story đổi trạng thái đúng | **Thủ công** — cần agent thật, không tự động hóa được |

## Ma Trận Truy Vết

| FRD (mục) | TC gốc | Unit | Functional | E2E |
|---|---|---|---|---|
| Luồng chính B1–B3 (phân phối) | TC-B01, B06 | U-01,02,03 | F-01 | — |
| Ảnh hưởng component `CONVENTION` | TC-B02/03/04 | U-04,05,06 | — | — |
| Ảnh hưởng component `claude-block` | TC-B05 | U-07 | — | — |
| Ảnh hưởng `cai-dat-thu-vien` | TC-B07, B08 | — | F-02, F-03 | — |
| Luồng thay thế: không dùng backlog | TC-B10 | — | — | E-01 |
| Luồng ngoại lệ: DoR/trạng thái sai | TC-B11,13,14,15,20 | — | — | E-01 |
| Rủi ro dữ liệu: ID bất biến | TC-B16, B17 | — | — | E-01 |
| Rủi ro bảo mật: rò rỉ backlog | TC-B09 | U-08 | — | — |
| Rủi ro đồng thời | TC-B26 | — | — | — (chưa phủ) |

**Hình dạng kim tự tháp:** 9 Unit → 4 Functional → 1 E2E thủ công. Đúng dạng. Điểm yếu đã ghi rõ ở *Missing Test Coverage*: phần lớn hành vi nhóm B rơi vào E-01 thủ công.


---

# Bổ sung test cho PV3 (`blocked`) + PV4 (`--archive`) · (i-20260905132658-kiem-tra-nhat-quan)

> Delta đầy đủ (53 TC + kim tự tháp) ở `main/feature/kiem-tra-nhat-quan/test.md`. Dưới đây là phần
> **thuộc feature này**.

| ID | Tiền đề | Bước | Kết quả mong đợi | Kỹ thuật |
|---|---|---|---|---|
| TC-K11 | Repo nguồn | Đọc CONVENTION seed mục 10 | Có `blocked` + **ma trận chuyển** + luật "lý do bắt buộc" + `--archive`/tombstone + **thứ tự ghi** | Decision Table |
| TC-K33 | Story `ready` | `/tn-backlog` đặt `blocked` kèm lý do | Trạng thái `blocked — <yếu tố chờ>`; nhật ký mục 10 có dòng mới | State Transition |
| TC-K34 | Story `blocked` | `/tn-yeu-cau --stories <story>` | **TỪ CHỐI**; in **lý do chặn + yếu tố chờ**; không tạo `<id>` | Negative |
| TC-K35 | Story `blocked` | `/tn-backlog` gỡ chặn | Về `ready`; nhật ký ghi | State Transition |
| TC-K36 | 1 blocked + 2 ready | `/tn-yeu-cau --stories` cả 3 | TỪ CHỐI **toàn bộ**, không xử lý một phần | Negative |
| TC-K37 | Story `draft` | Thử đặt `blocked` | **Chặn** — phải đủ DoR trước | State Transition |
| TC-K38 | Story `blocked` | Thử `--stories` | **Chặn** — `blocked → in-integration` bất hợp lệ | State Transition |
| TC-K39 | Story `in-integration` | Thử đặt `blocked` | **Chặn** — đi vòng `in-integration → ready → blocked` | State Transition |
| TC-K40 | Story `done` | Thử mọi chuyển | **Chặn tất cả** — `done` là chung cuộc | State Transition |
| TC-K25 | Story `blocked` **không có lý do** | `/tn-kiem-tra` | Báo **R6** `[MEDIUM]` | Negative |
| TC-K41 | Có story `done` + `dropped` | `--archive`, xác nhận | Story vào archive; `backlog.md` còn **tombstone 1 dòng**; nhật ký ở **cả hai** file | Use Case |
| TC-K42 | **Ngắt sau bước ghi archive** | Chạy lại `--archive` | Nhận ra ID đã trong archive ⇒ **không nhân đôi**, chỉ ghi nốt tombstone | Idempotency |
| TC-K43 | Đã archive xong | `--archive` lần nữa | "Không có gì để archive"; file không đổi | Idempotency |
| TC-K44 | **Không** có story `done`/`dropped` | `--archive` | Thông báo; **không tạo** file archive rỗng | BVA (0 phần tử) |
| TC-K45 | `backlog.md` **hỏng cấu trúc** | `--archive` | **TỪ CHỐI ghi**; `backlog.md` **nguyên vẹn** | Negative |
| TC-K46 | Backlog có đủ 6 trạng thái | `--archive` | Chỉ `done`/`dropped` bị chuyển; 4 trạng thái kia **nguyên vẹn** | Equivalence |
| TC-K26 | Tombstone **mồ côi** (archive không có dòng tương ứng) | `/tn-kiem-tra` | Báo **R7** `[HIGH]` — mất dữ liệu | Negative |
| TC-K27 | Cùng story ID ở **cả hai** file | `/tn-kiem-tra` | Báo **R8** `[HIGH]` — archive lỗi giữa chừng | Negative |
| TC-K28 | Story `done` **chỉ** trong archive | `/tn-kiem-tra` | **KHÔNG** báo lệch — chứng minh có nạp archive | Negative (miễn trừ) |

**State Transition Matrix (đầy đủ sau PV3):**

| State hiện tại | Event | State kế tiếp | Hợp lệ? |
|---|---|---|---|
| `draft` | đủ DoR | `ready` | ✅ |
| `draft` | đặt chặn | `blocked` | ❌ chặn |
| `ready` | đặt chặn + lý do | `blocked` | ✅ |
| `ready` | phát hiện giả định sai | `draft` | ✅ |
| `ready` | `--stories` | `in-integration` | ✅ |
| `blocked` | gỡ chặn | `ready` | ✅ |
| `blocked` | `--stories` | `in-integration` | ❌ chặn |
| `blocked` | bỏ hẳn | `dropped` | ✅ |
| `blocked` | — | `draft` | ❌ chặn |
| `in-integration` | đặt chặn | `blocked` | ❌ chặn (đi vòng qua `ready`) |
| `in-integration` | giải cứu (có xác nhận) | `ready` | ✅ (BUG-006) |
| `in-integration` | report PASS | `done` | ✅ |
| `in-integration` | report FAIL/BLOCKED | `in-integration` | ✅ giữ nguyên |
| `done` | bất kỳ | bất kỳ | ❌ chặn tất cả |
| `done`/`dropped` | `--archive` | giữ trạng thái + **tombstone** | ✅ tombstone **không phải** trạng thái thứ 7 |

**Decision Table — `--archive`:**

| Rule | Cấu trúc lành? | Có `done`/`dropped`? | ID đã trong archive? | Hành động |
|---|---|---|---|---|
| A1 | ❌ | * | * | **TỪ CHỐI ghi** (ADR-020) |
| A2 | ✅ | ❌ | — | Thông báo; không tạo file rỗng |
| A3 | ✅ | ✅ | ❌ | Ghi archive → tombstone → nhật ký cả hai |
| A4 | ✅ | ✅ | ✅ | Bỏ qua bước ghi archive, chỉ ghi nốt tombstone (**replay**) |

**Dự đoán bug tiềm ẩn:**
- `[HIGH]` `--archive` **ghi tombstone trước archive** (đảo thứ tự) ⇒ ngắt giữa chừng là **mất story**. TC-K42 canh.
- `[HIGH]` `/tn-kiem-tra` **quên nạp `backlog-archive.md`** ⇒ dương tính giả hàng loạt ngay sau lần archive đầu. TC-K28 canh.
- `[MEDIUM]` Tombstone dùng **đúng định dạng dòng story** ⇒ bị đếm nhầm là story còn sống.
- `[LOW]` Lý do `blocked` chứa ký tự `|` ⇒ vỡ bảng markdown.

**Chưa phủ (ghi rõ, không giấu):** kịch bản **đồng thời** (hai phiên cùng `--archive` — không có cơ
chế khoá để kiểm) và **hiệu năng/context** trên backlog lớn.
