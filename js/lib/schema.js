import { normalizeApproval } from "./approval.js";
import { normalizeLayout } from "./dashboard-layout.js";

/**
 * schema — 快照版本迁移链
 *
 * 存储键 nexusboard.v1 的含义不变，但快照结构会随功能增加而扩展。
 * 迁移是单向、幂等、只加字段不删字段：旧数据读进来先过这条链，渲染层就能假定字段齐全。
 */

export const CURRENT_VERSION = 8;

/** 每一步只负责「上一个版本 → 这个版本」，便于单独测试 */
export const MIGRATIONS = [
  {
    from: 1,
    to: 2,
    name: "补任务扩展字段",
    apply(data) {
      data.tasks = (data.tasks || []).map((task) => ({
        ...task,
        tags: Array.isArray(task.tags) ? task.tags : [],
        subtasks: Array.isArray(task.subtasks) ? task.subtasks : [],
        archived: !!task.archived,
      }));
      return data;
    },
  },
  {
    from: 2,
    to: 3,
    name: "补编号计数器与列 WIP",
    apply(data) {
      data.meta = { seq: Number(data.meta?.seq) || 0, ...(data.meta || {}) };
      data.columns = (data.columns || []).map((col) => ({ ...col, wip: Number(col.wip) || 0 }));
      return data;
    },
  },
  {
    from: 3,
    to: 4,
    name: "补协作与效率扩展",
    apply(data) {
      data.tasks = (data.tasks || []).map((task) => ({
        ...task,
        fields: task.fields && typeof task.fields === "object" ? task.fields : {},
        blockedBy: Array.isArray(task.blockedBy) ? task.blockedBy : [],
        comments: Array.isArray(task.comments) ? task.comments : [],
        activity: Array.isArray(task.activity) ? task.activity : [],
      }));
      data.rules = Array.isArray(data.rules) ? data.rules : [];
      data.audit = Array.isArray(data.audit) ? data.audit : [];
      data.customFields = Array.isArray(data.customFields) ? data.customFields : [];
      data.worklogs = Array.isArray(data.worklogs) ? data.worklogs : [];
      data.notifications = Array.isArray(data.notifications) ? data.notifications : [];
      data.workflow = data.workflow && typeof data.workflow === "object" ? data.workflow : {};
      data.meta = { seq: 0, timer: null, ...(data.meta || {}) };
      return data;
    },
  },
  {
    from: 4,
    to: 5,
    name: "补文档导入历史",
    apply(data) {
      // 只存导入摘要（文件名 / 条目数 / 落到哪个项目），草稿本身不进快照：
      // 草稿是半成品，跟着看板同步到别处反而会制造「幽灵任务」
      data.imports = Array.isArray(data.imports) ? data.imports : [];
      return data;
    },
  },
  {
    from: 5,
    to: 6,
    name: "补保存视图与筛选记忆",
    apply(data) {
      // savedViews 是「视角收藏」，只存视图类型 + 筛选 + 排序，不含任务快照；
      // filters 落盘是为了刷新后仍停在同一批任务上，属于界面状态而非业务数据
      data.savedViews = Array.isArray(data.savedViews) ? data.savedViews : [];
      data.filters =
        data.filters && typeof data.filters === "object" && !Array.isArray(data.filters)
          ? data.filters
          : { search: "", priority: "", tag: "", mine: false };
      // 重复规则是可选字段：只补缺失，不改写已有值，保持迁移幂等
      data.tasks = (data.tasks || []).map((task) => ({
        ...task,
        recurrence: typeof task.recurrence === "string" ? task.recurrence : "",
      }));
      return data;
    },
  },
  {
    from: 6,
    to: 7,
    name: "补审批状态",
    apply(data) {
      // 审批是可选协作字段：默认 none（未提交）。只补缺失，不改写已有状态，
      // 重复执行幂等——迁移链末尾会再跑一次本步，必须能扛住
      data.tasks = (data.tasks || []).map((task) => ({
        ...task,
        approval: normalizeApproval(task.approval),
      }));
      return data;
    },
  },
  {
    from: 7,
    to: 8,
    name: "补仪表盘布局",
    apply(data) {
      // 布局只有顺序与显隐两项，缺省是「全部显示、规范顺序」。
      // normalizeLayout 会把下线的卡片剔掉、把新卡片补到末尾，因此这一步天然幂等
      data.dashboard = normalizeLayout(data.dashboard);
      return data;
    },
  },
];

/** 猜测版本：没有 version 字段的老快照按 1 处理 */
export function detectVersion(raw) {
  const n = Number(raw?.version);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(Math.floor(n), CURRENT_VERSION);
}

/**
 * 迁移快照。
 * 返回 { data, applied }：applied 是实际执行过的步骤名，便于在控制台核对。
 * 输入非法时返回 null，调用方按「没有可用数据」处理。
 */
export function migrateSnapshot(raw) {
  if (!raw || typeof raw !== "object") return { data: null, applied: [] };
  let version = detectVersion(raw);
  let data = { ...raw, version };
  const applied = [];

  while (version < CURRENT_VERSION) {
    const step = MIGRATIONS.find((m) => m.from === version);
    if (!step) break; // 缺口：不做猜测式迁移，交给上层校验
    data = step.apply(data);
    applied.push(`v${step.from}→v${step.to} ${step.name}`);
    version = step.to;
    data.version = version;
  }

  // 即使版本已是最新，也把每一步的补齐逻辑按顺序再走一遍。
  // 只跑「最后一步」会让更早版本的不变量漏补：升到 v7 之后，v6 的 savedViews / filters 兜底
  // 就不再执行，手工编辑过或缺键的快照会带着非法类型进入渲染层。每一步都幂等，全走一遍才是安全的。
  for (const step of MIGRATIONS) data = step.apply(data);
  data.version = CURRENT_VERSION;
  return { data, applied };
}

/** 供界面显示的迁移摘要 */
export function describeMigration(applied) {
  return applied.length ? `已迁移：${applied.join("；")}` : "结构已是最新";
}
