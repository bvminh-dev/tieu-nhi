---
integration: i-20260905125211-phan-ra-backlog
feature: phan-ra-backlog
backlog_items: []
stage: plan
status: approved
open_questions: 0
updated: 2026-09-05
---

# Kế Hoạch Thực Hiện

> Tài liệu hồi tố: T1–T7 đã hoàn thành trước khi bộ tài liệu này được viết (xem `live-spec.md`). T8–T10 được lập kế hoạch và thực hiện **sau** khi tài liệu chỉ ra chúng là cần thiết — T8 đóng rủi ro `[HIGH]` mà `tech.md`/`security.md`/`test.md` đều độc lập chỉ ra.

## Danh Sách Task

| ID | Task | Phụ thuộc | Tiêu chí Done | Trạng thái |
|----|------|-----------|---------------|------------|
| **T1** | Skill `phan-ra-backlog`: `SKILL.md` + `checklist-14-khia-canh.md` + `babok-safe-storymapping.md` + `backlog-template.md` | — | 4 file tồn tại; SKILL.md có frontmatter `name`/`description`/`metadata`; định nghĩa 3 tầng, 4 luật chia, DoR 6 điều kiện; template đủ 10 mục | ✅ done |
| **T2** | Command `/tn-backlog` (bước 0.5) có bootstrap `.spec/` riêng | T1 | File tồn tại; có `description` + `argument-hint`; 8 mục quy trình; nhúng CONVENTION + registry khởi tạo | ✅ done |
| **T3** | `CONVENTION.md`: thêm mục 10; sửa mục 1, 2, 3, 4, 5.6, 8 | — | Mục 10 định nghĩa ID/khóa nối/trạng thái/chủ sở hữu/DoR; mục 2 nêu luật phạm vi; mục 4 có bước 0.5 không chặn | ✅ done |
| **T4** | Đồng bộ CONVENTION vào 3 bản nhúng (`tn-yeu-cau`, `tn-khoi-tao`, `tn-backlog`) | T2, T3 | 3 bản khớp **từng ký tự** với bản chuẩn sau chuẩn hóa line-ending | ✅ done |
| **T5** | Nối `/tn-yeu-cau`: nhánh 1a (`--stories`) / 1b (mô tả tự do); `backlog_items`; cập nhật trạng thái story | T3 | Có kiểm DoR + 4 nhánh từ chối; nhánh 1b **giữ nguyên** hành vi cũ; chỉ đổi trạng thái khi `approved` | ✅ done |
| **T6** | Nối `/tn-bao-cao`: đóng story `in-integration` → `done` | T3 | Chỉ đóng khi test PASS; FAIL/BLOCKED giữ `in-integration` + ghi lý do | ✅ done |
| **T7** | Cập nhật `assets/claude-block.md` + `CLAUDE.md` (repo) + `README.md` | T2 | Bảng pipeline có bước 0.5; test đồng bộ block ↔ `CLAUDE.md` xanh; README đúng số command/skill | ✅ done |
| **T8** | **Test tự động**: đối chiếu 3 bản CONVENTION nhúng + sự hiện diện file mới + `files` không chứa `.spec` | T4, T7 | `npm test` có case mới và **xanh**; cố ý làm lệch 1 bản ⇒ test **đỏ** | ⬜ todo |
| **T9** | Cascade sửa số liệu as-built của `cai-dat-thu-vien` (`9 command + 7 skill` → số hiện hành) | T7 | `frd.md`/`tech.md`/`test.md` của `main/feature/cai-dat-thu-vien/` khớp thực tế; có dấu vết nguồn `(<id>)` | ⬜ todo |
| **T10** | Thêm rule vào `CLAUDE.md`: mọi thay đổi phải đi qua pipeline, kể cả khi người dùng nói "làm đi" | — | Rule nằm trong mục *Rules*, 1 dòng, kèm `(<id>)`; đồng bộ vào `assets/claude-block.md` nếu thuộc phần dùng chung | ⬜ todo |
| **T11** | Cascade lên `main/` + `registry.md` + `live-spec.md` | T1–T10 | `main/feature/phan-ra-backlog/{frd,tech,security,test}.md` tồn tại; `feature-index.md` có dòng mới; `registry.md` có dòng `<id>`; `sad.md`/`security.md` cấp hệ thống được MERGE | ⬜ todo |

## Thứ Tự Thực Hiện

```
T1 ─┬─> T2 ─┬─> T4 ──> T8 ──┐
    │       │              │
T3 ─┴───────┴─> T5, T6     ├──> T11
                T7 ────────┘
T9, T10 ───────────────────┘
```

Đường găng: **T3 → T4 → T8** (quy ước → đồng bộ → kiểm chứng tự động).

## Tiêu Chí Done Toàn Integration

1. `npm test` xanh, **trừ** 2 case symlink hỏng do môi trường Windows — phải chứng minh là **có sẵn trên cây sạch**, không phải hồi quy.
2. Ba bản CONVENTION nhúng khớp bản chuẩn, **có test tự động chặn** (T8).
3. `resolver` nhặt đủ file mới; `validateSource()` trả đúng số command/skill.
4. Hành vi cũ không đổi khi dự án không có `backlog.md` (tương thích ngược — ADR-012).
5. Tài liệu as-built ở `main/` khớp thực tế, không còn số liệu lệch.
6. `registry.md` có dòng `<id>` với trạng thái từng bước.

## Rủi Ro Khi Thực Hiện

| Rủi ro | Mức | Giảm nhẹ |
|---|---|---|
| Sửa `CLAUDE.md` làm hỏng test đồng bộ #25 | `[MEDIUM]` | Đồng bộ bằng script từ `assets/claude-block.md`, giữ nguyên phần *Rules* |
| Sửa số liệu as-built (T9) lan vào delta i-001 **bất biến** | `[HIGH]` | **Chỉ sửa `main/`**, tuyệt đối không đụng `.spec/integration/i-001/` |
| Test mới (T8) giòn vì khác line-ending CRLF/LF trên Windows | `[MEDIUM]` | Chuẩn hóa `\r\n` → `\n` **trước** khi cắt chuỗi và so sánh |
