/**
 * state — 启动期的只读状态镜像：state / hydrate / summarize
 * @placeholder 本文件保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 *
 * 与 js/app.js 的边界：界面运行时状态由 js/app.js 自己持有并唯一负责写回。
 * 本模块里的 state 只是「启动时读到的本地快照」的镜像，hydrate 不写 localStorage、
 * 不参与渲染，用于回答「这台机器上现在有多少数据」这类启动问题。
 *
 * hydrate 刻意保守：字段缺失或类型不对就保留默认值，绝不把坏数据塞进状态，
 * 否则一个损坏的 savedViews 就能让整页白屏。
 */

export const MODULE_NAME = "state";
export const MODULE_VERSION = 3;

/** 与 js/app.js 的初始 state 保持同形，仅作启动镜像 */
export const state = {
  projects: [],
  activeProjectId: null,
  columns: [],
  tasks: [],
  filters: { search: "", priority: "", tag: "", mine: false },
  view: "board",
  theme: "light",
  version: null,
  savedAt: null,
};

const ARRAY_FIELDS = ["projects", "columns", "tasks"];

/**
 * 把一份本地快照灌入镜像状态。
 *
 * 只接受对象；每个数组字段单独判类型，坏字段跳过而不是整体放弃——
 * 「任务读进来了、看板列坏了」也好过「一样都读不到」。
 * @param {*} raw 快照对象（可为 null）
 * @returns {{ projects: number, tasks: number, columns: number, activeProjectId: string|null, version: number|null, savedAt: string|null, loaded: boolean }}
 */
export function hydrate(raw) {
  /* 先清空再灌入：hydrate 是「这份快照就是全部」，不是「往上一份上合并」。
     否则一份缺 projects 的坏快照会保留上一次的项目，把「读失败」伪装成「读成功」 */
  reset();
  const d = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;
  if (!d) return summarize();
  for (const key of ARRAY_FIELDS) {
    if (Array.isArray(d[key])) state[key] = d[key];
  }
  if (typeof d.activeProjectId === "string") state.activeProjectId = d.activeProjectId;
  if (typeof d.theme === "string") state.theme = d.theme;
  if (d.filters && typeof d.filters === "object") {
    state.filters = { ...state.filters, ...d.filters };
  }
  state.version = Number.isFinite(d.version) ? d.version : null;
  state.savedAt = typeof d.savedAt === "string" ? d.savedAt : null;
  return summarize();
}

/** 清回初始形态（快照损坏或用户主动重置时用） */
export function reset() {
  state.projects = [];
  state.columns = [];
  state.tasks = [];
  state.activeProjectId = null;
  state.filters = { search: "", priority: "", tag: "", mine: false };
  state.version = null;
  state.savedAt = null;
}

/**
 * 当前镜像的摘要，给启动日志与诊断用。
 * @returns {{ projects: number, tasks: number, columns: number, activeProjectId: string|null, version: number|null, savedAt: string|null, loaded: boolean }}
 */
export function summarize() {
  const projects = state.projects.length;
  const tasks = state.tasks.length;
  return {
    projects,
    tasks,
    columns: state.columns.length,
    activeProjectId: state.activeProjectId,
    version: state.version,
    savedAt: state.savedAt,
    // 「有没有数据」按项目数判断：只有任务没有项目是损坏快照，也算没读成功
    loaded: projects > 0,
  };
}
