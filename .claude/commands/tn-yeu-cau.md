---
description: "Bước 1 (BA): phân tích yêu cầu, hỏi làm rõ, tạo <id> + frd.md, cascade lên main/"
argument-hint: "\"<mô tả yêu cầu>\" hoặc --stories S-<ts>-<slug>,... [--nang-cap-quy-uoc]"
---

Bạn đang chạy **`/tn-yeu-cau`** — bước 1 (Phân tích nghiệp vụ) của pipeline tài liệu-trước.

Yêu cầu cần phân tích: **$ARGUMENTS**

## 0. Chuẩn bị
- Lấy ngày hiện tại: `date +%F` (Bash).
- **Lấy timestamp cho ID:** chạy `date +%Y%m%d%H%M%S` (Bash) → lưu là `<ts>` (dùng ghép ID ở mục 1). Timestamp tới giây đảm bảo ID **duy nhất kể cả khi phát triển song song trên nhiều branch**.
- **Bootstrap + kiểm phiên bản quy ước:** tạo `.spec/main/feature/`, `.spec/integration/`, rồi chạy **Thủ tục Bootstrap & Kiểm phiên bản quy ước** ở cuối lệnh này.
- Đọc `.spec/integration/CONVENTION.md` và tuân thủ.

## 1. Hiểu hệ thống hiện có (để hỏi đúng)
- Đọc `.spec/main/feature-index.md` và các `.spec/main/feature/<slug>/frd.md` liên quan để biết hệ thống ĐÃ có gì.

### 1a. Nếu `$ARGUMENTS` có `--stories S-...,S-...` (chọn từ backlog)
- Đọc `.spec/main/backlog.md` **và `.spec/main/backlog-archive.md`** (nếu có) — tập story = **HỢP** của hai file cộng bảng tombstone (CONVENTION mục 10.1). Bỏ sót archive ⇒ story đã archive bị báo nhầm là *"không tồn tại"*. Với **mỗi** story ID được chỉ định, kiểm tra:
  - Story **tồn tại**; nếu không → DỪNG, in danh sách story `ready` hiện có.
  - Trạng thái là `ready`. Thông báo lỗi phải **phân biệt đúng 4 ca** (gộp thành một câu chung là lỗi trải nghiệm):
    | Ca | Thông báo |
    |---|---|
    | **Sai định dạng ID** (không khớp `S-<yyyyMMddHHmmss>-<slug-story>`) | Báo sai định dạng + in dạng đúng — **không** báo "không tồn tại" |
    | **Không tồn tại** | DỪNG, in danh sách story `ready` hiện có |
    | **`draft`** | **TỪ CHỐI**, in rõ điều kiện **DoR** còn thiếu, gợi ý `/tn-backlog` refine |
    | **`blocked`** | **TỪ CHỐI**, in **lý do chặn + yếu tố chờ** lấy từ ô trạng thái — người dùng cần biết đang chờ *cái gì*, không chỉ "không hợp lệ" |
    | **đã archive** (tìm thấy trong `backlog-archive.md` hoặc bảng tombstone) | DỪNG, báo *"story đã `done` và được archive ở `<id>`"* — **không** báo "không tồn tại" |
  - Story `in-integration`/`done`/`dropped` → DỪNG, báo `<id>` đang/đã xử lý nó.
  - Danh sách có **bất kỳ** story không hợp lệ → **TỪ CHỐI TOÀN BỘ**, không xử lý một phần (tránh trạng thái nửa vời).
  - Mọi story thuộc **cùng một feature**. Nếu khác feature → cảnh báo `[HIGH]` (cascade phải fan-out, CONVENTION mục 5.6) và **hỏi người dùng xác nhận** trước khi đi tiếp; mặc định là tách thành nhiều integration.
- `<slug>` = feature của các story đó (**không** tự đặt slug mới).
- Phạm vi FRD = **đúng** các story được chọn. Story khác trong cùng feature **không** được kéo vào — ghi rõ ở mục *Tóm Tắt Tính Năng* là ngoài phạm vi lần này.

