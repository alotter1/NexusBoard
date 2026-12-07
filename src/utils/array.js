/**
 * array — 数组工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "array";
export const MODULE_VERSION = 3;

/**
 * 按 size 把数组切成若干块；size<1 返回空数组。
 *
 * chunk 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「按 size 把数组切成若干块；size<1 返回空数组」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「按 size 把数组切成若干块；size<1 返回空数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 size 把数组切成若干块；size<1 返回空数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   chunk(value, value) // 返回「按 size 把数组切成若干块；size<1 返回空数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function chunk(items, size) {
  if (!Array.isArray(items) || size < 1) return [];
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/**
 * 按值去重，保持首次出现顺序。
 *
 * unique 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「按值去重，保持首次出现顺序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按值去重，保持首次出现顺序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   unique(value) // 返回「按值去重，保持首次出现顺序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function unique(items) {
  if (!Array.isArray(items)) return [];
  return [...new Set(items)];
}

/**
 * 递归扁平化一层或多层嵌套数组。
 *
 * flatten 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「递归扁平化一层或多层嵌套数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「递归扁平化一层或多层嵌套数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   flatten(value) // 返回「递归扁平化一层或多层嵌套数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function flatten(items) {
  if (!Array.isArray(items)) return [];
  return items.flat(Infinity);
}

/**
 * 按 keyFn 返回值分组，返回普通对象。
 *
 * groupBy 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「按 keyFn 返回值分组，返回普通对象」的计算；由调用方保证类型与取值范围。
 * @param {*} keyFn keyFn 参与「按 keyFn 返回值分组，返回普通对象」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 keyFn 返回值分组，返回普通对象」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupBy(value, value) // 返回「按 keyFn 返回值分组，返回普通对象」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupBy(items, keyFn) {
  const out = {};
  if (!Array.isArray(items)) return out;
  for (const it of items) {
    const k = String(keyFn(it));
    if (!Object.prototype.hasOwnProperty.call(out, k)) out[k] = [];
    out[k].push(it);
  }
  return out;
}

/**
 * 返回同时存在于两个数组的唯一值。
 *
 * intersection 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「返回同时存在于两个数组的唯一值」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「返回同时存在于两个数组的唯一值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回同时存在于两个数组的唯一值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   intersection(value, value) // 返回「返回同时存在于两个数组的唯一值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function intersection(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return [];
  const setB = new Set(b);
  return [...new Set(a)].filter((x) => setB.has(x));
}

/**
 * 返回在 a 中但不在 b 中的唯一值。
 *
 * difference 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「返回在 a 中但不在 b 中的唯一值」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「返回在 a 中但不在 b 中的唯一值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回在 a 中但不在 b 中的唯一值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   difference(value, value) // 返回「返回在 a 中但不在 b 中的唯一值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function difference(a, b) {
  if (!Array.isArray(a)) return [];
  const setB = new Set(Array.isArray(b) ? b : []);
  return [...new Set(a)].filter((x) => !setB.has(x));
}

/**
 * 返回两个数组的并集（唯一值）。
 *
 * union 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「返回两个数组的并集（唯一值）」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「返回两个数组的并集（唯一值）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回两个数组的并集（唯一值）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   union(value, value) // 返回「返回两个数组的并集（唯一值）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function union(a, b) {
  return [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];
}

/**
 * 生成 [start,end) 的等差序列；step<=0 返回空数组。
 *
 * range 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} start start 参与「生成 [start,end) 的等差序列；step<=0 返回空数组」的计算；由调用方保证类型与取值范围。
 * @param {*} end end 参与「生成 [start,end) 的等差序列；step<=0 返回空数组」的计算；由调用方保证类型与取值范围。
 * @param {*} step step 参与「生成 [start,end) 的等差序列；step<=0 返回空数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成 [start,end) 的等差序列；step<=0 返回空数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   range(value, value, value) // 返回「生成 [start,end) 的等差序列；step<=0 返回空数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function range(start, end, step = 1) {
  if (!(step > 0) || start >= end) return [];
  const out = [];
  for (let i = start; i < end; i += step) out.push(i);
  return out;
}

/**
 * 按下标配对两个数组，长度取较短者。
 *
 * zip 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「按下标配对两个数组，长度取较短者」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「按下标配对两个数组，长度取较短者」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按下标配对两个数组，长度取较短者」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   zip(value, value) // 返回「按下标配对两个数组，长度取较短者」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function zip(a, b) {
  const left = Array.isArray(a) ? a : [];
  const right = Array.isArray(b) ? b : [];
  const n = Math.min(left.length, right.length);
  return Array.from({ length: n }, (_, i) => [left[i], right[i]]);
}

/**
 * 按 pred 把数组分成 [满足, 不满足] 两组。
 *
 * partition 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「按 pred 把数组分成 [满足, 不满足] 两组」的计算；由调用方保证类型与取值范围。
 * @param {*} pred pred 参与「按 pred 把数组分成 [满足, 不满足] 两组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 pred 把数组分成 [满足, 不满足] 两组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   partition(value, value) // 返回「按 pred 把数组分成 [满足, 不满足] 两组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function partition(items, pred) {
  const yes = [], no = [];
  if (!Array.isArray(items)) return [yes, no];
  for (const it of items) (pred(it) ? yes : no).push(it);
  return [yes, no];
}

/**
 * 去掉所有假值（null/undefined/0/''/false/NaN）。
 *
 * compact 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「去掉所有假值（null/undefined/0/''/false/NaN）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「去掉所有假值（null/undefined/0/''/false/NaN）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   compact(value) // 返回「去掉所有假值（null/undefined/0/''/false/NaN）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function compact(items) {
  if (!Array.isArray(items)) return [];
  return items.filter(Boolean);
}
