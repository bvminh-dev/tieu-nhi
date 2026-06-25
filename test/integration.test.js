'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const os = require('os');
const fs = require('fs');
const path = require('path');

const install = require('../src/install');
const claudemd = require('../src/claudemd');
const { CliError } = require('../src/errors');

const FIXED = new Date('2026-06-25T10:00:00Z');

function sandbox() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tn-int-'));
}

// Liệt kê mọi file (rel) ngoài thư mục .claude và CLAUDE.md → để kiểm tra bất biến "không ghi ngoài target".
function snapshot(root) {
  const out = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const abs = path.join(d, e.name);
      if (e.isDirectory()) walk(abs);
      else out[path.relative(root, abs)] = fs.readFileSync(abs, 'utf8');
    }
  };
  walk(root);
  return out;
}

test('TC-01: greenfield install → tạo .claude/ + CLAUDE.md + manifest', () => {
  const root = sandbox();
  const res = install.runInit({ target: root, now: FIXED });
  assert.equal(res.exitCode, 0);
  assert.equal(res.claudeMode, 'create');
  assert.ok(fs.existsSync(path.join(root, '.claude/commands/tn-code.md')));
  assert.ok(fs.existsSync(path.join(root, '.claude/skills/review-code/SKILL.md')));
  const claude = fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8');
  assert.ok(claude.includes(claudemd.MARKER_START) && claude.includes(claudemd.MARKER_END));
  const mani = JSON.parse(fs.readFileSync(path.join(root, '.claude/.tieu-nhi.json'), 'utf8'));
  assert.equal(mani.name, 'tieu-nhi');
  assert.ok(mani.files.includes('CLAUDE.md'));
});

test('TC-02: chạy init 2 lần → idempotent (block không nhân đôi)', () => {
  const root = sandbox();
  install.runInit({ target: root, now: FIXED });
  const claude1 = fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8');
  install.runInit({ target: root, now: new Date('2026-06-25T11:00:00Z') });
  const claude2 = fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8');
  assert.equal(claude2.split(claudemd.MARKER_START).length - 1, 1, 'chỉ 1 cặp marker');
  assert.equal(claude1, claude2, 'nội dung CLAUDE.md ổn định sau lần 2');
});

test('TC-03: CLAUDE.md có sẵn (no marker) → giữ nội dung user', () => {
  const root = sandbox();
  fs.writeFileSync(path.join(root, 'CLAUDE.md'), '# Dự án Y\n\n## Quy ước riêng\nDòng quan trọng.');
  const res = install.runInit({ target: root, now: FIXED });
  assert.equal(res.claudeMode, 'insert');
  const claude = fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8');
  assert.ok(claude.includes('Dòng quan trọng.'));
  assert.ok(claude.includes('## Quy ước riêng'));
});

test('TC-05: ghi đè owned file → có backup', () => {
  const root = sandbox();
  fs.mkdirSync(path.join(root, '.claude/skills/review-code'), { recursive: true });
  fs.writeFileSync(path.join(root, '.claude/skills/review-code/SKILL.md'), 'BẢN CŨ CỦA USER');
  const res = install.runInit({ target: root, now: FIXED });
  assert.ok(res.backupDir, 'phải tạo backupDir');
  const backedUp = fs.readFileSync(
    path.join(res.backupDir, '.claude/skills/review-code/SKILL.md'),
    'utf8'
  );
  assert.equal(backedUp, 'BẢN CŨ CỦA USER');
});

test('TC-06: file KHÔNG owned được giữ nguyên', () => {
  const root = sandbox();
  fs.mkdirSync(path.join(root, '.claude/commands'), { recursive: true });
  fs.writeFileSync(path.join(root, '.claude/commands/my-custom.md'), 'CỦA TÔI');
  install.runInit({ target: root, now: FIXED });
  assert.equal(fs.readFileSync(path.join(root, '.claude/commands/my-custom.md'), 'utf8'), 'CỦA TÔI');
});

test('TC-07: marker hỏng → CliError exit 2, KHÔNG ghi CLAUDE.md', () => {
  const root = sandbox();
  const broken = 'header\n' + claudemd.MARKER_START + '\nthiếu end';
  fs.writeFileSync(path.join(root, 'CLAUDE.md'), broken);
  assert.throws(
    () => install.runInit({ target: root, now: FIXED }),
    (e) => e instanceof CliError && e.exitCode === 2
  );
  // fail-safe: CLAUDE.md không đổi
  assert.equal(fs.readFileSync(path.join(root, 'CLAUDE.md'), 'utf8'), broken);
});

test('TC-10: --dry-run → KHÔNG ghi gì', () => {
  const root = sandbox();
  const res = install.runInit({ target: root, dryRun: true, now: FIXED });
  assert.equal(res.dryRun, true);
  assert.equal(fs.existsSync(path.join(root, '.claude')), false);
  assert.equal(fs.existsSync(path.join(root, 'CLAUDE.md')), false);
});

test('TC-12: dest là symlink → không follow, file ngoài target không đổi', () => {
  const root = sandbox();
  const outside = sandbox();
  const secret = path.join(outside, 'secret.txt');
  fs.writeFileSync(secret, 'KHÔNG ĐƯỢC GHI ĐÈ');
  fs.mkdirSync(path.join(root, '.claude/commands'), { recursive: true });
  fs.symlinkSync(secret, path.join(root, '.claude/commands/tn-code.md'));
  install.runInit({ target: root, now: FIXED });
  // file ngoài target giữ nguyên
  assert.equal(fs.readFileSync(secret, 'utf8'), 'KHÔNG ĐƯỢC GHI ĐÈ');
  // file trong target giờ là file thật của tieu-nhi
  assert.equal(fs.lstatSync(path.join(root, '.claude/commands/tn-code.md')).isSymbolicLink(), false);
});

test('TC-15: --target không tồn tại → CliError exit 1', () => {
  assert.throws(
    () => install.runInit({ target: '/khong-ton-tai-tn-' + Math.floor(1e6 * 0.5) }),
    (e) => e instanceof CliError && e.exitCode === 1
  );
});

test('Bất biến: không file nào NGOÀI .claude/ & CLAUDE.md bị thay đổi', () => {
  const root = sandbox();
  fs.writeFileSync(path.join(root, 'package.json'), '{"name":"target"}');
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src/index.js'), 'console.log(1)');
  const before = snapshot(root);
  install.runInit({ target: root, now: FIXED });
  const after = snapshot(root);
  // các file ngoài .claude/ và CLAUDE.md phải giữ nguyên
  for (const rel of Object.keys(before)) {
    if (rel.startsWith('.claude') || rel === 'CLAUDE.md') continue;
    assert.equal(after[rel], before[rel], `file ngoài phạm vi bị đổi: ${rel}`);
  }
});
