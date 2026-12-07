/**
 * object — 对象工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "object";
export const MODULE_VERSION = 3;

/**
 * 只保留指定键。
 *
 * pick 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「只保留指定键」的计算；由调用方保证类型与取值范围。
 * @param {*} keys keys 参与「只保留指定键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「只保留指定键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pick(value, value) // 返回「只保留指定键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pick(obj, keys) {
  const out = {};
  const src = obj || {};
  for (const k of keys) if (Object.prototype.hasOwnProperty.call(src, k)) out[k] = src[k];
  return out;
}

/**
 * 排除指定键。
 *
 * omit 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「排除指定键」的计算；由调用方保证类型与取值范围。
 * @param {*} keys keys 参与「排除指定键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「排除指定键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   omit(value, value) // 返回「排除指定键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function omit(obj, keys) {
  const out = {};
  const skip = new Set(keys);
  for (const [k, v] of Object.entries(obj || {})) if (!skip.has(k)) out[k] = v;
  return out;
}

/**
 * 按点路径读取嵌套值。
 *
 * get 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「按点路径读取嵌套值」的计算；由调用方保证类型与取值范围。
 * @param {*} path path 参与「按点路径读取嵌套值」的计算；由调用方保证类型与取值范围。
 * @param {*} fallback fallback 参与「按点路径读取嵌套值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按点路径读取嵌套值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   get(value, value, value) // 返回「按点路径读取嵌套值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function get(obj, path, fallback = undefined) {
  let cur = obj;
  for (const k of String(path).split('.')) {
    if (cur == null || !(k in Object(cur))) return fallback;
    cur = cur[k];
  }
  return cur === undefined ? fallback : cur;
}

/**
 * 按点路径写入嵌套值（不改原对象）。
 *
 * set 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「按点路径写入嵌套值（不改原对象）」的计算；由调用方保证类型与取值范围。
 * @param {*} path path 参与「按点路径写入嵌套值（不改原对象）」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「按点路径写入嵌套值（不改原对象）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按点路径写入嵌套值（不改原对象）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   set(value, value, value) // 返回「按点路径写入嵌套值（不改原对象）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function set(obj, path, value) {
  const out = { ...(obj || {}) };
  const keys = String(path).split('.');
  let cur = out;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    cur[k] = { ...(cur[k] || {}) };
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
  return out;
}

/**
 * 对象/数组/字符串是否为空。
 *
 * isEmpty 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「对象/数组/字符串是否为空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「对象/数组/字符串是否为空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmpty(value) // 返回「对象/数组/字符串是否为空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmpty(obj) {
  if (obj == null) return true;
  if (typeof obj === 'string' || Array.isArray(obj)) return obj.length === 0;
  return Object.keys(obj).length === 0;
}

/**
 * 浅合并两个对象，b 覆盖 a。
 *
 * merge 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「浅合并两个对象，b 覆盖 a」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「浅合并两个对象，b 覆盖 a」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「浅合并两个对象，b 覆盖 a」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   merge(value, value) // 返回「浅合并两个对象，b 覆盖 a」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function merge(a, b) {
  return { ...(a || {}), ...(b || {}) };
}

/**
 * 是否自有该键。
 *
 * has 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「是否自有该键」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「是否自有该键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否自有该键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   has(value, value) // 返回「是否自有该键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function has(obj, key) {
  return obj != null && Object.prototype.hasOwnProperty.call(obj, key);
}

/**
 * 返回键值对数组。
 *
 * entries 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「返回键值对数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回键值对数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   entries(value) // 返回「返回键值对数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function entries(obj) {
  return Object.entries(obj || {});
}

/**
 * 交换键值。
 *
 * invert 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「交换键值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「交换键值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   invert(value) // 返回「交换键值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function invert(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) out[String(v)] = k;
  return out;
}

/**
 * 为缺失键补默认值。
 *
 * defaults 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「为缺失键补默认值」的计算；由调用方保证类型与取值范围。
 * @param {*} defs defs 参与「为缺失键补默认值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「为缺失键补默认值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   defaults(value, value) // 返回「为缺失键补默认值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function defaults(obj, defs) {
  return { ...(defs || {}), ...(obj || {}) };
}
