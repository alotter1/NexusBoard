/**
 * views — 保存视图（saved views）
 *
 * 一次真实的使用是「看高优先级里带 bug 标签的那批」，而不是「打开看板」。
 * 这个模块把「看哪个视图 + 筛什么 + 怎么排」打包成一个命名条目，
 * 让同一视角能一键回到；同时也负责把筛选条件本身清洗干净再存盘。
 *
 * 纯函数：不碰 DOM、不碰 localStorage、不读全局 state，便于 node --test 逐条断言。
 */

/** 收藏条目的上限：再多就不是「常用视角」而是又一个待整理的列表了 */
export const MAX_SAVED_VIEWS = 12;
/** 名称长度上限：侧边栏一行放得下，也避免把超长字符串写进快照 */
export const MAX_NAME_LEN = 24;

/** 筛选条件的默认值：将来加字段只改这里，别在各处散落字面量 */
export const EMPTY_FILTERS = { search: "", priority: "", tag: "", mine: false };

/** 与看板一致的优先级取值 */
const PRIORITIES = ["low", "medium", "high", "urgent"];

/** 列表视图支持的排序键（与 app.js 的 LIST_SORT_VALUE 一一对应） */
export const SORT_KEYS = ["code", "title", "phase", "assignee", "priority", "due", "estimate", "column", "subtasks", "completed", "overdue"];

const PRIORITY_LABEL = { low: "低优先", medium: "中优先", high: "高优先", urgent: "紧急" };

/**
 * 清洗筛选条件。
 * 任何来路不明的输入（旧快照、手工改过的 JSON、导入文件）都先过这一层，
 * 保证 state.filters 永远只有四个已知键、类型正确。
 */
export function sanitizeFilters(raw) {
  const f = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    search: typeof f.search === "string" ? f.search.slice(0, 200) : "",
    priority: PRIORITIES.includes(f.priority) ? f.priority : "",
    tag: typeof f.tag === "string" ? f.tag.slice(0, 60) : "",
    mine: f.mine === true,
  };
}

/** 清洗排序状态；不认识的键退回看板编号，方向只认 asc / desc */
export function sanitizeSort(raw) {
  const s = raw && typeof raw === "object" ? raw : {};
  return {
    key: SORT_KEYS.includes(s.key) ? s.key : SORT_KEYS[0],
    dir: s.dir === "desc" ? "desc" : "asc",
  };
}

/** 名称清洗：折叠空白、截断长度；空名返回空串，由调用方决定怎么兜底 */
export function sanitizeName(raw) {
  return String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LEN);
}

/**
 * 清洗一条保存视图。返回 null 表示这条记录不可用（缺 id 或缺名称），
 * 调用方应当丢弃它而不是猜测式补全——补出来的名字对用户没有意义。
 */
export function sanitizeView(raw, validViews) {
  if (!raw || typeof raw !== "object") return null;
  const id = typeof raw.id === "string" ? raw.id.trim() : "";
  const name = sanitizeName(raw.name);
  if (!id || !name) return null;
  const view = Array.isArray(validViews) && validViews.includes(raw.view) ? raw.view : "board";
  return {
    id,
    name,
    view,
    filters: sanitizeFilters(raw.filters),
    sort: sanitizeSort(raw.sort),
    createdAt: Number(raw.createdAt) > 0 ? Number(raw.createdAt) : 0,
  };
}

/**
 * 清洗整个收藏列表：丢非法项、按 id 去重（保留先出现的）、截断到上限。
 * 迁移与读盘都走这里，渲染层就能假定每个条目都是完整的。
 */
export function normalizeViewList(list, validViews) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const view = sanitizeView(item, validViews);
    if (!view || seen.has(view.id)) continue;
    seen.add(view.id);
    out.push(view);
    if (out.length >= MAX_SAVED_VIEWS) break;
  }
  return out;
}

