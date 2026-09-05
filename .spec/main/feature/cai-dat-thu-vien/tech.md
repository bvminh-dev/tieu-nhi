
> `[i-20260905125211-phan-ra-backlog]` thay thế: bỏ số lượng command/skill viết cứng ("9 command + 7 skill") — nguồn sự thật là `resolver.discoverOwnedFiles()` auto-discover theo ADR-007, nên mọi con số viết trong tài liệu đều lệch ngay khi thêm skill. Số hiện hành xem `feature-index.md`.
---
integration: i-001
feature: cai-dat-thu-vien
stage: tech
status: approved
open_questions: 0
updated: 2026-06-25
---

# Tóm Tắt Kiến Trúc

**tieu-nhi installer** là một **CLI scaffolder Node.js không phụ thuộc (zero-dependency), không bước build**, phân phối qua GitHub và chạy bằng `npx`. Mô hình giống `create-*` / `shadcn` / `husky init`: tải repo về cache npx, chạy `bin`, **copy** bộ toolkit (`.claude/commands/tn-*` + `.claude/skills/**`) vào dự án đích và **chèn block pipeline** vào `CLAUDE.md` đích theo marker idempotent.

**C4 — Context:**
```
Người dev ──(npx github:bvminh-dev/tieu-nhi[#tag] init)──▶ tieu-nhi CLI ──ghi──▶ Dự án đích (.claude/, CLAUDE.md)
                                                              │
                                                              └─đọc─ Asset đóng gói trong repo (nguồn sự thật)
```

**C4 — Container (tiến trình CLI, các module nội bộ):**
```
bin/cli.js (entry, parse args, dispatch)
   ├─ source-resolver   : định vị asset đóng gói (.claude nguồn + block template)
   ├─ planner           : tính Plan (copy list, collisions, chế độ CLAUDE.md) — dùng cho --dry-run
   ├─ backup-manager    : sao lưu file đụng độ vào .claude/.tieu-nhi-backup/<ts>/
   ├─ file-writer       : ghi nguyên tử (temp + rename)
   ├─ claudemd-merger   : chèn/cập nhật block giữa marker, fail-safe khi marker hỏng
   ├─ manifest-manager  : đọc/ghi .claude/.tieu-nhi.json (version, file list, ts)
   └─ reporter          : in tóm tắt + bước kế
```

**Phát hiện trọng yếu:**
- `[CRITICAL]` Ghi `CLAUDE.md` & file vào dự án đích là thao tác **phá hủy được** → bắt buộc marker idempotent + backup + ghi nguyên tử + whitelist file sở hữu.
- `[HIGH]` `npx github:` = thực thi mã từ xa (supply-chain) → cần pin tag/commit + tài liệu nguồn chính thức.
- `[HIGH]` Một nguồn sự thật cho nội dung phát hành (tránh lệch giữa repo dev và bản cài).

# Domain Model

Miền = **phân phối & cài đặt toolkit tài liệu** (dev-tooling), không phải miền nghiệp vụ ERP.

- **Core Domain:** *Scaffolding & Merge* — copy asset vào đích + hợp nhất `CLAUDE.md` an toàn, idempotent.
- **Supporting Domain:** *Source Resolution* (định vị asset đóng gói), *Backup & Manifest* (an toàn + theo dõi phiên bản).
- **Generic Domain:** parse tham số CLI, thao tác filesystem, in log (dùng built-in Node).

`[LOW]` Domain Risk: ranh giới "asset nguồn" vs "CLAUDE.md riêng của repo dev" dễ lẫn → tách asset phát hành thành nguồn riêng (xem ADR-004). _(DDD Strategic Design)_

# Ubiquitous Language

| Khái niệm | Tên hiện tại | Vấn đề (đồng nghĩa/đa nghĩa) | Khuyến nghị |
|-----------|--------------|------------------------------|-------------|
| Dự án nguồn (chứa toolkit) | repo `tieu-nhi` | trùng với "asset đóng gói" | gọi **source/asset** |
| Dự án nhận cài | "dự án đích", "dự án mới" | nhiều tên | thống nhất **target project** |
| Block chèn vào CLAUDE.md | "tài liệu", "nội dung pipeline" | mơ hồ | gọi **managed block** (giữa marker) |
| Lệnh cài | "cài", "init" | — | **`init`** (động từ chuẩn) |
| File thuộc tieu-nhi | "file trùng" | lẫn với file user | **owned file** (theo whitelist) |

