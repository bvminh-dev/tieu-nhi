'use strict';

// T10 (entry logic) — parse tham số thuần (không dependency), dispatch, exit code chuẩn.
// Tham chiếu: tech (CLI contract, exit codes), test TC-10/14/15/18/20/22.
//   exit 0 OK · 1 I/O/quyền/target · 2 marker hỏng · 3 tham số sai.

const { CliError } = require('./errors');
const reporter = require('./reporter');
const install = require('./install');
const PKG = require('../package.json');

const HELP = `tieu-nhi — bộ cài pipeline tài liệu-trước cho Claude Code (v${PKG.version})

Cách dùng:
  npx github:bvminh-dev/tieu-nhi[#<tag|sha>] init [tùy chọn]

Lệnh:
  init                Cài .claude/ + chèn block vào CLAUDE.md của dự án đích

Tùy chọn:
  --dry-run           Chỉ in kế hoạch, KHÔNG ghi gì
  --force             Khi marker CLAUDE.md hỏng: chuẩn hóa lại (có backup)
  --target <path>     Thư mục đích (mặc định: thư mục hiện tại)
  -h, --help          In trợ giúp

Khuyến nghị bảo mật: pin commit để cài bản cố định, ví dụ:
  npx github:bvminh-dev/tieu-nhi#<commit-sha> init
`;

function parseArgs(argv) {
  const opts = { command: null, dryRun: false, force: false, target: null, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--target') {
      opts.target = argv[i + 1];
      if (!opts.target || opts.target.startsWith('-')) {
        throw new CliError('--target cần một đường dẫn', 3);
      }
      i += 1;
    } else if (a.startsWith('-')) {
      throw new CliError(`Tham số không hợp lệ: ${a}`, 3);
    } else if (!opts.command) {
      opts.command = a;
    } else {
      throw new CliError(`Tham số dư: ${a}`, 3);
    }
  }
  return opts;
}

function checkNodeVersion() {
  const major = parseInt(process.versions.node.split('.')[0], 10);
  if (Number.isNaN(major) || major < 18) {
    throw new CliError(`Yêu cầu Node.js >= 18 (đang chạy ${process.versions.node}).`, 1);
  }
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    reporter.err('❌ ' + e.message);
    reporter.out(HELP);
    return e.exitCode || 3;
  }

  if (opts.help) {
    reporter.out(HELP);
    return 0;
  }
  if (!opts.command) {
    reporter.out(HELP);
    return 3; // không có lệnh = dùng sai
  }

  if (opts.command !== 'init') {
    reporter.err(`❌ Lệnh không hỗ trợ: ${opts.command}`);
    reporter.out(HELP);
    return 3;
  }

  try {
    checkNodeVersion();
    const res = install.runInit(opts);
    return res.exitCode;
  } catch (e) {
    if (e instanceof CliError) {
      reporter.err('❌ ' + e.message);
      return e.exitCode;
    }
    reporter.err('❌ Lỗi không mong đợi: ' + (e && e.stack ? e.stack : e));
    return 1;
  }
}

module.exports = { main, parseArgs, checkNodeVersion, HELP };
