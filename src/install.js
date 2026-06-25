'use strict';

// T10 (orchestrator) — ghép resolve → plan → apply theo plan.md.
// Tham chiếu: frd luồng chính/thay thế/ngoại lệ; tech (pipeline resolve/plan/apply); security (jail, root, atomic);
// test TC-01/02/05/06/10/13/14/16/17/19.

const fs = require('fs');
const path = require('path');

const { CliError } = require('./errors');
const paths = require('./paths');
const resolver = require('./resolver');
const claudemd = require('./claudemd');
const planner = require('./planner');
const backup = require('./backup');
const writer = require('./writer');
const manifest = require('./manifest');
const reporter = require('./reporter');

const PKG = require('../package.json');
const CLAUDE_MD_REL = 'CLAUDE.md';
const SOURCE = 'github:bvminh-dev/tieu-nhi';

function validateTarget(targetRaw) {
  const target = targetRaw ? path.resolve(targetRaw) : process.cwd();
  let st;
  try {
    st = fs.statSync(target);
  } catch (e) {
    throw new CliError(`Thư mục đích không tồn tại: ${target}`, 1);
  }
  if (!st.isDirectory()) {
    throw new CliError(`Đường dẫn đích không phải thư mục: ${target}`, 1);
  }
  try {
    fs.accessSync(target, fs.constants.W_OK);
  } catch (e) {
    throw new CliError(`Không có quyền ghi vào thư mục đích: ${target}`, 1);
  }
  return paths.realRoot(target);
}

// Thu thập "facts" trạng thái target cho các owned files + CLAUDE.md (đi qua path-safety).
function gatherFacts(realTargetRoot, ownedFiles) {
  const fileState = {};
  for (const rel of ownedFiles) {
    const abs = paths.resolveWithinRoot(realTargetRoot, rel); // ném nếu jailbreak
    fileState[rel] = {
      exists: paths.exists(abs),
      isSymlink: paths.isSymlink(abs),
    };
  }
  const claudeAbs = paths.resolveWithinRoot(realTargetRoot, CLAUDE_MD_REL);
  let claudeContent = null;
  let claudeExists = false;
  if (paths.exists(claudeAbs)) {
    // Nếu CLAUDE.md là symlink → từ chối (không đọc/ghi theo link ra ngoài).
    if (paths.isSymlink(claudeAbs)) {
      throw new CliError(`CLAUDE.md đích là symlink — từ chối xử lý (an toàn): ${claudeAbs}`, 1);
    }
    claudeExists = true;
    claudeContent = fs.readFileSync(claudeAbs, 'utf8');
  }
  return {
    fileState,
    claudeMd: { exists: claudeExists, content: claudeContent },
  };
}

function runInit(opts = {}) {
  const { dryRun = false, force = false, target: targetOpt, now } = opts;

  // Cảnh báo chạy root (không chặn) — security Least Privilege.
  if (typeof process.getuid === 'function' && process.getuid() === 0) {
    reporter.warnRoot();
  }

  const realTargetRoot = validateTarget(targetOpt);

  // T2: nguồn + whitelist + toàn vẹn.
  const ownedFiles = resolver.discoverOwnedFiles();
  resolver.validateSource(ownedFiles);
  const blockBody = resolver.readBlockTemplate();

  // T5: facts → plan.
  const facts = gatherFacts(realTargetRoot, ownedFiles);
  const plan = planner.buildPlan(ownedFiles, facts, { force });

  if (dryRun) {
    reporter.dryRunPlan(plan, realTargetRoot);
    return { exitCode: 0, dryRun: true, plan };
  }

  // Fail-safe: nếu CLAUDE.md sẽ abort thì DỪNG trước khi ghi bất kỳ thứ gì (exit 2).
  if (plan.willAbort) {
    throw new CliError(plan.claudeMd.reason, 2);
  }

  // ---- APPLY ----
  let backupDir = null;
  const ensureBackupDir = () => {
    if (!backupDir) backupDir = backup.createBackupDir(realTargetRoot, now);
    return backupDir;
  };

  // 1) Ghi các owned file (.claude/**) — backup trước khi ghi đè.
  for (const a of plan.fileActions) {
    const destAbs = paths.resolveWithinRoot(realTargetRoot, a.rel);
    const srcAbs = resolver.assetAbs(a.rel);
    if (a.action === 'backup-overwrite' || a.action === 'symlink-replace') {
      // symlink-replace: chỉ backup nếu là file thật; symlink thì không sao chép nội dung ngoài.
      if (a.action === 'backup-overwrite') {
        backup.backupFile(ensureBackupDir(), realTargetRoot, a.rel, destAbs);
      }
    }
    writer.atomicCopy(srcAbs, destAbs); // unlink symlink + temp+rename
  }

  // 2) Hợp nhất CLAUDE.md (backup nếu đang tồn tại).
  const claudeAbs = paths.resolveWithinRoot(realTargetRoot, CLAUDE_MD_REL);
  const merged = claudemd.merge(facts.claudeMd.content, blockBody, { force });
  if (facts.claudeMd.exists) {
    backup.backupFile(ensureBackupDir(), realTargetRoot, CLAUDE_MD_REL, claudeAbs);
  }
  writer.atomicWrite(claudeAbs, merged.content);

  // 3) Manifest.
  const installedAt = (now || new Date()).toISOString();
  const allFiles = ownedFiles.concat([CLAUDE_MD_REL]);
  const m = manifest.write(realTargetRoot, {
    version: PKG.version,
    source: SOURCE,
    files: allFiles,
    installedAt,
  });

  // 4) Báo cáo.
  reporter.installed({
    targetRoot: realTargetRoot,
    fileCount: ownedFiles.length,
    claudeMode: merged.mode,
    backupDir,
    manifestPath: manifest.manifestPath(realTargetRoot),
  });
  reporter.gitignoreHint(backup.BACKUP_ROOT_REL);
  reporter.nextStep();

  return { exitCode: 0, plan, claudeMode: merged.mode, backupDir, manifest: m };
}

module.exports = { runInit, validateTarget, gatherFacts, SOURCE, CLAUDE_MD_REL };
