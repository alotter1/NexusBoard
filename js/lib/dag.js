/**
 * dag — 任务依赖图的纯函数实现
 *
 * 依赖语义沿用现有数据的 blockedBy：A.blockedBy 含 B，表示 B → A（B 先做）。
 * 提供拓扑排序、环检测、关键路径与最早开工时间，供甘特视图与健康检查复用。
 */

const weightOf = (task) => {
  const n = Number(task?.estimate);
  return Number.isFinite(n) && n > 0 ? n : 1;
};

/** 只保留图上真实存在的节点，避免旧数据里的悬空 id 干扰排序 */
export function buildGraph(tasks) {
  const list = (tasks || []).filter((t) => t && t.id);
  const byId = new Map(list.map((t) => [t.id, t]));
  const deps = new Map();      // id -> 前置 id 列表
  const children = new Map();  // id -> 后继 id 列表
  for (const task of list) {
    deps.set(task.id, (task.blockedBy || []).filter((id) => byId.has(id)));
    children.set(task.id, []);
  }
  for (const task of list) {
    for (const dep of deps.get(task.id)) children.get(dep).push(task.id);
  }
  return { list, byId, deps, children };
}

/**
 * Kahn 拓扑排序。
 * 返回 { order, cycle }：order 为可排序部分，cycle 为剩余（即成环）节点。
 */
export function topoSort(tasks) {
  const { list, deps, children } = buildGraph(tasks);
  const indegree = new Map();
  for (const task of list) indegree.set(task.id, deps.get(task.id).length);

  const queue = list.filter((t) => indegree.get(t.id) === 0).map((t) => t.id);
  const order = [];
  while (queue.length) {
    const id = queue.shift();
    order.push(id);
    for (const next of children.get(id)) {
      indegree.set(next, indegree.get(next) - 1);
      if (indegree.get(next) === 0) queue.push(next);
    }
  }
  const cycle = list.filter((t) => !order.includes(t.id)).map((t) => t.id);
  return { order, cycle };
}

/** 找出所有参与环的节点（供健康检查报告） */
export function findCycleNodes(tasks) {
  return topoSort(tasks).cycle;
}

/** 从某个节点出发能到达的全部后继（不含自身） */
export function descendants(tasks, id) {
  const { children } = buildGraph(tasks);
  const seen = new Set();
  const stack = [...(children.get(id) || [])];
  while (stack.length) {
    const cur = stack.pop();
    if (seen.has(cur)) continue;
    seen.add(cur);
    stack.push(...(children.get(cur) || []));
  }
  return [...seen];
}

/**
 * 关键路径：按预估工时找最长依赖链。
 * 返回 { ids, total, hours }；有环时只在可排序子图上计算。
 */
export function criticalPath(tasks) {
  const { byId } = buildGraph(tasks);
  const { order, cycle } = topoSort(tasks);
  const distance = new Map();
  const prev = new Map();
  const cyclic = new Set(cycle);

  for (const id of order) {
    const task = byId.get(id);
    if (!task) continue;
    const own = weightOf(task);
    let best = 0;
    let from = null;
    for (const dep of task.blockedBy || []) {
      if (cyclic.has(dep) || !distance.has(dep)) continue;
      if (distance.get(dep) > best) {
        best = distance.get(dep);
        from = dep;
      }
    }
    distance.set(id, best + own);
    prev.set(id, from);
  }

  let endId = null;
  let total = 0;
  for (const [id, value] of distance) {
    if (value > total) { total = value; endId = id; }
  }
  const ids = [];
  let cursor = endId;
  while (cursor) {
    ids.unshift(cursor);
    cursor = prev.get(cursor);
  }
  const hours = ids.reduce((sum, id) => sum + weightOf(byId.get(id)), 0);
  return { ids, total: hours, hours };
}

/**
 * 最早开工时间（按工时累计，单位小时）。
 * 返回 Map<id, {start, end, slack}>；环内节点给出 null。
 */
export function earliestSchedule(tasks) {
  const { byId } = buildGraph(tasks);
  const { order, cycle } = topoSort(tasks);
  const cyclic = new Set(cycle);
  const plan = new Map();

  for (const id of order) {
    const task = byId.get(id);
    if (!task) continue;
    let start = 0;
    for (const dep of task.blockedBy || []) {
      const depPlan = plan.get(dep);
      if (depPlan) start = Math.max(start, depPlan.end);
    }
    plan.set(id, { start, end: start + weightOf(task), slack: 0 });
  }

  const { ids } = criticalPath(tasks);
  const critical = new Map();
  let offset = 0;
  for (const id of ids) {
    const task = byId.get(id);
    if (!task) continue;
    critical.set(id, { start: offset, end: offset + weightOf(task) });
    offset += weightOf(task);
  }
  for (const [id, value] of critical) {
    const entry = plan.get(id);
    if (entry) entry.slack = Math.max(0, value.start - entry.start);
  }
  for (const id of cyclic) plan.set(id, null);
  return plan;
}
