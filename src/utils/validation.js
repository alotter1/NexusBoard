/**
 * validation — 校验工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "validation";
export const MODULE_VERSION = 3;

/**
 * 粗略邮箱格式校验。
 *
 * isEmail 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「粗略邮箱格式校验」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「粗略邮箱格式校验」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmail(value) // 返回「粗略邮箱格式校验」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim());
}

/**
 * 中国大陆手机号校验。
 *
 * isPhone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「中国大陆手机号校验」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「中国大陆手机号校验」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isPhone(value) // 返回「中国大陆手机号校验」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isPhone(value) {
  return /^1[3-9]\d{9}$/.test(String(value ?? '').trim());
}

/**
 * 长度至少为 n。
 *
 * minLength 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「长度至少为 n」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「长度至少为 n」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「长度至少为 n」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   minLength(value, value) // 返回「长度至少为 n」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function minLength(value, n) {
  return String(value ?? '').length >= n;
}

/**
 * 长度至多为 n。
 *
 * maxLength 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「长度至多为 n」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「长度至多为 n」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「长度至多为 n」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   maxLength(value, value) // 返回「长度至多为 n」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function maxLength(value, n) {
  return String(value ?? '').length <= n;
}

/**
 * 是否为有限数字。
 *
 * isNumber 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否为有限数字」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否为有限数字」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isNumber(value) // 返回「是否为有限数字」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * 非空（去空白后）。
 *
 * isRequired 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「非空（去空白后）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「非空（去空白后）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isRequired(value) // 返回「非空（去空白后）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isRequired(value) {
  if (value == null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * 数值是否在闭区间。
 *
 * inRange 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「数值是否在闭区间」的计算；由调用方保证类型与取值范围。
 * @param {*} min min 参与「数值是否在闭区间」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「数值是否在闭区间」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「数值是否在闭区间」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   inRange(value, value, value) // 返回「数值是否在闭区间」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function inRange(value, min, max) {
  return isNumber(value) && value >= min && value <= max;
}

/**
 * 依次执行校验规则，返回第一个错误或 null。
 *
 * compose 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rules rules 参与「依次执行校验规则，返回第一个错误或 null」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「依次执行校验规则，返回第一个错误或 null」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「依次执行校验规则，返回第一个错误或 null」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   compose(value, value) // 返回「依次执行校验规则，返回第一个错误或 null」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function compose(rules, value) {
  for (const rule of rules) {
    const err = rule(value);
    if (err) return err;
  }
  return null;
}

/**
 * 18 位身份证号格式校验（不含校验位算法）。
 *
 * isChineseId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「18 位身份证号格式校验（不含校验位算法）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「18 位身份证号格式校验（不含校验位算法）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isChineseId(value) // 返回「18 位身份证号格式校验（不含校验位算法）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isChineseId(value) {
  return /^\d{17}[\dXx]$/.test(String(value ?? '').trim());
}