/** 两组筛选是否等价：用于「当前视角」高亮，不要把同义状态判成两个 */
export function sameFilters(a, b) {
  const x = sanitizeFilters(a);
  const y = sanitizeFilters(b);
  return x.search === y.search && x.priority === y.priority && x.tag === y.tag && x.mine === y.mine;
}

/** 视图条目与当前视角是否完全一致（视图类型、筛选、排序都算） */
export function sameView(entry, current) {
  if (!entry || !current) return false;
  if (entry.view !== current.view) return false;
  if (!sameFilters(entry.filters, current.filters)) return false;
  const a = sanitizeSort(entry.sort);
  const b = sanitizeSort(current.sort);
  return a.key === b.key && a.dir === b.dir;
}

/** 筛选是否为空：决定顶栏要不要亮出「筛选中」的提示 */
export function isEmptyFilters(raw) {
  const f = sanitizeFilters(raw);
  return !f.search && !f.priority && !f.tag && !f.mine;
}

/**
 * 人话摘要：侧边栏每行的小字、命令面板的提示都用它。
 * 顺序按「人最先想到的」排：搜索词 → 优先级 → 标签 → 只看我的。
 */
export function describeFilters(raw) {
  const f = sanitizeFilters(raw);
  const parts = [];
  if (f.search) parts.push(f.search.length > 16 ? f.search.slice(0, 16) + "…" : f.search);
  if (f.priority) parts.push(PRIORITY_LABEL[f.priority] || f.priority);
  if (f.tag) parts.push("#" + f.tag);
  if (f.mine) parts.push("只看我的");
  return parts.join(" · ");
}

/**
 * 默认名称：用户点「存视图」时 prompt 的预填值。
 * 有筛选就描述筛选，没有筛选就描述视图本身，保证回车得到一个能看懂的名字。
 */
export function defaultViewName(filters, viewTitle) {
  const summary = describeFilters(filters);
  const base = summary || sanitizeName(viewTitle) || "当前视图";
  return base.slice(0, MAX_NAME_LEN);
}

/**
 * 从「当前视角」抽取一条可存储的记录（不含 id / 名称，由调用方给）。
 * 只取这四个字段，避免把 state 里别的运行时信息一起写进快照。
 */
export function captureView(current) {
  const c = current && typeof current === "object" ? current : {};
  return {
    view: typeof c.view === "string" ? c.view : "board",
    filters: sanitizeFilters(c.filters),
    sort: sanitizeSort(c.sort),
  };
}

/**
 * 同步到远端的副本：去掉 filters，其余原样。
 *
 * 筛选是「这台机器在看哪批任务」。不剥掉的话，任何一次普通写入（改标题、存视图）
 * 都会把本机的筛选顺带上传，另一台设备拉取后就莫名少了一批卡片——
 * 看起来像数据丢了，实际是被别人的视角过滤掉了。
 * 返回浅拷贝，不动调用方的对象。
 */
export function toRemoteState(data) {
  if (!data || typeof data !== "object") return data;
  const out = { ...data };
  delete out.filters;
  return out;
}

/**
 * 名称去重：同名时追加「(2)」「(3)」。
 * 侧边栏只有一列，两个同名条目等于让用户猜哪个是哪个。
 */
export function uniqueName(name, existing) {
  const base = sanitizeName(name) || "未命名视图";
  const taken = new Set((Array.isArray(existing) ? existing : []).map((v) => sanitizeName(v?.name)));
  if (!taken.has(base)) return base;
  // 序号后缀必须从 base 里「借」位置：直接拼完再截断会截掉括号，
  // 得到 "长…长 (2" 这种半截名字，甚至截回原名而永远撞车
  for (let i = 2; i < 100; i += 1) {
    const suffix = ` (${i})`;
    const candidate = base.slice(0, MAX_NAME_LEN - suffix.length) + suffix;
    if (!taken.has(candidate)) return candidate;
  }
  const suffix = " (99)";
  return base.slice(0, MAX_NAME_LEN - suffix.length) + suffix;
}
