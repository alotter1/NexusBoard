/**
 * formula — 公式字段引擎：表达式词法、解析、求值与依赖收集
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 把表达式切成 token 数组
 *
 * @param {*} expr expr 入参
 * @returns {*} token 数组
 */
export function tokenize(expr) {
  const out = [];
  const re = /\s*(\d+(?:\.\d+)?|[A-Za-z_][\w]*|[-+*/()%]|,)/g;
  let m;
  while ((m = re.exec(String(expr || '')))) {
    if (m[1]) out.push(m[1]);
  }
  return out;
}

/** token 是否为数字字面量
 *
 * @param {*} tok tok 入参
 * @returns {*} 布尔值
 */
export function isNumberToken(tok) {
  return /^\d+(\.\d+)?$/.test(tok);
}

/** 把中缀表达式转逆波兰式（Shunting-yard）
 *
 * @param {*} expr expr 入参
 * @returns {*} 逆波兰式数组
 */
export function toRpn(expr) {
  const tokens = tokenize(expr);
  const prec = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 };
  const out = [], ops = [];
  for (const t of tokens) {
    if (isNumberToken(t) || /^[A-Za-z_]/.test(t)) { out.push(t); continue; }
    if (t === '(') { ops.push(t); continue; }
    if (t === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') out.push(ops.pop());
      ops.pop(); continue;
    }
    while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) out.push(ops.pop());
    ops.push(t);
  }
  return out.concat(ops.reverse());
}

/** 二元运算
 *
 * @param {*} op op 入参
 * @param {*} a a 入参
 * @param {*} b b 入参
 * @returns {*} 数值
 */
export function applyOp(op, a, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? 0 : a / b;
    case '%': return b === 0 ? 0 : a % b;
    default: return 0;
  }
}

/** 求值逆波兰式
 *
 * @param {*} rpn rpn 入参
 * @param {*} vars vars 入参
 * @returns {*} 数值
 */
export function evalRpn(rpn, vars = {}) {
  const stack = [];
  for (const t of rpn) {
    if (isNumberToken(t)) { stack.push(Number(t)); continue; }
    if (/^[A-Za-z_]/.test(t)) { stack.push(Number(vars[t] ?? 0)); continue; }
    const b = stack.pop() ?? 0, a = stack.pop() ?? 0;
    stack.push(applyOp(t, a, b));
  }
  return stack[0] ?? 0;
}

/** 直接求值表达式
 *
 * @param {*} expr expr 入参
 * @param {*} vars vars 入参
 * @returns {*} 数值
 */
export function evaluate(expr, vars) {
  return evalRpn(toRpn(expr), vars);
}

/** 收集表达式中的变量名
 *
 * @param {*} expr expr 入参
 * @returns {*} 变量名数组
 */
export function collectVars(expr) {
  return [...new Set(tokenize(expr).filter((t) => /^[A-Za-z_]/.test(t)))];
}

/** 校验表达式括号配对
 *
 * @param {*} expr expr 入参
 * @returns {*} 布尔值
 * @example validateExpr('(1+2)') === true
 */
export function validateExpr(expr) {
  let depth = 0;
  for (const t of tokenize(expr)) {
    if (t === '(') depth++;
    if (t === ')') { depth--; if (depth < 0) return false; }
  }
  return depth === 0 && tokenize(expr).length > 0;
}

/** 格式化数值（去尾随零）
 *
 * @param {*} n n 入参
 * @param {*} digits digits 入参
 * @returns {*} 字符串
 */
export function formatNumber(n, digits = 2) {
  const s = Number(n).toFixed(digits);
  return s.replace(/\.?0+$/, '');
}

/** 聚合函数（sum/avg/min/max/count）
 *
 * @param {*} values values 入参
 * @param {*} fn fn 入参
 * @returns {*} 数值
 */
export function aggregate(values, fn) {
  const v = values || [];
  if (fn === 'sum') return v.reduce((a, b) => a + b, 0);
  if (fn === 'avg') return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  if (fn === 'min') return v.length ? Math.min(...v) : 0;
  if (fn === 'max') return v.length ? Math.max(...v) : 0;
  return v.length;
}

/** 读取任务字段（含自定义字段）
 *
 * @param {*} task task 入参
 * @param {*} field field 入参
 * @returns {*} 数值
 */
export function resolveField(task, field) {
  if (field?.startsWith('custom.')) return task?.customFields?.[field.slice(7)] ?? 0;
  return Number(task?.[field] ?? 0);
}

/** 对任务求值公式字段
 *
 * @param {*} task task 入参
 * @param {*} expr expr 入参
 * @returns {*} 字符串
 */
export function computeFormula(task, expr) {
  return formatNumber(evaluate(expr, { ...task, ...(task.customFields || {}) }));
}

