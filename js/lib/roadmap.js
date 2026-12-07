/**
 * roadmap — 路线图视图：项目时间轴、里程碑对齐与进度汇总
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 构造路线图条目
 *
 * @param {*} id id 入参
 * @param {*} start start 入参
 * @param {*} end end 入参
 * @param {*} overrides overrides 入参
 * @returns {*} 条目对象
 */
export function makeItem(id, start, end, overrides = {}) {
  return { id, start, end, progress: 0, group: '', ...overrides };
}

/** 添加条目
 *
 * @param {*} items items 入参
 * @param {*} item item 入参
 * @returns {*} 条目数组
 */
export function addItem(items, item) {
  return [...(items || []), item];
}

/** 按开始日排序
 *
 * @param {*} items items 入参
 * @returns {*} 条目数组
 */
export function sortByStart(items) {
  return [...(items || [])].sort((a, b) => String(a.start).localeCompare(String(b.start)));
}

/** 按项目分组
 *
 * @param {*} items items 入参
 * @returns {*} 分组对象
 */
export function groupByProject(items) {
  const out = {};
  for (const i of items || []) { const g = i.group || 'other'; (out[g] ||= []).push(i); }
  return out;
}

/** 两条目是否重叠
 *
 * @param {*} a a 入参
 * @param {*} b b 入参
 * @returns {*} 布尔值
 */
export function overlaps(a, b) {
  return a.start <= b.end && b.start <= a.end;
}

/** 整体时间范围
 *
 * @param {*} items items 入参
 * @returns {*} 范围对象
 */
export function timelineRange(items) {
  if (!items?.length) return null;
  const s = sortByStart(items);
  return { start: s[0].start, end: s.reduce((m, x) => x.end > m ? x.end : m, s[0].end) };
}

/** 区间天数
 *
 * @param {*} start start 入参
 * @param {*} end end 入参
 * @returns {*} 天数
 */
export function daysBetween(start, end) {
  return Math.max(0, Math.round((new Date(end) - new Date(start)) / 86400000));
}

/** 某日的项目进度（线性）
 *
 * @param {*} item item 入参
 * @param {*} today today 入参
 * @returns {*} 百分比
 */
export function progressAt(item, today) {
  const total = daysBetween(item.start, item.end);
  if (total <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round(daysBetween(item.start, today) / total * 100)));
}

/** 当日进行中的条目
 *
 * @param {*} items items 入参
 * @param {*} today today 入参
 * @returns {*} 条目数组
 */
export function activeItems(items, today) {
  return (items || []).filter((i) => i.start <= today && today <= i.end);
}

/** 条目状态
 *
 * @param {*} item item 入参
 * @param {*} today today 入参
 * @returns {*} 状态字符串
 */
export function statusOf(item, today) {
  if (item.progress >= 100) return 'done';
  if (item.start > today) return 'planned';
  if (item.end < today) return 'overdue';
  return 'active';
}

/** 分配显示泳道
 *
 * @param {*} items items 入参
 * @returns {*} 泳道数组
 */
export function laneAssign(items) {
  const lanes = [];
  for (const item of sortByStart(items)) {
    let placed = false;
    for (const lane of lanes) { if (!lane.some((x) => overlaps(x, item))) { lane.push(item); placed = true; break; } }
    if (!placed) lanes.push([item]);
  }
  return lanes;
}

/** 里程碑标记
 *
 * @param {*} items items 入参
 * @param {*} today today 入参
 * @returns {*} 标记数组
 */
export function milestoneMarkers(items, today) {
  return (items || []).filter((i) => i.milestone).map((i) => ({ id: i.id, date: i.start, passed: i.start <= today }));
}

/** 路线图摘要
 *
 * @param {*} items items 入参
 * @param {*} today today 入参
 * @returns {*} 摘要对象
 */
export function roadmapSummary(items, today) {
  return { total: (items || []).length, active: activeItems(items, today).length, groups: Object.keys(groupByProject(items)).length };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 路线图条目的跨度天数。
 *
 * itemSpan 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} item item 参与「路线图条目的跨度天数」的计算。
 * @returns {*} 「路线图条目的跨度天数」的结果。
 * @example
 *   itemSpan(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function itemSpan(item) {
  return daysBetween(item?.start, item?.end);
}

/**
 * 占用泳道数。
 *
 * laneCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「占用泳道数」的计算。
 * @returns {*} 「占用泳道数」的结果。
 * @example
 *   laneCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function laneCount(items) {
  return new Set((items || []).map((i) => i.lane ?? 0)).size;
}

/**
 * 按状态筛选条目。
 *
 * byStatus 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「按状态筛选条目」的计算。
 * @param {*} status status 参与「按状态筛选条目」的计算。
 * @returns {*} 「按状态筛选条目」的结果。
 * @example
 *   byStatus(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function byStatus(items, status) {
  return (items || []).filter((i) => i.status === status);
}

/**
 * 风险条目数。
 *
 * atRisk 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「风险条目数」的计算。
 * @returns {*} 「风险条目数」的结果。
 * @example
 *   atRisk(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function atRisk(items) {
  return (items || []).filter((i) => i.status === "risk" || i.risk).length;
}

/**
 * 已完成条目数。
 *
 * completedItems 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「已完成条目数」的计算。
 * @returns {*} 「已完成条目数」的结果。
 * @example
 *   completedItems(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function completedItems(items) {
  return (items || []).filter((i) => i.progress === 1 || i.status === "done").length;
}

/**
 * 按 id 取条目。
 *
 * itemById 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「按 id 取条目」的计算。
 * @param {*} id id 参与「按 id 取条目」的计算。
 * @returns {*} 「按 id 取条目」的结果。
 * @example
 *   itemById(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function itemById(items, id) {
  return (items || []).find((i) => i.id === id) || null;
}

/**
 * 移除条目（不改入参）。
 *
 * removeItem 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「移除条目（不改入参）」的计算。
 * @param {*} id id 参与「移除条目（不改入参）」的计算。
 * @returns {*} 「移除条目（不改入参）」的结果。
 * @example
 *   removeItem(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function removeItem(items, id) {
  return (items || []).filter((i) => i.id !== id);
}

/**
 * 里程碑数量。
 *
 * milestoneCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「里程碑数量」的计算。
 * @returns {*} 「里程碑数量」的结果。
 * @example
 *   milestoneCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function milestoneCount(items) {
  return (items || []).filter((i) => i.milestone).length;
}

/**
 * 整体起止天数。
 *
 * roadmapSpan 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「整体起止天数」的计算。
 * @returns {*} 「整体起止天数」的结果。
 * @example
 *   roadmapSpan(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function roadmapSpan(items) {
  const list = items || []; if (!list.length) return 0; const starts = list.map((i) => new Date(i.start).getTime()), ends = list.map((i) => new Date(i.end).getTime()); return Math.max(0, Math.round((Math.max(...ends) - Math.min(...starts)) / 86400000));
}

/**
 * 取某泳道的条目。
 *
 * laneOf 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「取某泳道的条目」的计算。
 * @param {*} lane lane 参与「取某泳道的条目」的计算。
 * @returns {*} 「取某泳道的条目」的结果。
 * @example
 *   laneOf(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function laneOf(items, lane) {
  return (items || []).filter((i) => (i.lane ?? 0) === lane);
}
