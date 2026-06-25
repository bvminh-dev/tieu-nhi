'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const os = require('os');
const fs = require('fs');
const path = require('path');

const paths = require('../src/paths');
const claudemd = require('../src/claudemd');
const planner = require('../src/planner');
const resolver = require('../src/resolver');
const { CliError } = require('../src/errors');

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tn-unit-'));
}

// ---- T4 paths (security: path traversal / symlink) ----
test('paths: từ chối đường dẫn tuyệt đối', () => {
  assert.throws(() => paths.assertSafeRelative('/etc/passwd'), CliError);
});

test('paths: từ chối ".." (TC-11)', () => {
  assert.throws(() => paths.assertSafeRelative('../evil.md'), CliError);
  assert.throws(() => paths.assertSafeRelative('.claude/../../x'), CliError);
});

test('paths: resolveWithinRoot giữ trong jail, chặn jailbreak (TC-15)', () => {
  const root = fs.realpathSync(tmpDir());
  const ok = paths.resolveWithinRoot(root, '.claude/commands/tn-code.md');
  assert.ok(ok.startsWith(root + path.sep));
  assert.throws(() => paths.resolveWithinRoot(root, '../escape.md'), CliError);
});

test('paths: phát hiện symlink, không nhầm file thường (TC-12)', () => {
  const root = tmpDir();
  const real = path.join(root, 'real.md');
  fs.writeFileSync(real, 'x');
  const link = path.join(root, 'link.md');
  fs.symlinkSync(real, link);
  assert.equal(paths.isSymlink(link), true);
  assert.equal(paths.isSymlink(real), false);
  assert.equal(paths.isSymlink(path.join(root, 'none.md')), false);
});

// ---- T6 claudemd merge (Decision Table R1–R5) ----
const BLOCK = 'BLOCK-CONTENT';

test('claudemd R1: không tồn tại → create', () => {
  const r = claudemd.merge(null, BLOCK, {});
  assert.equal(r.mode, 'create');
  assert.ok(r.content.includes(claudemd.MARKER_START));
  assert.ok(r.content.includes(claudemd.MARKER_END));
});

test('claudemd R2: có nội dung, chưa marker → insert, giữ nội dung cũ (TC-03)', () => {
  const existing = '# Dự án X\n\n## Quy ước nội bộ\nGiữ nguyên dòng này.';
  const r = claudemd.merge(existing, BLOCK, {});
  assert.equal(r.mode, 'insert');
  assert.ok(r.content.includes('Giữ nguyên dòng này.'));
  assert.ok(r.content.includes(BLOCK));
});

test('claudemd R3: marker hợp lệ → update idempotent (TC-04)', () => {
  const existing = '# Top\n\n' + claudemd.wrap('OLD') + '\n\n## Sau marker';
  const r1 = claudemd.merge(existing, BLOCK, {});
  assert.equal(r1.mode, 'update');
  assert.ok(r1.content.includes(BLOCK));
  assert.ok(!r1.content.includes('OLD'));
  assert.ok(r1.content.includes('## Sau marker'));
  // chạy lại trên kết quả → giống hệt (idempotent)
  const r2 = claudemd.merge(r1.content, BLOCK, {});
  assert.equal(r2.content, r1.content);
  // chỉ đúng 1 cặp marker
  assert.equal(r2.content.split(claudemd.MARKER_START).length - 1, 1);
});

test('claudemd R4: marker hỏng (thiếu end) → abort exit 2 (TC-07)', () => {
  const broken = 'pre\n' + claudemd.MARKER_START + '\nstuff';
  assert.throws(() => claudemd.merge(broken, BLOCK, {}), (e) => e instanceof CliError && e.exitCode === 2);
});

test('claudemd R4: 2 cặp marker → abort (TC-08)', () => {
  const two = claudemd.wrap('a') + '\n' + claudemd.wrap('b');
  assert.throws(() => claudemd.merge(two, BLOCK, {}), (e) => e.exitCode === 2);
});

test('claudemd R5: marker hỏng + --force → chuẩn hóa 1 cặp (TC-09)', () => {
  const two = '# T\n' + claudemd.wrap('a') + '\nmid\n' + claudemd.wrap('b');
  const r = claudemd.merge(two, BLOCK, { force: true });
  assert.equal(r.mode, 'force-normalize');
  assert.equal(r.content.split(claudemd.MARKER_START).length - 1, 1);
  assert.ok(r.content.includes(BLOCK));
});