### 1b. Nếu không chỉ định story (chế độ mô tả tự do — như cũ)
- Xác định đây là **tính năng mới** hay **thay đổi tính năng đã có**; chọn `<slug>` kebab-case không dấu phù hợp (tái dùng slug cũ nếu là thay đổi).
- Nếu `.spec/main/backlog.md` **tồn tại**: đối chiếu yêu cầu với **cả `backlog.md` và `backlog-archive.md`**. Nếu yêu cầu đã có story tương ứng → dùng story đó (quay lại 1a). Nếu story tương ứng **đã `done` và đã archive** → báo cho người dùng biết việc này đã làm ở `<id>` nào và hỏi xác nhận trước khi làm lại. Nếu chưa có ở đâu cả → tiếp tục bình thường, và ở mục 5 **bổ sung** story tương ứng (ID `S-<yyyyMMddHHmmss>-<slug-story>`) vào backlog để không bị lệch trạng thái.
- **Tạo ID integration:** ghép `<id>` = `i-<ts>-<slug>` (vd `i-20260706143022-cai-dat-thu-vien`) — **KHÔNG dùng số thứ tự tăng dần** (dễ trùng khi merge nhiều branch). Tạo thư mục `.spec/integration/<id>/`.

## 2. Phân tích nghiệp vụ
- Dùng skill **`phan-tich-nghiep-vu`** (gọi qua công cụ Skill) cho `$ARGUMENTS`, có đối chiếu với tính năng hiện có (gap, conflict, impact chéo).
- Tổng hợp mục **"Các Câu Hỏi Cần Làm Rõ"**.

## 3. Hỏi lại người đưa yêu cầu (làm rõ)
- Dùng **AskUserQuestion** đặt các câu hỏi làm rõ quan trọng nhất, **dựa trên tính năng đã có** trong `feature-index.md`.
- Lặp đến khi đủ rõ. Câu nào người dùng chốt "giả định" → ghi rõ là giả định.
- Câu hỏi còn **chặn** (chưa giải quyết, không chấp nhận giả định) → đếm vào `open_questions`.

## 4. Ghi `frd.md` (delta)
- Ghi `.spec/integration/<id>/frd.md` theo **template 19 mục** của skill `phan-tich-nghiep-vu` (giữ đủ mục; mục trống ghi "Không phát hiện").
- Thêm frontmatter (CONVENTION mục 3): `stage: frd`, và `backlog_items: [<các story ID đã chọn>]` (rỗng `[]` nếu không dùng backlog). **Mọi doc sau `frd` trong `<id>` phải copy nguyên trường này** (CONVENTION mục 3) — bước 7 đọc nó từ `frd.md` để đóng story. Đặt `status: approved, open_questions: 0` chỉ khi mọi câu hỏi chặn đã giải quyết; nếu còn → `status: needs-clarification` + `open_questions: <n>` và **dừng**, báo người dùng phần còn thiếu.
- Nếu có story: mỗi story được chọn phải map được về ít nhất một mục trong FRD (tiêu chí chấp nhận của story → luồng/rule/validation). Story không map được ⇒ FRD chia thiếu.

## 5. Cascade + ghi nhận
- Cascade (MERGE theo CONVENTION mục 5): `frd.md` → `.spec/main/feature/<slug>/frd.md`, và cập nhật/thêm dòng tính năng trong `.spec/main/feature-index.md`.
- **Cập nhật backlog** (nếu `.spec/main/backlog.md` tồn tại — CONVENTION mục 10):
  - Story đã chọn: `ready` → `in-integration`, ghi `<id>` vào cột **Integration**.
  - Chế độ mô tả tự do mà backlog chưa có story tương ứng → **thêm** story mới (ID kế tiếp trong feature, trạng thái `in-integration`, cột Integration = `<id>`), để backlog không trôi khỏi thực tế.
  - Append nhật ký vào mục 10 của `backlog.md`.
  - Chỉ làm khi `status: approved`; nếu FRD dừng ở `needs-clarification` thì **giữ nguyên** trạng thái story.
- Append `live-spec.md` (CONVENTION mục 6) ở cả `<id>/live-spec.md` và `.spec/main/live-spec.md`.
- Cập nhật `registry.md`: thêm/cập nhật dòng <id>, ô `frd` = `approved`/`needs-clarification`.
- Báo người dùng: <id>, slug, story đã gắn, trạng thái, các open question (nếu có), và bước kế tiếp `/tn-thiet-ke <id>`.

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
