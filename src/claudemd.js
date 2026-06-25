'use strict';

// T6 — CLAUDE.md merger: chèn/cập nhật managed block giữa marker idempotent, fail-safe khi marker hỏng.
// Tham chiếu: tech ADR-005 (marker idempotent + ACL), security CLAUDE.md tampering (CRITICAL),
// test TC-03/04/07/08/09 + Decision Table R1–R5. Chỉ chạm vùng giữa marker, KHÔNG bao giờ ghi ngoài marker.

const { CliError } = require('./errors');

const MARKER_START = '<!-- tieu-nhi:start -->';
const MARKER_END = '<!-- tieu-nhi:end -->';

function countOccurrences(haystack, needle) {
  let count = 0;
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    count += 1;
    idx = haystack.indexOf(needle, idx + needle.length);
  }
  return count;
}

// Phân tích trạng thái marker → mode. KHÔNG ghi gì (thuần).
// modes: 'create' | 'insert' | 'update' | 'abort' | 'force-normalize'
function analyzeClaudeMd(content, force = false) {
  if (content === null || content === undefined) {
    return { mode: 'create', reason: 'CLAUDE.md chưa tồn tại' };
  }
  const nStart = countOccurrences(content, MARKER_START);
  const nEnd = countOccurrences(content, MARKER_END);

  if (nStart === 0 && nEnd === 0) {
    return { mode: 'insert', reason: 'CLAUDE.md có nội dung, chưa có marker tieu-nhi' };
  }

  const startIdx = content.indexOf(MARKER_START);
  const endIdx = content.indexOf(MARKER_END);
  const valid = nStart === 1 && nEnd === 1 && startIdx < endIdx;

  if (valid) {
    return { mode: 'update', reason: 'Cập nhật nội dung trong marker (idempotent)' };
  }
  // Marker hỏng: thiếu cặp / lồng / nhiều cặp / đảo thứ tự.
  if (force) {
    return { mode: 'force-normalize', reason: 'Marker hỏng + --force → chuẩn hóa về 1 cặp' };
  }
  return {
    mode: 'abort',
    reason: `Marker CLAUDE.md hỏng (start=${nStart}, end=${nEnd}, đúng thứ tự=${startIdx < endIdx}). Sửa tay hoặc dùng --force.`,
  };
}

function wrap(blockBody) {
  const body = blockBody.replace(/\s+$/, '');
  return `${MARKER_START}\n${body}\n${MARKER_END}`;
}

// Loại bỏ MỌI vùng/đoạn marker cũ (dùng cho force-normalize: xóa hết rồi chèn lại 1 cặp chuẩn).
function stripAllManaged(content) {
  let out = content;
  // Xóa vùng start..end (greedy theo từng cặp gần nhất) lặp tới khi hết.
  let guard = 0;
  while (out.includes(MARKER_START) && out.includes(MARKER_END) && guard < 100) {
    const s = out.indexOf(MARKER_START);
    const e = out.indexOf(MARKER_END, s);
    if (s === -1 || e === -1) break;
    out = out.slice(0, s) + out.slice(e + MARKER_END.length);
    guard += 1;
  }
  // Xóa marker lẻ còn sót.
  out = out.split(MARKER_START).join('').split(MARKER_END).join('');
  return out.replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '');
}

// Hợp nhất. Trả { content, mode }. Ném CliError(exit 2) khi abort.
// KHÔNG bao giờ thay đổi nội dung NGOÀI vùng marker (trừ force-normalize dọn marker hỏng).
function merge(existingContent, blockBody, { force = false } = {}) {
  const { mode, reason } = analyzeClaudeMd(existingContent, force);
  const managed = wrap(blockBody);

  if (mode === 'abort') {
    throw new CliError(reason, 2);
  }

  if (mode === 'create') {
    return { content: managed + '\n', mode };
  }

  if (mode === 'insert') {
    const base = existingContent.replace(/\s+$/, '');
    const sep = base.length > 0 ? '\n\n' : '';
    return { content: base + sep + managed + '\n', mode };
  }

  if (mode === 'update') {
    const s = existingContent.indexOf(MARKER_START);
    const e = existingContent.indexOf(MARKER_END) + MARKER_END.length;
    const before = existingContent.slice(0, s);
    const after = existingContent.slice(e);
    return { content: before + managed + after, mode };
  }

  // force-normalize
  const cleaned = stripAllManaged(existingContent);
  const sep = cleaned.length > 0 ? '\n\n' : '';
  return { content: cleaned + sep + managed + '\n', mode };
}

module.exports = {
  MARKER_START,
  MARKER_END,
  analyzeClaudeMd,
  merge,
  wrap,
  stripAllManaged,
};
