/* ============================================================
 * 演示数据迁移与滚动排期
 * ------------------------------------------------------------
 * 两件相关的事，都建立在一个前提上：**只有确认本地是「原样演示数据」才动手**。
 * 用户加过任务、改过标题、写过评论，就一律不碰，交给他自己点「重置」。
 *
 * 1) 版本迁移（needsDemoReseed）：改过 seed() 之后，老 localStorage 里还是旧数据。
 * 2) 滚动排期（demoShiftDays / rebaseDemoDates）：种子里的日期是相对「种下去那一刻」
 *    算的，放几天不打开，到期日就全变成过去，整块板逐条变红。这里按天差把日期整体
 *    平移，隔一个月再打开也还是「逾期 2 条 + 到期铺在未来」的样子。
 *
 * 纯函数，不碰 DOM / localStorage，单测在 src/tests/lib-seed-migrate.test.mjs。
 * ============================================================ */

const DAY = 86400000;

/* 旧版 seed()（2026-12-07 及更早，CHG-20261208-06 之前）的 15 条任务标题。
   只用于「从那一版升级上来」的一次性识别。 */
export const LEGACY_DEMO_TITLES = [
  "新版首页 Hero 区视觉稿",
  "用户调研问卷设计与发放",
  "导航栏交互优化",
  "响应式布局适配移动端",
  "接入 CDN 与图片懒加载",
  "跨浏览器兼容性测试",
  "技术选型评审",
  "CI/CD 流水线搭建",
  "品牌色与字体规范落地",
  "SEO 站点地图与 meta 优化",
  "多语言支持方案调研",
  "登录/注册流程设计",
  "推送服务选型",
  "首屏启动速度优化",
  "项目脚手架搭建",
];

/* 当前 seed()（2026-12-08.2 起）的 35 条任务标题。
   **改 seed() 时把当版标题补进来**，否则从这一版升级上来的原样数据认不出来。 */
export const CURRENT_DEMO_TITLES = [
  /* 官网 2.0 改版 · 待办 */
  "用户调研问卷设计与发放",
  "多语言支持方案调研",
  "旧站内容迁移清单梳理",
  "无障碍读屏适配评估",
  "站点性能预算制定",
  /* 官网 2.0 改版 · 设计中 */
  "新版首页 Hero 区视觉稿",
  "导航栏交互优化",
  "品牌色与字体规范落地",
  "案例详情页版式设计",
  /* 官网 2.0 改版 · 开发中 */
  "响应式布局适配移动端",
  "接入 CDN 与图片懒加载",
  "首页组件化重构",
  "SEO 站点地图与 meta 优化",
  "表单校验与错误提示统一",
  "登录页表单可访问性修复",
  "埋点 SDK 接入",
  /* 官网 2.0 改版 · 测试 */
  "跨浏览器兼容性测试",
  "首屏性能回归压测",
  "表单与校验用例设计",
  "灰度发布 checklist 评审",
  /* 官网 2.0 改版 · 已完成 / 归档 */
  "技术选型评审",
  "CI/CD 流水线搭建",
  "信息架构与站点地图",
  "视觉规范 v0.1",
  "旧版首页改版探索",
  /* 移动端 App */
  "推送服务选型",
  "账号体系与第三方登录",
  "离线缓存策略设计",
  "登录/注册流程设计",
  "首屏启动速度优化",
  "推送权限引导弹窗",
  "消息中心列表页",
  "项目脚手架搭建",
  "设计稿切图规范",
  "接口联调环境",
];

/* 各版 seed() 用过的项目名，两版一致 */
export const LEGACY_DEMO_PROJECTS = ["官网 2.0 改版", "移动端 App"];
export const CURRENT_DEMO_PROJECTS = ["官网 2.0 改版", "移动端 App"];

const KNOWN_TITLES = new Set([...LEGACY_DEMO_TITLES, ...CURRENT_DEMO_TITLES]);
const KNOWN_PROJECTS = new Set([...LEGACY_DEMO_PROJECTS, ...CURRENT_DEMO_PROJECTS]);

/** 时间戳 → UTC 日期串（与 seed() 里 `due` 的写法一致：toISOString().slice(0, 10)） */
export function demoDayOf(ts) {
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return "";
  return new Date(n).toISOString().slice(0, 10);
}

