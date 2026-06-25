'use strict';

// T9 — Manifest manager: đọc/ghi .claude/.tieu-nhi.json (version/source, files[], installedAt, history[]).
// Tham chiếu: tech ADR-008, security Audit (MEDIUM) + IR, test TC-17.

const fs = require('fs');
const path = require('path');

const { ensureDir } = require('./writer');

const MANIFEST_REL = path.join('.claude', '.tieu-nhi.json');

function manifestPath(realTargetRoot) {
  return path.join(realTargetRoot, MANIFEST_REL);
}

function read(realTargetRoot) {
  const p = manifestPath(realTargetRoot);
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    return null;
  }
}

// Ghi manifest, append lịch sử cài (giữ tối đa 20 mục gần nhất để truy vết).
function write(realTargetRoot, { version, source, files, installedAt }) {
  const p = manifestPath(realTargetRoot);
  const prev = read(realTargetRoot);
  const history = (prev && Array.isArray(prev.history) ? prev.history : []).slice(-19);
  history.push({ version, source, installedAt, fileCount: files.length });

  const data = {
    name: 'tieu-nhi',
    version,
    source,
    installedAt,
    files: files.slice().sort(),
    history,
  };
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
  return data;
}

module.exports = { MANIFEST_REL, manifestPath, read, write };
