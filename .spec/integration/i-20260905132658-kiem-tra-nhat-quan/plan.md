---
integration: i-20260905132658-kiem-tra-nhat-quan
features: [kiem-tra-nhat-quan, phan-ra-backlog, cai-dat-thu-vien]
feature: kiem-tra-nhat-quan
backlog_items: []
stage: plan
status: approved
open_questions: 0
updated: 2026-09-05
---

# Tổng Hợp Đầu Vào

| Nguồn | Ràng buộc chốt vào kế hoạch |
|---|---|
| `frd.md` | 4 phạm vi PV1–PV4; 2 lỗ hổng `[HIGH]` phát sinh (mốc phiên bản, luồng nâng cấp) phải đóng |
| `tech.md` | **ADR-014…021**. Cặp không tách rời: **ADR-014 + ADR-021**. Cấm tuyệt đối: installer ghi `.spec/` (ADR-016) |
| `security.md` | `[CRITICAL]` có điều kiện: nới ranh giới ghi. `[HIGH]`: test xanh giả · seed rỗng · ghi đè bản tuỳ biến |
| `test.md` | 53 TC · 19 Unit / 5 Functional / 8 E2E thủ công · **4 test bắt buộc kiểm ngược** |

# Thứ Tự Bắt Buộc (không được đảo)

```
T1 ─┬─▶ T2 ──▶ T3 ─┐
    └─▶ (T2 và T3 là CẶP: không được commit T2 mà thiếu T3)
                    ├─▶ T7 (chạy test) ──▶ T8 (đồng bộ tài liệu)
T4 ──▶ T5 ──▶ T6 ──┘
```

**Lý do thứ tự:**
- **T1 trước mọi thứ:** nội dung quy ước mới (`blocked`, `--archive`, ma trận chuyển) phải chốt
  trong **một** bản trước khi có ai trỏ tới nó — nếu làm ngược, lại phải sửa 4 bản như cũ.
- **T2 và T3 là cặp không tách rời** (ADR-014 + ADR-021): xoá khối nhúng mà chưa đổi test ⇒ test
  đếm embedder = 0 nên **tự PASS rỗng**, lưới an toàn tắt trong khi bảng test vẫn xanh. Đây là bug
  `[HIGH]` đã được dự đoán trước; **cấm** commit trạng thái trung gian đó.

# Danh Sách Task

| # | Task | Phạm vi | Phụ thuộc | Chạm |
|---|---|---|---|---|
| **T1** | **Cập nhật nội dung CONVENTION lên phiên bản 3** | PV3+PV4 | — | `.spec/integration/CONVENTION.md` |
| **T2** | **Trích seed + bỏ 3 khối nhúng + thủ tục kiểm/nâng cấp phiên bản** | PV2 | T1 | `.claude/tieu-nhi/CONVENTION.md` (**mới**), `tn-khoi-tao.md`, `tn-yeu-cau.md`, `tn-backlog.md` |
| **T3** | **Đổi vai test đồng bộ + test bảo vệ payload** | PV2 | T2 (**cặp**) | `test/unit.test.js` |
| **T4** | **Lệnh `/tn-kiem-tra`** | PV1 | T1 | `.claude/commands/tn-kiem-tra.md` (**mới**) |
| **T5** | **`blocked` vào `/tn-backlog` + `/tn-yeu-cau` + template backlog** | PV3 | T1 | `tn-backlog.md`, `tn-yeu-cau.md`, `templates/backlog-template.md`, `SKILL.md` |
| **T6** | **`--archive` vào `/tn-backlog`** | PV4 | T1, T5 | `tn-backlog.md`, `templates/backlog-template.md` |
| **T7** | **Chạy test + kiểm ngược 4 test bắt buộc** | toàn bộ | T3, T4, T5, T6 | `npm test` |
| **T8** | **Đồng bộ tài liệu phát hành** | toàn bộ | T4 | `assets/claude-block.md`, `CLAUDE.md`, `README.md` |

# Chi Tiết & Tiêu Chí Done

## T1 — CONVENTION phiên bản 3

**Việc:**
- Nâng dòng phiên bản: **2 → 3**.
- Mục 1: thêm `backlog-archive.md` vào cây `main/`.
- Mục 10: thêm `blocked` vào danh sách trạng thái · **ma trận chuyển 6 trạng thái** (gồm đường giải
  cứu BUG-006) · luật **lý do chặn bắt buộc**, ghi trong ô trạng thái dạng `blocked — <yếu tố chờ>`
  (ADR-018) · `--archive` + **tombstone** + **thứ tự ghi bắt buộc** (ADR-019) · **cổng cấu trúc**
  trước khi ghi (ADR-020) · ghi rõ tombstone **không phải** trạng thái thứ 7.
