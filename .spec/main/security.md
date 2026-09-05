# Security — Trạng thái bảo mật hợp nhất

> Hợp nhất threat model & khuyến nghị bảo mật theo từng tính năng. Mỗi integration cascade vào đây.

## cai-dat-thu-vien — Bộ cài qua npx (GitHub) · (i-001)

**Bối cảnh:** CLI scaffolder cục bộ, zero-dependency. Không server/API/DB/PII/tenant → phần lớn mục web/IAM "Không áp dụng".

**Threat trọng yếu (cần kiểm soát ở `/tn-code`):**
- `[CRITICAL]` **Path Traversal** (tên asset/`--target` chứa `../`/absolute) → jail mọi ghi trong `realpath(target)`, whitelist owned, từ chối `..`. (i-001)
- `[CRITICAL]` **CLAUDE.md tampering** ngoài marker → chỉ ghi giữa đúng 1 cặp marker, fail-safe abort. (i-001)
- `[HIGH]` **Supply-chain RCE** qua `npx github:` → nguồn chính thức + pin commit SHA + zero-dependency + không lifecycle script. (i-001)
- `[HIGH]` **Symlink follow** khi ghi đè → `lstat`, không follow, ghi nguyên tử (unlink+rename). (i-001)
- `[HIGH]` **Instruction injection** (block/skills là chỉ dẫn AI ở target) → nguồn tin cậy + `--dry-run` + in nội dung sẽ cài. (i-001)
- `[MEDIUM]` **Command Injection** nếu shell-out → chỉ dùng `fs` API, không gọi shell. (i-001)
- `[MEDIUM]` Chạy root/sudo, thiếu audit → cảnh báo `uid==0`; manifest lưu lịch sử cài. (i-001)
- `[LOW]` Backup lộ bí mật nếu commit → gợi ý `.gitignore`; chỉ backup file bị ghi đè. (i-001)

**Zero Trust:** Never Trust nguồn → pin SHA; Always Verify ghi → validate path/marker/symlink; Least Privilege → cảnh báo root.

Chi tiết: [feature/cai-dat-thu-vien/security.md](feature/cai-dat-thu-vien/security.md).

## phan-ra-backlog — Bước 0.5 phân rã backlog · (i-20260905125211-phan-ra-backlog)

**Bối cảnh:** không thêm code thực thi, không dependency, không runtime/mạng/danh tính. Trục rủi ro thật là **supply chain + toàn vẹn chỉ dẫn**, không phải OWASP web ⇒ phần lớn mục web/IAM "Không áp dụng".

**Threat trọng yếu:**
- `[HIGH]` **Tampering — 3 bản `CONVENTION.md` nhúng lệch nhau** ⇒ hai lệnh hành xử theo hai quy ước khác nhau. → **ĐÃ ĐÓNG** bằng test tự động đối chiếu bản chuẩn (kiểm ngược: cố ý làm lệch ⇒ test đỏ). (i-20260905125211-phan-ra-backlog)
- `[HIGH]` **Tampering nguồn phát hành** (skill là chỉ dẫn AI ở mọi dự án cài) → kế thừa kiểm soát i-001: nguồn chính thức + pin commit SHA + `--dry-run` + review diff.
- `[MEDIUM]` **Data leakage — `.spec/` bị phân phối ngược** (backlog chứa KPI/chiến lược nội bộ) → `package.json > files` không chứa `.spec`; **có test tự động chặn**. (i-20260905125211-phan-ra-backlog)
- `[MEDIUM]` `backlog.md` là văn bản thuần trong repo — dự án đích tự quyết định public/private. **Không được** dùng làm chỗ chứa secret.
- `[LOW]` **Instruction injection** qua mô tả story → hiện là nội dung tự sinh trong repo của chính người dùng ⇒ rủi ro thấp. **Đánh giá lại lên `[HIGH]` nếu về sau nhập backlog từ hệ ngoài (Jira/CSV).** (i-20260905125211-phan-ra-backlog)
  > `[i-20260905133554-chay-tu-dong]` **thay thế: điều kiện đã kích hoạt → nâng lên `[CRITICAL]`.** Xem mục `chay-tu-dong` bên dưới — nay dữ liệu backlog chảy vào chủ thể **có quyền ghi file và chạy shell, không người giám sát**.
- `[LOW]` Repudiation — nhật ký backlog không bắt buộc ghi tác nhân; git history bù đắp.

**Zero Trust:** Verify explicitly → `validateSource()` + test đối chiếu CONVENTION; Least Privilege → không mở rộng phạm vi ghi so với i-001; Assume breach → backup + manifest + git.

