/**
 * validators — 校验规则引擎：可组合规则、必填、范围与自定义
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 必填规则
 *
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function required(msg = '必填') {
  return (v) => (v == null || v === '' ? (msg || '必填') : null);
}

/** 最小长度规则
 *
 * @param {*} n n 入参
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function minLength(n, msg) {
  return (v) => String(v ?? '').length < n ? (msg || `至少${n}字`) : null;
}

/** 最大长度规则
 *
 * @param {*} n n 入参
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function maxLength(n, msg) {
  return (v) => String(v ?? '').length > n ? (msg || `最多${n}字`) : null;
}

/** 数值范围规则
 *
 * @param {*} min min 入参
 * @param {*} max max 入参
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function range(min, max, msg) {
  return (v) => (v < min || v > max ? (msg || `需在${min}~${max}之间`) : null);
}

/** 正则规则
 *
 * @param {*} re re 入参
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function pattern(re, msg) {
  return (v) => re.test(String(v ?? '')) ? null : (msg || '格式不符');
}

/** 邮箱规则
 *
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function email(msg) {
  return (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v ?? '')) ? null : (msg || '邮箱格式不符');
}

/** 枚举规则
 *
 * @param {*} values values 入参
 * @param {*} msg msg 入参
 * @returns {*} 错误或 null
 */
export function oneOf(values, msg) {
  return (v) => values.includes(v) ? null : (msg || '不在允许范围');
}

/** 组合多条规则（短路）
 *
 * @param {*} rules rules 入参
 * @returns {*} 错误或 null
 */
export function compose(rules) {
  return (v) => { for (const r of rules || []) { const e = r(v); if (e) return e; } return null; };
}

/** 条件规则
 *
 * @param {*} pred pred 入参
 * @param {*} rule rule 入参
 * @returns {*} 错误或 null
 */
export function when(pred, rule) {
  return (v, ctx) => pred(v, ctx) ? rule(v) : null;
}

/** 校验一个值，返回全部错误
 *
 * @param {*} value value 入参
 * @param {*} rules rules 入参
 * @returns {*} 错误数组
 */
export function validate(value, rules) {
  return (rules || []).map((r) => r(value)).filter(Boolean);
}

/** 校验对象，返回字段错误表
 *
 * @param {*} obj obj 入参
 * @param {*} schema schema 入参
 * @returns {*} 错误表
 */
export function validateObject(obj, schema) {
  const out = {};
  for (const [k, rules] of Object.entries(schema || {})) {
    const errs = validate(obj?.[k], rules);
    if (errs.length) out[k] = errs;
  }
  return out;
}

/** 对象是否通过校验
 *
 * @param {*} obj obj 入参
 * @param {*} schema schema 入参
 * @returns {*} 布尔值
 */
export function isValid(obj, schema) {
  return Object.keys(validateObject(obj, schema)).length === 0;
}

/** 字段中文名
 *
 * @param {*} key key 入参
 * @param {*} labels labels 入参
 * @returns {*} 字符串
 */
export function fieldLabel(key, labels) {
  return labels?.[key] || key;
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 把布尔谓词变成可空。
 *
 * optional 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} predicate predicate 参与「把布尔谓词变成可空」的计算。
 * @returns {*} 「把布尔谓词变成可空」的结果。
 * @example
 *   optional(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function optional(predicate) {
  return (v) => v == null || v === "" || predicate(v);
}

/**
 * 去首尾空白。
 *
 * trimmed 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} s s 参与「去首尾空白」的计算。
 * @returns {*} 「去首尾空白」的结果。
 * @example
 *   trimmed(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function trimmed(s) {
  return String(s ?? "").trim();
}

/**
 * 是否为整数。
 *
 * integer 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} v v 参与「是否为整数」的计算。
 * @returns {*} 「是否为整数」的结果。
 * @example
 *   integer(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function integer(v) {
  return Number.isInteger(Number(v)) && String(v).trim() !== "";
}

/**
 * 是否为正数。
 *
 * positive 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} v v 参与「是否为正数」的计算。
 * @returns {*} 「是否为正数」的结果。
 * @example
 *   positive(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function positive(v) {
  return Number(v) > 0;
}

/**
 * 是否非空。
 *
 * nonEmpty 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} v v 参与「是否非空」的计算。
 * @returns {*} 「是否非空」的结果。
 * @example
 *   nonEmpty(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function nonEmpty(v) {
  return String(v ?? "").trim().length > 0;
}

/**
 * 是否为 http(s) URL。
 *
 * url 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} v v 参与「是否为 http(s) URL」的计算。
 * @returns {*} 「是否为 http(s) URL」的结果。
 * @example
 *   url(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function url(v) {
  return /^https?:\/\//.test(String(v ?? ""));
}

/**
 * 是否为 YYYY-MM-DD。
 *
 * dateString 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} v v 参与「是否为 YYYY-MM-DD」的计算。
 * @returns {*} 「是否为 YYYY-MM-DD」的结果。
 * @example
 *   dateString(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function dateString(v) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(v ?? ""));
}

/**
 * 长度是否在区间内。
 *
 * lengthBetween 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} v v 参与「长度是否在区间内」的计算。
 * @param {*} min min 参与「长度是否在区间内」的计算。
 * @param {*} max max 参与「长度是否在区间内」的计算。
 * @returns {*} 「长度是否在区间内」的结果。
 * @example
 *   lengthBetween(value, value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function lengthBetween(v, min, max) {
  const n = String(v ?? "").length; return n >= min && n <= max;
}

/**
 * 全部谓词通过。
 *
 * allOf 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} predicates predicates 参与「全部谓词通过」的计算。
 * @returns {*} 「全部谓词通过」的结果。
 * @example
 *   allOf(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function allOf(predicates) {
  return (v) => (predicates || []).every((p) => p(v));
}

/**
 * 任一谓词通过。
 *
 * anyOf 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} predicates predicates 参与「任一谓词通过」的计算。
 * @returns {*} 「任一谓词通过」的结果。
 * @example
 *   anyOf(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function anyOf(predicates) {
  return (v) => (predicates || []).some((p) => p(v));
}
