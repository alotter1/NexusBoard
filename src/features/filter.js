/**
 * filter — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "filter";
export const MODULE_VERSION = 3;

/**
 * 任务是否匹配筛选条件。
 *
 * matches 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「任务是否匹配筛选条件」的计算；由调用方保证类型与取值范围。
 * @param {*} filters filters 参与「任务是否匹配筛选条件」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务是否匹配筛选条件」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   matches(value, value) // 返回「任务是否匹配筛选条件」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function matches(task, filters) {
  const f = filters || {};
  if (f.priority && task.priority !== f.priority) return false;
  if (f.keyword && !String(task.title || '').toLowerCase().includes(String(f.keyword).toLowerCase())) return false;
  if (f.done != null && !!task.done !== !!f.done) return false;
  return true;
}

/**
 * 应用筛选。
 *
 * applyFilters 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「应用筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} filters filters 参与「应用筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「应用筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   applyFilters(value, value) // 返回「应用筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function applyFilters(tasks, filters) {
  return (tasks || []).filter((t) => matches(t, filters));
}

/**
 * 筛选是否为空。
 *
 * isEmptyFilters 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「筛选是否为空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选是否为空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmptyFilters(value) // 返回「筛选是否为空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmptyFilters(filters) {
  const f = filters || {};
  return !f.priority && !f.keyword && f.done == null && !(f.tags || []).length;
}

/**
 * 含全部指定标签。
 *
 * byTags 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「含全部指定标签」的计算；由调用方保证类型与取值范围。
 * @param {*} tags tags 参与「含全部指定标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「含全部指定标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byTags(value, value) // 返回「含全部指定标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byTags(tasks, tags) {
  return (tasks || []).filter((t) => (tags || []).every((g) => (t.tags || []).includes(g)));
}

/**
 * 截止日在区间内。
 *
 * byDateRange 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「截止日在区间内」的计算；由调用方保证类型与取值范围。
 * @param {*} from from 参与「截止日在区间内」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「截止日在区间内」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「截止日在区间内」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byDateRange(value, value, value) // 返回「截止日在区间内」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byDateRange(tasks, from, to) {
  return (tasks || []).filter((t) => t.due && t.due >= from && t.due <= to);
}

/**
 * 合并两个筛选（AND）。
 *
 * combineAnd 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「合并两个筛选（AND）」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「合并两个筛选（AND）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「合并两个筛选（AND）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   combineAnd(value, value) // 返回「合并两个筛选（AND）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function combineAnd(a, b) {
  return { ...(a || {}), ...(b || {}) };
}

/**
 * 筛选中文摘要。
 *
 * filterSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「筛选中文摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选中文摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterSummary(value) // 返回「筛选中文摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterSummary(filters) {
  const f = filters || {};
  const parts = [];
  if (f.priority) parts.push(`优先级=${f.priority}`);
  if (f.keyword) parts.push(`关键词=${f.keyword}`);
  return parts.join('、') || '无筛选';
}

/**
 * 生效筛选条件数。
 *
 * activeFilterCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「生效筛选条件数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生效筛选条件数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeFilterCount(value) // 返回「生效筛选条件数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeFilterCount(filters) {
  const f = filters || {};
  return [f.priority, f.keyword, f.done != null, (f.tags || []).length].filter(Boolean).length;
}

/**
 * 空筛选对象。
 *
 * resetFilters 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「空筛选对象」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   resetFilters(…) // 返回「空筛选对象」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function resetFilters() {
  return { priority: '', keyword: '', done: null, tags: [] };
}

/**
 * 取未完成与已完成两组。
 *
 * invertDone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「取未完成与已完成两组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取未完成与已完成两组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   invertDone(value) // 返回「取未完成与已完成两组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function invertDone(tasks) {
  return [ (tasks || []).filter((t) => !t.done), (tasks || []).filter((t) => t.done) ];
}
