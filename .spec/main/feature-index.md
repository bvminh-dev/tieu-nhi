# Feature Index — Danh mục tính năng (.spec/main)

| Slug | Tên tính năng | Trạng thái mới nhất | Integration nguồn | Cập nhật |
|------|---------------|---------------------|-------------------|----------|
| cai-dat-thu-vien | Bộ cài tieu-nhi qua npx (GitHub) — scaffold `.claude/` + chèn block `CLAUDE.md` | frd: approved | i-001, i-20260905132658-kiem-tra-nhat-quan (PV2) | 2026-09-05 |
| phan-ra-backlog | Bước 0.5 — phân rã backlog **Epic → Feature → Story**, chọn phạm vi integration theo story | frd/tech/security/test/report: approved | i-20260905125211-phan-ra-backlog, i-20260905132658-kiem-tra-nhat-quan (PV3+PV4) | 2026-09-05 |
| kiem-tra-nhat-quan | Lệnh `/tn-kiem-tra` — soi nhất quán backlog ↔ `main/feature/` ↔ `registry.md` (**read-only**, không phải gate) | frd: approved | i-20260905132658-kiem-tra-nhat-quan (PV1) | 2026-09-05 |
| chay-tu-dong | Bước 9 — lệnh `/tn-tu-dong`: vòng lặp tự động Epic → Story → integration, mỗi bước 1 sub-agent, tự quyết + ghi sổ chạy `.spec/auto/` | frd/tech/security/test/report: approved · code: done · review: done | i-20260905133554-chay-tu-dong | 2026-09-05 |

> `(/tn-backlog 2026-09-05)` **Khoá nối backlog:** `F-cai-dat-thu-vien`, `F-phan-ra-backlog`,
> `F-kiem-tra-nhat-quan` trong `.spec/main/backlog.md` trùng chính xác 3 slug ở bảng trên.
> **`chay-tu-dong` CỐ Ý không có trong backlog** (quyết định người dùng 2026-09-05) — nó đang được
> `i-20260905133554-chay-tu-dong` xử lý. Chạy lại `/tn-backlog` khi integration đó kết thúc, kẻo 4
> mục `[CRITICAL]` của nó thất lạc. Xem `backlog.md` mục 10.
