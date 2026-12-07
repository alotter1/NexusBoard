/**
 * query/lexer — 查询语言的词法分析
 *
 * 设计目标：错误必须能定位到「第几个字符」，而不是抛一句「语法错误」。
 * 所有 token 都带 position（1 起算）与 length，解析失败时直接指给用户看。
 */

export class QueryError extends Error {
  constructor(message, position = 1, length = 1) {
    super(message);
    this.name = "QueryError";
    this.position = Math.max(1, position);
    this.length = Math.max(1, length);
  }
}

/** 允许出现在裸标识符里的字符：字母、数字、下划线、点、连字符、中文 */
const IDENT_START = /[A-Za-z_\u4e00-\u9fa5]/;
const IDENT_BODY = /[A-Za-z0-9_.\-\u4e00-\u9fa5]/;

/** 双字符运算符必须先于单字符匹配，否则会被拆成两个单字符 */
const OPERATORS = ["!=", "!~", ">=", "<=", "=", "~", ">", "<"];

const KEYWORDS = new Map([
  ["and", "AND"],
  ["or", "OR"],
  ["not", "NOT"],
  ["in", "IN"],
]);

export const DATE_WORDS = new Set(["today", "tomorrow", "yesterday", "thisweek", "nextweek", "overdue"]);

/**
 * 把查询串切成 token 列表。
 * 返回 [{type, value, position, length}]，末尾一定有 EOF。
 */
export function tokenize(input) {
  const text = String(input ?? "");
  const tokens = [];
  let i = 0;

  const push = (type, value, position, length) => {
    tokens.push({ type, value, position, length });
  };

  while (i < text.length) {
    const ch = text[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === "(" || ch === ")" || ch === ",") {
      push(ch === "(" ? "LPAREN" : ch === ")" ? "RPAREN" : "COMMA", ch, i + 1, 1);
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const quote = ch;
      const start = i;
      i += 1;
      let value = "";
      let closed = false;
      while (i < text.length) {
        const cur = text[i];
        if (cur === "\\") {
          const next = text[i + 1];
          if (next === undefined) break;
          const map = { n: "\n", t: "\t", r: "\r", "\\": "\\", '"': '"', "'": "'" };
          value += map[next] ?? next;
          i += 2;
          continue;
        }
        if (cur === quote) {
          closed = true;
          i += 1;
          break;
        }
        value += cur;
        i += 1;
      }
      if (!closed) throw new QueryError("引号没有闭合", start + 1, 1);
      push("STRING", value, start + 1, i - start);
      continue;
    }

    if (/[0-9]/.test(ch)) {
      const start = i;
      while (i < text.length && /[0-9]/.test(text[i])) i += 1;
      if (text[i] === "." && /[0-9]/.test(text[i + 1] || "")) {
        i += 1;
        while (i < text.length && /[0-9]/.test(text[i])) i += 1;
      }
      push("NUMBER", Number(text.slice(start, i)), start + 1, i - start);
      continue;
    }

    if (IDENT_START.test(ch)) {
      const start = i;
      while (i < text.length && IDENT_BODY.test(text[i])) i += 1;
      const raw = text.slice(start, i);
      const lower = raw.toLowerCase();
      if (KEYWORDS.has(lower)) {
        push(KEYWORDS.get(lower), raw, start + 1, raw.length);
      } else {
        push("IDENT", raw, start + 1, raw.length);
      }
      continue;
    }

    const op = OPERATORS.find((candidate) => text.startsWith(candidate, i));
    if (op) {
      push("OP", op, i + 1, op.length);
      i += op.length;
      continue;
    }

    throw new QueryError(`无法识别的字符「${ch}」`, i + 1, 1);
  }

  push("EOF", "", text.length + 1, 0);
  return tokens;
}
