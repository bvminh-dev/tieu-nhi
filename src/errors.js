'use strict';

// Lỗi CLI mang theo exit code chuẩn (test E2E Locators):
//   1 = I/O / quyền / target sai · 2 = marker CLAUDE.md hỏng · 3 = tham số sai.
class CliError extends Error {
  constructor(message, exitCode = 1) {
    super(message);
    this.name = 'CliError';
    this.exitCode = exitCode;
  }
}

module.exports = { CliError };
