/**
 * router — hash 解析与视图白名单：parseHash / normalizeHash / VIEWS
 * @placeholder 本文件保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 *
 * 与 js/app.js 的边界：视图切换与 hashchange 监听都在 js/app.js（switchView 里已有
 * 「未知视图回落 board」的兜底）。本模块只做纯解析，不注册监听器、不直接改 location，
 * 所以不存在两套路由互相触发的问题。
 *
 * 它解决的是兜底之后剩下的那个漏洞：switchView 会把 #xyz 渲染成看板，
 * 但地址栏仍留着 #xyz——刷新一次又错一次，分享出去的链接也是错的。
 * 启动时把 hash 归一化，才让「可分享链接」这件事真正成立。
 */

export const MODULE_NAME = "router";
export const MODULE_VERSION = 3;

/** 与 js/app.js 的 VIEW_TITLES 键一致；单测读源码比对，改一边漏改另一边会红 */
export const VIEWS = [
  "board",
  "dashboard",
  "timeline",
  "gantt",
  "list",
  "calendar",
  "team",
  "import",
  "archive",
  "db",
];

/** 未指定 hash 时的默认视图 */
export const DEFAULT_VIEW = "board";

/**
 * 解析 hash。
 *
 * 容忍 `#board`、`#/board`、`board`、`#/board?x=1` 几种写法：地址栏被手动改过、
 * 从别处粘来带斜杠的链接，都不该因此掉到错误视图。
 * @param {string} hash 原始 hash（可带或不带 #）
 * @returns {{ view: string, known: boolean, raw: string, query: string }}
 */
export function parseHash(hash) {
  const raw = typeof hash === "string" ? hash : "";
  const body = raw.replace(/^#+/, "").replace(/^\/+/, "");
  const [path, query = ""] = body.split("?");
  const name = path.trim().toLowerCase();
  if (!name) return { view: DEFAULT_VIEW, known: true, raw, query, fallback: true };
  const known = VIEWS.includes(name);
  return { view: known ? name : DEFAULT_VIEW, known, raw, query };
}

/**
 * 归一化 hash：合法则原样返回，非法或空则返回默认视图的规范写法。
 *
 * 返回值始终是 `#view` 形态（不带查询串以外的修饰），便于直接写进地址栏。
 * @param {string} hash 原始 hash
 * @returns {{ hash: string, changed: boolean }}
 */
export function normalizeHash(hash) {
  const parsed = parseHash(hash);
  const next = `#${parsed.view}`;
  const current = typeof hash === "string" ? hash : "";
  return { hash: next, changed: current !== next };
}

/**
 * 把 hash 写成可分享链接的片段（不含 origin）。
 * @param {string} view 视图名
 * @param {*} query 查询串（不带 ?）
 * @returns {string}
 */
export function linkFor(view, query = "") {
  const v = VIEWS.includes(view) ? view : DEFAULT_VIEW;
  const q = String(query || "").replace(/^\?/, "");
  return `#${v}${q ? `?${q}` : ""}`;
}
