---
description: "Kiểm nhất quán (tùy chọn, READ-ONLY): soi backlog ↔ main/feature/ ↔ registry.md, chỉ báo cáo — không sửa gì"
argument-hint: "(không tham số)"
---

Bạn đang chạy **`/tn-kiem-tra`** — bước **tùy chọn** của pipeline tài liệu-trước: soi tính nhất quán
của tri thức hệ thống.

## ⛔ BẤT BIẾN — đọc trước khi làm bất cứ việc gì

Lệnh này **READ-ONLY TUYỆT ĐỐI**:

- **KHÔNG** tạo, sửa, xóa, ghi đè **bất kỳ file nào** — kể cả `live-spec.md`, `registry.md`,
  `backlog.md`, hay một file báo cáo mới. Kết quả **chỉ in ra màn hình**.
- **KHÔNG** tạo thư mục nào, kể cả khi `.spec/` chưa tồn tại.
- **KHÔNG** phải gate: không lệnh nào bị nó chặn, và nó không tự chạy trong lệnh khác.
- Thấy lệch thì **báo cáo + gợi ý lệnh khắc phục**, để người dùng tự chạy lệnh đó.

> **Vì sao read-only là bắt buộc, không phải "cho an toàn":** đây là domain *Consistency Audit* —
> nó **không sở hữu ô dữ liệu nào**. Trong hệ này mỗi ô dữ liệu có **đúng một lệnh** được ghi
> (CONVENTION mục 10). Cho lệnh này ghi là phá vỡ Data Ownership của cả ba domain nó đang soi.
> (ADR-015)

## 0. Chuẩn bị

- Lấy ngày: `date +%F` (Bash).
- Đọc `.spec/integration/CONVENTION.md` (đặc biệt **mục 12**) và tuân thủ.
- **`.spec/` không tồn tại** → in: *"Chưa có tài liệu `.spec/`. Dự án đã có code thì chạy
  `/tn-khoi-tao`; dự án mới thì bắt đầu bằng `/tn-yeu-cau`."* rồi **thoát**. **Không tạo gì.**

## 1. Nạp dữ liệu

Đọc 4 nguồn (thiếu nguồn nào thì bỏ qua luật liên quan, **không** báo lệch giả):

1. `.spec/main/backlog.md` **và** `.spec/main/backlog-archive.md`
2. Danh sách thư mục `.spec/main/feature/*/` (kèm các doc bên trong)
3. `.spec/integration/registry.md` và danh sách thư mục `.spec/integration/i-*/`
4. `.spec/main/feature-index.md`

> ⚠️ **Tập story = `backlog.md` HỢP `backlog-archive.md`.** Hợp nhất **trước** khi đối chiếu. Bỏ sót
> archive sẽ sinh **dương tính giả hàng loạt** ngay sau lần `--archive` đầu tiên — và đó là cách
> nhanh nhất làm người dùng mất niềm tin vào lệnh này.

**Không có `backlog.md`** → hợp lệ. In *"backlog: không dùng"* và chỉ chạy R4, R5.

**Cổng cấu trúc `backlog.md`** (thiếu mục `# 1.`…`# 10.`, bảng story sai/thiếu cột, dòng story lệch
số ô) → báo `[HIGH]` **hỏng cấu trúc**, **dừng phần backlog**, nhưng **vẫn chạy** các luật không
phụ thuộc backlog (R4, R5). Tuyệt đối không đoán mò cấu trúc.

## 2. Bộ luật đối chiếu

Diễn đạt mọi luật theo **khóa logic** (ID story · `<id>` · `<slug>`), **không** theo vị trí cột —
đổi định dạng bảng không được làm gãy luật.

| # | Luật | Mức khi vi phạm |
|---|---|---|
| **R1** | Mọi `F-<slug>` ⇒ tồn tại thư mục `main/feature/<slug>/` | **có story `done` hoặc `in-integration` → `[HIGH]`** (khóa nối gãy trên việc đã/đang làm); **chỉ có `draft`/`ready`/`blocked` → `[MEDIUM]`** (chưa triển khai là hợp lệ) |
| **R2** | Mọi story `done`/`in-integration` ⇒ cột **Integration** có `<id>` | `[HIGH]` — mất truy vết |
| **R3** | Mọi `<id>` được story tham chiếu ⇒ có dòng trong `registry.md` | `[HIGH]` |
| **R4** | Mọi dòng `registry.md` ⇒ có thư mục `.spec/integration/<id>/` — **MIỄN TRỪ `i-000`** | `[HIGH]` |
| **R5** | Mọi thư mục `main/feature/<slug>/` ⇒ có dòng trong `feature-index.md` | `[MEDIUM]` |
| **R6** | Mọi story `blocked` ⇒ ô trạng thái có **lý do + yếu tố chờ** (`blocked — <yếu tố chờ>`) | `[MEDIUM]` |
| **R7** | Mọi **tombstone** ⇒ có dòng đầy đủ tương ứng trong `backlog-archive.md` | `[HIGH]` — mất dữ liệu |
| **R8** | Story ID **không trùng lặp** trong (`backlog.md` ∪ `backlog-archive.md`) | `[HIGH]` — archive lỗi giữa chừng |

**Hai miễn trừ bắt buộc nhớ** (bỏ sót là báo lệch sai hàng loạt):

- **R4 miễn trừ `i-000`** — mã dành riêng cho baseline brownfield, **không có thư mục delta theo
  thiết kế** (CONVENTION mục 8). Báo lệch cho `i-000` là sai.
- **R1/R2 tính cả story trong archive** — story `done` đã archive vẫn hợp lệ, đừng báo thiếu.

Bổ sung (không thuộc R1–R8, mức `[MEDIUM]`): thư mục `main/feature/<slug>/` **thiếu doc bắt buộc**
(`frd`/`tech`/`security`/`test`/`report`) → liệt kê file thiếu.

## 3. Báo cáo (in ra màn hình, không ghi file)

```
KIỂM NHẤT QUÁN — <ngày>
Nguồn: backlog(<n> story) + archive(<n>) · feature(<n>) · registry(<n> integration)

| Mức | Luật | Đối tượng | Mô tả lệch | Khắc phục gợi ý |
...

Tổng: <n> HIGH · <n> MEDIUM · <n> LOW
```

- Rỗng → in **"✅ Nhất quán — không phát hiện lệch."**
- Mỗi dòng lệch **phải có lệnh khắc phục gợi ý** (vd: *"chạy `/tn-backlog` để cập nhật cột
  Integration"*, *"tạo `main/feature/<slug>/` bằng `/tn-thiet-ke <id>`"*). Báo lệch mà không nói
  cách sửa là báo cáo nửa vời.
- **Luôn in dòng giới hạn phạm vi** ở cuối:

  > ⚠️ Lệnh này phủ **lệch liên kết** (khóa nối gãy, `<id>` mồ côi, thiếu dòng index). Nó **KHÔNG**
  > phủ **lệch nội dung** (định dạng ID cũ, thuật ngữ lỗi thời trong tài liệu) — loại đó mọi liên
  > kết vẫn đúng nên không luật nào bắt được.

- Nhắc `--archive` khi backlog có nhiều story `done` làm file dài (khuyến nghị, không phải luật).

## 4. Kết thúc

In lại một dòng: *"Đã kiểm, **không file nào bị thay đổi**."* — rồi dừng. **Không** cập nhật
`registry.md`, **không** append `live-spec.md`, **không** đề nghị tự sửa.