- Bổ sung mục về `/tn-kiem-tra`: bước kiểm tra **tuỳ chọn, read-only, KHÔNG phải gate**.

**Done khi:**
- [ ] Dòng phiên bản = 3.
- [ ] Mục 10 có đủ: `blocked` · ma trận chuyển · lý do bắt buộc · `--archive` · tombstone · thứ tự
      ghi · cổng cấu trúc.
- [ ] Ma trận chuyển **khớp** bảng trong `frd.md` và `test.md` (không tự mâu thuẫn).
- [ ] TC-K11 pass.

## T2 — Seed CONVENTION (ADR-014 + ADR-016 + ADR-017)

**Việc:**
1. Tạo `.claude/tieu-nhi/CONVENTION.md` = **nguyên văn** `.spec/integration/CONVENTION.md` sau T1.
2. Ba lệnh bootstrap: **xoá hẳn** khối "NỘI DUNG CONVENTION.md"; thay bằng thủ tục ngắn:
   - chưa có bản thể hiện → **copy nguyên văn** từ seed;
   - có rồi → **so dòng phiên bản** với seed (**mốc so sánh mới**, thay cho "bản nhúng trong lệnh");
   - seed mới hơn → **DỪNG** + in diff + gợi ý `--nang-cap-quy-uoc`;
   - có cờ → **backup `CONVENTION.md.bak-<ts>` TRƯỚC** → ghi → append `live-spec.md`;
   - seed cũ hơn → cảnh báo, **không hạ cấp**; thiếu dòng phiên bản → DỪNG.
3. `src/resolver.js`: `validateSource()` bắt buộc seed **tồn tại · không rỗng · có dòng tiêu đề ·
   có dòng phiên bản**.

**Done khi:**
- [ ] Seed tồn tại, **không** dưới `commands/`, **không** dưới `skills/` (TC-K07).
- [ ] `grep` khối nhúng trong `.claude/commands/` ⇒ **0 kết quả** (TC-K03).
- [ ] Ba lệnh có đủ 6 nhánh của Decision Table B1–B6 (TC-K47…K53).
- [ ] `validateSource()` ném lỗi ở cả 3 ca hỏng (TC-K04/K05/K06).
- [ ] **Không sửa** `discoverOwnedFiles()` (ADR-007 auto-discover đã phủ).
- [ ] **Không sửa** `src/paths.js`, `src/planner.js`, `src/writer.js` — ranh giới ghi **không đổi**.

**⛔ Cấm:** thêm bất kỳ đường ghi nào ngoài `.claude/**` + `CLAUDE.md` vào installer (ADR-016 —
`[CRITICAL]`).

## T3 — Đổi vai test (ADR-021) — **cặp với T2**

**Việc:** thay test cũ (`embedders.length >= 3` + so 3 khối) bằng:
- **so seed ↔ `.spec/integration/CONVENTION.md`** (khớp từng ký tự);
- **chặn tái xuất hiện**: không command nào chứa khối nhúng (**embedder = 0**);
- seed ở đúng vị trí, không phá `validateSource()`;
- `validateSource()` ném lỗi khi seed thiếu/rỗng/không phiên bản;
- **ranh giới ghi**: mọi đường ghi nằm trong `.claude/**` + `CLAUDE.md`;
- payload chứa `tn-kiem-tra.md` + seed;
- `README.md` không viết cứng số lượng command/skill;
- chỉ dẫn `tn-kiem-tra.md` nêu đủ R1–R8, khẳng định read-only, có nạp archive, có miễn trừ `i-000`;
- CONVENTION seed có `blocked` + ma trận + `--archive` + thứ tự ghi.

**Done khi:**
- [ ] 19 Unit (U-K01…U-K19) có mặt và PASS.
- [ ] **Kiểm ngược 4 test bắt buộc** — mỗi cái cố ý làm hỏng ⇒ **phải đỏ**, rồi khôi phục:
      U-K03 · U-K04 · U-K17 · U-K09.
- [ ] Không test cũ nào bị bỏ mà không có test thay thế.

## T4 — Lệnh `/tn-kiem-tra` (ADR-015)

