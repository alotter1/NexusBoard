/**
 * capacity — 资源容量规划：人天估算、负载与利用率
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 构造资源
 *
 * @param {*} id id 入参
 * @param {*} hoursPerDay hoursPerDay 入参
 * @returns {*} 资源对象
 */
export function makeResource(id, hoursPerDay = 8) {
  return { id, hoursPerDay };
}

/** 工作日数（排除周末）
 *
 * @param {*} start start 入参
 * @param {*} end end 入参
 * @returns {*} 天数
 */
export function workDays(start, end) {
  let n = 0;
  for (let d = new Date(start); d <= new Date(end); d.setDate(d.getDate() + 1)) {
    const w = d.getDay(); if (w !== 0 && w !== 6) n++;
  }
  return n;
}

/** 工时转人天
 *
 * @param {*} hours hours 入参
 * @param {*} hoursPerDay hoursPerDay 入参
 * @returns {*} 人天
 */
export function personDays(hours, hoursPerDay = 8) {
  return hoursPerDay > 0 ? hours / hoursPerDay : 0;
}

/** 资源可用工时
 *
 * @param {*} resource resource 入参
 * @param {*} days days 入参
 * @returns {*} 工时
 */
export function availableHours(resource, days) {
  return (resource?.hoursPerDay || 8) * days;
}

/** 资源已分配工时
 *
 * @param {*} tasks tasks 入参
 * @param {*} resourceId resourceId 入参
 * @returns {*} 工时
 */
export function loadHours(tasks, resourceId) {
  return (tasks || []).filter((t) => t.assignee === resourceId).reduce((a, t) => a + (t.hours || 0), 0);
}

/** 利用率
 *
 * @param {*} load load 入参
 * @param {*} capacity capacity 入参
 * @returns {*} 比值
 */
export function utilization(load, capacity) {
  return capacity > 0 ? load / capacity : 0;
}

/** 是否超配
 *
 * @param {*} load load 入参
 * @param {*} capacity capacity 入参
 * @param {*} threshold threshold 入参
 * @returns {*} 布尔值
 */
export function isOverAllocated(load, capacity, threshold = 1) {
  return utilization(load, capacity) > threshold;
}

/** 剩余工时
 *
 * @param {*} load load 入参
 * @param {*} capacity capacity 入参
 * @returns {*} 工时
 */
export function freeHours(load, capacity) {
  return Math.max(0, capacity - load);
}

/** 团队总容量
 *
 * @param {*} resources resources 入参
 * @param {*} days days 入参
 * @returns {*} 工时
 */
export function teamCapacity(resources, days) {
  return (resources || []).reduce((a, r) => a + availableHours(r, days), 0);
}

/** 缺口工时
 *
 * @param {*} demand demand 入参
 * @param {*} team team 入参
 * @returns {*} 工时
 */
export function shortfall(demand, team) {
  return Math.max(0, demand - team);
}

/** 按顺序分配任务直至上限
 *
 * @param {*} tasks tasks 入参
 * @param {*} resourceId resourceId 入参
 * @param {*} maxHours maxHours 入参
 * @returns {*} 任务数组
 */
export function allocate(tasks, resourceId, maxHours) {
  let used = 0;
  return (tasks || []).map((t) => {
    const h = t.hours || 0;
    if (!t.assignee && used + h <= maxHours) { used += h; return { ...t, assignee: resourceId }; }
    return t;
  });
}

/** 把超载任务转给另一资源
 *
 * @param {*} tasks tasks 入参
 * @param {*} from from 入参
 * @param {*} to to 入参
 * @returns {*} 任务数组
 */
export function rebalance(tasks, from, to) {
  return (tasks || []).map((t) => t.assignee === from ? { ...t, assignee: to } : t);
}

/** 容量摘要
 *
 * @param {*} tasks tasks 入参
 * @param {*} resources resources 入参
 * @param {*} days days 入参
 * @returns {*} 摘要对象
 */
