/**
 * query/evaluator — AST 求值与查询编译
 *
 * 纯函数：只依赖传入的 task 与 context，可直接在 node:test 里跑。
 * context = { columns, me, now, customFields }
 */
import { QueryError } from "./lexer.js";
import { parseQuery } from "./parser.js";

const DAY = 86400000;

function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function parseDateString(value) {
  if (!value) return NaN;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (!m) return NaN;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
}

/** 相对日期词 → 时间戳；无法识别返回 NaN */
export function resolveDateWord(word, now = Date.now()) {
  const base = startOfDay(now);
  switch (String(word).toLowerCase()) {
    case "today": return base;
    case "tomorrow": return base + DAY;
    case "yesterday": return base - DAY;
    case "overdue": return base;
    case "thisweek": {
      const d = new Date(base);
      const shift = (d.getDay() + 6) % 7; // 周一为一周起点
      return base - shift * DAY;
    }
    case "nextweek": {
      const d = new Date(base);
      const shift = (d.getDay() + 6) % 7;
      return base + (7 - shift) * DAY;
    }
    default: return NaN;
  }
}

export function taskStatus(task, columns = []) {
  if (task.archived) return "archived";
  if (task.completedAt) return "done";
  const col = columns.find((c) => c.id === task.columnId);
  const name = col?.name || "";
  if (/完成|done/i.test(name)) return "done";
  if (/待办|todo|backlog/i.test(name)) return "todo";
  return "doing";
}

function columnName(task, columns = []) {
  return columns.find((c) => c.id === task.columnId)?.name || "";
}

/** 取字段值并标注类型，比较时按类型走不同分支 */
export function readField(task, field, ctx = {}) {
  const columns = ctx.columns || [];
  switch (field) {
    case "tag":
    case "tags":
      return { value: Array.isArray(task.tags) ? task.tags : [], type: "array" };
    case "due":
      return { value: task.due || "", type: "date" };
    case "estimate":
      return { value: Number(task.estimate) || 0, type: "number" };
    case "column":
      return { value: columnName(task, columns), type: "string" };
    case "status":
      return { value: taskStatus(task, columns), type: "string" };
    case "done":
      return { value: !!task.completedAt || taskStatus(task, columns) === "done", type: "bool" };
    case "archived":
      return { value: !!task.archived, type: "bool" };
    case "subtasks": {
      const list = Array.isArray(task.subtasks) ? task.subtasks : [];
      const done = list.filter((s) => s.done).length;
      return { value: list.length ? Math.round((done / list.length) * 100) : 0, type: "number" };
    }
    case "field.*":
      return { value: "", type: "string" };
    default:
      if (field.startsWith("field.")) {
        const key = field.slice(6);
        const def = (ctx.customFields || []).find((f) => f.key === key);
        const raw = task.fields?.[key];
        if (def?.type === "number") return { value: Number(raw) || 0, type: "number" };
        if (def?.type === "checkbox") return { value: !!raw, type: "bool" };
        return { value: raw == null ? "" : String(raw), type: "string" };
      }
      return { value: task[field] == null ? "" : task[field], type: typeof task[field] === "number" ? "number" : "string" };
  }
}

function resolveValue(node, ctx = {}) {
  switch (node.kind) {
    case "date":
      return { value: resolveDateWord(node.value, ctx.now), type: "date" };
    case "number":
      return { value: node.value, type: "number" };
    case "bool":
      return { value: node.value, type: "bool" };
    case "me":
      return { value: ctx.me || "", type: "string" };
    case "list":
      return { value: node.items.map((item) => resolveValue(item, ctx)), type: "list" };
    default:
      return { value: node.value, type: "string" };
  }
}

function asTimestamp(fieldValue, fieldType) {
  if (fieldType === "date") {
    return typeof fieldValue === "number" ? fieldValue : parseDateString(fieldValue);
  }
  if (fieldType === "number") return Number(fieldValue);
  return NaN;
}

function equals(actual, expected) {
  if (Array.isArray(actual)) {
    return actual.some((item) => String(item).toLowerCase() === String(expected).toLowerCase());
  }
  if (typeof actual === "boolean" || typeof expected === "boolean") return !!actual === !!expected;
  if (typeof actual === "number" && typeof expected === "number") return actual === expected;
  return String(actual ?? "").toLowerCase() === String(expected ?? "").toLowerCase();
}

function contains(actual, expected) {
  const needle = String(expected ?? "").toLowerCase();
  if (Array.isArray(actual)) return actual.some((item) => String(item).toLowerCase().includes(needle));
  return String(actual ?? "").toLowerCase().includes(needle);
}