test('claudemd: false-marker (1 start lẻ trong văn bản) → abort, không ghi mù', () => {
  // User vô tình viết chuỗi giống marker start nhưng không có end → coi là hỏng (fail-safe).
  const tricky = 'nói về ' + claudemd.MARKER_START + ' trong tài liệu';
  const a = claudemd.analyzeClaudeMd(tricky, false);
  assert.equal(a.mode, 'abort');
  // Văn bản hoàn toàn không có marker → insert (an toàn).
  const plain = 'tài liệu bình thường, không có marker';
  assert.equal(claudemd.analyzeClaudeMd(plain, false).mode, 'insert');
});

// ---- T5 planner (Decision Table F1–F4) ----
test('planner: F1 write / F2 backup-overwrite / F4 symlink-replace', () => {
  const owned = ['.claude/commands/tn-code.md', '.claude/skills/x/SKILL.md', '.claude/commands/tn-yeu-cau.md'];
  const facts = {
    fileState: {
      '.claude/commands/tn-code.md': { exists: false, isSymlink: false },
      '.claude/skills/x/SKILL.md': { exists: true, isSymlink: false },
      '.claude/commands/tn-yeu-cau.md': { exists: true, isSymlink: true },
    },
    claudeMd: { exists: false, content: null },
  };
  const plan = planner.buildPlan(owned, facts, {});
  assert.equal(plan.summary.write, 1);
  assert.equal(plan.summary.overwrite, 1);
  assert.equal(plan.summary.symlink, 1);
  assert.equal(plan.claudeMd.mode, 'create');
  assert.equal(plan.willAbort, false);
});

test('planner: CLAUDE.md hỏng → willAbort true', () => {
  const facts = {
    fileState: {},
    claudeMd: { exists: true, content: claudemd.MARKER_START + ' lonely' },
  };
  const plan = planner.buildPlan([], facts, {});
  assert.equal(plan.willAbort, true);
});

// ---- T2 resolver + đồng bộ asset ↔ CLAUDE.md repo (Missing Coverage HIGH) ----
test('resolver: auto-discover owned + validate nguồn (TC-16)', () => {
  const owned = resolver.discoverOwnedFiles();
  const info = resolver.validateSource(owned);
  assert.ok(info.commands >= 1);
  assert.ok(info.skills >= 1);
  assert.ok(owned.includes('.claude/commands/tn-code.md'));
});

test('đồng bộ: phần PIPELINE của block PHẢI khớp CLAUDE.md repo (Rules là per-project)', () => {
  // Mục "## Rules" cố ý khác nhau: block phát hành để rỗng cho dự án mới; CLAUDE.md repo tích lũy rule riêng.
  // Chỉ so phần phương pháp luận TRƯỚC mục Rules.
  const RULES_HEADER = '## Rules / Bài học kinh nghiệm';
  const block = resolver.readBlockTemplate();
  const claudeMd = fs.readFileSync(path.join(resolver.PKG_ROOT, 'CLAUDE.md'), 'utf8');
  const blockPipeline = block.split(RULES_HEADER)[0].trim();
  assert.ok(blockPipeline.length > 0);
  assert.ok(
    claudeMd.includes(blockPipeline),
    'Phần pipeline của assets/claude-block.md lệch với CLAUDE.md repo — đồng bộ lại (ADR-004).'
  );
});

test('BUG-001: discoverOwnedFiles KHÔNG nuốt rác/artifact dù tồn tại trong .claude/', () => {
  // Tạo file rác tạm trong asset .claude rồi đảm bảo discover bỏ qua.
  const junkDs = path.join(resolver.ASSET_CLAUDE, '.DS_Store');
  const junkManifest = path.join(resolver.ASSET_CLAUDE, '.tieu-nhi.json');
  const junkBackup = path.join(resolver.ASSET_CLAUDE, '.tieu-nhi-backup', 'x', 'old.md');
  fs.writeFileSync(junkDs, 'x');
  fs.writeFileSync(junkManifest, '{}');
  fs.mkdirSync(path.dirname(junkBackup), { recursive: true });
  fs.writeFileSync(junkBackup, 'old');
  try {
    const owned = resolver.discoverOwnedFiles();
    assert.ok(!owned.some((r) => r.includes('.DS_Store')), 'không được nuốt .DS_Store');
    assert.ok(!owned.some((r) => r.includes('.tieu-nhi.json')), 'không được nuốt manifest');
    assert.ok(!owned.some((r) => r.includes('.tieu-nhi-backup')), 'không được nuốt backup');
  } finally {
    fs.unlinkSync(junkDs);
    fs.unlinkSync(junkManifest);
    fs.rmSync(path.join(resolver.ASSET_CLAUDE, '.tieu-nhi-backup'), { recursive: true, force: true });
  }
});
