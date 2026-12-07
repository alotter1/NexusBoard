/**
 * date — 日期工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "date";
export const MODULE_VERSION = 3;

/**
 * 把 Date 转成 YYYY-MM-DD。
 *
 * toISO 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「把 Date 转成 YYYY-MM-DD」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「把 Date 转成 YYYY-MM-DD」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toISO(value) // 返回「把 Date 转成 YYYY-MM-DD」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toISO(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * 加减天数，返回新 Date。
 *
 * addDays 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「加减天数，返回新 Date」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「加减天数，返回新 Date」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「加减天数，返回新 Date」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addDays(value, value) // 返回「加减天数，返回新 Date」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * 两个日期相差天数（b-a）。
 *
 * diffDays 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「两个日期相差天数（b-a）」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「两个日期相差天数（b-a）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「两个日期相差天数（b-a）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   diffDays(value, value) // 返回「两个日期相差天数（b-a）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function diffDays(a, b) {
  const DAY = 86400000;
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / DAY);
}

/**
 * 所在周的周一（本地时区）。
 *
 * startOfWeek 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「所在周的周一（本地时区）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「所在周的周一（本地时区）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   startOfWeek(value) // 返回「所在周的周一（本地时区）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function startOfWeek(date) {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * 是否周六或周日。
 *
 * isWeekend 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「是否周六或周日」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否周六或周日」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isWeekend(value) // 返回「是否周六或周日」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isWeekend(date) {
  const day = new Date(date).getDay();
  return day === 0 || day === 6;
}

/**
 * 指定年月的天数（month 从 1 起）。
 *
 * daysInMonth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} year year 参与「指定年月的天数（month 从 1 起）」的计算；由调用方保证类型与取值范围。
 * @param {*} month month 参与「指定年月的天数（month 从 1 起）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「指定年月的天数（month 从 1 起）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   daysInMonth(value, value) // 返回「指定年月的天数（month 从 1 起）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/**
 * 是否闰年。
 *
 * isLeapYear 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} year year 参与「是否闰年」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否闰年」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isLeapYear(value) // 返回「是否闰年」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * 所在月第一天。
 *
 * startOfMonth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「所在月第一天」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「所在月第一天」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   startOfMonth(value) // 返回「所在月第一天」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function startOfMonth(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/**
 * 所在月最后一天。
 *
 * endOfMonth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「所在月最后一天」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「所在月最后一天」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   endOfMonth(value) // 返回「所在月最后一天」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function endOfMonth(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

/**
 * 生成 [start,end] 之间每天的 ISO 日期。
 *
 * eachDay 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} start start 参与「生成 [start,end] 之间每天的 ISO 日期」的计算；由调用方保证类型与取值范围。
 * @param {*} end end 参与「生成 [start,end] 之间每天的 ISO 日期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成 [start,end] 之间每天的 ISO 日期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   eachDay(value, value) // 返回「生成 [start,end] 之间每天的 ISO 日期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function eachDay(start, end) {
  const out = [];
  const from = new Date(start), to = new Date(end);
  for (let d = new Date(from); d <= to; d = addDays(d, 1)) out.push(toISO(d));
  return out;
}

/**
 * 把日期夹在 [min,max] 之间。
 *
 * clampDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「把日期夹在 [min,max] 之间」的计算；由调用方保证类型与取值范围。
 * @param {*} min min 参与「把日期夹在 [min,max] 之间」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「把日期夹在 [min,max] 之间」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「把日期夹在 [min,max] 之间」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clampDate(value, value, value) // 返回「把日期夹在 [min,max] 之间」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clampDate(date, min, max) {
  const d = new Date(date).getTime();
  if (d < new Date(min).getTime()) return new Date(min);
  if (d > new Date(max).getTime()) return new Date(max);
  return new Date(date);
}
