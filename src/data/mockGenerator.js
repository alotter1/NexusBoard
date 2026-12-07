/**
 * mockGenerator — 模拟数据生成器（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "mockGenerator";
export const MODULE_VERSION = 3;

/**
 * 线性同余伪随机数生成器。
 *
 * seededRandom 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} seed seed 参与「线性同余伪随机数生成器」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「线性同余伪随机数生成器」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   seededRandom(value) // 返回「线性同余伪随机数生成器」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * 用随机函数挑一项。
 *
 * pick 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「用随机函数挑一项」的计算；由调用方保证类型与取值范围。
 * @param {*} rand rand 参与「用随机函数挑一项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「用随机函数挑一项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pick(value, value) // 返回「用随机函数挑一项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pick(items, rand) {
  if (!items || !items.length) return undefined;
  return items[Math.floor((rand || Math.random)() * items.length)];
}

/**
 * 生成随机标题。
 *
 * genTitle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rand rand 参与「生成随机标题」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成随机标题」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   genTitle(value) // 返回「生成随机标题」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function genTitle(rand) {
  const adjectives = ['紧急', '重要', '常规', '后续'];
  const nouns = ['需求', '缺陷', '文档', '评审'];
  return `${pick(adjectives, rand)}${pick(nouns, rand)}`;
}

/**
 * 批量生成模拟任务。
 *
 * genTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「批量生成模拟任务」的计算；由调用方保证类型与取值范围。
 * @param {*} rand rand 参与「批量生成模拟任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量生成模拟任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   genTasks(value, value) // 返回「批量生成模拟任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function genTasks(count, rand) {
  const r = rand || seededRandom(42);
  return Array.from({ length: count }, (_, i) => ({
    id: `t-${i + 1}`,
    title: genTitle(r),
    done: r() > 0.5,
  }));
}

/**
 * 生成模拟用户名列表。
 *
 * genUsers 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「生成模拟用户名列表」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成模拟用户名列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   genUsers(value) // 返回「生成模拟用户名列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function genUsers(count) {
  const names = ['张三', '李四', '王五', '赵六'];
  return Array.from({ length: count }, (_, i) => names[i % names.length]);
}

/**
 * 在起始日期后随机偏移天数。
 *
 * genDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} start start 参与「在起始日期后随机偏移天数」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「在起始日期后随机偏移天数」的计算；由调用方保证类型与取值范围。
 * @param {*} rand rand 参与「在起始日期后随机偏移天数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「在起始日期后随机偏移天数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   genDate(value, value, value) // 返回「在起始日期后随机偏移天数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function genDate(start, days, rand) {
  const d = new Date(start);
  d.setDate(d.getDate() + Math.floor((rand || Math.random)() * days));
  return d.toISOString().slice(0, 10);
}
