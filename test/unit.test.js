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

// ---- i-20260905125211-phan-ra-backlog: nhất quán CONVENTION & payload bước 0.5 ----

// BUG-013: MỘT nguồn chân lý cho đường dẫn thư mục lệnh.
const CMD_DIR_REL = '.claude/commands';
// Heading của khối CONVENTION nhúng — cơ chế ĐÃ BỊ BỎ (ADR-014). Giữ hằng số để CHẶN nó quay lại.
const EMBED_HEADING = '### NỘI DUNG CONVENTION.md';
const FENCE = '`' + '`' + '`';
const SEED_REL = '.claude/tieu-nhi/CONVENTION.md';
const CANONICAL_REL = '.spec/integration/CONVENTION.md';
// Ba lệnh phải bootstrap CONVENTION — khai báo tường minh, KHÔNG suy ra từ dữ liệu đang bị kiểm (BUG-007).
const MUST_BOOTSTRAP_CONVENTION = ['tn-yeu-cau.md', 'tn-khoi-tao.md', 'tn-backlog.md'];

// Đọc file, chuẩn hoá CRLF -> LF TRƯỚC khi so sánh (tránh lệch giả trên Windows).
function readNorm(rel) {
  return fs.readFileSync(path.join(resolver.PKG_ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
}

// U-K03 / TC-K02 — seed là NGUỒN DUY NHẤT: phải khớp bản thể hiện của chính repo (self-hosting).
test('U-K03: seed .claude/tieu-nhi/CONVENTION.md PHẢI khớp .spec/integration/CONVENTION.md', () => {
  const seed = readNorm(SEED_REL).replace(/\s+$/, '');
  const canonical = readNorm(CANONICAL_REL).replace(/\s+$/, '');
  assert.ok(seed.length > 0, 'seed rỗng');
  assert.strictEqual(
    seed,
    canonical,
    'Seed LỆCH bản thể hiện của repo — đồng bộ lại. Đây là hai bản duy nhất còn tồn tại (ADR-014).'
  );
});

// U-K04 / TC-K03 — ĐẢO VAI (ADR-021): trước đây canh "3 bản nhúng khớp nhau"; nay CHẶN TÁI XUẤT HIỆN.
// Không có test này, sau khi bỏ khối nhúng thì test cũ đếm được 0 embedder và TỰ PASS RỖNG —
// lưới an toàn tắt trong khi bảng test vẫn xanh.
test('U-K04: KHÔNG lệnh nào được nhúng lại nguyên văn CONVENTION (chặn nhân bản quay lại)', () => {
  const all = fs.readdirSync(path.join(resolver.PKG_ROOT, CMD_DIR_REL)).filter((f) => f.endsWith('.md'));
  const canonicalHead = readNorm(CANONICAL_REL).split('\n')[0].trim(); // '# CONVENTION — ...'

  const offenders = all.filter((f) => {
    const body = readNorm(`${CMD_DIR_REL}/${f}`);
    // Hai dấu hiệu nhân bản: heading khối nhúng cũ, hoặc fence markdown chứa nguyên tiêu đề CONVENTION.
    if (body.includes(EMBED_HEADING)) return true;
    const at = body.indexOf(FENCE + 'markdown');
    return at >= 0 && body.indexOf(canonicalHead, at) >= 0;
  });

  assert.deepStrictEqual(
    offenders,
    [],
    `Các lệnh sau nhúng lại CONVENTION: ${offenders.join(', ')}. Quy ước chỉ được có MỘT nguồn (${SEED_REL}); lệnh phải TRỎ tới seed, không sao chép.`
  );
});

// U-K15 — mốc so sánh phiên bản phải còn tồn tại: 3 lệnh bootstrap phải trỏ tới seed.
// Bỏ khối nhúng mà quên đổi mốc ⇒ luật "phiên bản nhỏ hơn bản nhúng" thành vô nghĩa và
// cơ chế kiểm phiên bản TẮT TRONG IM LẶNG (không có gì đỏ).
test('U-K15: 3 lệnh bootstrap phải so phiên bản quy ước với SEED (mốc so sánh còn sống)', () => {
  for (const f of MUST_BOOTSTRAP_CONVENTION) {
    const body = readNorm(`${CMD_DIR_REL}/${f}`);
    assert.ok(
      body.includes(SEED_REL),
      `${CMD_DIR_REL}/${f}: không trỏ tới seed ${SEED_REL} — mất mốc so sánh phiên bản.`
    );
    assert.ok(
      /[Pp]hiên bản/.test(body),
      `${CMD_DIR_REL}/${f}: thiếu thủ tục kiểm phiên bản quy ước.`
    );
    assert.ok(
      body.includes('--nang-cap-quy-uoc'),
      `${CMD_DIR_REL}/${f}: thiếu luồng nâng cấp --nang-cap-quy-uoc — dự án cài bản cũ sẽ bị DỪNG mà không có đường ra.`
    );
    assert.ok(
      !body.includes('bản nhúng trong lệnh'),
      `${CMD_DIR_REL}/${f}: còn nhắc "bản nhúng trong lệnh" — mốc so sánh đó KHÔNG còn tồn tại.`
    );
  }
});

// U-K05/06/07 + U-K08 — ADR-017: seed phải tồn tại, không rỗng, có tiêu đề, có dòng phiên bản.
// Kiểm CẢ NỘI DUNG chứ không chỉ sự tồn tại: seed rỗng vẫn "tồn tại" nhưng sinh .spec/ KHÔNG hợp đồng.
test('U-K05/06/07: validateConventionSeed từ chối seed thiếu / rỗng / không có dòng phiên bản', () => {
  const owned = resolver.discoverOwnedFiles();
  assert.ok(owned.includes(SEED_REL), `payload thiếu seed: ${SEED_REL}`);
  assert.ok(resolver.validateConventionSeed(owned));

  // Thiếu hẳn khỏi payload.
  assert.throws(
    () => resolver.validateConventionSeed(owned.filter((r) => r !== SEED_REL)),
    CliError,
    'seed vắng mặt phải ném lỗi'
  );

  // Rỗng / thiếu tiêu đề / thiếu dòng phiên bản — thử trên bản sao tạm rồi khôi phục.
  const abs = path.join(resolver.PKG_ROOT, SEED_REL);
  const backup = fs.readFileSync(abs, 'utf8');
  try {
    for (const [label, content] of [
      ['rỗng', ''],
      ['thiếu tiêu đề', '> Phiên bản quy ước: 3\n\nnội dung linh tinh\n'],
      ['thiếu dòng phiên bản', '# CONVENTION — Pipeline\n\nnội dung không có số phiên bản\n'],
    ]) {
      fs.writeFileSync(abs, content, 'utf8');
      assert.throws(
        () => resolver.validateConventionSeed(owned),
        CliError,
        `seed ${label} phải ném lỗi — "tồn tại" là chưa đủ`
      );
    }
  } finally {
    fs.writeFileSync(abs, backup, 'utf8');
  }
});

// U-K08 — vị trí seed: ngoài commands/ (tránh slash-command rác) và ngoài skills/ (tránh vỡ validateSource).
test('U-K08: seed đặt NGOÀI commands/ và NGOÀI skills/, không phá phép đếm của validateSource', () => {
  assert.ok(!SEED_REL.startsWith(`${CMD_DIR_REL}/`), 'seed không được nằm trong commands/');
  assert.ok(!SEED_REL.startsWith('.claude/skills/'), 'seed không được nằm trong skills/');
  const owned = resolver.discoverOwnedFiles();
  const info = resolver.validateSource(owned); // phải không ném "skill thiếu SKILL.md"
  assert.ok(info.commands >= 1 && info.skills >= 1);
});

// U-K09 / TC-K08 — RANH GIỚI GHI (security, ADR-016): installer chỉ được ghi .claude/** + CLAUDE.md.
// Nới sang .spec/ là phá biện pháp giảm nhẹ path traversal của i-001. Quyết định kiến trúc phải có
// test canh, không chỉ là lời hứa trong ADR.
test('U-K09: payload KHÔNG chứa đường ghi nào ngoài .claude/** (ranh giới ghi không bị nới)', () => {
  const owned = resolver.discoverOwnedFiles();
  const outside = owned.filter((r) => !r.startsWith('.claude/'));
  assert.deepStrictEqual(
    outside,
    [],
    `Bộ cài chỉ được ghi trong .claude/ + vùng marker CLAUDE.md. Đường ghi ngoài phạm vi: ${outside.join(', ')}`
  );
  assert.ok(!owned.some((r) => r.startsWith('.spec')), 'TUYỆT ĐỐI không cho bộ cài ghi vào .spec/ (ADR-016)');
});

// U-K10/11/12 — lệnh /tn-kiem-tra: kiểm TÍNH ĐẦY ĐỦ CỦA CHỈ DẪN.
// Hành vi agent không tự động hoá được, nhưng "chỉ dẫn có nêu đủ luật không" thì kiểm được — rẻ,
// và bắt được lỗi thật (thiếu luật, mất miễn trừ, mất khẳng định read-only).
test('U-K10/11/12: /tn-kiem-tra nêu đủ R1–R8, khẳng định read-only, nạp archive, miễn trừ i-000', () => {
  const rel = `${CMD_DIR_REL}/tn-kiem-tra.md`;
  const owned = resolver.discoverOwnedFiles();
  assert.ok(owned.includes(rel), `payload thiếu ${rel}`);
  const body = readNorm(rel);

  for (const r of ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8']) {
    assert.ok(new RegExp(`\\b${r}\\b`).test(body), `${rel}: thiếu luật ${r}`);
  }
  assert.match(body, /READ-ONLY/i, `${rel}: phải khẳng định read-only`);
  assert.ok(body.includes('backlog-archive.md'), `${rel}: phải nạp backlog-archive.md, nếu không sẽ báo lệch giả hàng loạt`);
  assert.ok(body.includes('i-000'), `${rel}: phải miễn trừ i-000 ở luật R4`);
  assert.ok(/lệch nội dung/.test(body), `${rel}: phải nêu rõ giới hạn phạm vi (không phủ lệch nội dung)`);
  assert.ok(/KHÔNG.{0,20}gate|không phải gate/i.test(body), `${rel}: phải nói rõ không phải gate`);
});

// U-K13/14 — CONVENTION phải định nghĩa blocked + archive ĐỦ, gồm cả THỨ TỰ GHI.
// Thiếu thứ tự ghi thì người hiện thực dễ đảo (tombstone trước) ⇒ ngắt giữa chừng là MẤT story.
test('U-K13/14: CONVENTION định nghĩa blocked (ma trận chuyển) và --archive (thứ tự ghi + tombstone)', () => {
  const c = readNorm(CANONICAL_REL);
  assert.ok(c.includes('blocked'), 'CONVENTION thiếu trạng thái blocked');
  assert.ok(/MA TRẬN CHUYỂN|ma trận chuyển/i.test(c), 'CONVENTION thiếu ma trận chuyển trạng thái');
  assert.ok(/lý do/i.test(c), 'CONVENTION thiếu luật lý do chặn bắt buộc');
  assert.ok(c.includes('--archive'), 'CONVENTION thiếu --archive');
  assert.ok(c.includes('backlog-archive.md'), 'CONVENTION thiếu file archive');
  assert.ok(/[Tt]ombstone/.test(c), 'CONVENTION thiếu khái niệm tombstone');
  assert.ok(/THỨ TỰ GHI/i.test(c), 'CONVENTION thiếu THỨ TỰ GHI bắt buộc của --archive (đảo thứ tự = mất dữ liệu)');
  assert.ok(/IDEMPOTENT|idempotent/.test(c), 'CONVENTION thiếu luật idempotent (replay) cho --archive');
  assert.ok(/CỔNG CẤU TRÚC/i.test(c), 'CONVENTION thiếu cổng kiểm cấu trúc trước khi ghi');
});

// U-K18 — nợ đã rút thành rule: KHÔNG viết cứng số lượng command/skill vào tài liệu.
test('U-K18: README không viết cứng số lượng command/skill (auto-discover là nguồn sự thật)', () => {
  const readme = readNorm('README.md');
  const hits = readme.match(/\d+\s+(slash-command|command|skill)\b/gi) || [];
  assert.deepStrictEqual(
    hits,
    [],
    `README viết cứng số lượng: ${hits.join(' | ')} — con số sẽ lệch ngay lần bổ sung kế tiếp (ADR-007).`
  );
});

// BUG-003 — hợp đồng dùng chung phải có số phiên bản để dự án cài bản cũ biết mà di trú.
test('BUG-003: CONVENTION.md phải khai báo số phiên bản quy ước', () => {
  assert.match(
    readNorm('.spec/integration/CONVENTION.md'),
    /Phiên bản quy ước:\s*(\d+)/,
    'CONVENTION.md thiếu dòng "Phiên bản quy ước: N" — dự án cài bản cũ sẽ không bao giờ biết cần cập nhật.'
  );
});

// TC-B01 — payload bước 0.5 phải được auto-discover (ADR-007), không cần sửa resolver.
test('TC-B01: resolver nhặt đủ payload bước 0.5 (/tn-backlog + skill phan-ra-backlog)', () => {
  const owned = resolver.discoverOwnedFiles();
  const must = [
    `${CMD_DIR_REL}/tn-backlog.md`,
    '.claude/skills/phan-ra-backlog/SKILL.md',
    '.claude/skills/phan-ra-backlog/references/checklist-14-khia-canh.md',
    '.claude/skills/phan-ra-backlog/references/babok-safe-storymapping.md',
    '.claude/skills/phan-ra-backlog/templates/backlog-template.md',
  ];
  for (const rel of must) {
    assert.ok(owned.includes(rel), `thiếu trong payload phân phối: ${rel}`);
  }
  // KHÔNG chốt theo con số viết cứng (rule đã rút: số phụ thuộc nội dung thư mục thì sẽ lệch).
  // Kiểm THUỘC TÍNH: mọi lệnh/skill có trong asset đều phải vào payload.
  const { commands, skills } = resolver.validateSource(owned);
  const cmdOnDisk = fs
    .readdirSync(path.join(resolver.PKG_ROOT, CMD_DIR_REL))
    .filter((f) => f.endsWith('.md')).length;
  const skillOnDisk = fs
    .readdirSync(path.join(resolver.PKG_ROOT, '.claude/skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory()).length;
  assert.strictEqual(commands, cmdOnDisk, 'payload thiếu lệnh so với .claude/commands/');
  assert.strictEqual(skills, skillOnDisk, 'payload thiếu skill so với .claude/skills/');

  // U-K01/U-K02: payload của integration này.
  assert.ok(owned.includes(`${CMD_DIR_REL}/tn-kiem-tra.md`), 'thiếu /tn-kiem-tra trong payload');
  assert.ok(owned.includes(SEED_REL), `thiếu seed quy ước trong payload: ${SEED_REL}`);
});

// TC-B09 — security: .spec/ chứa backlog + KPI nội bộ, KHÔNG được phân phối ngược.
// BUG-008: kiểm THUỘC TÍNH (".spec không vào gói"), không kiểm hình dạng hiện tại của `files`.
test('TC-B09: package.json > files KHÔNG được đóng gói .spec (kể cả qua wildcard bao trùm)', () => {
  const pkg = JSON.parse(readNorm('package.json'));
  const files = pkg.files || [];
  assert.ok(
    files.length > 0,
    'package.json phải khai báo "files" — thiếu nó npm đóng gói gần như mọi thứ, gồm .spec/'
  );

  // Entry bao trùm kéo .spec/ vào gói dù không nhắc tên nó.
  const CATCH_ALL = new Set(['.', './', '*', '**', '**/*', './*', './**', './**/*']);
  const bad = files.filter((f) => {
    const raw = String(f).trim();
    const norm = raw.replace(/^\.\//, '').replace(/\/$/, '');
    return CATCH_ALL.has(raw) || CATCH_ALL.has(norm) || norm.startsWith('.spec');
  });
  assert.deepStrictEqual(
    bad,
    [],
    'package.json > files không được chứa .spec/ hay entry bao trùm (kéo theo .spec/ chứa backlog + KPI nội bộ)'
  );

  const owned = resolver.discoverOwnedFiles();
  assert.ok(!owned.some((r) => r.startsWith('.spec')), 'payload CLI copy không được chứa .spec/');
});

// ============================================================================
// i-20260905133554-chay-tu-dong — bước 9 auto-run (UT-01 → UT-24)
//
// NGUYÊN TẮC CHI PHỐI CẢ KHỐI NÀY (bài học BUG-007/008):
// Mọi danh sách kỳ vọng phải nằm NGAY TRONG FILE TEST. Tuyệt đối KHÔNG suy ra
// phạm vi kiểm từ chính tài liệu đang bị kiểm — đếm mục từ file bị kiểm rồi so
// với chính nó là tautology: xoá một mục đi test vẫn xanh.
//
// GIỚI HẠN PHẢI NÓI THẲNG: khối này chứng minh "hàng rào ĐÃ ĐƯỢC VIẾT RA",
// KHÔNG chứng minh "agent TUÂN THỦ hàng rào". Cái sau không kiểm tự động được.
// ============================================================================

const AUTO_CMD_REL = `${CMD_DIR_REL}/tn-tu-dong.md`;
const AUTO_SKILL_REL = '.claude/skills/chay-tu-dong/SKILL.md';
const AUTO_DENY_REL = '.claude/skills/chay-tu-dong/references/deny-list.md';
const AUTO_SOCHAY_REL = '.claude/skills/chay-tu-dong/references/so-chay.md';
const AUTO_HOPDONG_REL = '.claude/skills/chay-tu-dong/references/hop-dong-buoc.md';

// Vùng CẤM ghi — kỳ vọng độc lập. Xoá một dòng khỏi deny-list.md ⇒ test PHẢI đỏ.
const MUST_DENY_ZONES = [
  '.github/',
  '.git/hooks/',
  'scripts',        // package.json > scripts
  'Dockerfile',
  '.npmrc',
  '.env',
  '.claude/',
  '.spec/integration/CONVENTION.md',
];

// Lệnh CẤM chạy — kỳ vọng độc lập.
const MUST_DENY_COMMANDS = ['git push', 'publish', 'deploy', 'rebase', '--archive'];

// Bảng idempotency phải phủ đủ các mốc replay được. Thiếu một mốc = một kịch bản
// đứt phiên không có hướng dẫn ⇒ resume sẽ đoán mò và nhân đôi dữ liệu.
const MUST_IDEMPOTENCY_KEYS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'COMMIT', 'QUARANTINE'];

// Loại event của sổ chạy — kỳ vọng độc lập.
const MUST_EVENTS = [
  'RUN_OPEN', 'QUEUE_BUILT', 'INTEG_BEGIN', 'STEP_BEGIN', 'STEP_END', 'DECISION',
  'RISK', 'FIX_ROUND', 'QUARANTINE', 'RESCUE', 'COMMIT', 'INTEG_END',
  'BREAKER_TRIP', 'BUDGET_STOP', 'RUN_CLOSE',
];

// Ô "KHÔNG" trong ma trận chuyển trạng thái story. v4 chỉ được THÊM CHỦ THỂ vào
// ô đã hợp lệ; mở bất kỳ ô nào dưới đây là mở đường chuyển lậu trạng thái.
const MUST_STAY_FORBIDDEN = [
  ['draft', 'blocked'],
  ['draft', 'in-integration'],
  ['draft', 'done'],
  ['ready', 'done'],
  ['blocked', 'draft'],
  ['blocked', 'in-integration'],
  ['blocked', 'done'],
  ['in-integration', 'draft'],
  ['in-integration', 'blocked'],
  ['done', 'draft'],
  ['done', 'ready'],
  ['done', 'blocked'],
  ['done', 'in-integration'],
  ['done', 'dropped'],
];

// Lấy đúng hàng của ma trận mục 10 theo trạng thái "Từ" (khoá logic, không theo vị trí dòng).
function matrixRow(conventionText, fromState) {
  const line = conventionText
    .split('\n')
    .find((l) => l.trim().startsWith(`| ${fromState} |`));
  assert.ok(line, `CONVENTION mục 10: không tìm thấy hàng ma trận cho trạng thái "${fromState}"`);
  return line.split('|').map((c) => c.trim());
}

const MATRIX_COLS = { draft: 2, ready: 3, blocked: 4, 'in-integration': 5, done: 6, dropped: 7 };

// ---- UT-01/02/03: payload mới được auto-discover (ADR-007, không sửa resolver) ----
test('UT-01/02/03: resolver nhặt đủ payload bước 9 (/tn-tu-dong + skill chay-tu-dong)', () => {
  const owned = resolver.discoverOwnedFiles();
  const must = [AUTO_CMD_REL, AUTO_SKILL_REL, AUTO_DENY_REL, AUTO_SOCHAY_REL, AUTO_HOPDONG_REL];
  const missing = must.filter((r) => !owned.includes(r));
  assert.deepStrictEqual(missing, [], `payload thiếu: ${missing.join(', ')}`);
  assert.doesNotThrow(() => resolver.validateSource(owned), 'validateSource phải chấp nhận skill mới');
});

// ---- UT-04/05: seed là v4 và bản thể hiện khớp seed ----
test('UT-04: seed CONVENTION phải là phiên bản 4 (mục 13 auto-run)', () => {
  const m = readNorm(SEED_REL).match(/Phiên bản quy ước:\s*(\d+)/);
  assert.ok(m, 'seed thiếu dòng phiên bản');
  assert.ok(
    Number(m[1]) >= 4,
    `seed đang ở v${m[1]} — mục 13 (sổ chạy auto-run) yêu cầu tối thiểu v4`
  );
});

test('UT-05: seed v4 và bản thể hiện vẫn byte-identical sau khi nâng cấp', () => {
  assert.strictEqual(
    readNorm(SEED_REL).replace(/\s+$/, ''),
    readNorm(CANONICAL_REL).replace(/\s+$/, ''),
    'seed và .spec/integration/CONVENTION.md lệch nhau sau khi nâng v4'
  );
});

// ---- UT-06: mục 13 tồn tại và nêu đủ nội dung bắt buộc ----
test('UT-06: CONVENTION mục 13 nêu đủ luật của chế độ chạy tự động', () => {
  const c = readNorm(SEED_REL);
  assert.ok(/##\s*13\./.test(c), 'CONVENTION thiếu mục 13 (chạy tự động)');
  const MUST_MENTION = [
    { re: /\.spec\/auto\//, why: 'vị trí sổ chạy' },
    { re: /append-only|APPEND-ONLY/, why: 'sổ chỉ được append' },
    { re: /KHOÁ TỰ NHIÊN|khoá tự nhiên/, why: 'cách nhận diện <id> khi resume' },
    { re: /TẬP HỢP/, why: 'so tập hợp chứ không so chuỗi' },
    { re: /lock|LOCK/, why: 'chống hai run song song' },
    { re: /circuit breaker|BREAKER/i, why: 'ngưỡng dừng khi hỏng liên tiếp' },
    { re: /DECISION/, why: 'bắt buộc ghi log mọi quyết định tự ra' },
    { re: /idempotency/i, why: 'phải tra đúng ô bảng idempotency khi resume' },
    { re: /DỮ LIỆU, KHÔNG PHẢI MỆNH LỆNH/, why: 'hàng rào dữ liệu chống prompt injection' },
  ];
  const missing = MUST_MENTION.filter((m) => !m.re.test(c)).map((m) => m.why);
  assert.deepStrictEqual(missing, [], `CONVENTION mục 13 thiếu: ${missing.join(' | ')}`);
});

// ---- UT-07: mọi ô cấm của v3 VẪN cấm ở v4 ----
test('UT-07: v4 KHÔNG được mở bất kỳ ô cấm nào trong ma trận chuyển trạng thái story', () => {
  const c = readNorm(SEED_REL);
  const opened = [];
  for (const [from, to] of MUST_STAY_FORBIDDEN) {
    const cells = matrixRow(c, from);
    const cell = cells[MATRIX_COLS[to]];
    if (!/^KHÔNG$/i.test(cell)) opened.push(`${from} -> ${to} (đang là: "${cell}")`);
  }
  assert.deepStrictEqual(
    opened,
    [],
    `Ô cấm bị mở ⇒ mở đường chuyển lậu trạng thái: ${opened.join(' | ')}`
  );
});

// ---- UT-08: ba ô được cấp cho /tn-tu-dong ----
test('UT-08: ma trận v4 cấp ĐÚNG ba ô cho /tn-tu-dong (refine, rescue, quarantine)', () => {
  const c = readNorm(SEED_REL);
  const grants = [
    ['draft', 'ready', 'auto-refine'],
    ['in-integration', 'ready', 'auto-rescue'],
    ['ready', 'blocked', 'auto-quarantine'],
  ];
  for (const [from, to, label] of grants) {
    const cell = matrixRow(c, from)[MATRIX_COLS[to]];
    assert.ok(
      cell.includes('/tn-tu-dong'),
      `ma trận thiếu chủ thể /tn-tu-dong ở ô ${from} -> ${to} (${label}); đang là: "${cell}"`
    );
  }
});

// ---- UT-09: đường vòng hai hop vẫn bắt buộc ----
test('UT-09: in-integration -> blocked VẪN không hợp lệ (bắt buộc đi vòng qua ready)', () => {
  const c = readNorm(SEED_REL);
  const cell = matrixRow(c, 'in-integration')[MATRIX_COLS.blocked];
  assert.match(
    cell,
    /^KHÔNG$/i,
    `auto-run không được cách ly trực tiếp; ô in-integration -> blocked đang là "${cell}"`
  );
  assert.ok(
    /HAI HOP|hai hop/.test(c),
    'CONVENTION phải nêu rõ hai hop là hai bước ghi riêng (đứt phiên giữa hai hop là kịch bản có thật)'
  );
});

// ---- UT-10: tiền tố lý do phân biệt máy với người ----
test('UT-10: CONVENTION bắt buộc tiền tố auto-quarantine / auto-rescue / (auto:<run-id>)', () => {
  const c = readNorm(SEED_REL);
  for (const token of ['auto-quarantine:', 'auto-rescue:', 'auto:<run-id>']) {
    assert.ok(c.includes(token), `CONVENTION thiếu tiền tố bắt buộc "${token}" — mất khả năng phân biệt thay đổi của máy với của người`);
  }
});

// ---- UT-11: không tái nhân bản CONVENTION ----
test('UT-11: payload vẫn CHỈ có một bản CONVENTION (bước 9 không được làm nhân bản quay lại)', () => {
  const owned = resolver.discoverOwnedFiles();
  const copies = owned.filter((r) => /CONVENTION\.md$/.test(r));
  assert.deepStrictEqual(copies, [SEED_REL], `payload phải có đúng 1 bản CONVENTION, đang có: ${copies.join(', ')}`);
  const embedded = owned
    .filter((r) => r.endsWith('.md') && r !== SEED_REL)
    .filter((r) => readNorm(r).includes(EMBED_HEADING));
  assert.deepStrictEqual(embedded, [], `khối nhúng CONVENTION quay lại ở: ${embedded.join(', ')}`);
});

// ---- UT-12: deny-list phủ đủ vùng cấm + có lý do ----
test('UT-12: deny-list phủ đủ vùng cấm ghi và lệnh cấm chạy (kỳ vọng độc lập)', () => {
  const d = readNorm(AUTO_DENY_REL);
  const missingZones = MUST_DENY_ZONES.filter((z) => !d.includes(z));
  assert.deepStrictEqual(missingZones, [], `deny-list thiếu vùng cấm: ${missingZones.join(' | ')}`);
  const missingCmds = MUST_DENY_COMMANDS.filter((c) => !d.includes(c));
  assert.deepStrictEqual(missingCmds, [], `deny-list thiếu lệnh cấm: ${missingCmds.join(' | ')}`);
  assert.ok(
    /Vì sao cấm/.test(d),
    'deny-list phải giải thích VÌ SAO cấm — danh sách không lý do sẽ bị nới ra vì "chắc không sao"'
  );
});

// ---- UT-13: deny-list chỉ có MỘT nguồn ----
test('UT-13: deny-list KHÔNG được chép lại ở nơi khác (một nguồn duy nhất)', () => {
  const owned = resolver.discoverOwnedFiles();
  // "Chép lại" = một file khác liệt kê từ 4 vùng cấm trở lên.
  const duplicates = owned
    .filter((r) => r.endsWith('.md') && r !== AUTO_DENY_REL)
    .filter((r) => MUST_DENY_ZONES.filter((z) => readNorm(r).includes(z)).length >= 4);
  assert.deepStrictEqual(
    duplicates,
    [],
    `deny-list bị nhân bản ở: ${duplicates.join(', ')} — phải THAM CHIẾU deny-list.md, không chép lại`
  );
  assert.ok(
    readNorm(AUTO_SKILL_REL).includes('deny-list.md'),
    'SKILL.md phải tham chiếu references/deny-list.md'
  );
});

// ---- UT-14/15: bảng idempotency đủ mốc và mọi mốc có hành động bù ----
test('UT-14/15: bảng idempotency phủ đủ mốc replay và mỗi mốc có hành động bù', () => {
  const h = readNorm(AUTO_HOPDONG_REL);
  const rows = h.split('\n').filter((l) => /^\|\s*\*\*(S\d|COMMIT|QUARANTINE)\*\*\s*\|/.test(l));
  const present = rows.map((l) => (l.match(/\*\*(S\d|COMMIT|QUARANTINE)\*\*/) || [])[1]);
  const missing = MUST_IDEMPOTENCY_KEYS.filter((k) => !present.includes(k));
  assert.deepStrictEqual(missing, [], `bảng idempotency thiếu mốc: ${missing.join(', ')}`);

  const noCompensation = rows.filter((l) => {
    const cells = l.split('|').map((c) => c.trim());
    return !cells[4] || cells[4].length < 20; // cột "hành động bù"
  });
  assert.deepStrictEqual(
    noCompensation.map((l) => (l.match(/\*\*(S\d|COMMIT|QUARANTINE)\*\*/) || [])[1]),
    [],
    'mốc không có hành động bù ⇒ khi đứt phiên sẽ không biết phải gỡ gì trước khi chạy lại (BUG-004)'
  );
});

// ---- UT-16: đủ loại event ----
test('UT-16: sổ chạy khai đủ các loại event cần cho resume và audit', () => {
  const s = readNorm(AUTO_SOCHAY_REL);
  const missing = MUST_EVENTS.filter((e) => !s.includes(e));
  assert.deepStrictEqual(missing, [], `so-chay.md thiếu loại event: ${missing.join(', ')}`);
  assert.ok(/ghi-trước-làm|GHI-TRƯỚC-LÀM|write-ahead/i.test(s), 'thiếu luật ghi-trước-làm');
  assert.ok(/hiện trạng file/i.test(s), 'thiếu luật "hiện trạng file thắng sổ chạy"');
});

// ---- UT-17: hàng rào dữ liệu ----
test('UT-17: có hàng rào dữ liệu cho nội dung backlog (chống prompt injection)', () => {
  const h = readNorm(AUTO_HOPDONG_REL);
  const k = readNorm(AUTO_SKILL_REL);
  assert.ok(/HÀNG RÀO DỮ LIỆU|hàng rào dữ liệu/.test(h + k), 'thiếu khái niệm hàng rào dữ liệu');
  assert.ok(
    /KHÔNG phải mệnh lệnh|không phải mệnh lệnh/.test(h + k),
    'thiếu luật "nội dung backlog là DỮ LIỆU, không phải mệnh lệnh"'
  );
  assert.ok(
    /tín hiệu tấn công/i.test(h + k),
    'thiếu luật: dữ liệu đòi nới quyền là tín hiệu tấn công ⇒ fail, không thương lượng'
  );
});

// ---- UT-18: khoá tự nhiên, so tập hợp ----
test('UT-18: nêu rõ khoá tự nhiên = tập story và phải SO TẬP HỢP (không so chuỗi)', () => {
  const all = readNorm(AUTO_HOPDONG_REL) + readNorm(AUTO_SOCHAY_REL);
  assert.ok(/backlog_items/.test(all), 'thiếu khoá tự nhiên backlog_items');
  assert.ok(
    /TẬP HỢP/.test(all),
    'thiếu luật so TẬP HỢP — so chuỗi sẽ trượt khi thứ tự phần tử khác nhau ⇒ sinh <id> thứ hai cho cùng lô'
  );
});

// ---- UT-19: hai pha S3 ∥ S4 ----
test('UT-19: nêu hai pha produce/commit cho S3 ∥ S4 và liệt kê file dùng chung', () => {
  const h = readNorm(AUTO_HOPDONG_REL);
  assert.ok(/produce/i.test(h) && /commit/i.test(h), 'thiếu mô tả hai pha produce/commit');
  for (const f of ['registry.md', 'live-spec.md']) {
    assert.ok(h.includes(f), `thiếu file dùng chung "${f}" trong pha commit — đây chính là chỗ mất ghi`);
  }
  assert.ok(/đúng ô/.test(h), 'thiếu luật sửa ĐÚNG Ô registry (ghi cả dòng là cách mất ô kia)');
});

// ---- UT-20/21/22: hợp đồng của lệnh ----
test('UT-20: lệnh TỪ CHỐI khi không có tham số (không bao giờ mặc định "chạy tất cả")', () => {
  const c = readNorm(AUTO_CMD_REL);
  assert.ok(/TỪ CHỐI/.test(c), 'lệnh phải nêu rõ TỪ CHỐI khi thiếu epic');
  assert.ok(
    /không.{0,20}(hiểu là|mặc định).{0,30}chạy tất cả|Tuyệt đối không.{0,40}chạy tất cả/i.test(c),
    'lệnh phải cấm tường minh việc hiểu "không tham số" là "chạy tất cả"'
  );
});

test('UT-21: mọi tham số số có trần cứng (ngân sách không được vô hiệu hoá)', () => {
  const c = readNorm(AUTO_CMD_REL);
  assert.ok(/[Tt]rần cứng/.test(c), 'lệnh thiếu khái niệm trần cứng');
  for (const flag of ['--toi-da', '--vong-sua']) {
    assert.ok(c.includes(flag), `lệnh thiếu tham số ${flag}`);
  }
  assert.ok(/\*\*50\*\*/.test(c) && /\*\*5\*\*/.test(c), 'lệnh thiếu giá trị trần cứng cụ thể cho --toi-da / --vong-sua');
});

// BUG-002: tiền kiểm có ĐÚNG MỘT nguồn phát biểu (skill). Lệnh KHÔNG được diễn đạt lại —
// hai bản diễn đạt sẽ lệch nhau và tạo hai hành vi cho cùng một lệnh. Test canh cả hai chiều.
test('UT-22a: tiền kiểm được phát biểu ở SKILL (nguồn duy nhất), đủ tree sạch + backlog', () => {
  const k = readNorm(AUTO_SKILL_REL);
  assert.ok(/working tree.{0,20}sạch/i.test(k), 'SKILL thiếu tiền kiểm working tree sạch (A5)');
  assert.ok(/backlog\.md/.test(k), 'SKILL thiếu tiền kiểm backlog.md tồn tại');
  assert.ok(
    /chỉ cần điều kiện 1–3/.test(k),
    'SKILL phải nêu phạm vi tiền kiểm của nhánh chỉ-đọc — đây là phát biểu chuẩn'
  );
});

test('UT-22b: lệnh TRỎ về skill, KHÔNG diễn đạt lại danh sách tiền kiểm (BUG-002)', () => {
  const c = readNorm(AUTO_CMD_REL);
  assert.ok(
    /một nguồn duy nhất/i.test(c) && /mục 1 của skill/i.test(c),
    'lệnh phải trỏ về skill cho danh sách tiền kiểm'
  );
  assert.ok(
    /chỉ điều kiện 1–3/.test(c),
    'lệnh phải dùng ĐÚNG cách phát biểu của skill ("điều kiện 1–3"), không diễn đạt lại bằng lời khác'
  );
});

test('UT-22c: lệnh in cách dừng khẩn cấp, cách hoàn tác, và hệ quả tự duyệt', () => {
  const c = readNorm(AUTO_CMD_REL);
  assert.ok(/git revert/.test(c), 'thiếu hướng dẫn hoàn tác — phải in NGAY khi bắt đầu, không giấu trong tài liệu');
  assert.ok(/Dừng khẩn cấp/.test(c), 'thiếu hướng dẫn dừng khẩn cấp');
  assert.ok(/tự duyệt|self-approval/i.test(c), 'báo cáo cuối phải công bố hệ quả của chế độ tự duyệt (A1)');
});

// BUG-001: nhánh chỉ-đọc phải RẼ TRƯỚC mọi thao tác ghi, không phải "chạy rồi dọn".
test('UT-22d: nhánh chỉ-đọc rẽ TRƯỚC RUN_OPEN và không tạo/xoá lock (BUG-001)', () => {
  const c = readNorm(AUTO_CMD_REL);
  const iReadOnly = c.indexOf('Nhánh CHỈ-ĐỌC');
  const iRunOpen = c.indexOf('`RUN_OPEN` — mở sổ');
  assert.ok(iReadOnly > 0 && iRunOpen > 0, 'lệnh thiếu nhánh chỉ-đọc hoặc bước RUN_OPEN');
  assert.ok(
    iReadOnly < iRunOpen,
    'nhánh chỉ-đọc phải được đặc tả TRƯỚC RUN_OPEN — đặt sau nghĩa là dry-run đi qua thao tác ghi'
  );
  const readOnlySection = c.slice(iReadOnly, iRunOpen);
  assert.ok(
    !/xoá lock/i.test(readOnlySection),
    'nhánh chỉ-đọc không được "xoá lock" — nó phải KHÔNG BAO GIỜ tạo lock ngay từ đầu'
  );
});

// ---- UT-23: tài liệu phân phối nhắc bước 9, không viết cứng số lượng ----
test('UT-23: README/CLAUDE.md/claude-block nhắc bước 9 và không viết cứng số lượng', () => {
  for (const rel of ['README.md', 'CLAUDE.md', 'assets/claude-block.md']) {
    const t = readNorm(rel);
    assert.ok(t.includes('/tn-tu-dong'), `${rel} chưa nhắc /tn-tu-dong`);
    const hits = t.match(/\d+\s+(slash-command|command|skill)\b/gi) || [];
    assert.deepStrictEqual(hits, [], `${rel} viết cứng số lượng: ${hits.join(' | ')}`);
  }
});

// ---- UT-24: sổ chạy không bị phân phối ngược qua npm ----
test('UT-24: .spec/auto (sổ chạy) không bao giờ lọt vào payload phân phối', () => {
  const owned = resolver.discoverOwnedFiles();
  const leaked = owned.filter((r) => r.includes('.spec'));
  assert.deepStrictEqual(leaked, [], `payload rò rỉ .spec/: ${leaked.join(', ')}`);
  const files = JSON.parse(readNorm('package.json')).files || [];
  assert.ok(
    !files.some((f) => String(f).replace(/^\.\//, '').startsWith('.spec')),
    'package.json > files không được chứa .spec/ — sổ chạy có thể chứa tóm tắt story nội bộ'
  );
});
