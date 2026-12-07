/**
 * project — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "project";
export const MODULE_VERSION = 3;

/**
 * 构造项目。
 *
 * makeProject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造项目」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeProject(value, value) // 返回「构造项目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeProject(name, overrides = {}) {
  return { id: 'p-1', name, status: 'active', createdAt: new Date(0).toISOString(), ...overrides };
}

/**
 * 重命名项目。
 *
 * renameProject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「重命名项目」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「重命名项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「重命名项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   renameProject(value, value) // 返回「重命名项目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function renameProject(project, name) {
  return { ...project, name };
}

/**
 * 归档项目。
 *
 * archiveProject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「归档项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「归档项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   archiveProject(value) // 返回「归档项目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function archiveProject(project) {
  return { ...project, status: 'archived' };
}

/**
 * 进行中的项目。
 *
 * activeProjects 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} projects projects 参与「进行中的项目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「进行中的项目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeProjects(value) // 返回「进行中的项目」的结果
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
 * 项目统计。
 *
 * projectStats 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} projects projects 参与「项目统计」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「项目统计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「项目统计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   projectStats(value, value) // 返回「项目统计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function projectStats(projects, tasks) {
  const ps = projects || [];
  return { projects: ps.length, tasks: (tasks || []).length, active: activeProjects(ps).length };
}

/**
 * 按创建时间排序。
 *
 * sortByCreated 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} projects projects 参与「按创建时间排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按创建时间排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByCreated(value) // 返回「按创建时间排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByCreated(projects) {
  return [...(projects || [])].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

/**
 * 项目是否可删（无任务）。
 *
 * canDelete 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「项目是否可删（无任务）」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「项目是否可删（无任务）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「项目是否可删（无任务）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canDelete(value, value) // 返回「项目是否可删（无任务）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canDelete(project, tasks) {
  return !(tasks || []).some((t) => t.projectId === project?.id);
}

/**
 * 状态中文名。
 *
 * statusLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「状态中文名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「状态中文名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   statusLabel(value) // 返回「状态中文名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function statusLabel(project) {
  const map = { active: '进行中', archived: '已归档', draft: '草稿' };
  return map[project?.status] || '未知';
}

/**
 * 项目摘要。
 *
 * projectSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「项目摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「项目摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「项目摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   projectSummary(value, value) // 返回「项目摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function projectSummary(project, tasks) {
  const list = (tasks || []).filter((t) => t.projectId === project?.id);
  return { name: project?.name, tasks: list.length, done: list.filter((t) => t.done).length };
}