# Bounded Context

Một context kỹ thuật duy nhất: **Installer**. Quan hệ với "thế giới ngoài" theo Context Mapping:
- **Installer → Target Project**: quan hệ *Customer-Supplier* + **Anti-Corruption Layer** = `claudemd-merger` (chỉ chạm vùng giữa marker, không diễn giải phần còn lại của target).
- **Installer → Packaged Asset**: *Conformist* (CLI tuân theo cấu trúc `.claude/` của repo).

`[LOW]` Context Coupling Risk: CLI phụ thuộc cấu trúc thư mục `.claude/` của repo → cô lập bằng `source-resolver` + manifest danh sách file. _(DDD Context Mapping)_

# Aggregate Design

- **Aggregate Root: `InstallPlan`** — bất biến sau khi tính: { danh sách copy, danh sách đụng độ, chế độ CLAUDE.md (create/insert/update/abort), đường dẫn backup }.
- **Entity:** `FileAction` (source→dest, owned?, collision?), `ClaudeMdAction`.
- **Value Object:** `Marker` (start/end), `Manifest` (version, files[], installedAt), `BackupRef`.

`[LOW]` Transaction xuyên aggregate: toàn bộ ghi nên là một "đơn vị công việc" — lập kế hoạch xong mới ghi; nếu lỗi giữa chừng đã có backup để khôi phục thủ công. _(DDD Tactical)_

# Domain Events

| Command | Event | Policy | Vấn đề (missing/duplicate/circular) |
|---------|-------|--------|-------------------------------------|
| `init` | InstallRequested | → tính Plan | — |
| (plan) | PlanComputed | nếu `--dry-run` → in & dừng | `[LOW]` cần phân biệt dry-run rõ |
| (apply) | FilesBackedUp | trước khi ghi đè owned file | `[HIGH]` thiếu bước này = mất dữ liệu |
| (apply) | FilesWritten | ghi nguyên tử | — |
| (apply) | ClaudeMdMerged | theo marker | `[HIGH]` abort nếu marker hỏng |
| (apply) | ManifestUpdated | ghi `.tieu-nhi.json` | — |
| (done) | InstallCompleted | reporter in summary | — |

# Event Storming

`init` → **InstallRequested** → (resolve asset) → **PlanComputed** → [dry-run? in→stop] → **FilesBackedUp** → **FilesWritten** → **ClaudeMdMerged** → **ManifestUpdated** → **InstallCompleted**.

`[MEDIUM]` Event Gap: thiếu **InstallFailed/RolledBack** read-model — i-001 chỉ cần in lỗi + chỉ vị trí backup; rollback tự động để integration sau.

# Data Ownership Matrix

| Data Item | Owner | Master System | Consumer System | Quyền sửa | Vấn đề |
|-----------|-------|---------------|-----------------|-----------|--------|
| `.claude/commands/tn-*.md` | tieu-nhi | Packaged asset | Target project | CLI ghi đè (owned) | — |
| `.claude/skills/**` (toàn bộ skill trong asset) | tieu-nhi | Packaged asset | Target project | CLI ghi đè (owned) | `[HIGH]` phải khớp whitelist |
| Managed block trong `CLAUDE.md` | tieu-nhi | Asset block template | Target project | CLI cập nhật (chỉ vùng marker) | `[CRITICAL]` không chạm ngoài marker |
| Phần `CLAUDE.md` ngoài marker | **Target project** | Target project | — | **CLI KHÔNG được sửa** | `[CRITICAL]` |
| File `.claude/` khác (user tự tạo) | Target project | Target project | — | **CLI KHÔNG đụng** | `[HIGH]` |
| `.claude/.tieu-nhi.json` (manifest) | tieu-nhi | CLI | CLI | CLI ghi | — |
| Backup `.claude/.tieu-nhi-backup/**` | tieu-nhi (tạo) | CLI | người dùng | CLI tạo, không xóa | — |

# Source Of Truth Matrix

| Data Item | Ứng viên nguồn | Source of Truth | Quy tắc khi conflict |
|-----------|----------------|-----------------|----------------------|
| Nội dung command/skill phát hành | repo `.claude/` vs bản đã cài ở target | **repo `.claude/` (tại tag/commit được npx fetch)** | Cài lại → repo thắng (backup bản target trước) |
| Nội dung managed block | repo CLAUDE.md vs asset template | **asset template chuyên dụng** (ADR-004) | template thắng vùng marker |
| Phiên bản đang cài | manifest target vs commit npx | **commit/tag npx fetch** (ghi vào manifest) | manifest phản ánh lần cài gần nhất |

