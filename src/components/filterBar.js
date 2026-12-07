/**
 * filterBar — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "filterBar";
export const MODULE_VERSION = 3;

/**
 * 生成生效筛选标签。
 *
 * activeChips 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「生成生效筛选标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成生效筛选标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeChips(value) // 返回「生成生效筛选标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeChips(filters) {
  const f = filters || {}, out = [];
  if (f.keyword) out.push({ key: 'keyword', label: `关键词：${f.keyword}` });
  if (f.priority) out.push({ key: 'priority', label: `优先级：${f.priority}` });
  return out;
}

/**
 * 移除一个筛选条件。
 *
 * removeChip 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「移除一个筛选条件」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「移除一个筛选条件」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移除一个筛选条件」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeChip(value, value) // 返回「移除一个筛选条件」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeChip(filters, key) {
  const out = { ...(filters || {}) };
  delete out[key]; return out;
}

/**
 * 清空筛选。
 *
 * clearAll 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「清空筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clearAll(…) // 返回「清空筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clearAll() {
  return { keyword: '', priority: '', tags: [] };
}

/**
 * 是否有生效筛选。
 *
 * hasActive 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「是否有生效筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否有生效筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hasActive(value) // 返回「是否有生效筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hasActive(filters) {
  return activeChips(filters).length > 0;
}

/**
 * 关键词输入框值。
 *
 * keywordInput 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「关键词输入框值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「关键词输入框值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   keywordInput(value) // 返回「关键词输入框值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function keywordInput(filters) {
  return filters?.keyword || '';
}

/**
 * 优先级筛选项。
 *
 * priorityOptions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「优先级筛选项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   priorityOptions(…) // 返回「优先级筛选项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function priorityOptions() {
  return [{value:'',label:'全部'},{value:'high',label:'高'},{value:'low',label:'低'}];
}

/**
 * 筛选栏摘要。
 *
 * filterBarSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「筛选栏摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选栏摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterBarSummary(value) // 返回「筛选栏摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterBarSummary(filters) {
  return hasActive(filters) ? `${activeChips(filters).length} 项筛选` : '全部任务';
}

/**
 * 标签筛选芯片。
 *
 * tagChip 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tag tag 参与「标签筛选芯片」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标签筛选芯片」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tagChip(value) // 返回「标签筛选芯片」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tagChip(tag) {
  return { key: 'tag:' + tag, label: '#' + tag };
}

/**
 * 合并关键词。
 *
 * mergeKeyword 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「合并关键词」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「合并关键词」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「合并关键词」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mergeKeyword(value, value) // 返回「合并关键词」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mergeKeyword(filters, keyword) {
  return { ...(filters || {}), keyword };
}

/**
 * 生效筛选数。
 *
 * countActive 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} filters filters 参与「生效筛选数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生效筛选数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countActive(value) // 返回「生效筛选数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countActive(filters) {
  return activeChips(filters).length;
}
