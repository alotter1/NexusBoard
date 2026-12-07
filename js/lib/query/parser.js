/**
 * query/parser — 递归下降解析器
 *
 * 语法（优先级从低到高）：
 *   query   := or
 *   or      := and (OR and)*
 *   and     := not (AND not)*
 *   not     := NOT not | primary
 *   primary := "(" query ")" | comparison
 *   comparison := field OP value | field [NOT] IN "(" value ("," value)* ")"
 *
 * 产出 AST，节点保留 position，便于把错误指回原文。
 */
import { tokenize, QueryError, DATE_WORDS } from "./lexer.js";

/** 内置字段；自定义字段用 field.<key> 访问 */
export const BUILTIN_FIELDS = [
  "code", "title", "desc", "priority", "assignee", "tag", "tags",
  "due", "estimate", "status", "column", "done", "archived", "subtasks",
];

const FIELD_HINT = "可用字段：priority、assignee、tag、due、estimate、title、desc、code、status、column、done、archived、field.<自定义字段>";

class Parser {
  constructor(tokens, options = {}) {
    this.tokens = tokens;
    this.pos = 0;
    this.customFields = options.customFields || [];
  }

  peek(offset = 0) {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  next() {
    const token = this.tokens[this.pos];
    if (token.type !== "EOF") this.pos += 1;
    return token;
  }

  expect(type, message) {
    const token = this.peek();
    if (token.type !== type) {
      throw new QueryError(message || `这里需要 ${type}，实际是「${token.value || "结尾"}」`, token.position, token.length || 1);
    }
    return this.next();
  }

  isField(name) {
    if (BUILTIN_FIELDS.includes(name)) return true;
    if (name.startsWith("field.")) {
      const key = name.slice(6);
      // 未声明自定义字段时也允许 field.xxx，运行期取不到值按空处理，
      // 避免「先写查询、后建字段」这种正常顺序被语法层挡住
      return key.length > 0;
    }
    return false;
  }

  parse() {
    const node = this.parseOr();
    const rest = this.peek();
    if (rest.type !== "EOF") {
      throw new QueryError(`多余的内容「${rest.value}」`, rest.position, rest.length || 1);
    }
    return node;
  }

  parseOr() {
    let left = this.parseAnd();
    while (this.peek().type === "OR") {
      const op = this.next();
      const right = this.parseAnd();
      left = { type: "or", left, right, position: op.position };
    }
    return left;
  }

  parseAnd() {
    let left = this.parseNot();
    while (this.peek().type === "AND") {
      const op = this.next();
      const right = this.parseNot();
      left = { type: "and", left, right, position: op.position };
    }
    return left;
  }

  parseNot() {
    if (this.peek().type === "NOT") {
      const token = this.next();
      return { type: "not", expr: this.parseNot(), position: token.position };
    }
    return this.parsePrimary();
  }

  parsePrimary() {
    const token = this.peek();
    if (token.type === "LPAREN") {
      this.next();
      const inner = this.parseOr();
      this.expect("RPAREN", "括号没有闭合，缺少「)」");
      return inner;
    }
    if (token.type !== "IDENT") {
      throw new QueryError(
        token.type === "EOF" ? "查询不完整，字段后面缺少条件" : `这里需要一个字段名，实际是「${token.value}」`,
        token.position,
        token.length || 1
      );
    }
    return this.parseComparison();
  }

  parseComparison() {
    const fieldToken = this.next();
    const field = fieldToken.value;
    if (!this.isField(field)) {
      throw new QueryError(`未知字段「${field}」。${FIELD_HINT}`, fieldToken.position, fieldToken.length);
    }

    let op = null;
    let opToken = this.peek();

    if (opToken.type === "OP") {
      op = this.next().value;
      return this.buildComparison(field, op, fieldToken, opToken);
    }

    if (opToken.type === "IN") {
      this.next();
      return this.buildListComparison(field, "in", fieldToken, opToken);
    }

    if (opToken.type === "NOT") {
      this.next();
      const inToken = this.peek();
      if (inToken.type !== "IN") {
        throw new QueryError("NOT 后面只能接 IN", inToken.position, inToken.length || 1);
      }
      this.next();
      return this.buildListComparison(field, "not in", fieldToken, inToken);
    }

    throw new QueryError(`字段「${field}」后面缺少运算符（=、!=、~、>、<、in）`, opToken.position, opToken.length || 1);
  }

  buildComparison(field, op, fieldToken, opToken) {
    const value = this.parseValue();
    return {
      type: "cmp",
      field,
      op,
      value,
      position: fieldToken.position,
      opPosition: opToken.position,
      length: (opToken.position + opToken.length) - fieldToken.position,
    };
  }

  buildListComparison(field, op, fieldToken, keywordToken) {
    this.expect("LPAREN", "IN 后面需要用括号包住取值，例如 tag in (bug, 紧急)");
    const items = [this.parseValue()];
    while (this.peek().type === "COMMA") {
      this.next();
      items.push(this.parseValue());
    }
    this.expect("RPAREN", "取值列表没有闭合，缺少「)」");
    return {
      type: "cmp",
      field,
      op,
      value: { kind: "list", items, position: keywordToken.position },
      position: fieldToken.position,
      length: 1,
    };
  }

  parseValue() {
    const token = this.peek();
    if (token.type === "STRING") {
      this.next();
      return { kind: "string", value: token.value, position: token.position };
    }
    if (token.type === "NUMBER") {
      this.next();
      return { kind: "number", value: token.value, position: token.position };
    }
    if (token.type === "IDENT") {
      this.next();
      const lower = token.value.toLowerCase();
      if (DATE_WORDS.has(lower)) return { kind: "date", value: lower, position: token.position };
      if (lower === "true" || lower === "false") return { kind: "bool", value: lower === "true", position: token.position };
      if (lower === "me" || token.value === "我") return { kind: "me", position: token.position };
      return { kind: "string", value: token.value, position: token.position };
    }
    if (token.type === "LPAREN") {
      // 允许 in 之外的位置写列表：assignee in 由上面处理，这里兜底给出可读错误
      throw new QueryError("列表只能出现在 IN 之后", token.position, token.length);
    }
    throw new QueryError(
      token.type === "EOF" ? "条件不完整，运算符后面缺取值" : `这里需要一个取值，实际是「${token.value}」`,
      token.position,
      token.length || 1
    );
  }
}

/** 解析查询串，返回 AST；失败抛 QueryError */
export function parseQuery(input, options = {}) {
  const tokens = tokenize(input);
  return new Parser(tokens, options).parse();
}

/** 把 AST 还原成便于阅读的括号表达式，用于错误提示与测试断言 */
export function stringify(node) {
  if (!node) return "";
  if (node.type === "and") return `(${stringify(node.left)} AND ${stringify(node.right)})`;
  if (node.type === "or") return `(${stringify(node.left)} OR ${stringify(node.right)})`;
  if (node.type === "not") return `NOT ${stringify(node.expr)}`;
  if (node.type === "cmp") {
    const value = node.value.kind === "list"
      ? `(${node.value.items.map((item) => item.value).join(", ")})`
      : String(node.value.value ?? node.value.kind);
    return `${node.field} ${node.op} ${value}`;
  }
  return "";
}
