'use strict';

// T4 — Path safety (jail mọi ghi trong realpath(target); từ chối ../absolute; chống follow symlink).
// Tham chiếu: security.md (Path Traversal CRITICAL, Symlink HIGH), tech.md (Permission Scope), test TC-11/12/15.

const fs = require('fs');
const path = require('path');

const { CliError } = require('./errors');

// Chuẩn hóa root về realpath (root PHẢI tồn tại — orchestrator đã validate trước).
function realRoot(targetRoot) {
  try {
    return fs.realpathSync(targetRoot);
  } catch (e) {
    throw new CliError(`Thư mục đích không tồn tại hoặc không truy cập được: ${targetRoot}`, 1);
  }
}

// Một đường dẫn tương đối an toàn: không tuyệt đối, không chứa segment "..".
function assertSafeRelative(rel) {
  if (typeof rel !== 'string' || rel.length === 0) {
    throw new CliError(`Đường dẫn tương đối rỗng/không hợp lệ`, 1);
  }
  if (path.isAbsolute(rel)) {
    throw new CliError(`Từ chối đường dẫn tuyệt đối (path traversal): ${rel}`, 1);
  }
  const segments = rel.split(/[\\/]+/);
  if (segments.some((s) => s === '..')) {
    throw new CliError(`Từ chối đường dẫn chứa "..": ${rel}`, 1);
  }
  return true;
}

// Giải đường dẫn đích cho file relative trong target, ĐẢM BẢO nằm trong realpath(root).
// Trả về absolute path đã được "giam" (jailed).
function resolveWithinRoot(realTargetRoot, rel) {
  assertSafeRelative(rel);
  const dest = path.resolve(realTargetRoot, rel);
  const prefix = realTargetRoot.endsWith(path.sep) ? realTargetRoot : realTargetRoot + path.sep;
  if (dest !== realTargetRoot && !dest.startsWith(prefix)) {
    throw new CliError(`Đường dẫn thoát ra ngoài thư mục đích (jailbreak): ${rel}`, 1);
  }
  return dest;
}

// Kiểm tra dest hiện có là symlink (KHÔNG follow). Dùng lstat.
function isSymlink(absPath) {
  try {
    return fs.lstatSync(absPath).isSymbolicLink();
  } catch (e) {
    if (e && e.code === 'ENOENT') return false;
    throw e;
  }
}

function exists(absPath) {
  try {
    fs.lstatSync(absPath);
    return true;
  } catch (e) {
    if (e && e.code === 'ENOENT') return false;
    throw e;
  }
}

module.exports = { realRoot, assertSafeRelative, resolveWithinRoot, isSymlink, exists };