## kiem-tra-nhat-quan — Lệnh `/tn-kiem-tra` soi nhất quán · (i-20260905132658-kiem-tra-nhat-quan)

**Bối cảnh:** lệnh **read-only tuyệt đối**, không ghi file, không gọi mạng, không gọi shell ⇒ đây là
tính năng có **bề mặt tấn công nhỏ nhất** trong toàn hệ. Phần lớn mục OWASP web/IAM "Không áp dụng".

**Threat trọng yếu:**
- `[MEDIUM]` **Repudiation** — không để lại dấu vết đã chạy. Hệ quả có chủ đích của read-only (ADR-015).
- `[MEDIUM]` **DoS (context)** — backlog rất lớn ngốn hết context phiên. Giảm nhẹ: `--archive`, và `--muc` (đề xuất tương lai).
- `[MEDIUM]` **EoP nếu vi phạm ADR-015** — thêm `--sua` là cấp quyền ghi cho domain **không sở hữu dữ liệu nào**.
- `[LOW]` **Data leakage qua stdout** — in mục tiêu/KPI chưa công bố; log phiên hay bị dán ra ngoài.
- `[LOW]` **Prompt injection** qua nội dung backlog — thấp vì dữ liệu do chính người dùng viết; **đánh giá lại `[HIGH]` nếu nhập backlog từ hệ ngoài**.
  > `[i-20260905133554-chay-tu-dong]` **thay thế: nâng lên `[CRITICAL]`** cho ngữ cảnh auto-run (với `/tn-kiem-tra` read-only thì vẫn `[LOW]` — mức phụ thuộc **quyền của người tiêu thụ dữ liệu**, không phụ thuộc bản thân dữ liệu).

**Zero Trust:** Least Privilege → **xuất sắc** (không có quyền ghi nào); Always Verify → lệnh này *chính là* cơ chế verify, nhưng chỉ phủ **lệch liên kết**, không phủ **lệch nội dung**; Continuous Validation → **hở**, lệnh không tự chạy (đổi lại là tương thích ngược).

## chay-tu-dong — Bước 9 `/tn-tu-dong` chạy tự động · (i-20260905133554-chay-tu-dong)

**Bối cảnh — thay đổi VỀ CHẤT của bề mặt tấn công.** Ba feature trước là **chỉ dẫn tĩnh**: agent đọc, người quyết, người gõ lệnh kế tiếp. Feature này lần đầu tạo ra **vòng lặp tự động có quyền ghi mã nguồn và chạy shell, không có người trong vòng lặp**. Mọi kết luận "rủi ro thấp vì không có runtime" của các mục trước **không còn áp dụng** cho phần này.

**ĐÁNH GIÁ LẠI CÓ ĐIỀU KIỆN — đã kích hoạt:**
- `[CRITICAL]` **Prompt injection qua backlog: `[LOW]` → `[CRITICAL]`.** Hai integration trước đều ghi điều kiện tường minh *"đánh giá lại `[HIGH]` nếu về sau nhập backlog từ hệ ngoài"*. Điều kiện nay **đã đủ và còn vượt xa dự liệu**: không chỉ nguồn dữ liệu có thể từ ngoài, mà **người tiêu thụ dữ liệu nay có quyền ghi file và chạy lệnh**. Trong mô hình web, đây tương đương một endpoint không xác thực gọi thẳng vào `exec()`. Giảm nhẹ: **hàng rào dữ liệu** quanh mọi nội dung backlog; luật cấm đặt ở **skill** (nơi dữ liệu không chi phối được); dữ liệu đòi nới quyền ⇒ coi là **tín hiệu tấn công**, ghi `RISK` và fail — không hỏi, không nhượng bộ.