/**
 * 本地是不是「原样演示数据」：标题全部来自某一版种子、没有用户追加的任务、
 * 评论条数与种子自己写的那几条一致、项目名仍是种子里的那两个。
 *
 * 为什么比「评论必须为空」更细：当前种子自带 3 条评论，一刀切会永远判定失败；
 * 只数条数又会被「种子 3 条 + 用户 1 条」骗过，所以条数要跟种子当时记下的基线对齐。
 */
export function isPristineDemo(state) {
  if (!state || typeof state !== "object") return false;
  if (!Array.isArray(state.tasks) || state.tasks.length === 0) return false;
  if (state.tasks.length > KNOWN_TITLES.size) return false;

  for (const t of state.tasks) {
    if (!t || typeof t.title !== "string" || !KNOWN_TITLES.has(t.title)) return false;
  }

  const comments = state.tasks.reduce((n, t) => n + (Array.isArray(t.comments) ? t.comments.length : 0), 0);
  const baseline = state.meta && typeof state.meta.demoComments === "number" ? state.meta.demoComments : 0;
  if (comments !== baseline) return false;

  const projects = Array.isArray(state.projects) ? state.projects : [];
  if (projects.length > KNOWN_PROJECTS.size) return false;
  for (const p of projects) {
    if (!p || !KNOWN_PROJECTS.has(p.name)) return false;
  }
  return true;
}

/**
 * 是否需要整份重建（版本变了）。
 * 只在「原样演示数据 + seed 版本不同」时成立。
 */
export function needsDemoReseed(state, currentSeed) {
  if (!isPristineDemo(state)) return false;
  const stored = state.meta && typeof state.meta === "object" ? state.meta.seed : undefined;
  if (stored && stored === currentSeed) return false;
  return true;
}

/**
 * 推断「这批演示数据是哪天种下的」：取完成时间（没有就创建时间）里最晚的一个。
 * 只在 localState 还没有 meta.demoDay（本功能上线前种下的数据）时用。
 */
export function inferDemoDay(state) {
  if (!state || !Array.isArray(state.tasks)) return "";
  let latest = 0;
  for (const t of state.tasks) {
    if (!t) continue;
    const at = Number(t.completedAt) || Number(t.createdAt) || 0;
    if (at > latest) latest = at;
  }
  return demoDayOf(latest);
}

/**
 * 今天应该顺延几天。0 表示不动。
 * @param {object} state 已加载的快照
 * @param {string} todayIso 今天的 UTC 日期串（demoDayOf(Date.now())）
 */
export function demoShiftDays(state, todayIso) {
  if (!isPristineDemo(state)) return 0;
  const stored = state.meta && typeof state.meta === "object" ? state.meta.demoDay : "";
  const anchor = stored || inferDemoDay(state);
  if (!anchor || !todayIso) return 0;
  const from = Date.parse(anchor + "T00:00:00Z");
  const to = Date.parse(todayIso + "T00:00:00Z");
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 0;
  const days = Math.round((to - from) / DAY);
  return days > 0 ? days : 0;
}

/**
 * 把任务上的全部时间字段整体平移 days 天。
 * - `due` 是 YYYY-MM-DD（UTC），按 UTC 零点平移，保持日期语义
 * - `createdAt` / `completedAt` / 评论与动态的 `at` 是毫秒时间戳
 * - 完成时间不允许被平移到未来：用户今天刚拖完的卡，明天顺延后不能显示「明天完成」
 */
export function rebaseDemoDates(tasks, days, now = Date.now()) {
  if (!Array.isArray(tasks) || !days) return tasks;
  const delta = days * DAY;
  const shiftDay = (iso) => {
    if (!iso) return iso;
    const ts = Date.parse(iso + "T00:00:00Z");
    if (!Number.isFinite(ts)) return iso;
    return new Date(ts + delta).toISOString().slice(0, 10);
  };
  const shiftTs = (ts) => (Number.isFinite(Number(ts)) && Number(ts) > 0 ? Number(ts) + delta : ts);

  return tasks.map((t) => {
    if (!t) return t;
    const completed = Number(t.completedAt);
    const shiftedCompleted = completed > 0 ? Math.min(completed + delta, now) : t.completedAt;
    return {
      ...t,
      due: t.due ? shiftDay(t.due) : t.due,
      createdAt: shiftTs(t.createdAt),
      completedAt: shiftedCompleted,
      comments: Array.isArray(t.comments) ? t.comments.map((c) => (c ? { ...c, at: shiftTs(c.at) } : c)) : t.comments,
      activity: Array.isArray(t.activity) ? t.activity.map((a) => (a ? { ...a, at: shiftTs(a.at) } : a)) : t.activity,
    };
  });
}
