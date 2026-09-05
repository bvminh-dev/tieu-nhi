# Template Định Dạng Backlog (BẮT BUỘC)

Ghi ra `.spec/main/backlog.md` theo **đúng 10 mục dưới đây, đúng thứ tự**. Không bỏ mục nào —
mục không có phát hiện ghi rõ `Không phát hiện` thay vì xóa.

**Quy ước ID (bất biến, không đánh số lại):**
- Epic `E-<slug>` · Feature `F-<slug>` · Story `S-<yyyyMMddHHmmss>-<slug-story>` (timestamp tới
  giây + slug mô tả — **cùng cơ chế với `<id>`**, duy nhất kể cả khi hai branch cùng thêm story).
- Feature của story xác định bằng **bảng chứa nó** ở mục 6, không mã hoá trong ID.
- `F-<slug>` phải trùng **chính xác** tên thư mục `.spec/main/feature/<slug>/`.

**Trạng thái story (6):** `draft` (chưa đủ DoR) · `ready` (chọn được vào integration) ·
`blocked — <yếu tố chờ>` (**đủ DoR** nhưng bị chặn bởi yếu tố ngoài — lý do ghi **ngay trong ô**, bắt buộc) ·
`in-integration` (đang trong một `<id>`) · `done` (report PASS) · `dropped` (bỏ, **giữ dòng** + lý do).

**Chuyển hợp lệ:** `draft ⇄ ready` · `ready ⇄ blocked` · `ready → in-integration` · `in-integration → done` ·
`in-integration → ready` (giải cứu) · `* → dropped` (trừ `done`).
**Chặn:** `draft → blocked` · `blocked → in-integration` · `in-integration → blocked` · `done → *`.
Story kẹt `in-integration` vì `<id>` bị bỏ dở → `/tn-backlog` trả về `ready` khi người dùng xác nhận (BUG-006).

**MERGE, không ghi đè:** khi chạy lại, giữ nguyên ID và trạng thái story cũ; chỉ thêm dòng mới,
sửa nội dung thay đổi, và ghi vào mục 10. Không bao giờ xóa dòng.

---

# Backlog — <tên dự án>

> Tài liệu **sống** (không phải delta, không bất biến). Cập nhật bởi `/tn-backlog`; trạng thái
> story được `/tn-yeu-cau` và `/tn-bao-cao` cập nhật ngược. Quy ước: `.spec/integration/CONVENTION.md` mục 10.
>
> Cập nhật: `YYYY-MM-DD` · Nguồn gần nhất: `<id hoặc /tn-backlog>`

# 1. Mục Tiêu & Impact Map

> Goal → Actor → Impact → Epic. Deliverable không truy được ngược lên Goal thì không được vào backlog.

| Goal (KPI đo được) | Actor | Impact mong muốn | Epic phục vụ |
|---|---|---|---|
| ... | ... | ... | `E-...` |

**Ngoài phạm vi (đã chốt):** ...

# 2. Backbone Hành Trình Người Dùng

> Các hoạt động chính theo trình tự thời gian (Story Mapping). Dùng để phát hiện bước bị hụt.

| # | Hoạt động | Actor | Feature phủ | Lỗ hổng |
|---|---|---|---|---|
| 1 | ... | ... | `F-...` | Không phát hiện |

# 3. Cây Backlog

```
E-<slug>  <Tên epic>                                    [P0] [CRITICAL]
├── F-<slug>  <Tên feature>
│   ├── S-<ts>-<slug-story>  <Tên story>                        [P0] ready
│   └── S-<ts2>-<slug-story>  <Tên story>                        [P1] draft
└── F-<slug2> <Tên feature>
    └── S-<ts3>-<slug-story>  <Tên story>                        [P1] draft
```

# 4. Epic

| ID | Tên | Goal phục vụ | Ưu tiên | Rủi ro | Feature con | Trạng thái |
|---|---|---|---|---|---|---|
| `E-...` | ... | ... | `P0` | `[MỨC]` | `F-...`, `F-...` | draft/active/done |

# 5. Feature

| ID | Tên (năng lực) | Epic cha | Bounded context | Thư mục `main/feature/` | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|
| `F-...` | ... | `E-...` | ... | đã có / sẽ tạo | `P1` | ... |

# 6. Story

> Một bảng cho **mỗi feature**. Mỗi story là **lát cắt dọc** — nếu tên story là tên tầng kỹ thuật
> thì đó là task, phải cắt lại.

## `F-<slug>` — <Tên feature>

