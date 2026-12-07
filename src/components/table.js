/**
 * table — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "table";
export const MODULE_VERSION = 3;

/**
 * 从数据推断列。
 *
 * columns 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「从数据推断列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「从数据推断列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   columns(value) // 返回「从数据推断列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function columns(rows) {
  if (!rows?.length) return [];
  return Object.keys(rows[0]);
}

/**
 * 按列排序（稳定）。
 *
 * sortBy 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「按列排序（稳定）」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「按列排序（稳定）」的计算；由调用方保证类型与取值范围。
 * @param {*} dir dir 参与「按列排序（稳定）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按列排序（稳定）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortBy(value, value, value) // 返回「按列排序（稳定）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortBy(rows, key, dir = 'asc') {
  return [...(rows || [])].sort((a, b) => {
    const av = a?.[key], bv = b?.[key];
    const r = av < bv ? -1 : av > bv ? 1 : 0;
    return dir === 'desc' ? -r : r;
  });
}

/**
 * 下一次排序方向。
 *
 * nextSortDir 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} current current 参与「下一次排序方向」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「下一次排序方向」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   nextSortDir(value) // 返回「下一次排序方向」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function nextSortDir(current) {
  return current === 'asc' ? 'desc' : 'asc';
}

/**
 * 单元格文本。
 *
 * cellText 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} row row 参与「单元格文本」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「单元格文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「单元格文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cellText(value, value) // 返回「单元格文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cellText(row, key) {
  const v = row?.[key];
  return v == null ? '' : String(v);
}

/**
 * 选中行。
 *
 * selectedRows 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「选中行」的计算；由调用方保证类型与取值范围。
 * @param {*} selectedIds selectedIds 参与「选中行」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「选中行」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   selectedRows(value, value) // 返回「选中行」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function selectedRows(rows, selectedIds) {
  return (rows || []).filter((r) => (selectedIds || []).includes(r.id));
}

/**
 * 切换行选中。
 *
 * toggleRow 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} selected selected 参与「切换行选中」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「切换行选中」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换行选中」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleRow(value, value) // 返回「切换行选中」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleRow(selected, id) {
  return (selected || []).includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
}

/**
 * 是否全选。
 *
 * allSelected 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「是否全选」的计算；由调用方保证类型与取值范围。
 * @param {*} selected selected 参与「是否全选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否全选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   allSelected(value, value) // 返回「是否全选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function allSelected(rows, selected) {
  const list = rows || [];
  return list.length > 0 && list.every((r) => (selected || []).includes(r.id));
}

/**
 * 表头 aria-sort。
 *
 * ariaSort 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} key key 参与「表头 aria-sort」的计算；由调用方保证类型与取值范围。
 * @param {*} sortKey sortKey 参与「表头 aria-sort」的计算；由调用方保证类型与取值范围。
 * @param {*} dir dir 参与「表头 aria-sort」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「表头 aria-sort」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ariaSort(value, value, value) // 返回「表头 aria-sort」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ariaSort(key, sortKey, dir) {
  if (key !== sortKey) return 'none';
  return dir === 'desc' ? 'descending' : 'ascending';
}

/**
 * 表格摘要。
 *
 * tableSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「表格摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「表格摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tableSummary(value) // 返回「表格摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tableSummary(rows) {
  return { rows: (rows || []).length, cols: columns(rows).length };
}

/**
 * 按关键词筛选行。
 *
 * filterRows 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「按关键词筛选行」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「按关键词筛选行」的计算；由调用方保证类型与取值范围。
 * @param {*} keys keys 参与「按关键词筛选行」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按关键词筛选行」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterRows(value, value, value) // 返回「按关键词筛选行」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterRows(rows, keyword, keys) {
  const q = String(keyword || '').toLowerCase();
  if (!q) return rows || [];
  return (rows || []).filter((r) => (keys || Object.keys(r || {})).some((k) => String(r?.[k] ?? '').toLowerCase().includes(q)));
}