# Historical Data Analysis

- **Current:** file đang nằm trong `.claude/` target sau cài.
- **Historical/Snapshot:** mỗi lần cài tạo backup theo timestamp → snapshot bản trước.
- **Audit:** manifest ghi version + thời điểm + danh sách file.

`[MEDIUM]` Historical Risk: backup tích lũy không giới hạn → tài liệu hóa việc dọn; không tự xóa backup (an toàn hơn). Báo cáo/approval cũ: không áp dụng (không có dữ liệu nghiệp vụ).

# Data Lifecycle Analysis

`Create` (init lần đầu) → `Active` (file dùng được) → `Updated` (init lại, backup bản cũ) → `Archived` (bản cũ trong backup) → `Deleted/Purged` (người dùng tự dọn backup / `uninstall` ở integration sau).

`[MEDIUM]` Risk: chưa có lệnh purge/uninstall trong i-001 → manifest đã thiết kế sẵn để hỗ trợ sau. Retention backup = thủ công.

# Architecture Pattern Review

- **Pattern chọn:** **CLI một tiến trình, kiến trúc Pipeline + Ports nhẹ** (resolve → plan → apply), zero-dependency, no-build.
- **Vì sao không hơn:** không cần microservice/event bus/CQRS — đây là tool chạy một lần, cục bộ.
- `[LOW]` Over-engineering risk nếu thêm framework CLI (commander/oclif) → **dùng `process.argv` thuần** cho zero-dep, npx git chạy được ngay không cần build.
- **Pattern Recommendation:** tách `plan` (thuần, test được) khỏi `apply` (I/O) để dễ kiểm thử & dry-run.

# API Review

Không có HTTP API. "API" = **giao diện dòng lệnh (CLI contract)**:
- `tieu-nhi init [--dry-run] [--force] [--target <path>] [--help]`
- `[MEDIUM]` Versioning: dựa vào git ref của npx (`#<tag>`); CLI in version đang chạy.
- `[LOW]` Idempotency: `init` chạy nhiều lần cho cùng kết quả (marker + ghi đè owned) — **idempotent theo thiết kế**.
- `[LOW]` Exit codes chuẩn: 0 = OK, 1 = lỗi I/O/quyền, 2 = marker hỏng (cần --force), 3 = tham số sai.

# Integration Review

| Hệ ngoài | Retry | Timeout | Fallback | Circuit Breaker | Rủi ro |
|----------|-------|---------|----------|-----------------|--------|
| GitHub (npx fetch) | npx/npm xử lý | npm default | npx cache | Không áp dụng | `[HIGH]` repo down/đổi → cài thất bại; pin tag |
| Filesystem target | Không | — | Không | Không áp dụng | `[HIGH]` quyền ghi/đĩa đầy |
| ERP/Payroll/SSO/AD/Email/SMS | — | — | — | — | **Không áp dụng** |

# Integration Failure Analysis

| Kịch bản lỗi | Hệ thống còn chạy? | Mất dữ liệu? | Xử lý mong đợi |
|--------------|--------------------|--------------|----------------|
| npx không fetch được repo | Không chạy | Không | npx báo lỗi; không ghi gì |
| Thiếu quyền ghi cwd | Dừng sớm | Không | Validate trước, exit 1, không tạo file rác |
| Đĩa đầy giữa lúc ghi | Dừng | Có thể nửa vời | Ghi nguyên tử (temp+rename); backup đã có; báo file lỗi |
| `CLAUDE.md` marker hỏng (thiếu end/lồng nhau) | Dừng phần CLAUDE.md | Không | Abort merge, exit 2, gợi ý `--force`/sửa tay |
| Tiến trình bị kill giữa chừng | Nửa vời | Owned file có backup | Báo rõ; chạy lại `init` để hội tụ |
| Asset nguồn thiếu file (whitelist không khớp) | Dừng | Không | Validate toàn vẹn nguồn trước khi ghi, exit 1 |

# Multi Tenant Review

**Không áp dụng** — CLI cục bộ, một người dùng, không có tenant/isolation dữ liệu nghiệp vụ.

# Authentication Review

**Không áp dụng** trong CLI. Lưu ý: quyền truy cập repo do GitHub/npx xử lý (repo public hoặc cred« git). Không có login/JWT/SSO.

