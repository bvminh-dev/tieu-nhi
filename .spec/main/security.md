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
