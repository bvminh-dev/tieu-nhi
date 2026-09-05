---
description: "Bước 0 (dự án ĐÃ có code): quét codebase, sinh tài liệu .spec/main as-built + scaffold + baseline i-000"
argument-hint: "[phạm vi tùy chọn, vd: src/hr] [--nang-cap-quy-uoc]"
---

Bạn đang chạy **`/tn-khoi-tao`** — bước 0 của pipeline tài liệu-trước, **chỉ dùng cho dự án ĐÃ CÓ CODE sẵn**.

Phạm vi quét (tùy chọn): `$ARGUMENTS` — nếu rỗng thì quét toàn repo.

## 0. Kiểm tra điều kiện
- Lấy ngày hiện tại: chạy `date +%F` (Bash).
- Nếu repo **không có code** (chỉ có `.claude/`) → DỪNG, báo người dùng: "Dự án trống, không cần `/tn-khoi-tao`; hãy bắt đầu bằng `/tn-yeu-cau`."

## 1. Bootstrap cây `.spec/` (nếu thiếu)
Tạo các thư mục `.spec/main/feature/`, `.spec/integration/`, rồi chạy **Thủ tục Bootstrap & Kiểm phiên bản quy ước** ở cuối lệnh này.

## 2. Gọi skill & sinh baseline
- Đọc `.spec/integration/CONVENTION.md` và tuân thủ.
- Dùng skill **`khoi-tao-tai-lieu`** (gọi qua công cụ Skill). Theo đúng quy trình của skill:
  quét stack/module/route/schema/IAM/tích hợp → suy ra danh sách tính năng (mỗi tính năng 1 slug
  kebab-case không dấu) → sinh tài liệu **as-built** vào `.spec/main/feature/<slug>/{frd,tech,security,test,report}.md`
  theo `templates/baseline-template.md` của skill. Mọi phát biểu quan trọng gắn `path`.
- Tổng hợp cấp hệ thống: `.spec/main/feature-index.md`, `.spec/main/sad.md`, `.spec/main/security.md`.
- Nếu repo có test sẵn, có thể tái dùng skill `chay-kiem-thu` để ghi baseline `report.md`; nếu không, ghi "Chưa chạy — baseline tài liệu".

## 3. Đánh dấu baseline i-000
- Thêm dòng `i-000 | (baseline brownfield) | baseline | ... | <ngày>` vào `.spec/integration/registry.md`.
- Append vào `.spec/main/live-spec.md` một entry theo CONVENTION mục 6: skill dùng, số tính năng phát hiện, file đã tạo, Open Questions cần xác nhận.

## 4. Báo cáo cho người dùng
In tóm tắt: số tính năng phát hiện + slug, danh sách file `.spec/` đã tạo, và **Open Questions** (chỗ chưa chắc trong code) cần người dùng xác nhận. Nhắc: từ đây mọi thay đổi mới đi qua `/tn-yeu-cau` và cascade lên baseline này.

---

### Thủ tục Bootstrap & Kiểm phiên bản quy ước (BẮT BUỘC, chạy ở mục 0)

> Nguồn duy nhất của quy ước là **file seed `.claude/tieu-nhi/CONVENTION.md`** (được cài cùng lệnh này).
> **KHÔNG** nhúng lại nguyên văn CONVENTION vào file lệnh — nhân bản là nợ kỹ thuật đã trả.

1. Đọc seed `.claude/tieu-nhi/CONVENTION.md`. **Không tìm thấy** → DỪNG, báo: *"Thiếu seed quy ước —
   cài lại bằng `npx github:bvminh-dev/tieu-nhi init`"*. Tuyệt đối **không** im lặng bỏ qua bootstrap.
2. Đọc bản thể hiện `.spec/integration/CONVENTION.md` rồi xử lý theo đúng bảng:

| Bản thể hiện | Dòng phiên bản | So với seed | Cờ `--nang-cap-quy-uoc` | Hành động |
|---|---|---|---|---|
| chưa có | — | — | — | Copy **nguyên văn** seed sang `.spec/integration/CONVENTION.md` |
| có | **thiếu** | — | không | **DỪNG** — quy ước không xác định, không ghi đè im lặng |
| có | có | bằng | — | Tiếp tục bình thường (**không** ghi đè, dự án có thể đã tùy biến) |
| có | có | seed **mới hơn** | không | **DỪNG** + in **diff** + gợi ý chạy lại với `--nang-cap-quy-uoc` |
| có | có | seed **mới hơn** | **có** | (1) backup `CONVENTION.md.bak-<ts>` **TRƯỚC** → (2) ghi bản mới → (3) append `live-spec.md` |
| có | có | seed **cũ hơn** | bất kỳ | Cảnh báo *"toolkit cũ hơn dự án"*, **KHÔNG** hạ cấp |

3. Backup phải tạo **trước** khi ghi và nội dung backup là bản **CŨ** — tạo sau là mất bản cũ.
4. Nếu `.spec/integration/registry.md` chưa có → tạo với khối "NỘI DUNG registry.md khởi tạo" ở cuối lệnh.
5. Đọc bản thể hiện và **tuân thủ** nó cho phần còn lại của lệnh.

### NỘI DUNG registry.md khởi tạo (nếu chưa có)

```markdown
# Registry — Sổ đăng ký thay đổi (.spec/integration)

| ID | Tính năng (slug) | Loại | frd | tech | security | test | plan | code | report | review | Ngày |
|-------|------------------|------|-----|------|----------|------|------|------|--------|--------|------|
```