# Authorization Review

**Không áp dụng** ở mức ứng dụng. Quyền thao tác = quyền filesystem của user chạy lệnh (OS-level).

# Permission Scope Matrix

| Permission | Scope | Boundary | Vấn đề |
|------------|-------|----------|--------|
| Ghi file | Thư mục `.claude/` + `CLAUDE.md` của cwd target | **Chỉ trong cwd target** | `[HIGH]` phải chặn ghi ra ngoài (path traversal) |
| Đọc asset | Trong package root (npx cache) | Read-only | — |
| Tạo backup | `.claude/.tieu-nhi-backup/` | Trong target | — |

# Security Threat Model

| STRIDE | Threat cụ thể | Tài sản bị đe dọa | Biện pháp | Mức |
|--------|---------------|-------------------|-----------|-----|
| Spoofing | Repo giả mạo/bị fork mạo danh nguồn | Máy dev | Tài liệu nguồn chính thức `bvminh-dev/tieu-nhi`; khuyến nghị pin commit | `[HIGH]` |
| Tampering | Sửa nội dung `CLAUDE.md` ngoài marker / file ngoài `.claude/` | File dự án đích | Chỉ ghi trong marker + cwd/.claude; validate path | `[CRITICAL]` |
| Tampering | Path traversal qua tên file asset (`../`) | Ghi ngoài target | Chuẩn hóa & kiểm tra mọi dest nằm trong target root | `[HIGH]` |
| Repudiation | Không biết đã cài gì/khi nào | Truy vết | Manifest + log stdout | `[MEDIUM]` |
| Info Disclosure | Backup chứa CLAUDE.md cũ (có thể nhạy cảm) nằm trong repo | Bí mật dự án | Gợi ý `.gitignore` backup | `[LOW]` |
| DoS | Backup phình to | Đĩa | Không tự xóa nhưng tài liệu dọn; (tùy chọn giới hạn sau) | `[LOW]` |
| Elevation of Privilege | npx chạy mã tùy ý từ GitHub (RCE theo nghĩa supply-chain) | Máy dev | Pin tag/commit; zero-dependency (giảm bề mặt); cảnh báo README | `[HIGH]` |

# Performance Risks

- `[LOW]` Khối lượng nhỏ (≈30 file văn bản) → I/O không đáng kể. Không có DB/query/cache.
- `[LOW]` Thời gian chủ yếu là npx fetch repo (mạng), không phải xử lý.

# Scalability Risks

- `[LOW]` "Tải" = số file phát hành + số dự án cài. Tăng số skill/command → vẫn tuyến tính, không bottleneck.
- `[MEDIUM]` Khi bộ toolkit lớn → cần **preset/cài chọn lọc** (đề xuất tương lai). 10→100→1000 dự án cài: mỗi lần độc lập, không trạng thái chia sẻ → không hỏng.

# Observability Gaps

- `[MEDIUM]` Chỉ có stdout. Cần in rõ: file copy, file backup (đường dẫn), chế độ CLAUDE.md, cảnh báo, exit code.
- `[LOW]` Cân nhắc cờ `--verbose`/`--quiet`. Không cần tracing/metrics cho CLI một lần.
- Manifest đóng vai trò "log trạng thái cài" để chẩn đoán sau.

# Technical Debt Risks

- `[MEDIUM]` **Hai nguồn nội dung** (skills/commands copy trực tiếp; block CLAUDE.md từ template riêng) → nếu sửa pipeline phải đồng bộ template. Giảm thiểu: 1 test kiểm tra template đồng bộ với CLAUDE.md repo (đẩy sang `/tn-kiem-thu`).
- `[LOW]` Zero-dependency = tự viết parse arg/merge → nhiều code tay nhưng dễ kiểm soát, không rủi ro dependency.
- `[LOW]` Whitelist file cứng trong code → khi thêm skill mới phải cập nhật; cân nhắc auto-discover từ thư mục asset.

# ADR Recommendations