**Việc:** viết `.claude/commands/tn-kiem-tra.md`:
- Nạp 4 nguồn, **hợp `backlog.md` ∪ `backlog-archive.md`**.
- Bộ luật **R1–R8** + **DT-1** (phân mức R1 theo trạng thái story).
- Miễn trừ **`i-000`** ở R4.
- In bảng lệch + **lệnh khắc phục gợi ý**; tóm tắt theo mức; "nhất quán" nếu rỗng.
- `backlog.md` hỏng cấu trúc ⇒ báo `[HIGH]`, dừng phần backlog, phần khác vẫn kiểm.
- Chưa có `.spec/` ⇒ in hướng dẫn, thoát, **không tạo thư mục**.
- **Khẳng định tường minh:** read-only, **không ghi file nào**, **không phải gate**.
- **Nêu rõ giới hạn:** phủ **lệch liên kết**, không phủ **lệch nội dung**.

**Done khi:**
- [ ] Đủ R1–R8 với đúng mức rủi ro (TC-K09).
- [ ] Có: nạp archive · miễn trừ `i-000` · nêu giới hạn (TC-K10).
- [ ] **Không** chứa chỉ dẫn ghi/tạo/sửa file nào.
- [ ] Auto-discover nhặt được (TC-K01).

## T5 — `blocked` (ADR-018)

**Việc:**
- `/tn-backlog`: đặt `ready → blocked` (**bắt buộc** lý do + yếu tố chờ) · gỡ `blocked → ready` ·
  `blocked → dropped`; ghi nhật ký mục 10. **Chặn** `draft → blocked`, `in-integration → blocked`.
- `/tn-yeu-cau` nhánh 1a: **TỪ CHỐI** story `blocked`, in **lý do chặn + yếu tố chờ**; danh sách lẫn
  story `blocked` ⇒ **từ chối toàn bộ**, không xử lý một phần. Thông báo lỗi phân biệt **4 ca**:
  sai định dạng / không tồn tại / `draft` (thiếu DoR) / `blocked` (kèm yếu tố chờ).
- `templates/backlog-template.md` + `SKILL.md` của `phan-ra-backlog`: bổ sung `blocked` vào danh
  sách trạng thái, ví dụ định dạng ô `blocked — <yếu tố chờ>`.

**Done khi:**
- [ ] Ba file chỉ dẫn nêu `blocked` **nhất quán** với ma trận ở CONVENTION.
- [ ] `/tn-yeu-cau` có nhánh từ chối + thông báo 4 ca.
- [ ] **Không nới** bảng story thêm cột (ADR-018).
- [ ] TC-K33…K40 mô tả được đầy đủ trong chỉ dẫn.

## T6 — `--archive` (ADR-019 + ADR-020)

**Việc:** thêm vào `/tn-backlog`:
- Cờ `--archive`; liệt kê story `done`/`dropped` sẽ chuyển; **hỏi xác nhận**.
- **Cổng cấu trúc trước** (ADR-020): đủ heading `# 1.`…`# 10.` · bảng story đủ & đúng thứ tự cột ·
  mỗi dòng khớp số ô. Sai ⇒ **TỪ CHỐI ghi**.
- **Thứ tự bắt buộc** (ADR-019): (1) ghi `backlog-archive.md` → (2) thay dòng bằng **tombstone** →
  (3) nhật ký **cả hai** file.
- **Replay:** ID đã có trong archive ⇒ bỏ qua (1), chỉ ghi nốt tombstone.
- Không có story `done`/`dropped` ⇒ thông báo, **không tạo file rỗng**.
- Template: định nghĩa **bảng tombstone** riêng (ID · tên · trạng thái · `<id>` · ngày archive) —
  **không** trộn vào bảng story để khỏi bị đếm nhầm là story còn sống.

**Done khi:**
- [ ] Chỉ dẫn nêu **đúng thứ tự** 3 bước và nói rõ **vì sao** (ngắt giữa chừng chỉ dư, không mất).
- [ ] Có nhánh replay, nhánh rỗng, nhánh cổng cấu trúc.
- [ ] Chỉ đụng `done`/`dropped`.
- [ ] Tombstone ở bảng **riêng**.

## T7 — Chạy test

**Done khi:**
- [ ] `npm test` chạy, kết quả ghi **trung thực** vào `report.md`.
- [ ] 19 Unit mới PASS.
- [ ] **4 kiểm ngược** đều đã thực hiện và ghi lại kết quả.
- [ ] 2 FAIL symlink `EPERM` (Windows) được ghi là **môi trường**, kèm bằng chứng có sẵn trên cây
      sạch — **không** che, **không** tính là defect.
