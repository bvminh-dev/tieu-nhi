'use strict';

// T2 — Source resolver: định vị asset đóng gói (.claude/** + assets/claude-block.md),
// auto-discover whitelist "owned files", validate toàn vẹn nguồn.
// Tham chiếu: tech ADR-007 (whitelist auto-discover), ADR-004 (block template), Source of Truth; test TC-16.

const fs = require('fs');
const path = require('path');

const { CliError } = require('./errors');

// Package root = thư mục cha của src/ (nơi chứa .claude/, assets/).
const PKG_ROOT = path.resolve(__dirname, '..');
const ASSET_CLAUDE = path.join(PKG_ROOT, '.claude');
const BLOCK_TEMPLATE = path.join(PKG_ROOT, 'assets', 'claude-block.md');

// BUG-001 (i-001): ignore-list — KHÔNG phân phối rác OS & artifact runtime của tieu-nhi.
// Lý do: dev trên macOS sinh .DS_Store; self-hosting (frd A4) tạo .tieu-nhi.json/.tieu-nhi-backup
// trong .claude/ → nếu không lọc sẽ phân phối ngược, ghi đè manifest/backup của dự án đích.
const IGNORE_FILES = new Set(['.DS_Store', 'Thumbs.db', '.tieu-nhi.json']);
const IGNORE_DIRS = new Set(['.tieu-nhi-backup']);

// Liệt kê mọi file (đệ quy) dưới `dir`, trả relative path (POSIX-style) so với `base`.
function walkFiles(dir, base, out) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.isDirectory()) {
      if (IGNORE_DIRS.has(ent.name)) continue;
      walkFiles(path.join(dir, ent.name), base, out);
    } else if (ent.isFile()) {
      if (IGNORE_FILES.has(ent.name)) continue;
      const abs = path.join(dir, ent.name);
      out.push(path.relative(base, abs).split(path.sep).join('/'));
    }
  }
  return out;
}

// Trả danh sách owned files (relative tới package root, vd ".claude/commands/tn-code.md").
function discoverOwnedFiles() {
  if (!fs.existsSync(ASSET_CLAUDE) || !fs.statSync(ASSET_CLAUDE).isDirectory()) {
    throw new CliError(`Asset nguồn thiếu thư mục .claude/ (đóng gói lỗi)`, 1);
  }
  const rels = walkFiles(ASSET_CLAUDE, PKG_ROOT, []);
  return rels.sort();
}

// Validate toàn vẹn nguồn trước khi ghi: phải có lệnh, có skill (mỗi skill có SKILL.md), có block template.
function validateSource(ownedFiles) {
  if (!fs.existsSync(BLOCK_TEMPLATE)) {
    throw new CliError(`Asset nguồn thiếu block template: assets/claude-block.md`, 1);
  }
  const commands = ownedFiles.filter((r) => r.startsWith('.claude/commands/') && r.endsWith('.md'));
  if (commands.length === 0) {
    throw new CliError(`Asset nguồn không có lệnh nào trong .claude/commands/`, 1);
  }
  const skillFiles = ownedFiles.filter((r) => r.startsWith('.claude/skills/'));
  const skillDirs = new Set(
    skillFiles.map((r) => r.split('/')[2]).filter(Boolean)
  );
  if (skillDirs.size === 0) {
    throw new CliError(`Asset nguồn không có skill nào trong .claude/skills/`, 1);
  }
  for (const skill of skillDirs) {
    const hasSkillMd = ownedFiles.includes(`.claude/skills/${skill}/SKILL.md`);
    if (!hasSkillMd) {
      throw new CliError(`Skill "${skill}" thiếu SKILL.md (asset nguồn không toàn vẹn)`, 1);
    }
  }
  return { commands: commands.length, skills: skillDirs.size };
}

function readBlockTemplate() {
  return fs.readFileSync(BLOCK_TEMPLATE, 'utf8').replace(/\s+$/, '') + '\n';
}

function assetAbs(rel) {
  return path.join(PKG_ROOT, rel);
}

module.exports = {
  PKG_ROOT,
  ASSET_CLAUDE,
  BLOCK_TEMPLATE,
  discoverOwnedFiles,
  validateSource,
  readBlockTemplate,
  assetAbs,
};