| ID | Decision | Reason | Alternative | Trade-Off | Consequence |
|----|----------|--------|-------------|-----------|-------------|
| ADR-001 | Phân phối qua **GitHub + npx**, không publish registry | Theo yêu cầu; miễn phí, hợp nội bộ | npm public/scoped/private registry | Không có versioning registry chuẩn; phụ thuộc GitHub | Dùng `#<tag>` để pin; README ghi nguồn |
| ADR-002 | **CLI scaffolder** copy vào `.claude/` target, không thường trú node_modules | Người dùng cần lệnh `tn-*` dùng ngay tại dự án | Runtime dependency / symlink | File "đông cứng" tại target, update phải chạy lại | `init` idempotent + manifest |
| ADR-003 | **Zero-dependency, no-build** (Node ≥18, JS thuần, shebang, `bin`) | `npx github:` chạy ngay không cần compile/`prepare` | TypeScript+build / commander/oclif | Tự viết parse & fs, dài hơn | Bề mặt tấn công nhỏ, cài nhanh, ít hỏng |
| ADR-004 | **Asset template riêng** cho managed block (vd `assets/claude-block.md`), tách khỏi CLAUDE.md dev của repo | CLAUDE.md repo chứa phần Rules per-project, không nên phát tán nguyên si | Inject nguyên CLAUDE.md repo | Phải đồng bộ template ↔ pipeline | Có test đồng bộ; nguồn block rõ ràng |
| ADR-005 | **Marker idempotent** `<!-- tieu-nhi:start/end -->` + **fail-safe** (abort nếu hỏng) | Không phá nội dung CLAUDE.md đích; cài lại sạch | Append / ghi đè toàn bộ | Logic merge phức tạp hơn | An toàn dữ liệu (CRITICAL) |
| ADR-006 | **Backup theo timestamp** `.claude/.tieu-nhi-backup/<ts>/` trước ghi đè owned | Khôi phục được; không nuốt backup cũ | Ghi đè không backup | Tốn đĩa | Gợi ý `.gitignore`; dọn thủ công |
| ADR-007 | **Whitelist owned files** (auto-discover từ asset, KHÔNG viết cứng số lượng) làm điều kiện backup+ghi đè | Không đụng file user trùng tên ngẫu nhiên | Ghi đè mọi file trùng | Thêm skill phải nằm trong asset | Ranh giới ownership rõ |
| ADR-008 | **Manifest** `.claude/.tieu-nhi.json` (version/commit, files[], installedAt) | Hỗ trợ status/update/uninstall + audit | Không lưu trạng thái | Thêm 1 file quản lý | Nền tảng cho integration sau |
| ADR-009 | **Ghi nguyên tử** (ghi temp rồi rename) cho mỗi file | Tránh file hỏng khi bị ngắt | Ghi trực tiếp | Phức tạp nhẹ | Bền vững với gián đoạn |
| **ADR-014** `(i-20260905132658-kiem-tra-nhat-quan)` | **Seed CONVENTION tại `.claude/tieu-nhi/CONVENTION.md`** — nguồn duy nhất; 3 khối nhúng bị **xoá hẳn** | Dưới `.claude/` ⇒ `discoverOwnedFiles()` tự nhặt (ADR-007), **không sửa** logic phân phối; **ngoài** `commands/` và `skills/` ⇒ không thành slash-command rác và không làm `validateSource()` đếm nhầm skill dir thiếu `SKILL.md` | `.claude/skills/_shared/` (vỡ `validateSource`) · `.claude/commands/_convention.md` (thành lệnh rác) · `assets/` (**không** được copy sang dự án đích) | Thêm một thư mục mới trong payload | Bản sao nguyên văn trong payload **4 → 1** |
| **ADR-016** `(i-20260905132658-kiem-tra-nhat-quan)` | **Mốc kiểm phiên bản quy ước đổi sang seed; nâng cấp bằng cờ `--nang-cap-quy-uoc` trên 3 lệnh bootstrap** (backup → in diff → ghi → append `live-spec.md`) | Xoá khối nhúng ⇒ mốc so sánh cũ ("bản nhúng trong lệnh") biến mất, lá chắn **ngừng hoạt động trong im lặng**; installer **KHÔNG được** ghi `.spec/` vì đó là ranh giới giảm nhẹ Path Traversal mức CRITICAL của i-001 | Để installer ghi `.spec/` (**cấm**) · lệnh riêng `/tn-quy-uoc` · bỏ kiểm phiên bản | Cờ lặp ở 3 lệnh | Lá chắn phiên bản tiếp tục hoạt động; bản tuỳ biến không bị ghi đè im lặng |
| **ADR-017** `(i-20260905132658-kiem-tra-nhat-quan)` | **`validateSource()` bắt buộc có seed + kiểm nội dung tối thiểu** (không rỗng · có tiêu đề · **có dòng phiên bản**) | Seed thiếu/rỗng ⇒ dự án đích sinh `.spec/` **không có hợp đồng**, hỏng **âm thầm** — không có gì đỏ | Chỉ kiểm tồn tại · không kiểm gì | Thêm vài dòng vào resolver | Hỏng đóng gói bị bắt **lúc cài**, không phải lúc dùng |
| **ADR-021** `(i-20260905132658-kiem-tra-nhat-quan)` | **Test đổi vai:** (a) seed ↔ `.spec/integration/CONVENTION.md` của repo phải khớp; (b) **KHÔNG command nào được chứa khối CONVENTION nhúng** | Test cũ đếm embedder ≥ 3; sau khi xoá khối nhúng số embedder = 0 ⇒ **test tự pass rỗng**, lưới an toàn biến mất mà không ai biết | Giữ test cũ (pass giả) · xoá test (mất lưới) | Phải viết lại test | Lưới an toàn đảo chiều đúng hướng: từ "4 bản khớp nhau" sang "chỉ được có 1 bản" |
| ADR-010 | i-001 chỉ giao **`init`** (+`--dry-run`/`--force`/`--target`); `update`=chạy lại init; `uninstall`=integration sau | Thu hẹp phạm vi, giao giá trị sớm | Làm hết một lần | Thiếu uninstall ngay | Manifest đã chừa đường mở rộng |

