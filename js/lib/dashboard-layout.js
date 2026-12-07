/**
 * dashboard-layout — 仪表盘卡片的位置与显隐
 *
 * 仪表盘有十来张卡片，但不是每个人都关心同一批：有人只看燃尽图，有人只关心谁在超载。
 * 这里只负责「顺序」与「是否隐藏」两件事，不碰 DOM、不碰存储，因此可完整单测。
 *
 * 两个设计取舍：
 *   1. 顺序是一维数组，但卡片分在三个容器里（两行 chart-row 加一个 insight-grid）。
 *      所以排序只在同一容器内生效——跨容器移动会破坏版式（宽卡窄卡混排），收益不抵风险。
 *   2. 隐藏是全局的，与容器无关：看不见就是看不见。
 */

/** 卡片的规范顺序：新卡片追加在末尾，老快照缺失的键按这个顺序补齐 */
export const DASHBOARD_CARDS = [
  { key: "status", title: "状态分布", hint: "每个阶段各有多少任务" },
  { key: "priority", title: "优先级分布", hint: "四个优先级的任务数量" },
  { key: "trend", title: "最近 7 天完成趋势", hint: "逐日完成量" },
  { key: "assignee", title: "成员负载", hint: "按预估工时的口径统计" },
  { key: "completion", title: "任务完成率", hint: "已完成占全部的比" },
  { key: "flow", title: "近 14 天任务流动", hint: "新建与完成的双线对比" },
  { key: "heatmap", title: "优先级 × 阶段热力图", hint: "哪一格最挤" },
  { key: "burndown", title: "燃尽图", hint: "实际剩余对理想进度" },
  { key: "cycle", title: "任务周期分布", hint: "从创建到完成的跨度" },
  { key: "risk", title: "风险登记", hint: "自动识别逾期、无人认领、长期停滞" },
];

export const CARD_KEYS = DASHBOARD_CARDS.map((c) => c.key);

/** 缺省的布局：规范顺序、全部显示 */
export function defaultLayout() {
  return { order: [...CARD_KEYS], hidden: [] };
}

/**
 * 把任意来源的布局收成合法结构。
 * 旧版本快照没有这个字段、手工编辑写坏、或者将来删掉某张卡片，都走这里兜底。
 * @param {*} input
 * @returns {{ order: string[], hidden: string[] }}
 */
export function normalizeLayout(input) {
  const raw = input && typeof input === "object" ? input : {};
  const seen = new Set();
  const order = [];
  for (const key of Array.isArray(raw.order) ? raw.order : []) {
    if (typeof key !== "string" || seen.has(key)) continue;
    if (!CARD_KEYS.includes(key)) continue; // 已下线的卡片不留在顺序里
    seen.add(key);
    order.push(key);
  }
  for (const key of CARD_KEYS) if (!seen.has(key)) order.push(key);

  const hidden = [];
  for (const key of Array.isArray(raw.hidden) ? raw.hidden : []) {
    if (typeof key !== "string" || !CARD_KEYS.includes(key) || hidden.includes(key)) continue;
    hidden.push(key);
  }
  return { order, hidden };
}

/** 某张卡片是否显示 */
export function isVisible(layout, key) {
  return !normalizeLayout(layout).hidden.includes(key);
}

/**
 * 按布局给出某个容器内的显示顺序。
 * 容器里出现的键若不在布局中（比如刚加的卡片），排在末尾，不丢。
 * @param {string[]} containerKeys 该容器里实际有哪些卡片
 * @param {*} layout
 */
export function orderFor(containerKeys, layout) {
  const { order } = normalizeLayout(layout);
  const rank = (key) => {
    const i = order.indexOf(key);
    return i < 0 ? order.length : i;
  };
  return [...containerKeys].sort((a, b) => rank(a) - rank(b));
}

/**
 * 上下移动一张卡片：只在同一容器内交换，边界上不动。
 * @param {*} layout
 * @param {string} key
 * @param {"up"|"down"} direction
 * @param {string[]} containerKeys
 */
export function moveCard(layout, key, direction, containerKeys) {
  const next = normalizeLayout(layout);
  const siblings = orderFor(containerKeys, next);
  const at = siblings.indexOf(key);
  if (at < 0) return next;
  const target = direction === "up" ? at - 1 : at + 1;
  if (target < 0 || target >= siblings.length) return next;

  const moved = siblings[target];
  // 交换两者在全局顺序里的位置：只换这两个，其余卡片的相对次序不受影响
  const a = next.order.indexOf(key);
  const b = next.order.indexOf(moved);
  [next.order[a], next.order[b]] = [next.order[b], next.order[a]];
  return next;
}

/** 显示 / 隐藏一张卡片 */
export function toggleHidden(layout, key) {
  const next = normalizeLayout(layout);
  if (!CARD_KEYS.includes(key)) return next;
  next.hidden = next.hidden.includes(key)
    ? next.hidden.filter((k) => k !== key)
    : [...next.hidden, key];
  return next;
}

/** 恢复缺省布局 */
export function resetLayout() {
  return defaultLayout();
}

/** 一句话摘要，给界面上的提示用 */
export function summarize(layout) {
  const { hidden } = normalizeLayout(layout);
  if (!hidden.length) return `${CARD_KEYS.length} 张卡片全部显示`;
  return `隐藏 ${hidden.length} 张，显示 ${CARD_KEYS.length - hidden.length} 张`;
}