**Threat trọng yếu mới:**
- `[CRITICAL]` **EoP — "tự duyệt" xoá ranh giới đặc quyền cuối cùng.** Trước feature này chuỗi luôn có một điểm **người** phải hành động. Đây **không** phải lỗ hổng bị bỏ sót mà là quyết định đã cân nhắc và được người dùng chấp nhận (ADR-20260905134016). Phản biện còn lại: S9 chạy **ngữ cảnh sạch** · sổ rủi ro · commit tách bạch để revert · cờ `--kiem-duyet`.
- `[CRITICAL]` **Tampering/Persistence — sửa `.git/hooks`, `.github/**`, `package.json > scripts` biến quyền TẠM thành quyền THƯỜNG TRỰC.** Một run kết thúc là quyền hết; một hook bị sửa thì không. **Đó** là lý do deny-list phải liệt kê đích danh các vùng này.
- `[CRITICAL]` **Least Privilege hở cố hữu:** cột "scope thực tế" rộng hơn "scope dự kiến" ở mọi dòng quan trọng — chủ thể bị giới hạn **cũng chính là** chủ thể kiểm tra giới hạn. Khoảng cách đó **chính là** rủi ro tồn dư, chỉ thu hẹp được bằng chỉ dẫn + **test canh**, không bằng cưỡng chế.
- `[HIGH]` **Rò rỉ secret qua đường dài tự động:** log test → `report.md` → cascade `main/` → commit, **không khâu nào có người nhìn**. Bắt buộc S8 **rút gọn log** (tên ca + PASS/FAIL + dòng lỗi), cấm dán nguyên `stdout`.
- `[HIGH]` **Tài sản nhạy cảm mới: chính skill `chay-tu-dong`** — nó không chứa dữ liệu, nó chứa **toàn bộ hàng rào**. Sửa được nó = tắt mọi biện pháp giảm nhẹ, ở **mọi dự án đã cài toolkit**.
- `[HIGH]` **DoS/ngân sách:** backlog lớn ⇒ đốt quota. Trần integration + **trần cứng mọi tham số số** + circuit breaker + timeout test.
- `[MEDIUM]` **Repudiation tồn dư:** commit mang danh tính Git của người dùng dù do máy tạo — không gỡ được; giảm nhẹ bằng `<run-id>` **bắt buộc** trong thông điệp commit.

**Mặc định nguy hiểm — đã chặn ba cái:** không tham số ⇒ TỪ CHỐI (không bao giờ mặc định "chạy tất cả") · working tree bẩn ⇒ TỪ CHỐI · không phát hiện được test runner ⇒ `failed` (**cấm PASS khống**).

**Zero Trust:** Never Trust → tốt ở đúng chỗ (không tin lời worker, không tin nội dung backlog, không tin sổ hơn hiện trạng file) nhưng **vẫn tin tuyệt đối** vào việc worker tự tuân thủ deny-list; Always Verify → chỉ verify **hình thức** đầu ra, **không** verify **chất lượng** quyết định; Least Privilege → **hở** (xem trên); Assume Breach → commit tách bạch để revert, sổ append-only, nhưng **không có cách hậu kiểm tự động** rằng một run đã bị dẫn dắt sai.

**Ứng cứu sự cố — phải in ngay ở dòng tiến độ đầu tiên, không giấu trong tài liệu:** dừng khẩn cấp = **ngắt phiên Claude Code**; hoàn tác = `git revert <sha>` theo từng integration (đây là **lý do kiến trúc** của 1 commit/integration); gỡ story kẹt = tra **đúng ô** bảng idempotency ở `tech.md` rồi `--tiep-tuc` (BUG-004: cấm hướng dẫn chung chung kiểu "cứ chạy lại").

**Cảnh báo cho tương lai:** rất nhiều biện pháp trên đang được đỡ bởi một tính chất **tình cờ** — *đóng phiên là run dừng*. Nếu về sau chuyển sang chạy nền hoặc chạy trên CI, **phải đánh giá lại toàn bộ** mục này.

## Kiểm soát toàn hệ bổ sung · (i-20260905132658-kiem-tra-nhat-quan)

- `[CRITICAL]` **Không nới quyền ghi của installer sang `.spec/`** (ADR-016). Nâng cấp quy ước là việc của **command**, không phải installer — nếu nới thì phá chính biện pháp giảm nhẹ Path Traversal mức CRITICAL của i-001. **Cần test canh** để không bị nới lại về sau.
- `[HIGH]` **Seed CONVENTION là tài sản nhạy cảm nhất mới sinh ra** — nó điều khiển hành vi agent ở mọi dự án cài về, và PV2 làm diff của nó **nhỏ hơn, dễ lọt review hơn** so với khi còn nhúng trong command. Bù lại bằng: test đối chiếu (ADR-021), `validateSource()` (ADR-017), pin `#<commit>`.
- `[HIGH]` **Test xanh giả là cấu hình sai nguy hiểm nhất của hệ này** — xoá khối nhúng mà giữ test cũ thì lưới an toàn tắt trong khi bảng test vẫn xanh. ADR-021 đảo vai test sang **chặn tái xuất hiện**.
- `[HIGH]` **Mọi thao tác ghi chạm hai file phải write-ahead + idempotent** (ADR-019); **mọi thao tác ghi vào tài liệu có cấu trúc phải qua cổng kiểm cấu trúc** (ADR-020). Đọc sai thì chạy lại được; ghi sai thì mất dữ liệu.

