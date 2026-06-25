'use strict';

// T11 — Reporter: in summary + token máy-đọc cho auto-test (thay cho data-testid của UI).
// Tham chiếu: test "E2E Locators" (neo CLI), tech Observability.
// Token: tieu-nhi:installed · tieu-nhi:backup · tieu-nhi:dry-run · tieu-nhi:warn-root

function out(msg) {
  process.stdout.write(msg + '\n');
}
function err(msg) {
  process.stderr.write(msg + '\n');
}

function warnRoot() {
  err('tieu-nhi:warn-root ⚠️  Đang chạy bằng root/sudo — file sẽ thuộc root. Khuyến nghị chạy bằng user thường.');
}

function dryRunPlan(plan, targetRoot) {
  out('tieu-nhi:dry-run — Kế hoạch cài (KHÔNG ghi gì):');
  out(`  Target: ${targetRoot}`);
  out(`  File ghi mới:      ${plan.summary.write}`);
  out(`  File ghi đè (backup): ${plan.summary.overwrite}`);
  out(`  File là symlink:   ${plan.summary.symlink}`);
  out(`  CLAUDE.md: ${plan.claudeMd.mode} — ${plan.claudeMd.reason}`);
  for (const a of plan.fileActions) {
    out(`    [${a.action}] ${a.rel}`);
  }
}

function installed({ targetRoot, fileCount, claudeMode, backupDir, manifestPath }) {
  out(`tieu-nhi:installed ✅ Đã cài vào: ${targetRoot}`);
  out(`  File .claude/ đã ghi: ${fileCount}`);
  out(`  CLAUDE.md: ${claudeMode}`);
  if (backupDir) {
    out(`tieu-nhi:backup 💾 Backup file cũ tại: ${backupDir}`);
  }
  out(`  Manifest: ${manifestPath}`);
}

function gitignoreHint(backupRel) {
  out('');
  out(`💡 Gợi ý: thêm "${backupRel}/" vào .gitignore để khỏi commit backup.`);
}

function nextStep() {
  out('');
  out('➡️  Bước kế: mở Claude Code và chạy /tn-yeu-cau để bắt đầu pipeline tài liệu-trước.');
}

module.exports = { out, err, warnRoot, dryRunPlan, installed, gitignoreHint, nextStep };
