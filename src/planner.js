'use strict';

// T5 — Planner (THUẦN, không I/O): tính InstallPlan từ danh sách owned files + "facts" trạng thái target.
// Tham chiếu: tech (Aggregate InstallPlan, tách plan/apply), test Decision Table F1–F4 & R1–R5, TC-10 (dry-run).
//
// facts = {
//   fileState: { [rel]: { exists: bool, isSymlink: bool } },   // chỉ cho owned files
//   claudeMd:  { exists: bool, content: string|null },
// }

const { analyzeClaudeMd } = require('./claudemd');

// Quyết định action cho 1 owned file (Decision Table F1/F2/F4; F3 không xảy ra vì chỉ duyệt owned).
function planFileAction(rel, state) {
  const st = state || { exists: false, isSymlink: false };
  if (!st.exists) return { rel, action: 'write' }; // F1
  if (st.isSymlink) return { rel, action: 'symlink-replace' }; // F4 — không follow, thay bằng file thật
  return { rel, action: 'backup-overwrite' }; // F2
}

function buildPlan(ownedFiles, facts, opts = {}) {
  const { force = false } = opts;
  const fileState = (facts && facts.fileState) || {};
  const claudeMd = (facts && facts.claudeMd) || { exists: false, content: null };

  const fileActions = ownedFiles.map((rel) => planFileAction(rel, fileState[rel]));

  const toWrite = fileActions.filter((a) => a.action === 'write');
  const toOverwrite = fileActions.filter((a) => a.action === 'backup-overwrite');
  const symlinks = fileActions.filter((a) => a.action === 'symlink-replace');

  const claudeAnalysis = analyzeClaudeMd(
    claudeMd.exists ? claudeMd.content : null,
    force
  );

  return {
    fileActions,
    summary: {
      total: ownedFiles.length,
      write: toWrite.length,
      overwrite: toOverwrite.length,
      symlink: symlinks.length,
    },
    claudeMd: {
      mode: claudeAnalysis.mode, // create|insert|update|abort|force-normalize
      reason: claudeAnalysis.reason,
      willBackup: claudeMd.exists && claudeAnalysis.mode !== 'abort',
    },
    willAbort: claudeAnalysis.mode === 'abort',
  };
}

module.exports = { buildPlan, planFileAction };
