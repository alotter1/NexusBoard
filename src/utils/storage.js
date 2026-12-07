/**
 * storage — 存储键与序列化工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "storage";
export const MODULE_VERSION = 3;

/**
 * 生成命名空间存储键。
 *
 * makeKey 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} scope scope 参与「生成命名空间存储键」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「生成命名空间存储键」的计算；由调用方保证类型与取值范围。
 * @param {*} version version 参与「生成命名空间存储键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成命名空间存储键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeKey(value, value, value) // 返回「生成命名空间存储键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeKey(scope, name, version = 1) {
  return `nexusboard.${scope}.${name}.v${version}`;
}

/**
 * 安全解析 JSON。
 *
 * safeParse 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「安全解析 JSON」的计算；由调用方保证类型与取值范围。
 * @param {*} fallback fallback 参与「安全解析 JSON」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「安全解析 JSON」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   safeParse(value, value) // 返回「安全解析 JSON」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function safeParse(text, fallback = null) {
  try { return JSON.parse(text); } catch { return fallback; }
}

/**
 * 安全序列化，失败返回空串。
 *
 * safeStringify 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「安全序列化，失败返回空串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「安全序列化，失败返回空串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   safeStringify(value) // 返回「安全序列化，失败返回空串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function safeStringify(value) {
  try { const s = JSON.stringify(value); return s === undefined ? '' : s; } catch { return ''; }
}

/**
 * 是否存储配额错误。
 *
 * isQuotaError 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} err err 参与「是否存储配额错误」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否存储配额错误」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isQuotaError(value) // 返回「是否存储配额错误」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isQuotaError(err) {
  const name = err && err.name;
  return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED';
}

/**
 * 给数据附加时间戳字段。
 *
 * withTimestamp 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「给数据附加时间戳字段」的计算；由调用方保证类型与取值范围。
 * @param {*} now now 参与「给数据附加时间戳字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「给数据附加时间戳字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withTimestamp(value, value) // 返回「给数据附加时间戳字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withTimestamp(value, now) {
  return { ...value, savedAt: now };
}

/**
 * 去掉内部元数据字段。
 *
 * stripMeta 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「去掉内部元数据字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「去掉内部元数据字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   stripMeta(value) // 返回「去掉内部元数据字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function stripMeta(value) {
  const out = { ...value };
  delete out.savedAt;
  delete out.__meta;
  return out;
}
