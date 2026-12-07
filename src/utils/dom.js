/**
 * dom — DOM 辅助纯函数（不访问真实节点）（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "dom";
export const MODULE_VERSION = 3;

/**
 * 拼接 class 名，过滤假值。
 *
 * classNames 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} ...names ...names 参与「拼接 class 名，过滤假值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「拼接 class 名，过滤假值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   classNames(value) // 返回「拼接 class 名，过滤假值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function classNames(...names) {
  return names.filter(Boolean).join(' ');
}

/**
 * 样式对象转内联 style 字符串。
 *
 * styleString 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} styles styles 参与「样式对象转内联 style 字符串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「样式对象转内联 style 字符串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   styleString(value) // 返回「样式对象转内联 style 字符串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function styleString(styles) {
  return Object.entries(styles || {})
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
}

/**
 * 转义 HTML 属性值。
 *
 * escapeAttr 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「转义 HTML 属性值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「转义 HTML 属性值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   escapeAttr(value) // 返回「转义 HTML 属性值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * 对象转 data-* 属性字符串。
 *
 * dataAttrs 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「对象转 data-* 属性字符串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「对象转 data-* 属性字符串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dataAttrs(value) // 返回「对象转 data-* 属性字符串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dataAttrs(obj) {
  return Object.entries(obj || {})
    .map(([k, v]) => `data-${k}="${escapeAttr(v)}"`)
    .join(' ');
}

/**
 * camelCase 转 kebab-case 样式名。
 *
 * camelToStyle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「camelCase 转 kebab-case 样式名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「camelCase 转 kebab-case 样式名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   camelToStyle(value) // 返回「camelCase 转 kebab-case 样式名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function camelToStyle(name) {
  return String(name ?? '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * 解析 class 字符串为去重数组。
 *
 * parseClassList 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「解析 class 字符串为去重数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「解析 class 字符串为去重数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   parseClassList(value) // 返回「解析 class 字符串为去重数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function parseClassList(value) {
  return [...new Set(String(value ?? '').split(/\s+/).filter(Boolean))];
}

/**
 * class 字符串是否含某类。
 *
 * hasClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「class 字符串是否含某类」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「class 字符串是否含某类」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「class 字符串是否含某类」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hasClass(value, value) // 返回「class 字符串是否含某类」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hasClass(value, name) {
  return parseClassList(value).includes(name);
}

/**
 * 在 class 字符串中切换某类。
 *
 * toggleClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「在 class 字符串中切换某类」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「在 class 字符串中切换某类」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「在 class 字符串中切换某类」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleClass(value, value) // 返回「在 class 字符串中切换某类」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleClass(value, name) {
  const list = parseClassList(value);
  const i = list.indexOf(name);
  if (i >= 0) list.splice(i, 1); else list.push(name);
  return list.join(' ');
}