function compare(fieldValue, fieldType, node, ctx) {
  const op = node.op;
  const expected = resolveValue(node.value, ctx);

  if (op === "in" || op === "not in") {
    const list = expected.type === "list" ? expected.value : [expected];
    const hit = list.some((item) => {
      if (item.type === "date" && fieldType === "date") return parseDateString(fieldValue) === item.value;
      return equals(fieldValue, item.value);
    });
    return op === "in" ? hit : !hit;
  }

  if (op === "~" || op === "!~") {
    const hit = contains(fieldValue, expected.value);
    return op === "~" ? hit : !hit;
  }

  if (op === "=") return equals(fieldValue, expected.value);
  if (op === "!=") return !equals(fieldValue, expected.value);

  // 空日期不参与大小比较：否则 "" < "1764..." 会因为字符串比较而误命中
  if (fieldType === "date" && !fieldValue) return false;

  // 大小比较：日期按时间戳，数值按数字，其余按字符串
  const left = asTimestamp(fieldValue, fieldType);
  const right = asTimestamp(expected.value, expected.type);
  if (Number.isFinite(left) && Number.isFinite(right)) {
    if (op === ">") return left > right;
    if (op === ">=") return left >= right;
    if (op === "<") return left < right;
    if (op === "<=") return left <= right;
  }
  const a = String(fieldValue ?? "");
  const b = String(expected.value ?? "");
  if (op === ">") return a > b;
  if (op === ">=") return a >= b;
  if (op === "<") return a < b;
  if (op === "<=") return a <= b;
  return false;
}

/** 对单条任务求值；供自动化规则的条件复用 */
export function testCondition(node, task, ctx = {}) {
  if (!node) return true;
  if (node.type === "and") return testCondition(node.left, task, ctx) && testCondition(node.right, task, ctx);
  if (node.type === "or") return testCondition(node.left, task, ctx) || testCondition(node.right, task, ctx);
  if (node.type === "not") return !testCondition(node.expr, task, ctx);
  if (node.type === "cmp") {
    const { value, type } = readField(task, node.field, ctx);
    return compare(value, type, node, ctx);
  }
  return true;
}

/** 判断一段文本是否应交给 DSL：出现运算符、AND/OR/NOT 或 in 才算 */
export function looksLikeQuery(text) {
  const s = String(text || "");
  if (!s.trim()) return false;
  if (/[=!~<>]/.test(s)) return true;
  if (/(^|\s)(AND|OR|NOT)(\s|$)/i.test(s)) return true;
  if (/(^|\s)IN\s*\(/i.test(s)) return true;
  return false;
}

function plainPredicate(text) {
  const q = String(text || "").toLowerCase();
  return (task) => {
    const hay = [task.code, task.title, task.desc, task.assignee, (task.tags || []).join(" ")]
      .join(" ").toLowerCase();
    return hay.includes(q);
  };
}

/**
 * 编译查询：返回 { mode, test, error, ast }。
 * mode = "all" | "plain" | "dsl" | "error"
 * error 为 QueryError（含 position），界面据此定位到具体字符。
 */
/* 解析前的两道闸：长度与括号深度。
   递归下降解析器对「深嵌套」没有天然上限，`(((((((…)))))))` 这种输入会把调用栈
   打穿成 RangeError，报出来的话是 "Maximum call stack size exceeded"——对用户毫无意义，
   还会让整个筛选框失效。这里提前挡住，给出能看懂的提示。 */
export const MAX_QUERY_LENGTH = 2000;
export const MAX_QUERY_DEPTH = 32;

function guardShape(s) {
  if (s.length > MAX_QUERY_LENGTH) {
    throw new QueryError(`查询过长（${s.length} 字符，上限 ${MAX_QUERY_LENGTH}）`, MAX_QUERY_LENGTH + 1, 1);
  }
  let depth = 0;
  let max = 0;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === "(") {
      depth += 1;
      if (depth > max) max = depth;
      if (depth > MAX_QUERY_DEPTH) {
        throw new QueryError(`括号嵌套过深（上限 ${MAX_QUERY_DEPTH} 层）`, i + 1, 1);
      }
    } else if (ch === ")") {
      depth -= 1;
    }
  }
  return max;
}

export function compileQuery(text, ctx = {}) {
  const s = String(text || "").trim();
  if (!s) return { mode: "all", text: s, ast: null, error: null, test: () => true };

  if (!looksLikeQuery(s)) {
    return { mode: "plain", text: s, ast: null, error: null, test: plainPredicate(s) };
  }

  try {
    guardShape(s);
    const ast = parseQuery(s, { customFields: ctx.customFields || [] });
    return {
      mode: "dsl",
      text: s,
      ast,
      error: null,
      test: (task) => testCondition(ast, task, ctx),
    };
  } catch (err) {
    const error = err instanceof QueryError ? err : new QueryError(String(err.message || err), 1, 1);
    return {
      mode: "error",
      text: s,
      ast: null,
      error,
      // 语法错时仍用原文做一次普通检索，避免看板突然全空；错误提示同时显示
      test: plainPredicate(s),
    };
  }
}

/** 人类可读的错误文案，带字符位置 */
export function formatQueryError(error) {
  if (!error) return "";
  return `第 ${error.position} 个字符：${error.message}`;
}
