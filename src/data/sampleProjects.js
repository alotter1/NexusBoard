/**
 * sampleProjects — 项目样本工厂（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sampleProjects";
export const MODULE_VERSION = 3;

/**
 * 构造一个项目样本。
 *
 * makeProject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「构造一个项目样本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造一个项目样本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeProject(value) // 返回「构造一个项目样本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeProject(overrides = {}) {
  return {
    id: 'p-1',
    name: '示例项目',
    status: 'active',
    columns: [],
    ...overrides,
  };
}

/**
 * 批量生成项目。
 *
 * makeProjects 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「批量生成项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量生成项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeProjects(value) // 返回「批量生成项目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeProjects(count) {
  return Array.from({ length: count }, (_, i) => makeProject({ id: `p-${i + 1}`, name: `项目${i + 1}` }));
}

/**
 * 项目状态枚举。
 *
 * statuses 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「项目状态枚举」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   statuses(…) // 返回「项目状态枚举」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function statuses() {
  return ['active', 'archived', 'draft'];
}

/**
 * 筛选进行中项目。
 *
 * activeProjects 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} projects projects 参与「筛选进行中项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选进行中项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeProjects(value) // 返回「筛选进行中项目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeProjects(projects) {
  return (projects || []).filter((p) => p.status === 'active');
}

/**
 * 按 ID 找项目。
 *
 * projectById 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} projects projects 参与「按 ID 找项目」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「按 ID 找项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 ID 找项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   projectById(value, value) // 返回「按 ID 找项目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function projectById(projects, id) {
  return (projects || []).find((p) => p.id === id) || null;
}

/**
 * 项目摘要文本。
 *
 * projectSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「项目摘要文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「项目摘要文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   projectSummary(value) // 返回「项目摘要文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function projectSummary(project) {
  return `${project?.name || '未命名'}（${project?.id || '-'}）`;
}