export function capacitySummary(tasks, resources, days) {
  const team = teamCapacity(resources, days);
  const load = (tasks || []).reduce((a, t) => a + (t.hours || 0), 0);
  return { team, load, utilization: utilization(load, team), shortfall: shortfall(load, team) };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 资源数量。
 *
 * teamSize 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「资源数量」的计算。
 * @returns {*} 「资源数量」的结果。
 * @example
 *   teamSize(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function teamSize(resources) {
  return (resources || []).length;
}

/**
 * 总负荷小时。
 *
 * totalLoad 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「总负荷小时」的计算。
 * @returns {*} 「总负荷小时」的结果。
 * @example
 *   totalLoad(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function totalLoad(resources) {
  return (resources || []).reduce((a, r) => a + (r.loadHours ?? 0), 0);
}

/**
 * 负荷最重的资源。
 *
 * busiest 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「负荷最重的资源」的计算。
 * @returns {*} 「负荷最重的资源」的结果。
 * @example
 *   busiest(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function busiest(resources) {
  return (resources || []).reduce((a, r) => !a || (r.loadHours ?? 0) > (a.loadHours ?? 0) ? r : a, null);
}

/**
 * 负荷最轻的资源。
 *
 * leastBusy 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「负荷最轻的资源」的计算。
 * @returns {*} 「负荷最轻的资源」的结果。
 * @example
 *   leastBusy(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function leastBusy(resources) {
  return (resources || []).reduce((a, r) => !a || (r.loadHours ?? 0) < (a.loadHours ?? 0) ? r : a, null);
}

/**
 * 超载资源列表。
 *
 * overAllocatedList 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「超载资源列表」的计算。
 * @returns {*} 「超载资源列表」的结果。
 * @example
 *   overAllocatedList(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function overAllocatedList(resources) {
  return (resources || []).filter((r) => utilization(r.loadHours ?? 0, r.hoursPerDay ?? 8) > 1);
}

/**
 * 负荷 / 可用工时。
 *
 * capacityRatio 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resource resource 参与「负荷 / 可用工时」的计算。
 * @returns {*} 「负荷 / 可用工时」的结果。
 * @example
 *   capacityRatio(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function capacityRatio(resource) {
  const h = resource.hoursPerDay ?? 8; return h ? utilization(resource.loadHours ?? 0, h) : 0;
}

/**
 * 剩余可用工时。
 *
 * slackHours 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resource resource 参与「剩余可用工时」的计算。
 * @returns {*} 「剩余可用工时」的结果。
 * @example
 *   slackHours(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function slackHours(resource) {
  const h = resource.hoursPerDay ?? 8; return Math.max(0, h - (resource.loadHours ?? 0));
}

/**
 * 按比例缩放负荷。
 *
 * scaleCapacity 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「按比例缩放负荷」的计算。
 * @param {*} factor factor 参与「按比例缩放负荷」的计算。
 * @returns {*} 「按比例缩放负荷」的结果。
 * @example
 *   scaleCapacity(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function scaleCapacity(resources, factor) {
  return (resources || []).map((r) => ({ ...r, loadHours: (r.loadHours ?? 0) * factor }));
}

/**
 * 合并两组资源。
 *
 * mergeResources 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} a a 参与「合并两组资源」的计算。
 * @param {*} b b 参与「合并两组资源」的计算。
 * @returns {*} 「合并两组资源」的结果。
 * @example
 *   mergeResources(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function mergeResources(a, b) {
  return [...(a || []), ...(b || [])];
}

/**
 * 按角色汇总负荷。
 *
 * capacityByRole 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} resources resources 参与「按角色汇总负荷」的计算。
 * @returns {*} 「按角色汇总负荷」的结果。
 * @example
 *   capacityByRole(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function capacityByRole(resources) {
  const out = {}; for (const r of resources || []) out[r.role || "other"] = (out[r.role || "other"] || 0) + (r.loadHours ?? 0); return out;
}
