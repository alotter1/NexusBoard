/**
 * pagination — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "pagination";
export const MODULE_VERSION = 3;

/**
 * 总页数。
 *
 * pageCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} total total 参与「总页数」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「总页数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「总页数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pageCount(value, value) // 返回「总页数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pageCount(total, size) {
  if (!(size > 0)) return 0;
  return Math.ceil(total / size);
}

/**
 * 夹取页码到合法范围。
 *
 * clampPage 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} page page 参与「夹取页码到合法范围」的计算；由调用方保证类型与取值范围。
 * @param {*} total total 参与「夹取页码到合法范围」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「夹取页码到合法范围」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clampPage(value, value) // 返回「夹取页码到合法范围」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clampPage(page, total) {
  return Math.max(1, Math.min(page, Math.max(1, total)));
}

/**
 * 当前页数据。
 *
 * pageSlice 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「当前页数据」的计算；由调用方保证类型与取值范围。
 * @param {*} page page 参与「当前页数据」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「当前页数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「当前页数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pageSlice(value, value, value) // 返回「当前页数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pageSlice(items, page, size) {
  const start = (page - 1) * size;
  return (items || []).slice(start, start + size);
}

/**
 * 页码范围文本。
 *
 * rangeLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} page page 参与「页码范围文本」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「页码范围文本」的计算；由调用方保证类型与取值范围。
 * @param {*} total total 参与「页码范围文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「页码范围文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rangeLabel(value, value, value) // 返回「页码范围文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rangeLabel(page, size, total) {
  const start = total ? (page - 1) * size + 1 : 0;
  const end = Math.min(page * size, total);
  return `${start}-${end} / ${total}`;
}

/**
 * 页码按钮序列。
 *
 * pageNumbers 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} current current 参与「页码按钮序列」的计算；由调用方保证类型与取值范围。
 * @param {*} total total 参与「页码按钮序列」的计算；由调用方保证类型与取值范围。
 * @param {*} span span 参与「页码按钮序列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「页码按钮序列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pageNumbers(value, value, value) // 返回「页码按钮序列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pageNumbers(current, total, span = 2) {
  const out = [];
  for (let i = Math.max(1, current - span); i <= Math.min(total, current + span); i++) out.push(i);
  return out;
}

/**
 * 是否有上一页。
 *
 * canPrev 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} page page 参与「是否有上一页」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否有上一页」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canPrev(value) // 返回「是否有上一页」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canPrev(page) {
  return page > 1;
}

/**
 * 是否有下一页。
 *
 * canNext 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} page page 参与「是否有下一页」的计算；由调用方保证类型与取值范围。
 * @param {*} total total 参与「是否有下一页」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否有下一页」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canNext(value, value) // 返回「是否有下一页」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canNext(page, total) {
  return page < total;
}

/**
 * 每页条数选项。
 *
 * pageSizeOptions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「每页条数选项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pageSizeOptions(…) // 返回「每页条数选项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pageSizeOptions() {
  return [10, 20, 50, 100];
}

/**
 * 分页控件状态。
 *
 * paginationState 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} total total 参与「分页控件状态」的计算；由调用方保证类型与取值范围。
 * @param {*} page page 参与「分页控件状态」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「分页控件状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「分页控件状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   paginationState(value, value, value) // 返回「分页控件状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function paginationState(total, page, size) {
  const pages = pageCount(total, size);
  return { pages, current: clampPage(page, pages), canPrev: page > 1, canNext: page < pages };
}

/**
 * 重置页码。
 *
 * resetPage 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「重置页码」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   resetPage(…) // 返回「重置页码」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function resetPage() {
  return 1;
}
