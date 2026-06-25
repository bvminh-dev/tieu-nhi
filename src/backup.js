'use strict';

// T7 — Backup manager: sao lưu file owned bị ghi đè vào .claude/.tieu-nhi-backup/<ts>/ trước khi ghi.
// Tham chiếu: tech ADR-006, security Data Leakage (LOW), test TC-05 + edge timestamp-collision.

const fs = require('fs');
const path = require('path');

const { ensureDir } = require('./writer');

const BACKUP_ROOT_REL = path.join('.claude', '.tieu-nhi-backup');

function timestamp(now) {
  const d = now || new Date();
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return (
    d.getFullYear() +
    p(d.getMonth() + 1) +
    p(d.getDate()) +
    '-' +
    p(d.getHours()) +
    p(d.getMinutes()) +
    p(d.getSeconds())
  );
}

// Tạo thư mục backup duy nhất (chống đụng tên trong cùng giây bằng counter).
function createBackupDir(realTargetRoot, now) {
  const base = path.join(realTargetRoot, BACKUP_ROOT_REL, timestamp(now));
  let dir = base;
  let n = 1;
  while (fs.existsSync(dir)) {
    dir = base + '-' + n;
    n += 1;
  }
  ensureDir(dir);
  return dir;
}

// Sao lưu 1 file (theo rel so với target root) vào backupDir, giữ cấu trúc thư mục.
function backupFile(backupDir, realTargetRoot, rel, srcAbs) {
  const dest = path.join(backupDir, rel);
  ensureDir(path.dirname(dest));
  fs.copyFileSync(srcAbs, dest);
  return dest;
}

module.exports = { BACKUP_ROOT_REL, timestamp, createBackupDir, backupFile };
