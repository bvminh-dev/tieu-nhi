'use strict';

// T8 — File writer: ghi NGUYÊN TỬ (temp + rename), symlink-safe (unlink trước, không follow), chỉ fs API.
// Tham chiếu: tech ADR-009, security Command Injection (chỉ fs, KHÔNG shell-out), test TC-12/13/19.

const fs = require('fs');
const path = require('path');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// Nếu dest đang là symlink → unlink (KHÔNG ghi đè theo link ra ngoài).
function unlinkIfSymlink(destAbs) {
  try {
    const st = fs.lstatSync(destAbs);
    if (st.isSymbolicLink()) {
      fs.unlinkSync(destAbs);
      return true;
    }
  } catch (e) {
    if (!(e && e.code === 'ENOENT')) throw e;
  }
  return false;
}

// Ghi nội dung string ra file một cách nguyên tử.
function atomicWrite(destAbs, content) {
  ensureDir(path.dirname(destAbs));
  unlinkIfSymlink(destAbs);
  const tmp = destAbs + '.tieu-nhi-tmp';
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, destAbs);
}

// Copy file nguồn → đích một cách nguyên tử.
function atomicCopy(srcAbs, destAbs) {
  ensureDir(path.dirname(destAbs));
  unlinkIfSymlink(destAbs);
  const tmp = destAbs + '.tieu-nhi-tmp';
  fs.copyFileSync(srcAbs, tmp);
  fs.renameSync(tmp, destAbs);
}

module.exports = { ensureDir, unlinkIfSymlink, atomicWrite, atomicCopy };
