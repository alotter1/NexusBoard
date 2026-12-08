/* ============================================================
 * 演示数据版本迁移：判断「本地存的是不是上一版原样演示数据」
 * ------------------------------------------------------------
 * 种子只在首次启动或用户点「重置」时生成，所以改完 seed() 之后，
 * 老浏览器 / 老 exe 的 localStorage 里仍是旧数据，界面看起来「没变」。
 * 这里给出一个**保守**判定：只有确认本地是「原样、没人动过的旧演示数据」
 * 才允许自动重建；只要用户加过任务、改过项目名、写过评论，就返回 false，
 * 交给用户自己点「重置」，避免静默删掉真实数据。
 * 纯函数，不碰 DOM / localStorage，单测在 src/tests/lib-seed-migrate.test.mjs。
 * ============================================================ */

/* 旧版 seed()（2026-12-07 及更早，CHG-20261208-06 之前）生成的任务标题全集。
   15 条，含 1 条归档任务；顺序无关，只用于集合判定。 */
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

/* 旧版 seed() 的两个演示项目名，用于确认用户没自己新建过项目 */
export const LEGACY_DEMO_PROJECTS = ["官网 2.0 改版", "移动端 App"];

const LEGACY_TITLE_SET = new Set(LEGACY_DEMO_TITLES);
const LEGACY_PROJECT_SET = new Set(LEGACY_DEMO_PROJECTS);

/**
 * 本地状态是否应当被新版演示数据整份替换。
 * @param {object|null|undefined} state 读盘得到的快照
 * @param {string} currentSeed 当前代码里的 SEED_VERSION
 * @returns {boolean} true = 原样旧演示数据且版本不同，可以重建
 */
export function needsDemoReseed(state, currentSeed) {
  if (!state || typeof state !== "object") return false;
  if (!Array.isArray(state.tasks) || state.tasks.length === 0) return false;

  // 版本已经一致，说明不是「旧数据」，什么都不做
  const stored = state.meta && typeof state.meta === "object" ? state.meta.seed : undefined;
  if (stored && stored === currentSeed) return false;

  // 任务数量必须落在旧种子的范围内（旧版 15 条），多了说明用户自己加过
  if (state.tasks.length > LEGACY_DEMO_TITLES.length) return false;

  // 每条任务都必须是旧演示标题；改过标题、加过新任务都会让判定失败
  for (const t of state.tasks) {
    if (!t || typeof t.title !== "string" || !LEGACY_TITLE_SET.has(t.title)) return false;
    // 用户写过的评论 / 附件等痕迹一律视为「不是原样数据」
    if (Array.isArray(t.comments) && t.comments.some((c) => c && String(c.text || "").trim())) return false;
  }

  // 项目也要仍是那两个演示项目
  const projects = Array.isArray(state.projects) ? state.projects : [];
  if (projects.length > LEGACY_DEMO_PROJECTS.length) return false;
  for (const p of projects) {
    if (!p || !LEGACY_PROJECT_SET.has(p.name)) return false;
  }

  return true;
}