- [ ] 8 E2E thủ công: cái nào chạy được ghi kết quả thật, cái nào không ghi **`BLOCKED` + lý do**.
      **Cấm báo PASS giả.**

## T8 — Đồng bộ tài liệu phát hành

**Việc:**
- `assets/claude-block.md`: thêm dòng `/tn-kiem-tra` vào bảng pipeline + đoạn ngắn về `blocked` và
  `--archive`.
- `CLAUDE.md` repo: đồng bộ **phần pipeline** từ block; **giữ nguyên** phần *Rules*.
- `README.md`: diễn đạt lại **không phụ thuộc con số** command/skill (đóng nợ `[MEDIUM]` — chính
  rule đã rút ở integration trước mà repo đang vi phạm).

**Done khi:**
- [ ] Test đồng bộ block ↔ `CLAUDE.md` PASS (U-K19).
- [ ] `README.md` không còn con số viết cứng (U-K18).
- [ ] Phần *Rules* của `CLAUDE.md` **không bị block ghi đè**.

# Tiêu Chí Done Của Cả Integration

- [ ] **8/8 task** đạt tiêu chí Done riêng.
- [ ] `npm test` — mọi test mới PASS; FAIL duy nhất là 2 ca `EPERM` môi trường đã biết.
- [ ] **4 test bắt buộc kiểm ngược** đều đã kiểm ngược thật.
- [ ] `grep` khối CONVENTION nhúng trong `.claude/commands/` ⇒ **0**.
- [ ] Số bản sao nguyên văn CONVENTION trong payload: **1** (KPI của `frd.md`).
- [ ] `/tn-kiem-tra` chạy trên chính repo này ⇒ **0 lệch `[HIGH]`** (KPI), và `.spec/` **không đổi**.
- [ ] Ranh giới ghi của installer **không đổi**: `.claude/**` + `CLAUDE.md`.
- [ ] Cascade fan-out đủ **3** thư mục `main/feature/` + `sad.md` + `security.md` + `feature-index.md`.
- [ ] `registry.md` cập nhật; `live-spec.md` append ở `<id>/` và `main/`.

# Rủi Ro Thực Thi & Cách Chặn

| Rủi ro | Mức | Cách chặn |
|---|---|---|
| Commit T2 mà thiếu T3 ⇒ **test xanh giả**, lưới an toàn tắt | `[HIGH]` | Coi T2+T3 là **một** đơn vị công việc; tiêu chí Done của T3 nằm trong Done của T2 |
| Nới ranh giới ghi installer sang `.spec/` cho tiện | `[CRITICAL]` | ADR-016 + **U-K09 test canh**; T2 ghi rõ "⛔ Cấm" |
| Đảo thứ tự ghi trong `--archive` ⇒ **mất story** | `[HIGH]` | T6 buộc chỉ dẫn **giải thích vì sao** thứ tự đó, không chỉ liệt kê |
| Đặt seed nhầm dưới `skills/` ⇒ vỡ `validateSource()` | `[MEDIUM]` | U-K08 canh vị trí |
| `/tn-kiem-tra` quên nạp archive ⇒ dương tính giả hàng loạt | `[HIGH]` | U-K12 canh chỉ dẫn; TC-K28 canh hành vi |
| Sửa CONVENTION ở `.spec/` mà quên đồng bộ seed (hoặc ngược lại) | `[HIGH]` | U-K03 so **từng ký tự**, có kiểm ngược |
| Nâng CONVENTION lên v3 làm dự án đã cài v2 bị DỪNG mà không có đường ra | `[HIGH]` | T2 bắt buộc có đủ nhánh B4/B5 (DỪNG + diff + cờ nâng cấp) |
| Báo PASS giả cho E2E thủ công | `[HIGH]` | T7 buộc ghi `BLOCKED` + lý do; đây là luật của skill `chay-kiem-thu` |

# Ngoài Phạm Vi (ghi rõ để không trôi)

- Tách `backlog.md`/`backlog-archive.md` theo epic/năm (điểm gãy 1.000+ story).
- Chuyển ADR sang `ADR-<yyyyMMddHHmmss>` để hết trùng số giữa các feature.
- Mở rộng `/tn-kiem-tra` sang **lệch nội dung**.
- Cờ `--muc` lọc đầu ra; phục hồi story từ archive; checksum/chữ ký payload.
- Lệnh `uninstall` (kế thừa i-001).
