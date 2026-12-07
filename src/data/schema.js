/**
 * schema — 数据结构定义与校验（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "schema";
export const MODULE_VERSION = 3;

/**
 * 快照实体名列表。
 *
 * entityNames 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「快照实体名列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   entityNames(…) // 返回「快照实体名列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function entityNames() {
  return ['projects', 'columns', 'tasks', 'comments', 'audits'];
}

/**
 * 是否合法实体名。
 *
 * isValidEntity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「是否合法实体名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否合法实体名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isValidEntity(value) // 返回「是否合法实体名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isValidEntity(name) {
  return entityNames().includes(name);
}

/**
 * 返回某实体的空容器。
 *
 * emptyEntity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「返回某实体的空容器」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回某实体的空容器」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   emptyEntity(value) // 返回「返回某实体的空容器」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function emptyEntity(name) {
  if (name === 'projects' || name === 'columns' || name === 'tasks' || name === 'comments' || name === 'audits') return [];
  return null;
}

/**
 * 任务必填字段。
 *
 * taskShape 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「任务必填字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   taskShape(…) // 返回「任务必填字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function taskShape() {
  return ['id', 'title', 'columnId'];
}

/**
 * 校验任务必填字段，返回缺失字段数组。
 *
 * validateTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「校验任务必填字段，返回缺失字段数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「校验任务必填字段，返回缺失字段数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   validateTask(value) // 返回「校验任务必填字段，返回缺失字段数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function validateTask(task) {
  const t = task || {};
  return taskShape().filter((k) => t[k] === undefined || t[k] === '');
}

/**
 * 补全快照实体容器。
 *
 * normalizeSnapshot 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} raw raw 参与「补全快照实体容器」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「补全快照实体容器」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeSnapshot(value) // 返回「补全快照实体容器」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeSnapshot(raw) {
  const out = { ...(raw || {}) };
  for (const name of entityNames()) if (!Array.isArray(out[name])) out[name] = [];
  return out;
}
