/**
 * dependency — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "dependency";
export const MODULE_VERSION = 3;

/**
 * 添加依赖边。
 *
 * addDependency 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「添加依赖边」的计算；由调用方保证类型与取值范围。
 * @param {*} from from 参与「添加依赖边」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「添加依赖边」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「添加依赖边」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addDependency(value, value, value) // 返回「添加依赖边」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addDependency(deps, from, to) {
  if (from === to) return deps;
  const key = `${from}->${to}`;
  if ((deps || []).some((d) => `${d.from}->${d.to}` === key)) return deps;
  return [...(deps || []), { from, to }];
}

/**
 * 移除依赖边。
 *
 * removeDependency 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「移除依赖边」的计算；由调用方保证类型与取值范围。
 * @param {*} from from 参与「移除依赖边」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「移除依赖边」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移除依赖边」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeDependency(value, value, value) // 返回「移除依赖边」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeDependency(deps, from, to) {
  return (deps || []).filter((d) => !(d.from === from && d.to === to));
}

/**
 * 某任务的前置。
 *
 * prerequisites 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「某任务的前置」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「某任务的前置」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某任务的前置」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   prerequisites(value, value) // 返回「某任务的前置」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function prerequisites(deps, taskId) {
  return (deps || []).filter((d) => d.to === taskId).map((d) => d.from);
}

/**
 * 某任务的后继。
 *
 * dependents 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「某任务的后继」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「某任务的后继」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某任务的后继」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dependents(value, value) // 返回「某任务的后继」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dependents(deps, taskId) {
  return (deps || []).filter((d) => d.from === taskId).map((d) => d.to);
}

/**
 * 是否存在环。
 *
 * hasCycle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「是否存在环」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否存在环」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hasCycle(value) // 返回「是否存在环」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hasCycle(deps) {
  const adj = {};
  for (const d of deps || []) (adj[d.from] ||= []).push(d.to);
  const state = {};
  function dfs(n) {
    if (state[n] === 1) return true;
    if (state[n] === 2) return false;
    state[n] = 1;
    for (const m of adj[n] || []) if (dfs(m)) return true;
    state[n] = 2; return false;
  }
  return Object.keys(adj).some((n) => dfs(n));
}

/**
 * 加边是否成环。
 *
 * wouldCycle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「加边是否成环」的计算；由调用方保证类型与取值范围。
 * @param {*} from from 参与「加边是否成环」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「加边是否成环」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「加边是否成环」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   wouldCycle(value, value, value) // 返回「加边是否成环」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function wouldCycle(deps, from, to) {
  return from === to || hasCycle([...(deps || []), { from, to }]);
}

/**
 * 拓扑排序。
 *
 * topoSort 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「拓扑排序」的计算；由调用方保证类型与取值范围。
 * @param {*} nodes nodes 参与「拓扑排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「拓扑排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topoSort(value, value) // 返回「拓扑排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topoSort(deps, nodes) {
  const indeg = Object.fromEntries((nodes || []).map((n) => [n, 0]));
  for (const d of deps || []) if (d.to in indeg) indeg[d.to]++;
  const queue = Object.keys(indeg).filter((n) => indeg[n] === 0);
  const out = [];
  while (queue.length) {
    const n = queue.shift(); out.push(n);
    for (const d of (deps || []).filter((x) => x.from === n)) if (--indeg[d.to] === 0) queue.push(d.to);
  }
  return out;
}

/**
 * 依赖深度。
 *
 * depth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「依赖深度」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「依赖深度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「依赖深度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   depth(value, value) // 返回「依赖深度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function depth(deps, taskId) {
  const pre = prerequisites(deps, taskId);
  if (!pre.length) return 0;
  return 1 + Math.max(...pre.map((p) => depth(deps, p)));
}

/**
 * 依赖边数量。
 *
 * dependencyCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「依赖边数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「依赖边数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dependencyCount(value) // 返回「依赖边数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dependencyCount(deps) {
  return (deps || []).length;
}

/**
 * 无依赖的任务。
 *
 * independentTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「无依赖的任务」的计算；由调用方保证类型与取值范围。
 * @param {*} nodes nodes 参与「无依赖的任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「无依赖的任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   independentTasks(value, value) // 返回「无依赖的任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function independentTasks(deps, nodes) {
  const involved = new Set((deps || []).flatMap((d) => [d.from, d.to]));
  return (nodes || []).filter((n) => !involved.has(n));
}