/** 表达式是否依赖某字段
 *
 * @param {*} expr expr 入参
 * @param {*} field field 入参
 * @returns {*} 布尔值
 */
export function dependsOn(expr, field) {
  return collectVars(expr).includes(field);
}

/** 按依赖关系排序公式字段
 *
 * @param {*} formulas formulas 入参
 * @returns {*} 字段名数组
 */
export function topologicalOrder(formulas) {
  const out = [], visiting = new Set(), done = new Set();
  function visit(name) {
    if (done.has(name) || visiting.has(name)) return;
    visiting.add(name);
    const deps = collectVars(formulas[name] || '').filter((d) => name in formulas);
    for (const dep of deps) visit(dep);
    visiting.delete(name); done.add(name); out.push(name);
  }
  for (const name of Object.keys(formulas || {})) visit(name);
  return out;
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 去掉表达式里的行注释。
 *
 * stripComments 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「去掉表达式里的行注释」的计算。
 * @returns {*} 「去掉表达式里的行注释」的结果。
 * @example
 *   stripComments(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function stripComments(expr) {
  return String(expr || "").replace(/\/\/[^\n]*/g, "").trim();
}

/**
 * 统计表达式的 token 数。
 *
 * countTokens 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「统计表达式的 token 数」的计算。
 * @returns {*} 「统计表达式的 token 数」的结果。
 * @example
 *   countTokens(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function countTokens(expr) {
  return tokenize(expr).length;
}

/**
 * 括号是否配对。
 *
 * isBalanced 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「括号是否配对」的计算。
 * @returns {*} 「括号是否配对」的结果。
 * @example
 *   isBalanced(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function isBalanced(expr) {
  let d = 0; for (const t of tokenize(expr)) { if (t === "(") d += 1; else if (t === ")") d -= 1; if (d < 0) return false; } return d === 0;
}

/**
 * 括号嵌套最大深度。
 *
 * maxDepth 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「括号嵌套最大深度」的计算。
 * @returns {*} 「括号嵌套最大深度」的结果。
 * @example
 *   maxDepth(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function maxDepth(expr) {
  let d = 0, max = 0; for (const t of tokenize(expr)) { if (t === "(") { d += 1; max = Math.max(max, d); } else if (t === ")") d -= 1; } return max;
}

/**
 * 把变量替换成字面量。
 *
 * replaceVar 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「把变量替换成字面量」的计算。
 * @param {*} name name 参与「把变量替换成字面量」的计算。
 * @param {*} value value 参与「把变量替换成字面量」的计算。
 * @returns {*} 「把变量替换成字面量」的结果。
 * @example
 *   replaceVar(value, value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function replaceVar(expr, name, value) {
  return tokenize(expr).map((t) => t === name ? String(value) : t).join(" ");
}

/**
 * 提取表达式中的函数调用名。
 *
 * listFunctions 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「提取表达式中的函数调用名」的计算。
 * @returns {*} 「提取表达式中的函数调用名」的结果。
 * @example
 *   listFunctions(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function listFunctions(expr) {
  const t = tokenize(expr); return t.filter((x, i) => /^[A-Za-z_]/.test(x) && t[i + 1] === "(");
}

/**
 * 是否为纯常量表达式。
 *
 * isConstant 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「是否为纯常量表达式」的计算。
 * @returns {*} 「是否为纯常量表达式」的结果。
 * @example
 *   isConstant(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function isConstant(expr) {
  return tokenize(expr).length > 0 && tokenize(expr).every((t) => isNumberToken(t) || /^[-+*/()%,]$/.test(t));
}

/**
 * 归一化表达式签名（去空白）。
 *
 * exprSignature 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「归一化表达式签名（去空白）」的计算。
 * @returns {*} 「归一化表达式签名（去空白）」的结果。
 * @example
 *   exprSignature(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function exprSignature(expr) {
  return tokenize(expr).join("");
}

/**
 * 求值失败时返回 null。
 *
 * safeEvaluate 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「求值失败时返回 null」的计算。
 * @param {*} vars vars 参与「求值失败时返回 null」的计算。
 * @returns {*} 「求值失败时返回 null」的结果。
 * @example
 *   safeEvaluate(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function safeEvaluate(expr, vars) {
  try { return evaluate(expr, vars || {}); } catch { return null; }
}

/**
 * 表达式的变量与运算符摘要。
 *
 * describeExpr 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} expr expr 参与「表达式的变量与运算符摘要」的计算。
 * @returns {*} 「表达式的变量与运算符摘要」的结果。
 * @example
 *   describeExpr(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function describeExpr(expr) {
  const t = tokenize(expr); return { vars: collectVars(expr).length, ops: t.filter((x) => /^[-+*/%]$/.test(x)).length, tokens: t.length };
}