# Quality Attribute Assessment

| Thuộc tính (ISO 25010) | Đánh giá | Kịch bản chất lượng | Mức rủi ro |
|------------------------|----------|---------------------|------------|
| Security | Bề mặt nhỏ (zero-dep) nhưng có RCE supply-chain & ghi file | Pin commit; chỉ ghi trong target | `[HIGH]` |
| Performance | Rất nhẹ (~30 file) | init < 2s (trừ mạng) | `[LOW]` |
| Reliability | Ghi nguyên tử + backup | Ngắt giữa chừng vẫn khôi phục được | `[MEDIUM]` |
| Availability | Phụ thuộc GitHub/npx | Repo/registry down → không cài được | `[MEDIUM]` |
| Scalability | Tuyến tính theo số file/dự án | 1000 dự án cài độc lập | `[LOW]` |
| Maintainability | Tách plan/apply; whitelist auto-discover | Thêm skill không phải sửa nhiều | `[MEDIUM]` |
| Testability | `plan` thuần test được; merge có case riêng | Unit test merge/marker/collision | `[MEDIUM]` |
| Operability | CLI một lệnh, exit code rõ | Chạy CI non-interactive (`--force`) | `[MEDIUM]` |
| Observability | Chỉ stdout + manifest | Đọc summary biết đã làm gì | `[MEDIUM]` |

# Open Questions

> Không còn câu hỏi **chặn**. Các mục dưới là tinh chỉnh không chặn (đã có quyết định mặc định ở ADR), chuyển tiếp `/tn-bao-mat` & `/tn-kiem-thu` cân nhắc:

1. (Không chặn) Có nên thêm `--gitignore-backup` tự ghi `.gitignore` cho thư mục backup không? — *Default: in gợi ý, không tự ghi.*
2. (Không chặn) Whitelist owned file nên **auto-discover** từ asset hay cứng trong code? — *Default ADR-007: auto-discover.*
3. (Không chặn) Có cần lệnh `status` (so manifest vs asset) ở i-001 không? — *Default: để integration sau.*

# Architecture Recommendations

- `[1-Ownership]` Khóa chặt ranh giới ghi: chỉ `.claude/` + vùng marker `CLAUDE.md` trong cwd target; validate path traversal (ADR-005, ADR-007).
- `[2-Source of Truth]` Một asset template cho managed block + test đồng bộ với CLAUDE.md repo (ADR-004).
- `[3-Integration/Safety]` Backup + ghi nguyên tử + fail-safe marker trước mọi thao tác phá hủy (ADR-005/006/009).
- `[4-Security]` Tài liệu nguồn chính thức + khuyến nghị pin `#<tag>`; giữ zero-dependency để giảm bề mặt (ADR-001/003).
- `[5-Maintainability]` Tách `plan` (thuần) khỏi `apply` (I/O) để dry-run & unit test; whitelist auto-discover.
- `[6-Tech Debt]` Manifest làm nền cho `update`/`uninstall`/`status` ở integration sau (ADR-008).