| ID | Story (giá trị người dùng) | Tiêu chí chấp nhận (tóm tắt) | Ưu tiên | Ước lượng | Phụ thuộc | Kỹ thuật cắt | Trạng thái | Integration | Cập nhật |
|---|---|---|---|---|---|---|---|---|---|
| `S-20260905125211-xem-don` | Là <actor>, tôi có thể <hành vi> để <giá trị> | 1) ... 2) (ngoại lệ) ... | `P0` | S/M/L | — | SPIDR: Paths | ready | — | YYYY-MM-DD |
| `S-20260905125240-duyet-don` | ... | ... | `P1` | ... | `S-20260905125211-xem-don` | — | draft | — | YYYY-MM-DD |
| `S-20260905125301-xuat-bao-cao` | ... | ... | `P1` | ... | — | — | blocked — chờ API đối tác cấp sandbox | — | YYYY-MM-DD |

### Đã archive (tombstone) — `F-<slug>`

> Sinh bởi `/tn-backlog --archive`. Nội dung đầy đủ ở `.spec/main/backlog-archive.md`.
> **Bảng RIÊNG** — không trộn vào bảng story ở trên, trộn vào sẽ bị đếm nhầm là story còn sống.
> Mục này rỗng cho tới lần archive đầu tiên; mỗi tombstone PHẢI có dòng tương ứng trong archive (luật R7).

| ID | Tên rút gọn | Trạng thái | Integration | Ngày archive |
|---|---|---|---|---|
| `S-<yyyyMMddHHmmss>-<slug-story>` | ... | done | `<id>` | YYYY-MM-DD |

> Cột **Cập nhật** = ngày đổi trạng thái gần nhất — để thấy story kẹt `in-integration` bao lâu (BUG-010).

# 7. Cross-cutting & Ràng Buộc Phi Chức Năng

> ⚠️ Các mục này **không** được là story riêng ở cuối backlog — chúng là tiêu chí chấp nhận **bên
> trong** từng story. Bảng này ghi rõ mỗi ràng buộc áp vào những story nào.

| Ràng buộc | Áp dụng cho story | Biểu hiện trong tiêu chí chấp nhận |
|---|---|---|
| Phân quyền / SoD | `S-...`, `S-...` | ... |
| Tenant isolation | ... | ... |
| Audit trail | ... | ... |
| Dữ liệu cá nhân / tuân thủ | ... | ... |
| Hiệu năng / khả năng quan sát | ... | ... |

# 8. Phụ Thuộc & Thứ Tự Đề Xuất

**Walking skeleton (`P0` — không có thì không chạy được gì):** `S-...`, `S-...`

| Đợt | Story | Lý do xếp trước | Rủi ro nếu trễ |
|---|---|---|---|
| 1 | ... | ... | `[MỨC]` |

**Phụ thuộc ngoài (SSO/ERP/payroll/hạ tầng):** ...
**Phụ thuộc vòng phát hiện được:** Không phát hiện

# 9. Đề Xuất Nhóm Story Cho Integration

> Mặc định: **1 feature + 3–8 story**. Chỉ gộp story khi **chung thiết kế + chung rủi ro bảo mật
> + chung bộ test**. Nhiều feature trong một integration là ngoại lệ, phải nêu lý do.

| Nhóm đề xuất | Feature | Story | Lý do gộp | Đủ DoR? | Lệnh chạy |
|---|---|---|---|---|---|
| N1 | `F-...` | `S-...-01`, `S-...-02` | chung threat model + chung bộ test | ✅ | `/tn-yeu-cau --stories S-...-01,S-...-02` |
| N2 | `F-...` | `S-...-03` | ... | ❌ thiếu tiêu chí ngoại lệ | (refine trước) |

# 10. Phát Hiện Khi Phân Rã & Nhật Ký Thay Đổi

**Phát hiện** (gắn mức rủi ro; mục không có ghi `Không phát hiện`):

- `[MỨC]` ... _(khía cạnh #n · technique)_

**Story thu hồi từ `frd.md` hiện có** (mục *Còn Thiếu* bị chôn trong delta bất biến):

| Nguồn | Mục gốc | Story tạo ra |
|---|---|---|
| `main/feature/<slug>/frd.md` | `[HIGH]` ... | `S-...-0n` |

**Nhật ký** (append xuống cuối, không sửa dòng cũ):

## [YYYY-MM-DD] /tn-backlog
- Thêm: `E-...`, `F-...`, `S-...`
- Sửa: ...
- Bỏ (`dropped`): `S-...` — lý do: ...
- Chuyển trạng thái: `S-...` ready → in-integration (`<id>`)
