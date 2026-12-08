/* ============================================================
 * NexusBoard · 项目工作台应用
 * 纯原生实现：状态管理 / 拖拽 / Canvas 图表 / localStorage 持久化
 * ============================================================ */
"use strict";

/* 模块说明符里一律不带 ?v=：同一个文件被两种写法加载，浏览器会当成两个模块实例，
   各自跑一遍顶层代码。缓存失效只靠 index.html 的入口版本串 + serve 的 no-store。 */
import { compileQuery, formatQueryError } from "./lib/query/index.js";
import { criticalPath } from "./lib/dag.js";
import { renderMarkdown } from "./lib/markdown.js";
import { migrateSnapshot, CURRENT_VERSION } from "./lib/schema.js";
import { needsDemoReseed, isPristineDemo, dayLocal, demoShiftPlan, rebaseDemoDates } from "./lib/seed-migrate.js";
import { parseWorldTimeApi, parseWorldClockApi, parseTimeApiIo, isPlausibleNetTime } from "./lib/net-time.js";
import { runRules, validateRule, describeRule, TRIGGERS, ACTIONS, CONDITION_FIELDS } from "./lib/automation.js";
import { auditProject, summarize as summarizeHealth, autoFix } from "./lib/health.js";
import { summarize as summarizeWork, formatWeekly, weekRange, formatDuration, activeSeconds } from "./lib/worklog.js";
import { validateDef, keyFromLabel, coerceValue, missingRequired, cardChips, FIELD_TYPES } from "./lib/customfields.js";
import { checkTransition, normalizeWorkflow, REQUIRE_FIELDS, fieldLabel } from "./lib/workflow.js";
import {
  pushNotification, visibleTo, unreadCount, markAllRead, markRead,
  mentionNotifications, dueReminders, mergeNotifications, fmtNotificationTime,
} from "./lib/notifications.js";
import { createHistory } from "./lib/history.js";
import { normalizeApproval, availableActions, applyAction, approvalBadge, APPROVAL_ACTIONS, APPROVAL_LABEL, APPROVAL_TONE } from "./lib/approval.js";
import { buildWorkbook, xlsxFilename } from "./lib/export-xlsx.js";
import { normalizeLayout, orderFor, moveCard, toggleHidden, resetLayout, isVisible, summarize as summarizeLayout, DASHBOARD_CARDS } from "./lib/dashboard-layout.js";
import { collectRisks, summarize as summarizeRisks, topRisks, LEVEL_LABEL, LEVEL_TONE, KINDS } from "./lib/risk-register.js";
import { parseDocument, buildDraft, mergeDrafts, docSummary, KIND_META } from "./lib/import/index.js";
import { toIsoDate } from "./lib/import/draft.js";
import {
  EMPTY_FILTERS, MAX_SAVED_VIEWS, MAX_NAME_LEN,
  sanitizeFilters, sanitizeSort, sanitizeName, normalizeViewList, sameView,
  isEmptyFilters, describeFilters, defaultViewName, captureView, uniqueName,
  toRemoteState,
} from "./lib/views.js";
import { sortRows, paginate, friendlyColumn } from "./lib/db-sort.js";
import { toCanvasPoint, hitChart, legendHitRects, resolveDrill } from "./lib/drilldown.js";
import { routeDependency, assignLanes } from "./lib/gantt-route.js";
import { tableCatalog, buildBootstrapStatements } from "./lib/db-sql.js";
import {
  DEFAULT_DB_CONFIG, DB_PRESETS, QUERY_PRESETS, sanitizeDbConfig, validateDbConfig,
  parseConnectionText, maskDbConfig, explainDbError, guardQuery, wizardProgress,
} from "./lib/db-wizard.js";
import { describeRule as describeRecurRule, nextOccurrence } from "./lib/recurrence.js";
import { buildTaskIcs } from "./lib/export-ics.js";
import { diffSnapshots, summarizeDiff, previewDiff, isDestructive } from "./lib/diff-snapshot.js";
import { LAB_TOOLS, runLab, runAllLabs, isLabTool, sampleFor, labClock } from "./lib/labs.js";
import { KEYS } from "../src/utils/storage-keys.js";

/* ---------- 常量 ---------- */
const STORE_KEY = KEYS.state;
const ACCOUNT_KEY = KEYS.accounts;
const SESSION_KEY = KEYS.session;
const DEMO_USER = "admin";
const DEMO_PASSWORD = "Nexus@2026";
const DEMO_SALT = "nexusboard-demo-salt";
let demoRepaired = false;
const PRIORITIES = ["low", "medium", "high", "urgent"];
const PRIORITY_LABEL = { low: "低", medium: "中", high: "高", urgent: "紧急" };
const PRIORITY_COLOR = { low: "#22a06b", medium: "#f59e0b", high: "#e5484d", urgent: "#c02626" };
const PALETTE = ["#4f6ef7", "#22a06b", "#f59e0b", "#e5484d", "#9b6cff", "#2f8ceb", "#14b8a6", "#ec4899"];
const DAY = 86400000;

/* ---------- 状态 ---------- */
const state = {
  projects: [],        // { id, name, color, createdAt }
  activeProjectId: null,
  columns: [],         // { id, projectId, name, order, wip }  wip=0 表示不限
  tasks: [],           // { id, code, projectId, columnId, title, desc, priority, assignee, due, estimate,
                       //   tags[], subtasks[{text,done}], blockedBy[taskId], comments[], activity[], createdAt, completedAt, archived }
  filters: { search: "", priority: "", tag: "", mine: false },
  view: "board",
  theme: "light",
  meta: { seq: 0, timer: null }, // seq：编号计数器；timer：当前计时器 { taskId, startedAt, user }
  rules: [],          // 自动化规则
  audit: [],          // 审计日志（最近 300 条）
  customFields: [],   // 自定义字段定义
  worklogs: [],       // 工时记录
  notifications: [],  // 通知中心
  workflow: { __global: { blockDoneWithOpenDeps: false } },
  imports: [],        // 文档导入历史（最近 20 条摘要）
  savedViews: [],     // 保存的视图：{ id, name, view, filters, sort, createdAt }
  dashboard: normalizeLayout(null), // 仪表盘卡片顺序与显隐：{ order[], hidden[] }
};

let uidCounter = Date.now() % 100000;
const uid = (p) => `${p}_${Date.now().toString(36)}_${(uidCounter++).toString(36)}`;

/* ---------- 持久化：本地镜像 + 可切换数据源 ---------- */
function snapshot() {
  return {
    version: CURRENT_VERSION, // 别再手写数字：写死会在升版本时静默落后
    savedAt: new Date().toISOString(),
    projects: state.projects, activeProjectId: state.activeProjectId,
    columns: state.columns, tasks: state.tasks, theme: state.theme, meta: state.meta,
    rules: state.rules, audit: state.audit, customFields: state.customFields,
    worklogs: state.worklogs, notifications: state.notifications, workflow: state.workflow,
    imports: state.imports, savedViews: state.savedViews, filters: state.filters,
    dashboard: state.dashboard,
  };
}

/* 旧数据没有 code / comments / activity / blockedBy，读入时一次性补齐，
 * 迁移逻辑集中在这里，渲染层就可以假定字段一定存在 */
function normalizeTask(t) {
  if (!t || typeof t !== "object") return null;
  return {
    ...t,
    order: Number.isFinite(t.order) ? t.order : 0,
    priority: PRIORITIES.includes(t.priority) ? t.priority : "medium",
    tags: Array.isArray(t.tags) ? t.tags.filter(x => typeof x === "string") : [],
    subtasks: Array.isArray(t.subtasks)
      ? t.subtasks
        .filter(s => s && (typeof s === "string" || typeof s === "object"))
        .map(s => (typeof s === "string" ? { text: s, done: false } : { text: String(s.text ?? ""), done: !!s.done }))
      : [],
    comments: Array.isArray(t.comments) ? t.comments.filter(c => c && typeof c === "object") : [],
    activity: Array.isArray(t.activity) ? t.activity.filter(a => a && typeof a === "object") : [],
    blockedBy: Array.isArray(t.blockedBy) ? t.blockedBy.filter(id => typeof id === "string") : [],
    fields: t.fields && typeof t.fields === "object" && !Array.isArray(t.fields) ? t.fields : {},
    recurrence: typeof t.recurrence === "string" ? t.recurrence : "",
    approval: normalizeApproval(t.approval),
  };
}

/* 编号规则：全局递增的 NB-<序号>。老任务按创建时间补齐，序号接历史最大值继续发 */
function ensureTaskCodes() {
  const pattern = /^NB-(\d+)$/;
  let max = Number(state.meta.seq) || 0;
  state.tasks.forEach(t => {
    const m = pattern.exec(t.code || "");
    if (m) max = Math.max(max, Number(m[1]));
  });
  state.tasks
    .filter(t => !pattern.test(t.code || ""))
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
    .forEach(t => { max += 1; t.code = `NB-${max}`; });
  state.meta.seq = max;
}

function nextTaskCode() {
  state.meta.seq = (Number(state.meta.seq) || 0) + 1;
  return `NB-${state.meta.seq}`;
}

function applySnapshot(raw) {
  if (!raw || typeof raw !== "object") return false;
  // 所有读取都先过迁移链：v1/v2/v3 的快照补齐到 v4，界面层就可以假定字段齐全
  const d = migrateSnapshot(raw).data;
  if (!d) return false;
  state.projects = Array.isArray(d.projects) ? d.projects : [];
  state.columns = (Array.isArray(d.columns) ? d.columns : []).map(c => ({ ...c, wip: Number(c.wip) || 0 }));
  state.tasks = (Array.isArray(d.tasks) ? d.tasks : []).map(normalizeTask).filter(Boolean);
  state.activeProjectId = d.activeProjectId || state.projects[0]?.id || null;
  state.theme = d.theme === "dark" ? "dark" : "light";
  /* meta 除 seq / timer 外还装着演示数据的锚点（seed 版本、demoDay、demoComments）。
     这里只挑两个字段重建，会把其余字段在每次读盘时静默丢掉——表现为「种子版本号
     永远是空、每天都在重新种」，所以先摊开原值再覆盖这两个受控字段。 */
  state.meta = {
    ...(d.meta && typeof d.meta === "object" ? d.meta : {}),
    seq: Number(d.meta?.seq) || 0,
    timer: d.meta?.timer || null,
  };
  state.rules = Array.isArray(d.rules) ? d.rules : [];
  state.audit = Array.isArray(d.audit) ? d.audit : [];
  state.customFields = Array.isArray(d.customFields) ? d.customFields : [];
  state.worklogs = Array.isArray(d.worklogs) ? d.worklogs : [];
  state.notifications = Array.isArray(d.notifications) ? d.notifications : [];
  state.workflow = normalizeWorkflow(d.workflow);
  state.imports = Array.isArray(d.imports) ? d.imports.slice(0, 20) : [];
  state.savedViews = normalizeViewList(d.savedViews, VIEWS);
  state.dashboard = normalizeLayout(d.dashboard);
  // 撤销栈里的旧快照不带 filters（视角不进历史），此时保留当前筛选而不是清空
  if (d.filters !== undefined) state.filters = sanitizeFilters(d.filters);
  ensureTaskCodes();
  return state.projects.length > 0;
}

function saveMirror(data = snapshot()) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); }
  catch (e) { console.warn("local mirror failed", e); }
}

function loadMirror() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return false;
    return applySnapshot(JSON.parse(raw));
  } catch (e) {
    console.error("load failed", e);
    return false;
  }
}

function normalizeRemote(j) {
  if (!j || typeof j !== "object") return null;
  const d = (j.state && typeof j.state === "object") ? j.state
    : (j.data && typeof j.data === "object") ? j.data : j;
  return Array.isArray(d.projects) ? d : null;
}

/* ---------- 数据源适配层 ---------- */
const DS_KEY = KEYS.datasource;

const DS_TYPES = {
  local: { name: "浏览器本地", desc: "localStorage，零配置，离线可用", fields: [] },
  indexeddb: { name: "IndexedDB", desc: "浏览器内置数据库，容量更大", fields: [] },
  rest: {
    name: "REST API", desc: "自定义 HTTP 接口，GET/PUT 整份 JSON",
    fields: [
      { key: "baseUrl", label: "接口地址", required: true, placeholder: "https://api.example.com/nexusboard" },
      { key: "token", label: "Bearer Token", type: "password", placeholder: "可选，用于鉴权" },
    ],
  },
  supabase: {
    name: "Supabase", desc: "PostgREST 表存储，自动 upsert",
    fields: [
      { key: "url", label: "Project URL", required: true, placeholder: "https://xxxx.supabase.co" },
      { key: "anonKey", label: "Anon Key", type: "password", required: true },
      { key: "table", label: "表名", required: true, placeholder: "nexusboard_state" },
      { key: "rowId", label: "行 ID", placeholder: "default" },
    ],
  },
  webdav: {
    name: "WebDAV", desc: "坚果云 / Nextcloud / 群晖等，数据放你自己的网盘",
    fields: [
      { key: "url", label: "文件地址", required: true, placeholder: "https://dav.jianguoyun.com/dav/nexusboard/state.json" },
      { key: "username", label: "用户名", placeholder: "多数服务要求填邮箱" },
      { key: "password", label: "密码 / 应用密码", type: "password", placeholder: "坚果云、群晖需用「应用密码」" },
    ],
  },
  firebase: {
    name: "Firebase RTDB", desc: "Realtime Database REST 接口",
    fields: [
      { key: "url", label: "Database URL", required: true, placeholder: "https://xxx-default-rtdb.firebaseio.com" },
      { key: "path", label: "路径", placeholder: "nexusboard/state" },
    ],
  },
};

let dataSource = { type: "local", config: {}, status: "ready", lastSync: 0, error: "" };
let dsDraft = { type: "local", config: {} };

function authHeaders(cfg) {
  return cfg.token ? { Authorization: `Bearer ${cfg.token}` } : {};
}

async function readText(res) {
  try { return (await res.text()).slice(0, 160); } catch (e) { return ""; }
}

/* ---- IndexedDB ---- */
function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("nexusboard", 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("kv")) req.result.createObjectStore("kv"); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbGet(key) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("kv", "readonly");
    const rq = tx.objectStore("kv").get(key);
    rq.onsuccess = () => resolve(rq.result ?? null);
    rq.onerror = () => reject(rq.error);
  });
}
async function idbSet(key, value) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("kv", "readwrite");
    tx.objectStore("kv").put(value, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

const DATA_DRIVERS = {
  local: {
    async load() {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    },
    async save(_cfg, data) { localStorage.setItem(STORE_KEY, JSON.stringify(data)); },
  },

  indexeddb: {
    async load() { return idbGet("state"); },
    async save(_cfg, data) { await idbSet("state", data); },
  },

  rest: {
    endpoint(cfg) { return String(cfg.baseUrl || "").replace(/\/+$/, ""); },
    async load(cfg) {
      const res = await fetch(this.endpoint(cfg), { headers: { Accept: "application/json", ...authHeaders(cfg) }, cache: "no-store" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`读取失败 HTTP ${res.status} ${await readText(res)}`);
      return await res.json();
    },
    async save(cfg, data) {
      const res = await fetch(this.endpoint(cfg), {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeaders(cfg) },
        body: JSON.stringify({ state: data }),
      });
      if (!res.ok) throw new Error(`写入失败 HTTP ${res.status} ${await readText(res)}`);
    },
  },

  supabase: {
    base(cfg) { return String(cfg.url || "").replace(/\/+$/, ""); },
    table(cfg) { return cfg.table || "nexusboard_state"; },
    rowId(cfg) { return cfg.rowId || "default"; },
    headers(cfg) { return { apikey: cfg.anonKey, Authorization: `Bearer ${cfg.anonKey}` }; },
    async load(cfg) {
      const url = `${this.base(cfg)}/rest/v1/${encodeURIComponent(this.table(cfg))}?id=eq.${encodeURIComponent(this.rowId(cfg))}&select=payload`;
      const res = await fetch(url, { headers: { ...this.headers(cfg), Accept: "application/json" }, cache: "no-store" });
      if (!res.ok) throw new Error(`Supabase ${res.status} ${await readText(res)}`);
      const rows = await res.json();
      return Array.isArray(rows) && rows[0] ? rows[0].payload : null;
    },
    async save(cfg, data) {
      const url = `${this.base(cfg)}/rest/v1/${encodeURIComponent(this.table(cfg))}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { ...this.headers(cfg), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([{ id: this.rowId(cfg), payload: data, updated_at: new Date().toISOString() }]),
      });
      if (!res.ok) throw new Error(`Supabase ${res.status} ${await readText(res)}`);
    },
  },

  firebase: {
    endpoint(cfg) {
      const base = String(cfg.url || "").replace(/\/+$/, "");
      const path = String(cfg.path || "nexusboard/state").replace(/^\/+|\/+$/g, "");
      return `${base}/${path}.json`;
    },
    async load(cfg) {
      const res = await fetch(this.endpoint(cfg), { cache: "no-store" });
      if (!res.ok) throw new Error(`Firebase ${res.status} ${await readText(res)}`);
      return await res.json();
    },
    async save(cfg, data) {
      const res = await fetch(this.endpoint(cfg), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`Firebase ${res.status} ${await readText(res)}`);
    },
  },
  /* WebDAV 走本机代理：浏览器直接请求别人的 DAV 服务器会被 CORS 拦死，
     服务端那层在 scripts/lib/dav-api.mjs，这里只负责把配置递过去。 */
  webdav: {
    endpoint(cfg) { return String(cfg.url || "").trim(); },
    async call(action, cfg, extra = {}) {
      const res = await fetch(`/__nexusboard/dav/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: this.endpoint(cfg),
          username: cfg.username || "",
          password: cfg.password || "",
          ...extra,
        }),
      });
      // 401 / 403 / 413 也是带 error 对象的 JSON：先解析，别把有用的话丢成 HTTP 数字
      let out = null;
      try {
        out = await res.json();
      } catch {
        out = null;
      }
      if (!out) throw new Error(`本地代理返回 HTTP ${res.status}`);
      if (!out.ok) throw new Error([out.error?.title, out.error?.hint].filter(Boolean).join("："));
      return out;
    },
    async load(cfg) {
      const out = await this.call("read", cfg);
      return out.data ?? null;
    },
    /* 只有 WebDAV 需要先探目录：read 遇到 404 一律当「暂无数据」，
       分不清「文件没建」和「目录根本没有」。写之前就把话说清楚。 */
    async probe(cfg) {
      const out = await this.call("probe", cfg);
      return { exists: out.exists !== false };
    },
    async save(cfg, data) {
      await this.call("write", cfg, { data });
    },
  },
};

let syncTimer = null;
let syncing = false;
let pendingSync = false;

function queueRemoteSync(data) {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => pushRemote(data), 400);
}

async function pushRemote(data) {
  if (syncing) { pendingSync = true; return; }
  syncing = true;
  dataSource.status = "syncing";
  updateDataSourceBadge();
  try {
    // 远端副本剥掉 filters：本机的筛选视角不该跟着业务数据同步出去
    await DATA_DRIVERS[dataSource.type].save(dataSource.config, toRemoteState(data));
    dataSource.status = "ready";
    dataSource.error = "";
    dataSource.lastSync = Date.now();
  } catch (e) {
    dataSource.status = "error";
    dataSource.error = String(e.message || e);
    console.warn("remote save failed", e);
  } finally {
    syncing = false;
    updateDataSourceBadge();
    if (pendingSync) { pendingSync = false; pushRemote(snapshot()); }
  }
}

/**
 * 本地镜像里的筛选条件。
 * 筛选是「我这台机器在看哪批任务」，不推远端（见 decisions D-24）；
 * 那么载入远端业务数据时也不能反过来被远端的 filters 覆盖，
 * 否则切到 REST / IndexedDB 一刷新，筛选记忆就悄悄丢了。
 */
function readLocalFilters() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object" || d.filters === undefined) return null;
    return sanitizeFilters(d.filters);
  } catch (e) {
    return null;
  }
}

async function loadFromDataSource() {
  if (dataSource.type === "local") return loadMirror();
  try {
    const localFilters = readLocalFilters();
    const remote = normalizeRemote(await DATA_DRIVERS[dataSource.type].load(dataSource.config));
    if (remote) {
      applySnapshot(remote);
      // 远端带回来的是另一个人/另一台设备的视角，本机有记录就用本机的
      if (localFilters) state.filters = localFilters;
      saveMirror();
      dataSource.status = "ready";
      dataSource.lastSync = Date.now();
      return state.projects.length > 0;
    }
  } catch (e) {
    dataSource.status = "error";
    dataSource.error = String(e.message || e);
    console.warn("remote load failed, falling back to local mirror", e);
  }
  return loadMirror();
}

function initDataSource() {
  try {
    const saved = JSON.parse(localStorage.getItem(DS_KEY) || "null");
    if (saved && DATA_DRIVERS[saved.type]) {
      dataSource = { type: saved.type, config: saved.config || {}, status: "ready", lastSync: 0, error: "" };
    }
  } catch (e) { /* 配置损坏则回退本地 */ }
  updateDataSourceBadge();
}

function persistDataSource(type, config) {
  localStorage.setItem(DS_KEY, JSON.stringify({ type, config }));
}

/* 撤销栈：保存前记录上一份快照。只存内存，刷新即清空（见 docs/decisions.md D-12） */
const saveHistory = createHistory({ limit: 50 });
let bootDone = false;      // 启动完成前不记录，避免把种子数据写进撤销栈
let pendingBootToast = "";  // 数据重建的提示要等登录层收起来再弹，否则被 z-index 1000 盖住
let historyLock = false;   // 撤销/重做自身触发的写入不再入栈
let saveLabel = "修改";    // 本次写入的可读名称
let lastSignature = "";

function mark(label) { saveLabel = label || "修改"; }

/** 去掉 savedAt 后的稳定签名，用于判断「数据是否真的变了」 */
function stateSignature() {
  const data = snapshot();
  delete data.savedAt;
  // 筛选是「看的角度」不是「数据本身」：换一次筛选就塞一条撤销记录，
  // 会让真正需要撤回的改标题被淹没在几十条「修改」里
  delete data.filters;
  return JSON.stringify(data);
}

function save() {
  const data = snapshot();
  if (bootDone && !historyLock) {
    const next = stateSignature();
    if (lastSignature && next !== lastSignature) saveHistory.record(saveLabel, lastSignature);
    lastSignature = next;
  }
  saveLabel = "修改";
  saveMirror(data);
  if (dataSource.type !== "local") queueRemoteSync(data);
}

function undo() {
  if (!saveHistory.canUndo()) { toast("没有可撤销的操作", "info"); return; }
  const entry = saveHistory.undo(stateSignature());
  historyLock = true;
  applySnapshot(JSON.parse(entry.json));
  saveMirror(snapshot());
  lastSignature = stateSignature();
  historyLock = false;
  applyTheme();
  renderAll();
  toast(`已撤销：${entry.label}`, "success");
}

function redo() {
  if (!saveHistory.canRedo()) { toast("没有可重做的操作", "info"); return; }
  const entry = saveHistory.redo(stateSignature());
  historyLock = true;
  applySnapshot(JSON.parse(entry.json));
  saveMirror(snapshot());
  lastSignature = stateSignature();
  historyLock = false;
  applyTheme();
  renderAll();
  toast(`已重做：${entry.label}`, "success");
}

function load() { return loadMirror(); }

/* ---------- 本地账号与会话 ---------- */
function getAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY)) || []; }
  catch (e) { return []; }
}
function saveAccounts(list) { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(list)); }
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); }
  catch (e) { return null; }
}

function fallbackHash(text) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + c + i, 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

function currentHashAlgo() {
  return globalThis.crypto?.subtle ? "sha256" : "fallback";
}

async function digestWith(algo, salt, password) {
  const input = `${salt}|${password}`;
  if (algo === "sha256" && globalThis.crypto?.subtle) {
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      // 非安全上下文下退回本地摘要，保证演示功能可用
    }
  }
  return fallbackHash(input);
}

async function hashPassword(salt, password, algo = currentHashAlgo()) {
  return digestWith(algo, salt, password);
}

// 兼容旧版本账号：两种摘要都试。账号库可能来自「file:// 时代」——
// 当时没有 crypto.subtle，写入的是本地摘要，却把 algo 记成了 sha256。
async function verifyPassword(account, password) {
  const algos = account.algo === "fallback" ? ["fallback", "sha256"] : ["sha256", "fallback"];
  for (const algo of algos) {
    if (await digestWith(algo, account.salt, password) === account.hash) return true;
  }
  return false;
}

// 存量哈希能否用默认演示密码复现（两种摘要都算）。不能复现说明来自更早的、
// 已不可复原的实现，此时只能重建——否则用户被永久锁在登录页外。
async function demoHashUsable(account) {
  for (const algo of ["sha256", "fallback"]) {
    if (await digestWith(algo, account.salt, DEMO_PASSWORD) === account.hash) return true;
  }
  return false;
}

async function initAccounts() {
  let list = getAccounts();
  if (!Array.isArray(list)) list = [];
  let admin = list.find(a => a && a.username === DEMO_USER);
  if (!admin) {
    list.push({
      username: DEMO_USER, salt: DEMO_SALT, algo: currentHashAlgo(),
      hash: await hashPassword(DEMO_SALT, DEMO_PASSWORD, currentHashAlgo()),
      createdAt: Date.now(), demo: true,
    });
    saveAccounts(list);
  } else if (!(await demoHashUsable(admin))) {
    admin.salt = DEMO_SALT;
    admin.algo = currentHashAlgo();
    admin.hash = await hashPassword(DEMO_SALT, DEMO_PASSWORD, admin.algo);
    admin.demo = true;
    admin.repairedAt = Date.now();
    demoRepaired = true;
    saveAccounts(list);
  }
  return list;
}

function validateAccountInput(username, password) {
  const u = String(username || "").trim();
  const p = String(password || "");
  if (!/^[\w\u4e00-\u9fa5]{3,20}$/.test(u)) return "用户名需为 3–20 位字母、数字、下划线或中文";
  if (p.length < 8) return "密码至少 8 位";
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return "密码需同时包含字母和数字";
  return "";
}

let authMode = "login";
/** 报错不只是写文字：11.5px 的一行红字在整块表单里很容易被忽略，
    抖一下才能让人确认「刚才那下点到了」。空消息不抖。 */
function setAuthError(msg) {
  const el = $("#authError");
  el.textContent = msg;
  if (msg) playIntro(el, "auth-shake", 460);
}

function setAuthMode(mode) {
  authMode = mode === "register" ? "register" : "login";
  $$(".auth-tab").forEach(b => {
    const on = b.dataset.auth === authMode;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.tabIndex = on ? 0 : -1;
  });
  $("#authTitle").textContent = authMode === "login" ? "欢迎回来" : "创建账号";
  $("#authSubtitle").textContent = authMode === "login" ? "登录后继续管理你的项目与任务" : "设置用户名与密码，账号保存在本机";
  $("#authSubmitLabel").textContent = authMode === "login" ? "登录" : "注册并登录";
  $("#authError").textContent = "";
  // 切回登录时把密码框复位成密文：否则在注册页点过「显示密码」，
  // 退出再进来密码就是明文躺在那儿。
  const pass = $("#loginPass");
  if (pass) {
    pass.type = "password";
    const eye = $("#btnTogglePass");
    if (eye) {
      eye.setAttribute("aria-pressed", "false");
      eye.setAttribute("aria-label", "显示密码");
      const on = eye.querySelector(".eye-on");
      const off = eye.querySelector(".eye-off");
      if (on) on.hidden = false;
      if (off) off.hidden = true;
    }
  }
}

function updateUserChip() {
  const session = getSession();
  $("#currentUser").textContent = session ? session.username : "未登录";
  $("#currentUserAvatar").textContent = session ? session.username[0].toUpperCase() : "?";
}

function showAuthOverlay() {
  setAuthMode("login");
  $("#authOverlay").hidden = false;
  // 覆盖层的入场是 display 切换重播 CSS 动画；这里只把焦点送进第一个输入框，
  // 键盘用户不用先 Tab 一圈才开始打字。80ms 是为了等入场动画先铺开。
  setTimeout(() => $("#loginUser").focus({ preventScroll: true }), 80);
}

/** 收起登录层并让主界面淡入接上：覆盖层立刻隐藏（不拖 300ms 才见到界面），
    交接感由 #app 的 480ms 淡入完成。 */
function hideAuthOverlay() {
  $("#authOverlay").hidden = true;
  playIntro($("#app"), "app-in", 520);
  if (pendingBootToast) {
    toast(pendingBootToast, "success");
    pendingBootToast = "";
  }
}

function showLoginIfNeeded() {
  if (getSession()) {
    $("#authOverlay").hidden = true;
    updateUserChip();
    return;
  }
  showAuthOverlay();
  // 旧版账号库无法复现原密码时会在 initAccounts 里重建，这里当面告知，避免用户以为密码被盗改
  if (demoRepaired) {
    $("#authSubtitle").textContent = `检测到演示账号来自旧版本，已按默认密码 ${DEMO_PASSWORD} 重置，可直接登录`;
    demoRepaired = false;
  }
  updateUserChip();
}

async function submitAuth() {
  const username = $("#loginUser").value.trim();
  const password = $("#loginPass").value;
  const invalid = validateAccountInput(username, password);
  if (invalid) { setAuthError(invalid); return; }

  let accounts = getAccounts();
  if (!Array.isArray(accounts)) accounts = [];
  if (authMode === "register") {
    if (accounts.some(a => a && a.username === username)) {
      setAuthError("该用户名已存在，请直接登录");
      return;
    }
    const salt = uid("salt");
    const algo = currentHashAlgo();
    accounts.push({ username, salt, algo, hash: await hashPassword(salt, password, algo), createdAt: Date.now() });
    saveAccounts(accounts);
  } else {
    let account = accounts.find(a => a && a.username === username);
    // 兜底：账号库为空或演示账号丢失时，先补建再校验，避免“账号不存在”卡死
    if (!account) {
      accounts = await initAccounts();
      account = accounts.find(a => a && a.username === username);
    }
    if (!account) { setAuthError("账号不存在，请先注册"); return; }
    if (!(await verifyPassword(account, password))) {
      setAuthError(account.username === DEMO_USER
        ? `密码错误。演示账号默认密码为 ${DEMO_PASSWORD}，也可点下方「重置演示账号密码」`
        : "密码错误，请重试");
      return;
    }
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ username, loginAt: Date.now() }));
  const welcome = authMode === "login" ? `欢迎回来，${username}` : `账号已创建，欢迎 ${username}`;
  setAuthMode("login");
  $("#loginPass").value = "";
  hideAuthOverlay();
  updateUserChip();
  toast(welcome, "success");
}

async function resetDemoAccount() {
  const list = getAccounts().filter(a => a && a.username !== DEMO_USER);
  saveAccounts(list);
  await initAccounts();
  demoRepaired = false;
  setAuthError("");
  $("#loginPass").value = "";
  toast(`演示账号已重置：${DEMO_USER} / ${DEMO_PASSWORD}`, "success");
}

function bindAuthUI() {
  $$(".auth-tab").forEach(b => b.onclick = () => setAuthMode(b.dataset.auth));
  $("#authForm").addEventListener("submit", (e) => { e.preventDefault(); submitAuth(); });

  // 密码可见性：把「填错了一直重试」这种常见卡点直接解决。
  // 图标语义按「下一步能做什么」走：密文时显示睁眼（点它 = 显示），明文时显示划掉的眼。
  $("#btnTogglePass").onclick = () => {
    const input = $("#loginPass");
    const visible = input.type === "text";
    input.type = visible ? "password" : "text";
    const eye = $("#btnTogglePass");
    eye.setAttribute("aria-pressed", String(!visible));
    eye.setAttribute("aria-label", visible ? "显示密码" : "隐藏密码");
    eye.querySelector(".eye-on").hidden = !visible;
    eye.querySelector(".eye-off").hidden = visible;
    input.focus();
  };

  // 演示账号一键填入：手抄 `Nexus@2026` 很容易错在 @ 或大小写，
  // 而演示账号存在的意义就是「不用记也能进」。
  $("#btnFillDemo").onclick = () => {
    setAuthMode("login");
    $("#loginUser").value = DEMO_USER;
    $("#loginPass").value = DEMO_PASSWORD;
    setAuthError("");
    $("#authSubmit").focus();
    toast("已填入演示账号，点登录即可", "info");
  };

  $("#btnResetDemo").onclick = () => resetDemoAccount();
  $("#btnLogout").onclick = () => {
    localStorage.removeItem(SESSION_KEY);
    $("#loginUser").value = "";
    $("#loginPass").value = "";
    showLoginIfNeeded();
    toast("已退出登录", "info");
  };
}

/* ---------- 数据源面板 ---------- */
function updateDataSourceBadge() {
  const el = $("#dsBadge");
  if (!el) return;
  const name = DS_TYPES[dataSource.type]?.name || "本地存储";
  const label = { ready: "已就绪", syncing: "同步中", error: "连接异常", offline: "离线" };
  el.textContent = `${name} · ${label[dataSource.status] || "已就绪"}`;
  el.dataset.state = dataSource.status;
  if (dataSource.error) el.title = dataSource.error;
  else el.removeAttribute("title");
}

function dsSetStatus(message, kind = "info") {
  const el = $("#dsStatus");
  if (!el) return;
  el.textContent = message;
  el.dataset.kind = kind;
}

function renderDataSourceModal() {
  const wrap = $("#dsTypes");
  wrap.innerHTML = Object.entries(DS_TYPES).map(([key, meta]) => `
    <button type="button" class="ds-type${key === dsDraft.type ? " active" : ""}" data-ds="${key}">
      <strong>${esc(meta.name)}</strong>
      <span>${esc(meta.desc)}</span>
    </button>`).join("");
  wrap.querySelectorAll(".ds-type").forEach(btn => {
    btn.onclick = () => { hidePullPreview(); readDSDraft(); dsDraft.type = btn.dataset.ds; renderDataSourceModal(); };
  });

  const fields = DS_TYPES[dsDraft.type].fields;
  const box = $("#dsFields");
  box.innerHTML = fields.length
    ? fields.map(f => `
      <label class="${f.type === "password" ? "" : "full"}">
        <span>${esc(f.label)}${f.required ? " *" : ""}</span>
        <input type="${f.type || "text"}" data-field="${f.key}" value="${esc(dsDraft.config[f.key] || "")}"
          placeholder="${esc(f.placeholder || "")}" autocomplete="off" spellcheck="false">
      </label>`).join("")
    : `<p class="ds-empty">该数据源无需配置，直接装载或上传即可。</p>`;

  const isCurrent = dsDraft.type === dataSource.type;
  const last = dataSource.lastSync ? new Date(dataSource.lastSync).toLocaleTimeString() : "—";
  dsSetStatus(
    isCurrent
      ? `当前数据源：${DS_TYPES[dataSource.type].name}；上次同步 ${last}${dataSource.error ? `；${dataSource.error}` : ""}`
      : `准备切换到「${DS_TYPES[dsDraft.type].name}」：请先测试连接，再选择载入远端或上传本地。`,
    isCurrent && dataSource.status === "error" ? "error" : "info"
  );
}

function readDSDraft() {
  const cfg = {};
  $$("#dsFields [data-field]").forEach(input => {
    const v = input.value.trim();
    if (v) cfg[input.dataset.field] = v;
  });
  dsDraft.config = cfg;
  return cfg;
}

function validateDSConfig(type, cfg) {
  const fields = DS_TYPES[type].fields || [];
  for (const f of fields) {
    if (f.required && !cfg[f.key]) return `请填写「${f.label}」`;
  }
  const urlKey = type === "rest" ? "baseUrl" : (type === "supabase" || type === "firebase" || type === "webdav") ? "url" : null;
  if (urlKey && cfg[urlKey] && !/^https?:\/\//i.test(cfg[urlKey])) return "地址需以 http:// 或 https:// 开头";
  return "";
}

function openDataSourceModal() {
  hidePullPreview();
  dsDraft = { type: dataSource.type, config: { ...dataSource.config } };
  renderDataSourceModal();
  const dlg = $("#dataSourceModal");
  if (!dlg.open) dlg.showModal();
}

async function testDataSource() {
  const cfg = readDSDraft();
  const type = dsDraft.type;
  const err = validateDSConfig(type, cfg);
  if (err) { dsSetStatus(err, "error"); return; }
  dsSetStatus("正在测试连接…", "info");
  try {
    const drv = DATA_DRIVERS[type];
    let note = "";
    if (typeof drv.probe === "function") {
      const p = await drv.probe(cfg);
      if (p && p.exists === false) note = "（目标文件还没创建，首次上传会自动建目录）";
    }
    const remote = normalizeRemote(await drv.load(cfg));
    dsSetStatus(
      remote
        ? `连接成功${note}：远端有 ${remote.projects.length} 个项目、${(remote.tasks || []).length} 个任务，可载入。`
        : `连接成功${note}：远端暂无数据，可上传本地数据。`,
      "ok"
    );
  } catch (e) {
    dsSetStatus(`连接失败：${e.message || e}`, "error");
  }
}

let pendingPull = null;

/** 取消预览或切换数据源时丢弃暂存，避免用旧配置覆盖本地。 */
function hidePullPreview() {
  pendingPull = null;
  const box = $("#dsDiff");
  if (!box) return;
  box.hidden = true;
  $("#dsDiffSummary").textContent = "";
  $("#dsDiffList").innerHTML = "";
}

/** 载入远端前先只读算差异：这一步绝不碰 state，用户取消就等于没发生过。 */
async function previewRemotePull() {
  const cfg = readDSDraft();
  const type = dsDraft.type;
  const err = validateDSConfig(type, cfg);
  if (err) { dsSetStatus(err, "error"); return; }
  dsSetStatus("正在读取远端数据…", "info");
  try {
    const remote = normalizeRemote(await DATA_DRIVERS[type].load(cfg));
    if (!remote) {
      hidePullPreview();
      dsSetStatus("远端暂无数据：请改用「上传本地数据」，或先创建内容。", "warn");
      return;
    }
    const diff = diffSnapshots(toRemoteState(snapshot()), remote);
    const summary = summarizeDiff(diff);
    const destructive = isDestructive(diff);
    pendingPull = { type, cfg, remote };
    $("#dsDiffSummary").textContent = summary;
    $("#dsDiffSummary").dataset.destructive = destructive ? "yes" : "no";
    $("#dsDiffList").innerHTML = previewDiff(diff).map(line => `<li>${esc(line)}</li>`).join("");
    $("#dsDiff").hidden = false;
    dsSetStatus(
      `差异预览：${summary}${destructive ? "（含删除或修改，确认将覆盖本地）" : ""}；确认后才会载入。`,
      destructive ? "warn" : "info"
    );
  } catch (e) {
    hidePullPreview();
    dsSetStatus(`预览失败：${e.message || e}`, "error");
  }
}

/** 确认后才执行原有的覆盖流程；契约与 unref / 自动合并红线无关，保持单端手动同步。 */
async function confirmRemotePull() {
  if (!pendingPull) return;
  const { type, cfg, remote } = pendingPull;
  hidePullPreview();
  const keepFilters = state.filters;   // 换数据源不等于换视角
  applySnapshot(remote);
  state.filters = keepFilters;
  persistDataSource(type, cfg);
  dataSource = { type, config: cfg, status: "ready", lastSync: Date.now(), error: "" };
  saveMirror();
  applyTheme();
  renderAll();
  updateDataSourceBadge();
  renderDataSourceModal();
  dsSetStatus(`已切换并载入「${DS_TYPES[type].name}」：${state.projects.length} 个项目`, "ok");
  toast("数据源已切换", "success");
}

async function connectDataSource(mode) {
  const cfg = readDSDraft();
  const type = dsDraft.type;
  const err = validateDSConfig(type, cfg);
  if (err) { dsSetStatus(err, "error"); return; }

  const driver = DATA_DRIVERS[type];
  try {
    if (mode === "pull") {
      await previewRemotePull();
      return;
    } else {
      dsSetStatus("正在上传本地数据…", "info");
      persistDataSource(type, cfg);
      dataSource = { type, config: cfg, status: "syncing", lastSync: 0, error: "" };
      await driver.save(cfg, toRemoteState(snapshot()));
      dataSource.status = "ready";
      dataSource.lastSync = Date.now();
      saveMirror();
      updateDataSourceBadge();
      renderDataSourceModal();
      dsSetStatus(`已切换并上传到「${DS_TYPES[type].name}」`, "ok");
      toast("数据源已切换并上传", "success");
    }
  } catch (e) {
    dsSetStatus(`切换失败：${e.message || e}`, "error");
    updateDataSourceBadge();
  }
}

function bindDataSourceUI() {
  const btn = $("#btnDataSource");
  if (btn) btn.onclick = openDataSourceModal;
  const close = $("#dsClose");
  if (close) close.onclick = () => $("#dataSourceModal").close();
  const test = $("#dsTest");
  if (test) test.onclick = testDataSource;
  const pull = $("#dsPull");
  if (pull) pull.onclick = () => previewRemotePull();
  const confirm = $("#dsPullConfirm");
  if (confirm) confirm.onclick = () => confirmRemotePull();
  const cancel = $("#dsPullCancel");
  if (cancel) cancel.onclick = () => {
    const had = !!pendingPull;
    hidePullPreview();
    dsSetStatus(had ? "已取消载入，本地数据未改动" : "没有待确认的载入", had ? "info" : "warn");
  };
  const push = $("#dsPush");
  if (push) push.onclick = () => connectDataSource("push");
  updateDataSourceBadge();
}

/* ---------- 种子数据 ---------- */
/* 演示数据的两条硬要求，改之前先想清楚：
   1) 到期时间要铺开。绝大多数落在未来 5～60 天，只留 2 条已逾期用来演示红色告警。
      全铺在未来，逾期状态没人见过；全挤在近一周，演示两天后整块板全红。
   2) 阶段要铺满。五列都有卡，子任务完成度从 0/3 到 3/3，已完成任务的完成时间散在
      过去四周，燃尽图、周期分布、日历才有形状可看。
   日期一律相对「首次渲染那一刻」算，所以隔几天再打开也不会成片逾期。 */
const SEED_VERSION = "2026-12-08.2";

/* now 由调用方给：首次种下与重置都要用「同一把尺子」，不能一个取网络时间、一个取本机时钟 */
function seed(now = Date.now(), timeSource = "local") {
  const today = now;
  const d = (n) => today + n * DAY;
  state.meta = { seq: 0, timer: null, seed: SEED_VERSION, timeSource };
  const p1 = { id: uid("p"), name: "官网 2.0 改版", color: PALETTE[0], createdAt: d(-92) };
  const p2 = { id: uid("p"), name: "移动端 App", color: PALETTE[1], createdAt: d(-64) };
  state.projects = [p1, p2];
  state.activeProjectId = p1.id;
  state.theme = "light";

  const mkCols = (pid, names) => names.map((n, i) => ({ id: uid("c"), projectId: pid, name: n, order: i, wip: 0 }));
  const c1 = mkCols(p1.id, ["待办", "设计中", "开发中", "测试", "已完成"]);
  const c2 = mkCols(p2.id, ["待办", "进行中", "已完成"]);
  state.columns = [...c1, ...c2];

  /* 子任务 / 评论 / 动态用短元组写，行数省一半，读起来还是一行一件事 */
  const mkTask = (projectId, columnId, title, opts = {}) => ({
    id: uid("t"), projectId, columnId,
    title, desc: opts.desc || "",
    priority: opts.priority || "medium",
    assignee: opts.assignee || "",
    due: opts.due == null ? "" : new Date(opts.due).toISOString().slice(0, 10),
    estimate: opts.estimate ?? 0,
    tags: opts.tags || [],
    subtasks: (opts.subtasks || []).map(([text, done]) => ({ text, done })),
    blockedBy: [],
    comments: (opts.comments || []).map(([author, text, at]) => ({ id: uid("cm"), author, text, at })),
    activity: (opts.activity || []).map(([author, text, at]) => ({ at, author, text })),
    createdAt: opts.createdAt ?? d(-14),
    completedAt: opts.completedAt || null,
    archived: !!opts.archived,
  });

  const [tb, ds, dv, ts, dn] = c1.map(c => c.id);
  state.tasks = [
    /* 待办：还没动，到期都在半个月以外 */
    mkTask(p1.id, tb, "用户调研问卷设计与发放", { priority: "high", assignee: "琳琳", due: d(12), tags: ["调研"], estimate: 4, createdAt: d(-38),
      subtasks: [["问卷初稿", true], ["投放与回收", false], ["结果分析", false]],
      comments: [["琳琳", "问题从 24 条砍到 15 条，控制在 5 分钟内填完", d(-5)]] }),
    mkTask(p1.id, tb, "多语言支持方案调研", { priority: "low", assignee: "阿花", due: d(46), tags: ["调研"], estimate: 5, createdAt: d(-20) }),
    mkTask(p1.id, tb, "旧站内容迁移清单梳理", { priority: "medium", assignee: "David", due: d(31), tags: ["运营", "内容"], estimate: 8, createdAt: d(-26) }),
    mkTask(p1.id, tb, "无障碍读屏适配评估", { priority: "medium", assignee: "琳琳", due: d(38), tags: ["体验"], estimate: 6, createdAt: d(-18),
      subtasks: [["读屏器清单", true], ["关键路径抽查", false]] }),
    mkTask(p1.id, tb, "站点性能预算制定", { priority: "low", assignee: "小明", due: d(60), tags: ["性能"], estimate: 3, createdAt: d(-12) }),

    /* 设计中：方案在推进，子任务完成度各不相同 */
    mkTask(p1.id, ds, "新版首页 Hero 区视觉稿", { priority: "high", assignee: "阿花", due: d(6), tags: ["设计"], estimate: 8, createdAt: d(-33),
      subtasks: [["竞品分析", true], ["出 3 版方案", true], ["定稿评审", false]],
      comments: [["阿花", "第二版把主标题压到 44px，你那边看下留白", d(-3)]],
      activity: [["阿花", "上传第 3 版视觉稿", d(-2)], ["小明", "提出移动端断点建议", d(-1)]] }),
    mkTask(p1.id, ds, "导航栏交互优化", { priority: "medium", assignee: "阿花", due: d(9), tags: ["设计", "体验"], estimate: 5, createdAt: d(-22),
      subtasks: [["焦点态梳理", true], ["动效标注", false]] }),
    mkTask(p1.id, ds, "品牌色与字体规范落地", { priority: "low", assignee: "阿花", due: d(21), tags: ["设计"], estimate: 4, createdAt: d(-41) }),
    mkTask(p1.id, ds, "案例详情页版式设计", { priority: "medium", assignee: "David", due: d(28), tags: ["设计"], estimate: 7, createdAt: d(-16) }),

    /* 开发中：主战场，含 1 条逾期用于演示告警 */
    mkTask(p1.id, dv, "响应式布局适配移动端", { priority: "high", assignee: "小明", due: d(4), tags: ["前端"], estimate: 12, createdAt: d(-29),
      subtasks: [["断点梳理", true], ["栅格实现", true], ["真机验证", false]],
      activity: [["小明", "开始实现 768 / 1024 两档断点", d(-4)]] }),
    mkTask(p1.id, dv, "接入 CDN 与图片懒加载", { priority: "medium", assignee: "David", due: d(16), tags: ["性能"], estimate: 6, createdAt: d(-19) }),
    mkTask(p1.id, dv, "首页组件化重构", { priority: "high", assignee: "小明", due: d(11), tags: ["前端", "架构"], estimate: 14, createdAt: d(-27),
      subtasks: [["目录结构", true], ["拆卡片组件", true], ["清理旧脚本", false]] }),
    mkTask(p1.id, dv, "SEO 站点地图与 meta 优化", { priority: "urgent", assignee: "小明", due: d(2), tags: ["前端", "SEO"], estimate: 3, createdAt: d(-9) }),
    mkTask(p1.id, dv, "表单校验与错误提示统一", { priority: "medium", assignee: "琳琳", due: d(18), tags: ["前端", "体验"], estimate: 5, createdAt: d(-14) }),
    mkTask(p1.id, dv, "登录页表单可访问性修复", { priority: "high", assignee: "琳琳", due: d(-2), tags: ["体验", "前端"], estimate: 3, createdAt: d(-21),
      subtasks: [["复现读屏路径", true], ["补 aria 描述", false]],
      comments: [["琳琳", "焦点顺序在密码可见性按钮上断了一次，待修", d(-3)]] }),
    mkTask(p1.id, dv, "埋点 SDK 接入", { priority: "low", assignee: "小明", due: d(35), tags: ["数据"], estimate: 4, createdAt: d(-11) }),

    /* 测试：等开发交付，到期比开发晚一档 */
    mkTask(p1.id, ts, "跨浏览器兼容性测试", { priority: "medium", assignee: "琳琳", due: d(13), tags: ["测试"], estimate: 8, createdAt: d(-15),
      subtasks: [["Safari 基线", true], ["Firefox 基线", false], ["回归报告", false]] }),
    mkTask(p1.id, ts, "首屏性能回归压测", { priority: "high", assignee: "David", due: d(7), tags: ["性能", "测试"], estimate: 6, createdAt: d(-8) }),
    mkTask(p1.id, ts, "表单与校验用例设计", { priority: "medium", assignee: "琳琳", due: d(19), tags: ["测试"], estimate: 5, createdAt: d(-13) }),
    mkTask(p1.id, ts, "灰度发布 checklist 评审", { priority: "low", assignee: "David", due: d(25), tags: ["DevOps"], estimate: 2, createdAt: d(-6) }),

    /* 已完成：完成时间散在过去四周，燃尽图与周期分布才有斜率 */
    mkTask(p1.id, dn, "技术选型评审", { priority: "low", assignee: "David", due: d(-4), tags: ["架构"], estimate: 3, createdAt: d(-38), completedAt: d(-4),
      activity: [["David", "结论：不引框架，原生 ES Module + 自写工具链", d(-6)]] }),
    mkTask(p1.id, dn, "CI/CD 流水线搭建", { priority: "medium", assignee: "小明", due: d(-2), tags: ["DevOps"], estimate: 6, createdAt: d(-30), completedAt: d(-2) }),
    mkTask(p1.id, dn, "信息架构与站点地图", { priority: "medium", assignee: "阿花", due: d(0), tags: ["设计"], estimate: 5, createdAt: d(-45), completedAt: d(0) }),
    mkTask(p1.id, dn, "视觉规范 v0.1", { priority: "low", assignee: "阿花", due: d(0), tags: ["设计"], estimate: 4, createdAt: d(-52), completedAt: d(0) }),
    mkTask(p1.id, tb, "旧版首页改版探索", { priority: "low", assignee: "David", estimate: 5, createdAt: d(-80), completedAt: d(-35), archived: true }),
  ];

  const [t2b, t2a, t2d] = c2.map(c => c.id);
  state.tasks.push(
    mkTask(p2.id, t2b, "推送服务选型", { priority: "medium", assignee: "David", due: d(26), tags: ["架构"], estimate: 4, createdAt: d(-30) }),
    mkTask(p2.id, t2b, "账号体系与第三方登录", { priority: "high", assignee: "阿花", due: d(33), tags: ["设计", "架构"], estimate: 6, createdAt: d(-24) }),
    mkTask(p2.id, t2b, "离线缓存策略设计", { priority: "low", assignee: "小明", due: d(52), tags: ["架构", "性能"], estimate: 5, createdAt: d(-17) }),

    mkTask(p2.id, t2a, "登录/注册流程设计", { priority: "high", assignee: "阿花", due: d(8), tags: ["设计"], estimate: 6, createdAt: d(-26),
      subtasks: [["流程图", true], ["异常分支", true], ["高保真", false]] }),
    mkTask(p2.id, t2a, "首屏启动速度优化", { priority: "urgent", assignee: "小明", due: d(3), tags: ["性能"], estimate: 10, createdAt: d(-20),
      subtasks: [["启动耗时埋点", true], ["懒加载改造", false]],
      activity: [["小明", "冷启动 2.4s → 1.7s，还差首屏图片", d(-2)]] }),
    mkTask(p2.id, t2a, "推送权限引导弹窗", { priority: "high", assignee: "琳琳", due: d(-1), tags: ["体验"], estimate: 2, createdAt: d(-15) }),
    mkTask(p2.id, t2a, "消息中心列表页", { priority: "medium", assignee: "David", due: d(15), tags: ["前端"], estimate: 7, createdAt: d(-12) }),

    mkTask(p2.id, t2d, "项目脚手架搭建", { priority: "medium", assignee: "小明", due: d(-6), tags: ["架构"], estimate: 3, createdAt: d(-40), completedAt: d(-6) }),
    mkTask(p2.id, t2d, "设计稿切图规范", { priority: "low", assignee: "阿花", due: d(-4), tags: ["设计"], estimate: 2, createdAt: d(-26), completedAt: d(-4) }),
    mkTask(p2.id, t2d, "接口联调环境", { priority: "medium", assignee: "David", due: d(-2), tags: ["DevOps"], estimate: 4, createdAt: d(-22), completedAt: d(-2) }),
  );

  /* 两条依赖：让「阻塞」这一阶段在板子上真的看得见（子任务卡在上游没交付） */
  const byTitle = (t) => state.tasks.find(x => x.title === t);
  [["表单校验与错误提示统一", "首页组件化重构"], ["消息中心列表页", "首屏启动速度优化"]]
    .forEach(([child, parent]) => {
      const c = byTitle(child), p = byTitle(parent);
      if (c && p) c.blockedBy = [p.id];
    });


  /* 给「滚动排期」留锚点，三个字段各管一件事：
     demoBorn  建立日（本地日期串），顺延的绝对锚点，此后永不改写；
     demoShifted 已经整体平移过几天，只补差值，重复打开不会叠加；
     demoComments 种子自带评论条数，用来区分「种子的评论」与「用户写的评论」。 */
  const bornDay = dayLocal(today);
  state.meta.demoBorn = bornDay;
  state.meta.demoShifted = 0;
  state.meta.demoDay = bornDay;
  state.meta.demoComments = state.tasks.reduce((n, x) => n + x.comments.length, 0);
  ensureTaskCodes();
}

/* ---------- 工具 ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** 展示用的规则摘要：非法规则只回显原文，不让弹窗或卡片崩掉。 */
const recurLabel = (rule) => { try { return describeRecurRule(rule); } catch { return String(rule || ""); } };

const TOAST_MS = 2600;
function toast(msg, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  $("#toastBox").appendChild(el);
  /* 鼠标停在提示上就暂停——CSS 那边把倒计时条和淡出一起 pause，
     这里的移除定时器必须同时停，否则盯着看两秒半，条还停在半路，字却没了。 */
  let timer = 0;
  let left = TOAST_MS;
  let since = Date.now();
  const arm = () => {
    since = Date.now();
    timer = setTimeout(() => el.remove(), left);
  };
  el.addEventListener("mouseenter", () => {
    clearTimeout(timer);
    left = Math.max(500, left - (Date.now() - since));
  });
  el.addEventListener("mouseleave", arm);
  arm();
}

/* ---------- 点击反馈 ----------
   侧栏按钮点下去必须有「确实点到了」的实感：按下缩小、抬手扩散一圈涟漪，
   会改数据或切状态的再补一句提示。反馈全部落在 DOM 上（`.tap-once` / `.tap-ripple`），
   不是只翻一个内存标志位 —— 人眼看得见，E2E 也断言得到。 */
const TAP_FEEDBACK_MS = 620;

/** 一次点击的视觉反馈；重复点击会重播动画而不是叠加重放 */
function nudge(el) {
  if (!el || !el.isConnected) return;
  el.classList.remove("tap-once");
  void el.offsetWidth;                     // 强制回流：连点两次也能从头播
  el.classList.add("tap-once");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  // 连点时旧涟漪先摘掉：否则一次双击就留下两三个圆在按钮上爬
  el.querySelectorAll(".tap-ripple").forEach((n) => n.remove());
  const ripple = document.createElement("span");
  ripple.className = "tap-ripple";
  ripple.setAttribute("aria-hidden", "true");
  el.appendChild(ripple);
  setTimeout(() => {
    ripple.remove();
    el.classList.remove("tap-once");
  }, TAP_FEEDBACK_MS);
}

/**
 * 给一组按钮挂反馈。只加监听、不抢 onclick，
 * 所以原来那些 `onclick = ...` 的赋值行为完全不变，只是多了一层看得见的响应。
 */
function bindTapFeedback(selector) {
  for (const el of $$(selector)) {
    el.addEventListener("click", () => nudge(el));
  }
}

function getProject() { return state.projects.find(p => p.id === state.activeProjectId); }
function projectColumns(pid) { return state.columns.filter(c => c.projectId === pid).sort((a, b) => a.order - b.order); }
function columnTasks(cid) {
  return state.tasks
    .filter(t => t.columnId === cid && !t.archived && matchFilter(t))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
function isOverdue(t) {
  return t.due && !t.completedAt && new Date(t.due + "T23:59:59") < new Date();
}
function avatarColor(name) {
  let h = 0;
  for (const ch of name || "?") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
function fmtDue(t) {
  if (!t.due) return "";
  const diff = Math.round((new Date(t.due + "T00:00:00") - new Date(new Date().toDateString())) / DAY);
  if (diff === 0) return "今天截止";
  if (diff === 1) return "明天截止";
  if (diff < 0) return `逾期 ${-diff} 天`;
  return `${t.due.slice(5)} 截止`;
}
function subProgress(t) {
  if (!t.subtasks.length) return null;
  const done = t.subtasks.filter(s => s.done).length;
  return { done, total: t.subtasks.length, pct: Math.round(done / t.subtasks.length * 100) };
}

/* 前置依赖中仍未完成的部分；全部完成时不算阻塞 */
function blockedInfo(t) {
  if (!t.blockedBy.length) return null;
  const open = t.blockedBy
    .map(id => state.tasks.find(x => x.id === id))
    .filter(x => x && !x.completedAt && !x.archived);
  return open.length ? { count: open.length, titles: open.map(x => x.code || x.title) } : null;
}

/* 前置依赖成环检测：从候选依赖沿 blockedBy 走一遍，能回到自己说明成环。
 * 只做单向闭环判断，不影响「被谁阻塞」的反向查询 */
function wouldCycle(taskId, depId) {
  if (!taskId) return false;
  const seen = new Set();
  const stack = [depId];
  while (stack.length) {
    const id = stack.pop();
    if (id === taskId) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    const t = state.tasks.find(x => x.id === id);
    if (t) stack.push(...(t.blockedBy || []));
  }
  return false;
}

/* 删除任务时清掉其他任务对它的依赖，避免留下指向空 id 的悬空引用 */
function dropDependencies(ids) {
  const gone = new Set(ids);
  state.tasks.forEach(t => {
    if (t.blockedBy?.some(id => gone.has(id))) t.blockedBy = t.blockedBy.filter(id => !gone.has(id));
  });
}

function currentUserName() {
  return getSession()?.username || "本地用户";
}

/* 任务动态只保留最近 30 条，避免长期使用后单条任务无限膨胀 */
function logActivity(task, text) {
  if (!task) return;
  task.activity = Array.isArray(task.activity) ? task.activity : [];
  task.activity.unshift({ at: Date.now(), author: currentUserName(), text });
  task.activity = task.activity.slice(0, 30);
}

const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function fmtTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const diff = Date.now() - ts;
  if (diff < 60000) return "刚刚";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

let queryPlan = { sig: "", test: () => true, error: null, mode: "all" };

/** 查询编译结果按「查询串 + 列 + 自定义字段 + 当前用户」缓存，避免每条任务都重新解析 */
function ensureQueryPlan() {
  const sig = [
    state.filters.search,
    state.columns.map(c => `${c.id}:${c.name}`).join(","),
    state.customFields.map(f => f.key).join(","),
    currentUserName(),
  ].join("|");
  if (queryPlan.sig === sig) return queryPlan;
  const plan = compileQuery(state.filters.search, {
    columns: state.columns,
    me: currentUserName(),
    now: Date.now(),
    customFields: state.customFields,
  });
  queryPlan = { sig, ...plan };
  return queryPlan;
}

function updateQueryHint() {
  const el = $("#queryHint");
  if (!el) return;
  const plan = ensureQueryPlan();
  if (plan.error) {
    el.hidden = false;
    el.dataset.kind = "error";
    el.textContent = `${formatQueryError(plan.error)}（已按原文检索）`;
  } else if (plan.mode === "dsl") {
    el.hidden = false;
    el.dataset.kind = "ok";
    el.textContent = "已按查询语法筛选：支持 AND / OR / NOT、括号与 in (...)";
  } else {
    el.hidden = true;
    el.textContent = "";
  }
}

function matchFilter(t) {
  const f = state.filters;
  if (f.priority && t.priority !== f.priority) return false;
  if (f.tag && !t.tags.includes(f.tag)) return false;
  if (f.mine && !t.assignee) return false;
  if (f.search && !ensureQueryPlan().test(t)) return false;
  return true;
}

/* ---------- 渲染：侧边栏 ---------- */
function renderSidebar() {
  $("#projectList").innerHTML = state.projects.map(p => {
    const n = state.tasks.filter(t => t.projectId === p.id && !t.archived).length;
    return `<li data-pid="${p.id}" tabindex="0" role="button" aria-current="${p.id === state.activeProjectId}"
      class="${p.id === state.activeProjectId ? "active" : ""}">
      <span class="project-dot" style="background:${p.color}"></span>
      <span class="project-name">${esc(p.name)}</span>
      <span class="project-count">${n}</span>
    </li>`;
  }).join("");
  const activate = (li, viaKeyboard = false) => {
    const pid = li.dataset.pid;
    state.activeProjectId = pid;
    selected.clear();   // 切换项目后旧选择已无意义
    save(); renderAll();
    // 侧栏是整块重绘的：键盘切换后焦点会随着旧节点一起消失，
    // 不回填的话用户按一次 Enter 就被打回页面开头
    if (viaKeyboard) {
      const again = $$("#projectList li").find((n) => n.dataset.pid === pid);
      if (again) again.focus({ preventScroll: true });
    }
  };
  $$("#projectList li").forEach(li => {
    li.onclick = () => activate(li);
    // 侧栏项目以前只能用鼠标点：补上键盘路径，Enter / 空格都能切
    li.onkeydown = (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      activate(li, true);
    };
  });
}

/* ---------- 渲染：看板 ---------- */
/* 分批渲染：一列有几百张卡时，一次性 innerHTML 会明显卡（2000 条实测约 470ms）。
   只先画一批，剩下的交给「显示更多」。阈值取 120：常规项目用不到，
   一旦超过说明该看的是筛选而不是滚动。 */
const COLUMN_BATCH = 120;
const columnLimits = new Map();

function renderBoard() {
  const proj = getProject();
  const board = $("#board");
  if (!proj) { board.innerHTML = `<p style="color:var(--text-dim)">暂无项目，请先在左侧新建项目。</p>`; return; }
  board.innerHTML = projectColumns(proj.id).map(col => {
    const tasks = columnTasks(col.id);
    const over = col.wip > 0 && tasks.length > col.wip;
    const shown = tasks.slice(0, columnLimits.get(col.id) || COLUMN_BATCH);
    const rest = tasks.length - shown.length;
    return `
    <div class="column" data-cid="${col.id}">
      <div class="column-head">
        <h3>${esc(col.name)}</h3>
        <span class="column-count${over ? " over" : ""}" data-wip="${col.wip || 0}"
              title="点击设置在制品（WIP）上限${col.wip ? `，当前上限 ${col.wip}` : ""}">${tasks.length}${col.wip ? "/" + col.wip : ""}</span>
        <button class="icon-btn col-rename" title="重命名列">✎</button>
        <button class="icon-btn danger col-del" title="删除列">✕</button>
      </div>
      <div class="column-cards">
        ${shown.map(cardHTML).join("")}
        ${rest > 0 ? `<button class="column-more" data-cid="${col.id}">显示更多（还有 ${rest} 张）</button>` : ""}
      </div>
      <button class="column-add-card" data-cid="${col.id}">＋ 添加卡片</button>
    </div>`;
  }).join("");

  $$(".column-add-card").forEach(btn => btn.onclick = () => openTaskModal(null, btn.dataset.cid));

  // 展开下一批：先记滚动位置，重画后放回去，否则按一下就弹回顶部
  $$(".column-more").forEach(btn => btn.onclick = (e) => {
    const cid = e.target.closest(".column").dataset.cid;
    const scroller = e.target.closest(".column-cards");
    const keep = scroller ? scroller.scrollTop : 0;
    columnLimits.set(cid, (columnLimits.get(cid) || COLUMN_BATCH) + COLUMN_BATCH);
    renderBoard();
    const again = document.querySelector(`.column[data-cid="${cid}"] .column-cards`);
    if (again) again.scrollTop = keep;
  });
  $$(".col-rename").forEach(btn => btn.onclick = (e) => {
    const col = state.columns.find(c => c.id === e.target.closest(".column").dataset.cid);
    const name = prompt("新列名：", col.name);
    if (name && name.trim()) { col.name = name.trim(); save(); renderAll(); }
  });
  $$(".col-del").forEach(btn => btn.onclick = (e) => {
    const col = state.columns.find(c => c.id === e.target.closest(".column").dataset.cid);
    const n = state.tasks.filter(t => t.columnId === col.id).length;
    if (!confirm(`删除列「${col.name}」及其 ${n} 个任务？`)) return;
    state.columns = state.columns.filter(c => c.id !== col.id);
    state.tasks = state.tasks.filter(t => t.columnId !== col.id);
    save(); renderAll(); toast("列已删除", "success");
  });

  // 列头计数徽章兼作 WIP 设置入口
  $$(".column-count").forEach(el => el.onclick = () => {
    const col = state.columns.find(c => c.id === el.closest(".column").dataset.cid);
    if (!col) return;
    const input = prompt(`「${col.name}」的在制品上限（0 表示不限）：`, String(col.wip || 0));
    if (input === null) return;
    const n = Math.max(0, parseInt(input, 10) || 0);
    col.wip = n;
    save(); renderAll();
    toast(n ? `「${col.name}」WIP 上限设为 ${n}` : `「${col.name}」已取消 WIP 上限`, "info");
  });

  bindCardEvents();
  bindColumnDnD();
  $("#taskCount").textContent = `${state.tasks.filter(t => t.projectId === proj.id && !t.archived).length} 任务`;
  updateBatchBar();
}

/* 批量选择集合：只存 id，渲染时回读，避免 DOM 与状态双份真相 */
const selected = new Set();

function cardHTML(t) {
  const sp = subProgress(t);
  const dueCls = isOverdue(t) ? "overdue" : "";
  const blocked = blockedInfo(t);
  const chips = cardChips(t, state.customFields);
  const shown = t.subtasks.slice(0, 4);
  return `
  <article class="card priority-bar${selected.has(t.id) ? " selected" : ""}" draggable="true" tabindex="0" data-tid="${t.id}" data-priority="${t.priority}">
    <div class="card-top">
      <span class="card-code">${esc(t.code || "")}</span>
      ${approvalBadge(t.approval) ? `<span class="ap-chip ${approvalBadge(t.approval).tone}" title="${esc(approvalBadge(t.approval).title)}">${esc(approvalBadge(t.approval).label)}</span>` : ""}
      ${blocked ? `<span class="card-flag" title="等待：${esc(blocked.titles.join("、"))}">⛔ 阻塞 ${blocked.count}</span>` : ""}
      <label class="card-select" title="选择任务">
        <input type="checkbox" data-select="${t.id}" ${selected.has(t.id) ? "checked" : ""} aria-label="选择任务">
      </label>
    </div>
    <div class="card-title">${esc(t.title)}</div>
    ${t.desc ? `<div class="card-desc">${esc(t.desc)}</div>` : ""}
    <div class="card-meta">
      ${t.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}
      ${t.due ? `<span class="due ${dueCls}">⏰ ${fmtDue(t)}</span>` : ""}
      ${t.estimate ? `<span class="due">⏱ ${t.estimate}h</span>` : ""}
      ${t.recurrence ? `<span class="due recur" title="${esc(recurLabel(t.recurrence))}">↻ 重复</span>` : ""}
      ${t.assignee ? `<span class="assignee-chip"><span class="avatar" style="background:${avatarColor(t.assignee)}">${esc(t.assignee[0])}</span>${esc(t.assignee)}</span>` : ""}
    </div>
    ${chips.length ? `<div class="card-chips">${chips.map(c => `<span class="cf-chip"><b>${esc(c.label)}</b> ${esc(c.text)}</span>`).join("")}</div>` : ""}
    ${sp ? `<div class="subtask-progress"><div style="width:${sp.pct}%"></div></div>` : ""}
    ${shown.length ? `<div class="card-subs">
      ${shown.map((s, i) => `<label class="card-sub ${s.done ? "done" : ""}">
        <input type="checkbox" data-sub="${i}" ${s.done ? "checked" : ""}>
        <span>${esc(s.text)}</span>
      </label>`).join("")}
      ${t.subtasks.length > shown.length ? `<span class="card-subtask-text">还有 ${t.subtasks.length - shown.length} 条子任务</span>` : ""}
    </div>` : ""}
  </article>`;
}

let draggingNow = false;
function bindCardEvents() {
  // 卡片上的勾选框：只改状态，不触发“打开任务”
  $$(".card [data-select]").forEach(box => {
    box.onclick = (e) => e.stopPropagation();
    box.onchange = (e) => {
      const id = e.target.dataset.select;
      if (e.target.checked) selected.add(id); else selected.delete(id);
      e.target.closest(".card").classList.toggle("selected", e.target.checked);
      updateBatchBar();
    };
  });

  // 子任务直接勾选：立即落库，卡片进度条随之刷新
  $$(".card-sub input").forEach(box => {
    box.onclick = (e) => e.stopPropagation();
    box.onchange = (e) => {
      const card = e.target.closest(".card");
      const task = state.tasks.find(t => t.id === card.dataset.tid);
      const idx = Number(e.target.dataset.sub);
      if (!task || !task.subtasks[idx]) return;
      task.subtasks[idx].done = e.target.checked;
      const sp = subProgress(task);
      if (sp && sp.pct === 100) logActivity(task, "子任务全部完成");
      save();
      renderAll();
      if (sp && sp.pct === 100) toast(`「${task.title}」子任务全部完成 🎉`, "success");
    };
  });

  $$(".card").forEach(card => {
    card.onclick = (e) => {
      if (draggingNow) return;
      if (e.target.closest(".card-sub, .card-select")) return;  // 勾选区不打开弹窗
      openTaskModal(card.dataset.tid);
    };
    // 键盘路径：Tab 能进卡片，Enter / 空格打开。只认卡片本身聚焦的情况，
    // 卡片里的勾选框、子任务输入自己处理按键，别被这里抢走。
    card.addEventListener("keydown", (e) => {
      if (e.target !== card) return;
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      openTaskModal(card.dataset.tid);
    });
    card.addEventListener("dragstart", (e) => {
      draggingNow = true;
      e.dataTransfer.setData("text/plain", card.dataset.tid);
      e.dataTransfer.effectAllowed = "move";
      card.classList.add("dragging");
    });
    card.addEventListener("dragend", () => {
      card.classList.remove("dragging");
      setTimeout(() => { draggingNow = false; }, 0);
    });
  });
}

/* 列间拖拽：插入到鼠标所在位置之前 */
function bindColumnDnD() {
  $$(".column").forEach(colEl => {
    const cardsEl = colEl.querySelector(".column-cards");
    colEl.addEventListener("dragover", (e) => {
      e.preventDefault();
      colEl.classList.add("drag-over");
      const dragging = $(".card.dragging");
      if (!dragging) return;
      const after = getCardAfter(cardsEl, e.clientY);
      if (after == null) cardsEl.appendChild(dragging);
      else cardsEl.insertBefore(dragging, after);
    });
    colEl.addEventListener("dragleave", (e) => {
      if (!colEl.contains(e.relatedTarget)) colEl.classList.remove("drag-over");
    });
    colEl.addEventListener("drop", (e) => {
      e.preventDefault();
      colEl.classList.remove("drag-over");
      const tid = e.dataTransfer.getData("text/plain");
      const task = state.tasks.find(t => t.id === tid);
      if (!task) return;
      const fromId = task.columnId;
      const col = state.columns.find(c => c.id === colEl.dataset.cid);
      if (!col) { renderAll(); return; }

      // 流转规则是硬门槛：不满足就整列重绘，把 DOM 上的临时移动撤回去
      const verdict = checkTransition({
        task, toColumnId: col.id, columns: state.columns,
        workflow: state.workflow, customFields: state.customFields, tasks: state.tasks,
      });
      if (!verdict.ok) { toast(verdict.reason, "error"); renderAll(); return; }

      mark("移动任务");
      task.columnId = col.id;
      // 先按 DOM 顺序回写整列 order，再走统一的完成 / 流转联动
      [...cardsEl.querySelectorAll(".card")].forEach((el, i) => {
        const t = state.tasks.find(t2 => t2.id === el.dataset.tid);
        if (t) t.order = i;
      });
      commitColumnChange(task, col, fromId);
      save(); renderAll();
    });
  });
}
function getCardAfter(cardsEl, y) {
  const cards = [...cardsEl.querySelectorAll(".card:not(.dragging)")];
  return cards.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) return { offset, element: child };
    return closest;
  }, { offset: -Infinity, element: null }).element;
}

/* ---------- 批量操作 ---------- */
function batchTasks() {
  return state.tasks.filter(t => selected.has(t.id));
}

function updateBatchBar() {
  const bar = $("#batchBar");
  if (!bar) return;
  // 选择集可能残留已删除 / 已归档 / 其他项目的 id，先剔除再决定是否显示
  const alive = new Set(state.tasks.filter(t => t.projectId === state.activeProjectId && !t.archived).map(t => t.id));
  [...selected].forEach(id => { if (!alive.has(id)) selected.delete(id); });
  bar.hidden = selected.size === 0 || !["board", "list"].includes(state.view);
  if (bar.hidden) return;
  $("#batchCount").textContent = selected.size;
  const proj = getProject();
  const cols = proj ? projectColumns(proj.id) : [];
  const prev = $("#batchColumn").value;
  $("#batchColumn").innerHTML = cols.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  if (cols.some(c => c.id === prev)) $("#batchColumn").value = prev;
}

function clearSelection() {
  selected.clear();
  renderAll();
}

$("#batchClear").onclick = clearSelection;

$("#batchMove").onclick = () => {
  const colId = $("#batchColumn").value;
  const col = state.columns.find(c => c.id === colId);
  const list = batchTasks();
  if (!col || !list.length) return;

  // 批量移动同样受流转规则约束：逐条校验，被拦下的不写
  const allowed = list.filter(t => checkTransition({
    task: t, toColumnId: colId, columns: state.columns,
    workflow: state.workflow, customFields: state.customFields, tasks: state.tasks,
  }).ok);
  const blocked = list.length - allowed.length;
  if (!allowed.length) { toast("所选任务都不满足目标列的流转规则", "error"); return; }

  mark("批量移动");
  let base = state.tasks.filter(t => t.columnId === colId && !t.archived).length;
  const isDone = /完成|done/i.test(col.name);
  allowed.forEach(t => {
    const fromId = t.columnId;
    if (t.columnId !== colId) t.order = base++;
    t.columnId = colId;
    if (isDone) {
      if (!t.completedAt) t.completedAt = Date.now();
    } else {
      t.completedAt = null;
    }
    logActivity(t, `批量移动到「${col.name}」`);
    runAutomations({ type: "task.moved", toColumnId: colId, fromColumnId: fromId }, t);
  });
  audit("批量移动", `${allowed.length} 个任务 → ${col.name}${blocked ? `，${blocked} 个被规则拦下` : ""}`);
  save();
  selected.clear();
  renderAll();
  toast(`已移动 ${allowed.length} 个任务到「${col.name}」${blocked ? `，${blocked} 个被流转规则拦下` : ""}`, blocked ? "info" : "success");
};

$("#batchPriority").onchange = (e) => {
  const p = e.target.value;
  if (!p) return;
  const list = batchTasks();
  mark("批量改优先级");
  list.forEach(t => {
    t.priority = p;
    logActivity(t, `优先级改为${PRIORITY_LABEL[p]}`);
  });
  audit("批量改优先级", `${list.length} 个任务 → ${PRIORITY_LABEL[p]}`);
  save();
  selected.clear();
  renderAll();
  toast(`已把 ${list.length} 个任务设为${PRIORITY_LABEL[p]}优先级`, "success");
};

$("#batchArchive").onclick = () => {
  const list = batchTasks();
  if (!list.length) return;
  if (!confirm(`归档选中的 ${list.length} 个任务？`)) return;
  mark("批量归档");
  list.forEach(t => { t.archived = true; logActivity(t, "批量归档"); });
  audit("批量归档", `${list.length} 个任务`);
  save();
  selected.clear();
  renderAll();
  toast(`已归档 ${list.length} 个任务`, "success");
};

$("#batchDelete").onclick = () => {
  const list = batchTasks();
  if (!list.length) return;
  if (!confirm(`彻底删除选中的 ${list.length} 个任务？不可恢复。`)) return;
  const ids = new Set(list.map(t => t.id));
  mark("批量删除");
  state.tasks = state.tasks.filter(t => !ids.has(t.id));
  dropDependencies([...ids]);
  audit("批量删除", `${list.length} 个任务`);
  save();
  selected.clear();
  renderAll();
  toast(`已删除 ${list.length} 个任务`, "success");
};

/* ---------- 渲染：仪表盘 ---------- */
/* ---------- 动态效果：只解释「数变了」，不做无意义装饰 ---------- */

/* 上一次画仪表盘时的数据指纹；空串表示强制重播（切换视图时重置） */
let lastDashKey = "";
/* 刚切进仪表盘：数字从 0 重新滚一遍，而不是从上一次的终值原地不动 */
let dashEntered = false;

/** 系统是否要求减少动效：是则数字直接落位、图表揭开，不走补间 */
function prefersReducedMotion() {
  return typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* 每个统计值各有一个 rAF，连点/连续新增时取消上一轮，避免两段补间打架 */
const STAT_RAF = new Map();

/**
 * 统计数字补间：从上一个值滚动到新值。
 * 第一次渲染没有上一个值时直接落位——从 0 滚到 0 会让人误以为卡住了。
 */
function setStat(sel, value, animate, fromZero = false) {
  const el = $(sel);
  if (!el) return;
  const to = Number(value) || 0;
  // 首次渲染或刚切进视图时没有「上一个值」可言，从 0 开始滚；
  // 数据变化时则从当前显示值平滑过渡，避免数字先跳回 0 再涨上去
  const from = fromZero || el.dataset.value === undefined ? 0 : Number(el.dataset.value);
  el.dataset.value = String(to);
  const prev = STAT_RAF.get(el);
  if (prev) { cancelAnimationFrame(prev); STAT_RAF.delete(el); }
  if (!animate || !Number.isFinite(from) || from === to || prefersReducedMotion()) {
    el.textContent = String(to);
    el.dataset.count = "done";
    return;
  }
  el.dataset.count = "running";
  el.textContent = String(from); // 先落到起点，否则第一帧之前会短暂显示上一次的终值
  const started = performance.now();
  const DUR = 620;
  const step = (now) => {
    const t = Math.min(1, (now - started) / DUR);
    const p = 1 - Math.pow(1 - t, 3); // easeOutCubic：先快后慢，收尾不突兀
    el.textContent = String(Math.round(from + (to - from) * p));
    if (t < 1) {
      STAT_RAF.set(el, requestAnimationFrame(step));
    } else {
      el.textContent = String(to);
      el.dataset.count = "done";
      STAT_RAF.delete(el);
    }
  };
  STAT_RAF.set(el, requestAnimationFrame(step));
}

/**
 * 圆环入场：按进度重画，而不是给画布挂 CSS 遮罩。
 *
 * 遮罩方案（conic-gradient + 豁免圆盘）在几何上依赖「画布 CSS 尺寸 = 位图尺寸」，
 * 但 .chart-card canvas 是 width:100% + height:auto，卡片一宽一窄，遮罩的圆心与半径
 * 就和真实圆环对不上：轻则啃掉一圈边，重则整圈被豁免、动画等于没播。
 * 重画的几何来自当前位图尺寸，永远贴合；底环/底图也始终保持完整。
 */
const RING_RAF = new Map();

function animateRing(cv, paint, ms = 780) {
  if (!cv) return;
  const prev = RING_RAF.get(cv);
  if (prev) cancelAnimationFrame(prev);
  RING_RAF.delete(cv);
  cv.dataset.ringProgress = "1";
  if (prefersReducedMotion()) {
    paint(1);
    return;
  }
  const started = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - started) / ms);
    const p = 1 - Math.pow(1 - t, 3); // easeOutCubic，和其他补间同一个手感
    cv.dataset.ringProgress = p.toFixed(3);
    paint(p);
    if (t < 1) RING_RAF.set(cv, requestAnimationFrame(step));
    else { RING_RAF.delete(cv); cv.dataset.ringProgress = "1"; paint(1); }
  };
  RING_RAF.set(cv, requestAnimationFrame(step));
}

/**
 * 重新触发仪表盘的入场动画。
 * dashboard 的 DOM 常驻，仅切换 hidden 不会重播 CSS 动画；
 * 读一次 offsetWidth 强制回流，浏览器才会把同名动画当成新的一次。
 */
function replayDashboardIntro() {
  const view = $("#view-dashboard");
  if (!view) return;
  view.classList.remove("dash-anim");
  void view.offsetWidth;
  view.classList.add("dash-anim");
}

/* 入场类名一律只挂一次：800ms 后摘掉，之后的重绘就不会再闪一下 */
const INTRO_TIMERS = new Map();
function playIntro(el, cls, ms) {
  if (!el) return;
  clearTimeout(INTRO_TIMERS.get(el));
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  INTRO_TIMERS.set(el, setTimeout(() => {
    el.classList.remove(cls);
    INTRO_TIMERS.delete(el);
  }, ms));
}

/* ---------- 仪表盘布局：顺序与显隐 ---------- */
let layoutEditing = false;
/** 卡片元信息按 key 查标题，界面上提到某张卡片时用得上 */
const DASHBOARD_META = new Map(DASHBOARD_CARDS.map((c) => [c.key, c]));

function dashboardLayout() {
  return normalizeLayout(state.dashboard);
}

/* 顺序只在同一容器内生效：chart-row 与 insight-grid 的格子宽度不同，
   跨容器移动会把宽卡挤进窄格，版式立刻塌。显隐则是全局的——看不见就是看不见。 */
function applyDashboardLayout() {
  const root = $("#view-dashboard");
  if (!root) return;
  const layout = dashboardLayout();
  root.querySelectorAll(".chart-row, .insight-grid").forEach((box) => {
    const cards = [...box.querySelectorAll(":scope > [data-card]")];
    if (!cards.length) return;
    const byKey = new Map(cards.map((c) => [c.dataset.card, c]));
    for (const key of orderFor(cards.map((c) => c.dataset.card), layout)) {
      const card = byKey.get(key);
      if (card) box.appendChild(card);
    }
  });

  root.querySelectorAll("[data-card]").forEach((card) => {
    const key = card.dataset.card;
    card.hidden = !isVisible(layout, key);
    card.classList.toggle("layout-editing", layoutEditing);
    // 只在卡片末尾放一条工具条，编辑态才显示；不用重建 DOM，切来切去没有额外开销
    let tools = card.querySelector(":scope > .card-tools");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "card-tools";
      tools.innerHTML = '<button type="button" data-move="up" title="上移">↑</button>' +
        '<button type="button" data-move="down" title="下移">↓</button>' +
        '<button type="button" data-hide="1" title="显示 / 隐藏">⊘</button>';
      card.appendChild(tools);
    }
  });
}

function ensureDashboardLayoutHandlers() {
  const root = $("#view-dashboard");
  if (!root || root.dataset.layoutReady === "1") return;
  root.dataset.layoutReady = "1";
  root.addEventListener("click", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    const btn = target?.closest("[data-move], [data-hide]");
    if (!btn || !layoutEditing) return;
    const card = btn.closest("[data-card]");
    if (!card) return;
    const key = card.dataset.card;
    const siblings = [...card.parentElement.querySelectorAll(":scope > [data-card]")].map((c) => c.dataset.card);
    state.dashboard = btn.dataset.hide
      ? toggleHidden(state.dashboard, key)
      : moveCard(state.dashboard, key, btn.dataset.move === "up" ? "up" : "down", siblings);
    save();
    applyDashboardLayout();
    renderDashboard();
  });

  // 隐藏的卡片在编辑态里要能找回来：否则隐藏即失踪
  const hiddenBar = document.createElement("div");
  hiddenBar.className = "hidden-cards";
  hiddenBar.hidden = true;
  hiddenBar.innerHTML = '<span>已隐藏：</span><div class="hidden-list"></div>';
  root.querySelector(".section-head")?.after(hiddenBar);
}

function renderHiddenCardsBar() {
  const bar = $(".hidden-cards");
  if (!bar) return;
  const layout = dashboardLayout();
  bar.hidden = !layoutEditing || layout.hidden.length === 0;
  const list = bar.querySelector(".hidden-list");
  if (!list) return;
  list.replaceChildren(...layout.hidden.map((key) => {
    const meta = DASHBOARD_META.get(key);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hidden-chip";
    btn.dataset.restore = key;
    btn.textContent = `+ ${meta?.title || key}`;
    btn.onclick = () => {
      state.dashboard = toggleHidden(state.dashboard, key);
      save();
      applyDashboardLayout();
      renderDashboard();
    };
    return btn;
  }));
}

/* ---------- 风险登记 ---------- */
function renderRiskCard(risks) {
  const list = $("#riskList");
  if (!list) return;
  const stat = summarizeRisks(risks);
  const { items, rest } = topRisks(risks, 5);

  const badge = $("#riskCount");
  if (badge) {
    badge.hidden = stat.total === 0;
    badge.textContent = `${stat.total} 条`;
    badge.className = `risk-badge ${stat.worst ? LEVEL_TONE[stat.worst] : ""}`;
  }

  if (!items.length) {
    list.innerHTML = '<li class="risk-empty">没有发现风险：没有逾期、没有无人认领的高优先级任务，WIP 也没超。</li>';
  } else {
    list.innerHTML = items.map((r) => `
      <li class="risk-item" data-level="${r.level}" data-task="${esc(r.taskId || "")}">
        <span class="risk-level ${LEVEL_TONE[r.level]}">${esc(LEVEL_LABEL[r.level])}</span>
        <span class="risk-body">
          <b>${esc(r.title)}</b>
          <em>${esc(r.detail)}</em>
        </span>
        <span class="risk-kind">${esc(KINDS[r.kind] || r.kind)}</span>
      </li>`).join("");
  }

  list.querySelectorAll(".risk-item[data-task]").forEach((li) => {
    const id = li.dataset.task;
    if (!id) return;
    li.tabIndex = 0;
    li.title = "点开这张任务";
    const open = () => openTaskModal(id);
    li.onclick = open;
    li.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
  });

  const note = $("#riskNote");
  if (note) {
    const parts = [];
    if (stat.byLevel.critical) parts.push(`严重 ${stat.byLevel.critical} 条`);
    if (stat.byLevel.high) parts.push(`高 ${stat.byLevel.high} 条`);
    if (stat.byLevel.medium) parts.push(`中 ${stat.byLevel.medium} 条`);
    note.textContent = stat.total
      ? `${parts.join(" · ")}${rest > 0 ? ` · 另有 ${rest} 条未列出` : ""}`
      : "规则：逾期、高优先级无人认领、14 天未变动、WIP 超限、临近截止仍停在首列";
  }
}

/* 图表命中区：绘制时顺手登记，点击时按图形语义判读。
   存成 Map 而不是 DOM，是因为扇形/热力格没有对应的 DOM 节点；
   每张图的坐标系都是位图坐标，点击时先换算再判读。 */
const CHART_HITS = new Map();
function recordHits(id, regions) {
  if (regions && regions.length) CHART_HITS.set(id, regions);
  else CHART_HITS.delete(id);
}

function renderDashboard() {
  const proj = getProject();
  if (!proj) return;
  // 先把卡片顺序与显隐落地，再画图：canvas 的尺寸取决于它在版式里的位置
  ensureDashboardLayoutHandlers();
  applyDashboardLayout();
  renderHiddenCardsBar();
  const tasks = state.tasks.filter(t => t.projectId === proj.id && !t.archived);
  const done = tasks.filter(t => t.completedAt);
  const active = tasks.filter(t => !t.completedAt);
  const overdue = tasks.filter(isOverdue);

  // 只有「数据或项目真的变了」才播入场：切主题、开合弹窗不该让图表重来一遍
  const dashKey = [proj.id, tasks.length, done.length, active.length, overdue.length].join("|");
  const fresh = dashKey !== lastDashKey;
  lastDashKey = dashKey;
  const entered = dashEntered;
  dashEntered = false;

  setStat("#statTotal", tasks.length, fresh, entered);
  setStat("#statDone", done.length, fresh, entered);
  setStat("#statActive", active.length, fresh, entered);
  setStat("#statOverdue", overdue.length, fresh, entered);

  drawSpark("sparkTotal", tasks.map(t => t.createdAt), "#4f6ef7");
  drawSpark("sparkDone", done.map(t => t.completedAt || 0), "#22a06b");
  drawSpark("sparkActive", active.map(t => t.createdAt), "#2f8ceb");
  drawSpark("sparkOverdue", overdue.map(t => new Date(t.due).getTime()), "#e5484d");

  const style = getComputedStyle(document.documentElement);
  const textColor = style.getPropertyValue("--text-dim").trim() || "#888";

  // 状态分布（环形图）
  const statusData = projectColumns(proj.id).map(c => ({
    label: c.name, value: state.tasks.filter(t => t.columnId === c.id && !t.archived).length,
    columnId: c.id,
  }));
  drawDonut("chartStatus", statusData, textColor);

  // 优先级分布（横向条形）
  drawBars("chartPriority", PRIORITIES.map(p => ({
    label: PRIORITY_LABEL[p], value: tasks.filter(t => t.priority === p).length,
    color: PRIORITY_COLOR[p], hit: { chart: "priority", priority: p },
  })), textColor);

  // 最近 7 天完成趋势（折线）
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i));
    const next = d.getTime() + DAY;
    return {
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      value: done.filter(t => t.completedAt && t.completedAt >= d.getTime() && t.completedAt < next).length,
      dayStart: d.getTime(),
      hit: { chart: "trend", dayStart: d.getTime() },
    };
  });
  drawLine("chartTrend", days, textColor);

  // 成员负载
  const byPerson = {};
  tasks.forEach(t => { if (t.assignee) byPerson[t.assignee] = (byPerson[t.assignee] || 0) + (t.estimate || 1); });
  drawBars("chartAssignee", Object.entries(byPerson)
    .sort((a, b) => b[1] - a[1])
    .map(([label, value], i) => ({ label, value, color: PALETTE[i % PALETTE.length], hit: { chart: "assignee", name: label } })), textColor);

  // 完成率：带圆形底环的扇形图
  drawCompletionDonut("chartCompletion", done.length, tasks.length, textColor);

  // 近 14 天任务流动（新建 / 完成双折线）
  const flowCreated = [];
  const flowDone = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const next = d.getTime() + DAY;
    flowCreated.push(tasks.filter(t => t.createdAt >= d.getTime() && t.createdAt < next).length);
    flowDone.push(done.filter(t => t.completedAt && t.completedAt >= d.getTime() && t.completedAt < next).length);
  }
  drawFlowLine("chartFlow", flowCreated, flowDone, textColor);

  // 优先级 × 阶段热力矩阵
  const stageCols = projectColumns(proj.id);
  drawHeatmap(
    "chartHeatmap",
    PRIORITIES.map(p => ({ label: PRIORITY_LABEL[p], color: PRIORITY_COLOR[p], key: p })),
    stageCols.map(c => ({ id: c.id, name: c.name })),
    PRIORITIES.map(p => stageCols.map(c =>
      tasks.filter(t => t.priority === p && t.columnId === c.id).length)),
    textColor
  );

  // 燃尽图：以当前项目总任务为固定范围，逐日扣减已完成量；范围固定才符合燃尽图的读法
  const burndown = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const dayEnd = d.getTime() + DAY;
    const finished = tasks.filter(t => t.completedAt && t.completedAt < dayEnd).length;
    burndown.push({
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      value: Math.max(0, tasks.length - finished),
      dayEnd,
      hit: { chart: "burndown", dayEnd },
    });
  }
  drawBurndown("chartBurndown", burndown, textColor);

  // 周期分布：从创建到完成的自然日跨度
  const durations = done.map(t => Math.max(0, (t.completedAt - t.createdAt) / DAY));
  drawBars("chartCycle", [
    { label: "当天", value: durations.filter(d => d < 1).length, color: "#22a06b", hit: { chart: "cycle", bucket: "same" } },
    { label: "1–2 天", value: durations.filter(d => d >= 1 && d < 3).length, color: "#4f6ef7", hit: { chart: "cycle", bucket: "1-2" } },
    { label: "3–5 天", value: durations.filter(d => d >= 3 && d < 6).length, color: "#f59e0b", hit: { chart: "cycle", bucket: "3-5" } },
    { label: ">5 天", value: durations.filter(d => d >= 6).length, color: "#e5484d", hit: { chart: "cycle", bucket: "gt5" } },
  ], textColor);
  const note = $("#cycleNote");
  if (note) {
    note.textContent = durations.length
      ? `平均周期 ${(durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)} 天 · 样本 ${durations.length} 个已完成任务`
      : "还没有已完成任务，周期数据会在任务完成后生成";
  }

  // 风险登记：从任务现状推导，不需要用户另外维护一张表
  renderRiskCard(collectRisks({ tasks, columns: projectColumns(proj.id), now: Date.now() }));

  if (fresh) {
    replayDashboardIntro();
    // 两个圆环各自重画入场：饼图从 12 点逆时针摊开，进度环从 12 点顺时针长出来
    animateRing($("#chartStatus"), (p) => drawDonut("chartStatus", statusData, textColor, p));
    animateRing($("#chartCompletion"), (p) =>
      drawCompletionDonut("chartCompletion", done.length, tasks.length, textColor, p));
  }
}

/* 燃尽图：实际剩余折线 + 理想进度虚线 */
function drawBurndown(id, data, textColor) {
  const { ctx, w, h } = chartCtx(id);
  const pad = { l: 36, r: 14, t: 18, b: 30 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const max = Math.max(1, ...data.map(d => d.value));
  const px = (i) => pad.l + (data.length > 1 ? i / (data.length - 1) : 0.5) * iw;
  const py = (v) => pad.t + ih - (v / max) * ih;

  ctx.lineWidth = 1;
  ctx.strokeStyle = cssVar("--border", "#e7eaf2");
  ctx.setLineDash([4, 4]);
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + ih * i / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
  }
  ctx.setLineDash([]);

  if (data.length) {
    // 理想线：从首日剩余量匀速降到 0
    ctx.beginPath();
    ctx.moveTo(px(0), py(data[0].value));
    ctx.lineTo(px(data.length - 1), py(0));
    ctx.strokeStyle = cssVar("--text-faint", "#a3abbb");
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    const grad = ctx.createLinearGradient(0, pad.t, 0, h - pad.b);
    grad.addColorStop(0, hexToRgba("#4f6ef7", .26));
    grad.addColorStop(1, hexToRgba("#4f6ef7", 0));
    ctx.beginPath();
    data.forEach((d, i) => i ? ctx.lineTo(px(i), py(d.value)) : ctx.moveTo(px(i), py(d.value)));
    ctx.lineTo(px(data.length - 1), h - pad.b);
    ctx.lineTo(px(0), h - pad.b);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    data.forEach((d, i) => i ? ctx.lineTo(px(i), py(d.value)) : ctx.moveTo(px(i), py(d.value)));
    ctx.strokeStyle = "#4f6ef7";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();

    data.forEach((d, i) => {
      if (i % 3 !== 0 && i !== data.length - 1) return;
      ctx.beginPath();
      ctx.arc(px(i), py(d.value), 3, 0, Math.PI * 2);
      ctx.fillStyle = "#4f6ef7";
      ctx.fill();
    });
  }

  ctx.fillStyle = textColor;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(String(max), pad.l - 6, pad.t + 4);
  ctx.fillText("0", pad.l - 6, h - pad.b + 3);
  ctx.textAlign = "center";
  data.forEach((d, i) => {
    if (i % 3 !== 0 && i !== data.length - 1) return;
    ctx.fillText(d.label, px(i), h - 10);
  });
  const hits = [];
  data.forEach((d, i) => {
    if (!d.hit) return;
    hits.push({
      type: "band", cx: px(i), half: iw / Math.max(1, (data.length - 1) * 2),
      hit: d.hit, label: d.label, value: d.value,
    });
  });
  recordHits(id, hits);
}

/* sparkline：按时间戳画累计折线 */
function drawSpark(id, timestamps, color) {
  const cv = document.getElementById(id);
  const ctx = cv.getContext("2d");
  const w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  if (!timestamps.length) {
    ctx.strokeStyle = "#ccc"; ctx.beginPath(); ctx.moveTo(0, h - 2); ctx.lineTo(w, h - 2); ctx.stroke();
    return;
  }
  const sorted = [...timestamps].sort((a, b) => a - b);
  const cum = sorted.map((_, i) => i + 1);
  const min = Math.min(...sorted), max = Math.max(...sorted) || 1;
  const span = Math.max(max - min, DAY);
  const pts = sorted.map((ts, i) => [
    ((ts - min) / span) * (w - 4) + 2,
    h - 3 - (cum[i] / cum.length) * (h - 8),
  ]);
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke();
  ctx.lineTo(pts.at(-1)[0], h); ctx.lineTo(pts[0][0], h); ctx.closePath();
  ctx.fillStyle = color + "22"; ctx.fill();
}

function cssVar(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}
function hexToRgba(hex, alpha) {
  const n = parseInt(String(hex).replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function chartCtx(id) {
  const cv = document.getElementById(id);
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  return { cv, ctx, w: cv.width, h: cv.height };
}

/**
 * 状态分布饼图。progress < 1 时把扇区裁进「从 12 点逆时针展开的扇形」里，
 * 底环、图例、圆心总数始终完整——这样入场像「扇子摊开」，而不是整块内容被啃掉一角。
 */
function drawDonut(id, data, textColor, progress = 1) {
  const { ctx, w, h } = chartCtx(id);
  const total = data.reduce((s, d) => s + d.value, 0);
  // 右侧预留独立图例区，避免文字压在圆环上
  const legendWidth = 160;
  const chartWidth = w - legendWidth;
  const cx = chartWidth / 2;
  const cy = h / 2;
  const r = Math.min(h / 2 - 28, chartWidth / 2 - 20);
  const rIn = Math.max(r - 26, 12);
  const legendX = chartWidth + 8;
  // 命中区在绘制时登记：扇区按角度与半径，图例按矩形
  const hits = [];

  // 圆形底环：先画出完整轨迹，再叠加扇区，空数据也能看到图表轮廓
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.arc(cx, cy, rIn, 0, Math.PI * 2, true);
  ctx.fillStyle = cssVar("--panel-3", "#eef1f8");
  ctx.fill();

  if (!total) {
    ctx.fillStyle = textColor;
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("暂无数据", cx, cy);
    recordHits(id, []);
    return;
  }

  const sweep = Math.PI * 2 * Math.max(0, Math.min(1, progress));
  ctx.save();
  if (sweep < Math.PI * 2 - 1e-6) {
    // 扇形区间是 [12点 - sweep, 12点]，也就是从 12 点往逆时针方向张开
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r + 2, -Math.PI / 2 - sweep, -Math.PI / 2, false);
    ctx.closePath();
    ctx.clip();
  }
  let ang = -Math.PI / 2;
  data.forEach((d, i) => {
    if (!d.value) return;
    const a2 = ang + (d.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, ang, a2);
    ctx.arc(cx, cy, rIn, a2, ang, true);
    ctx.closePath();
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.fill();
    if (d.columnId) {
      hits.push({
        type: "sector", cx, cy, r0: rIn, r1: r,
        a0: ang, a1: a2,
        hit: { chart: "status", columnId: d.columnId }, label: d.label, value: d.value,
      });
    }
    ang = a2;
  });
  ctx.restore();

  // 图例与圆心总数不受扇形裁切影响：它们不是「正在长出来的部分」
  // 图例与圆心总数不受扇形裁切影响：它们不是「正在长出来的部分」。
  // canvas 会被 CSS 缩到约 0.77 显示，位图 12px 的字落到屏幕上只剩 9px，
  // 因此这里统一按「放大一档」排版：15px 字 / 13px 色块 / 24px 行距。
  const LEGEND_ROW = 24;
  const legendStart = cy - Math.min(data.length, 8) * (LEGEND_ROW / 2);
  const legendRows = [];
  data.forEach((d, i) => {
    const ly = legendStart + i * LEGEND_ROW;
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.fillRect(legendX, ly - 7, 13, 13);
    ctx.fillStyle = textColor;
    ctx.font = "15px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${d.label}  ${d.value}`, legendX + 21, ly + 5);
    if (d.columnId) {
      legendRows.push({
        row: i,
        hit: { chart: "status", columnId: d.columnId }, label: d.label, value: d.value,
      });
    }
  });
  // 命中区交给纯函数生成：相邻行留重叠、横向铺满图例带，参数跟着排版一起走。
  // 早先手写 h=17 / 行距 18，中间那条 1px 缝会让「点图例正中间」判成未命中。
  hits.push(...legendHitRects(legendRows, {
    x: legendX - 8, top: legendStart - LEGEND_ROW / 2,
    width: w - legendX + 8, rowHeight: LEGEND_ROW, pad: 2,
  }));
  ctx.fillStyle = textColor;
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(total, cx, cy + 6);
  recordHits(id, hits);
}

function drawBars(id, data, textColor) {
  const { ctx, w, h } = chartCtx(id);
  const max = Math.max(...data.map(d => d.value), 1);
  const pad = 40, bw = (w - pad * 2) / Math.max(data.length, 1);
  const hits = [];
  data.forEach((d, i) => {
    const bh = (d.value / max) * (h - 70);
    const x = pad + i * bw + bw * 0.18;
    const y = h - 30 - bh;
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.roundRect(x, y, bw * 0.64, Math.max(bh, 2), 4);
    ctx.fill();
    ctx.fillStyle = textColor; ctx.font = "12px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(d.value, x + bw * 0.32, y - 6);
    ctx.fillText(d.label, x + bw * 0.32, h - 10);
    if (d.hit) {
      hits.push({ type: "band", cx: x + bw * 0.32, half: bw * 0.36, hit: d.hit, label: d.label, value: d.value });
    }
  });
  recordHits(id, hits);
}

function drawLine(id, data, textColor) {
  const { ctx, w, h } = chartCtx(id);
  const max = Math.max(...data.map(d => d.value), 1);
  const pad = 40;
  const pts = data.map((d, i) => [
    pad + (i / (data.length - 1)) * (w - pad * 2),
    h - 30 - (d.value / max) * (h - 70),
  ]);
  const stepX = data.length > 1 ? (w - pad * 2) / (data.length - 1) : w;
  ctx.strokeStyle = textColor + "55";
  ctx.beginPath(); ctx.moveTo(pad, h - 30); ctx.lineTo(w - pad, h - 30); ctx.stroke();
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = "#4f6ef7"; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
  pts.forEach(([x, y], i) => {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fillStyle = "#4f6ef7"; ctx.fill();
    ctx.fillStyle = textColor; ctx.font = "12px sans-serif"; ctx.textAlign = "center";
    if (data[i].value) ctx.fillText(data[i].value, x, y - 8);
    ctx.fillText(data[i].label, x, h - 10);
  });
  recordHits(id, data.map((d, i) => ({
    type: "band", cx: pts[i][0], half: stepX / 2, hit: d.hit, label: d.label, value: d.value,
  })));
}

/* 完成率：圆形底环 + 渐变进度弧。
   底环始终整圈（它是刻度，不是动画的一部分）；progress 只缩放进度弧的终止角，
   从 12 点顺时针长出来——和它自己的绘制方向一致，不会看起来像进度在倒退。 */
function drawCompletionDonut(id, done, total, textColor, progress = 1) {
  const { ctx, w, h } = chartCtx(id);
  const cx = w / 2, cy = h / 2, r = 86, lw = 20;
  const pct = total ? done / total : 0;
  const shown = pct * Math.max(0, Math.min(1, progress));

  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.strokeStyle = cssVar("--panel-3", "#eef1f8");
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  if (shown > 0.002) {
    // 渐变按「最终弧长」而不是「当前弧长」铺色，动画过程中颜色不会跑
    const gradient = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    gradient.addColorStop(0, cssVar("--primary", "#5b6ef5"));
    gradient.addColorStop(1, cssVar("--green", "#16a37a"));
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * shown);
    ctx.stroke();
  }

  const hitR0 = r - lw / 2, hitR1 = r + lw / 2;
  const hits = [];
  if (pct > 0.002) {
    hits.push({
      type: "sector", cx, cy, r0: hitR0, r1: hitR1,
      a0: -Math.PI / 2, a1: -Math.PI / 2 + Math.PI * 2 * pct,
      hit: { chart: "completion", part: "done" }, label: "已完成", value: done,
    });
  }
  if (pct < 0.999) {
    hits.push({
      type: "sector", cx, cy, r0: hitR0, r1: hitR1,
      a0: -Math.PI / 2 + Math.PI * 2 * Math.max(pct, 0), a1: -Math.PI / 2 + Math.PI * 2,
      hit: { chart: "completion", part: "open" }, label: "未完成", value: Math.max(0, total - done),
    });
  }

  ctx.textAlign = "center";
  ctx.fillStyle = cssVar("--text", "#1b2030");
  ctx.font = "700 40px sans-serif";
  ctx.fillText(`${Math.round(pct * 100)}%`, cx, cy + 5);
  ctx.fillStyle = textColor;
  ctx.font = "600 12px sans-serif";
  ctx.fillText("完成率", cx, cy + 27);
  ctx.font = "11px sans-serif";
  ctx.fillText(`${done} / ${total} 个任务`, cx, cy + 46);
  recordHits(id, hits);
}

/* 双折线：近 14 天新建与完成任务 */
function drawFlowLine(id, created, completed, textColor) {
  const { ctx, w, h } = chartCtx(id);
  const pad = { l: 34, r: 14, t: 18, b: 30 };
  const max = Math.max(1, ...created, ...completed);
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;

  ctx.lineWidth = 1;
  ctx.strokeStyle = cssVar("--border", "#e7eaf2");
  ctx.setLineDash([4, 4]);
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + ih * i / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
  }
  ctx.setLineDash([]);

  const toPoints = (arr) => arr.map((v, i) => [
    pad.l + (arr.length > 1 ? i / (arr.length - 1) : 0.5) * iw,
    pad.t + ih - (v / max) * ih,
  ]);

  const drawSeries = (arr, color, fill) => {
    const pts = toPoints(arr);
    if (fill && pts.length) {
      const grad = ctx.createLinearGradient(0, pad.t, 0, h - pad.b);
      grad.addColorStop(0, hexToRgba(color, .28));
      grad.addColorStop(1, hexToRgba(color, 0));
      ctx.beginPath();
      pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.lineTo(pts.at(-1)[0], h - pad.b);
      ctx.lineTo(pts[0][0], h - pad.b);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();
    pts.forEach(([x, y], i) => {
      ctx.beginPath();
      ctx.arc(x, y, arr[i] ? 3.5 : 2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
  };

  drawSeries(created, cssVar("--primary", "#5b6ef5"), true);
  drawSeries(completed, cssVar("--green", "#16a37a"), false);

  ctx.fillStyle = textColor;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(String(max), pad.l - 6, pad.t + 4);
  ctx.fillText("0", pad.l - 6, h - pad.b + 3);
  ctx.textAlign = "center";
  created.forEach((_, i) => {
    if (i % 2 !== 0 && i !== created.length - 1) return;
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (created.length - 1 - i));
    const x = pad.l + (created.length > 1 ? i / (created.length - 1) : 0.5) * iw;
    ctx.fillText(`${d.getMonth() + 1}/${d.getDate()}`, x, h - 10);
  });

  // 两条线重叠时，先判「完成点」再判竖带：点小、带大，顺序反了点就永远点不到
  const flowDay = (i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (created.length - 1 - i));
    return d.getTime();
  };
  const pointX = (i) => pad.l + (created.length > 1 ? i / (created.length - 1) : 0.5) * iw;
  const hits = [];
  completed.forEach((v, i) => {
    hits.push({
      type: "point", cx: pointX(i), cy: pad.t + ih - (v / max) * ih, r: 16,
      hit: { chart: "flow", dayStart: flowDay(i), series: "completed" },
      value: v,
    });
  });
  created.forEach((v, i) => {
    hits.push({
      type: "band", cx: pointX(i), half: created.length > 1 ? iw / (created.length - 1) / 2 : iw / 2,
      hit: { chart: "flow", dayStart: flowDay(i), series: "created" },
      value: v,
    });
  });
  recordHits(id, hits);
}

/* 热力矩阵：优先级 × 阶段 */
function drawHeatmap(id, rows, cols, matrix, textColor) {
  const { ctx, w, h } = chartCtx(id);
  const left = 54, top = 32;
  const cw = (w - left - 12) / Math.max(cols.length, 1);
  const ch = (h - top - 30) / Math.max(rows.length, 1);
  const max = Math.max(1, ...matrix.flat());

  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  cols.forEach((c, j) => {
    const label = c.name.length > 4 ? `${c.name.slice(0, 4)}…` : c.name;
    ctx.fillStyle = textColor;
    ctx.fillText(label, left + j * cw + cw / 2, top - 10);
  });

  const hits = [];
  cols.forEach((c, j) => {
    rows.forEach((row, i) => {
      hits.push({
        type: "rect", x: left + j * cw + 3, y: top + i * ch + 3,
        w: Math.max(cw - 6, 2), h: Math.max(ch - 6, 2),
        hit: { chart: "heatmap", priority: row.key, columnId: c.id },
        label: `${row.label} × ${c.name}`, value: matrix[i][j] || 0,
      });
    });
  });

  rows.forEach((row, i) => {
    ctx.fillStyle = textColor;
    ctx.textAlign = "right";
    ctx.fillText(row.label, left - 9, top + i * ch + ch / 2 + 4);
    cols.forEach((_, j) => {
      const value = matrix[i][j] || 0;
      const alpha = 0.10 + 0.80 * (value / max);
      ctx.fillStyle = hexToRgba(row.color, alpha);
      ctx.fillRect(left + j * cw + 3, top + i * ch + 3, Math.max(cw - 6, 2), Math.max(ch - 6, 2));
      ctx.fillStyle = value / max > 0.55 ? "#ffffff" : textColor;
      ctx.textAlign = "center";
      ctx.fillText(String(value), left + j * cw + cw / 2, top + i * ch + ch / 2 + 4);
    });
  });
  recordHits(id, hits);
}

/* ---------- 渲染：时间线（近 14 天） ---------- */
function renderTimeline() {
  const proj = getProject();
  const head = $("#timelineHead"), body = $("#timelineBody");
  if (!proj) { head.innerHTML = body.innerHTML = ""; return; }
  const tasks = state.tasks.filter(t => t.projectId === proj.id && !t.archived);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const start = now.getTime() - 3 * DAY;
  const totalDays = 14;
  const dayW = 44;

  // 表头：日期 + 星期 + 月初小标；周末与今天额外标记
  let headHTML = `<div class="timeline-day timeline-day-label">任务 / ${totalDays} 天</div>`;
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start + i * DAY);
    const wk = d.getDay();
    const month = (d.getDate() === 1 || i === 0) ? `${d.getMonth() + 1} 月` : "";
    headHTML += `<div class="timeline-day ${wk === 0 || wk === 6 ? "weekend" : ""} ${i === 3 ? "today" : ""}">
      <div class="timeline-month">${month}</div>
      <div class="timeline-date">${d.getMonth() + 1}/${d.getDate()}</div>
      <div class="timeline-week">${"日一二三四五六"[wk]}</div></div>`;
  }
  head.innerHTML = headHTML;

  if (!tasks.length) {
    body.innerHTML = `<div class="timeline-empty">当前项目还没有任务。新建任务后，这里会按创建时间与截止日期铺开。</div>`;
    return;
  }

  // 轨道背景：周末淡色带 + 每日网格 + 今日竖线，只算一次，逐行复用
  let bg = "";
  for (let i = 0; i < totalDays; i++) {
    const wk = new Date(start + i * DAY).getDay();
    if (wk === 0 || wk === 6) bg += `<span class="timeline-weekend-col" style="left:${i * dayW}px"></span>`;
  }
  bg += `<span class="timeline-today-line" style="left:${3 * dayW + dayW / 2}px"></span>`;

  body.innerHTML = tasks.map((t, i) => {
    const s = t.createdAt || start;
    const e = t.due ? new Date(t.due + "T23:59:59").getTime() : s + 2 * DAY;
    const sIdx = Math.max(0, Math.floor((s - start) / DAY));
    let eIdx = Math.floor((e - start) / DAY);
    if (eIdx < sIdx) eIdx = sIdx;
    const span = Math.min(eIdx - sIdx + 1, totalDays - sIdx);
    if (span <= 0) return "";
    const cls = t.completedAt ? "done" : (isOverdue(t) ? "overdue" : "");
    const dot = PRIORITY_COLOR[t.priority] || PRIORITY_COLOR.medium;
    const stateText = t.completedAt ? "已完成" : (isOverdue(t) ? "已逾期" : "进行中");
    return `<div class="timeline-row" style="--tl-i:${i}">
      <div class="timeline-label" title="${esc(t.title)}">
        <i class="timeline-dot" style="background:${dot}"></i><span>${esc(t.title)}</span>
      </div>
      <div class="timeline-track">
        ${bg}
        <div class="timeline-bar ${cls}" style="left:${sIdx * dayW}px;width:${span * dayW - 4}px"
             data-tid="${t.id}" title="${esc(t.title)} · ${stateText} · ${span} 天">
          <span class="timeline-bar-gloss"></span>
          <span class="timeline-bar-text">${t.completedAt ? "✓ " : ""}${esc(t.title)}</span>
        </div>
      </div>
    </div>`;
  }).join("");

  $$(".timeline-bar").forEach(b => b.onclick = () => openTaskModal(b.dataset.tid));
}

/* ---------- 渲染：日历（按截止日期） ---------- */
const calState = { cursor: new Date() };

function renderCalendar() {
  const proj = getProject();
  const grid = $("#calGrid");
  if (!grid) return;
  if (!proj) { grid.innerHTML = ""; return; }
  const y = calState.cursor.getFullYear();
  const m = calState.cursor.getMonth();
  $("#calLabel").textContent = `${y} 年 ${m + 1} 月`;

  const firstWeekday = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const prevMonthDays = new Date(y, m, 0).getDate();
  const rows = Math.ceil((firstWeekday + daysInMonth) / 7);

  const tasks = state.tasks.filter(t => t.projectId === proj.id && !t.archived && t.due);
  const byDate = {};
  tasks.forEach(t => { (byDate[t.due] = byDate[t.due] || []).push(t); });
  const todayKey = isoDate(new Date());

  const cells = [];
  for (let i = 0; i < rows * 7; i++) {
    const dayNo = i - firstWeekday + 1;
    let d, outside = false;
    if (dayNo < 1) { d = new Date(y, m - 1, prevMonthDays + dayNo); outside = true; }
    else if (dayNo > daysInMonth) { d = new Date(y, m + 1, dayNo - daysInMonth); outside = true; }
    else d = new Date(y, m, dayNo);
    const key = isoDate(d);
    const list = (byDate[key] || []).sort((a, b) => (a.completedAt ? 1 : 0) - (b.completedAt ? 1 : 0));
    cells.push(`
      <div class="cal-cell${outside ? " outside" : ""}${key === todayKey ? " today" : ""}" data-date="${key}">
        <div class="cal-date">${d.getDate()}</div>
        ${list.slice(0, 3).map(t => `
          <button class="cal-chip ${t.completedAt ? "done" : isOverdue(t) ? "overdue" : ""}" data-tid="${t.id}" title="${esc(t.title)}${t.recurrence ? " · " + esc(recurLabel(t.recurrence)) : ""}">
            ${t.recurrence ? `<span class="recur-mark" aria-label="重复任务">↻</span>` : ""}${esc(t.code || "")} ${esc(t.title)}
          </button>`).join("")}
        ${list.length > 3 ? `<span class="cal-more">还有 ${list.length - 3} 项</span>` : ""}
      </div>`);
  }
  grid.innerHTML = cells.join("");
  $$("#calGrid .cal-chip").forEach(b => b.onclick = () => openTaskModal(b.dataset.tid));
}

$("#calPrev").onclick = () => {
  calState.cursor = new Date(calState.cursor.getFullYear(), calState.cursor.getMonth() - 1, 1);
  renderCalendar();
};
$("#calNext").onclick = () => {
  calState.cursor = new Date(calState.cursor.getFullYear(), calState.cursor.getMonth() + 1, 1);
  renderCalendar();
};
$("#calToday").onclick = () => {
  calState.cursor = new Date();
  renderCalendar();
};

/* ---------- 渲染：团队负载 ---------- */
function renderTeam() {
  const proj = getProject();
  const grid = $("#teamGrid");
  if (!grid) return;
  if (!proj) { grid.innerHTML = ""; return; }
  const tasks = state.tasks.filter(t => t.projectId === proj.id && !t.archived);
  if (!tasks.length) { grid.innerHTML = `<p style="color:var(--text-dim)">当前项目还没有任务。</p>`; return; }

  const groups = new Map();
  tasks.forEach(t => {
    const key = t.assignee || "未分配";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  });
  // 未分配永远排最后，其余按在手任务量降序，一眼看出谁最忙
  const order = [...groups.keys()].sort((a, b) => {
    if (a === "未分配") return 1;
    if (b === "未分配") return -1;
    return groups.get(b).length - groups.get(a).length;
  });

  grid.innerHTML = order.map(name => {
    const list = groups.get(name);
    const done = list.filter(t => t.completedAt).length;
    const overdue = list.filter(isOverdue).length;
    const hours = list.filter(t => !t.completedAt).reduce((s, t) => s + (t.estimate || 0), 0);
    const open = list.filter(t => !t.completedAt)
      .sort((a, b) => (a.due || "9999-99-99").localeCompare(b.due || "9999-99-99"));
    const isGhost = name === "未分配";
    return `
    <div class="member-card">
      <div class="member-head">
        <span class="avatar" style="background:${isGhost ? "var(--text-faint)" : avatarColor(name)}">${esc(isGhost ? "?" : name[0])}</span>
        <div>
          <div class="member-name">${esc(name)}</div>
          <div class="member-role">${list.length} 个任务 · 未完成 ${list.length - done} 个</div>
        </div>
      </div>
      <div class="member-stats">
        <div class="member-stat"><b>${list.length}</b><span>在手</span></div>
        <div class="member-stat"><b>${done}</b><span>完成</span></div>
        <div class="member-stat${overdue ? " hot" : ""}"><b>${overdue}</b><span>逾期</span></div>
        <div class="member-stat"><b>${hours}</b><span>剩余工时</span></div>
      </div>
      <div class="member-tasks">
        ${open.slice(0, 4).map(t => `
          <button class="member-task" data-tid="${t.id}" title="${esc(t.title)}">
            <span class="dot" style="background:${PRIORITY_COLOR[t.priority]}"></span>
            <span class="mt-title">${esc(t.title)}</span>
          </button>`).join("") || `<span class="member-more">没有进行中的任务</span>`}
        ${open.length > 4 ? `<span class="member-more">还有 ${open.length - 4} 个未完成</span>` : ""}
      </div>
    </div>`;
  }).join("");
  $$("#teamGrid .member-task").forEach(b => b.onclick = () => openTaskModal(b.dataset.tid));
}

/* ---------- 渲染：归档 ---------- */
function renderArchive() {
  const proj = getProject();
  const list = $("#archiveList");
  if (!proj) { list.innerHTML = ""; return; }
  const items = state.tasks.filter(t => t.projectId === proj.id && t.archived)
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  if (!items.length) { list.innerHTML = `<p style="color:var(--text-dim)">归档箱是空的。</p>`; return; }
  list.innerHTML = items.map(t => `
    <div class="archive-item">
      <span class="title">${esc(t.title)}</span>
      <span class="meta">${PRIORITY_LABEL[t.priority] || ""}</span>
      <span class="meta">${t.completedAt ? new Date(t.completedAt).toLocaleDateString("zh-CN") : "—"}</span>
      <button class="btn" data-restore="${t.id}">恢复</button>
      <button class="btn danger" data-purge="${t.id}">彻底删除</button>
    </div>`).join("");
  $$("#archiveList [data-restore]").forEach(b => b.onclick = () => {
    const t = state.tasks.find(t2 => t2.id === b.dataset.restore);
    t.archived = false; save(); renderAll(); toast("已恢复到看板", "success");
  });
  $$("#archiveList [data-purge]").forEach(b => b.onclick = () => {
    if (!confirm("彻底删除该任务？不可恢复。")) return;
    state.tasks = state.tasks.filter(t2 => t2.id !== b.dataset.purge);
    save(); renderAll(); toast("已删除", "success");
  });
}

/* ---------- 任务模态框 ---------- */
/** 重复规则输入旁的即时摘要；返回空串表示规则可用，否则返回错误原因。 */
function updateRecurHint() {
  const el = $("#fRecurHint");
  const raw = $("#fRecurRule").value.trim();
  if (!el) return "";
  if (!raw) {
    el.textContent = "一次性任务";
    el.dataset.kind = "info";
    return "";
  }
  try {
    const summary = describeRecurRule(raw);
    const due = $("#fDue").value;
    const next = due ? nextOccurrence(due, raw, due) : "";
    el.textContent = next ? `${summary}；下次 ${next}` : summary;
    el.dataset.kind = "ok";
    return "";
  } catch (e) {
    el.textContent = `规则有误：${e.message || e}`;
    el.dataset.kind = "error";
    return e.message || String(e);
  }
}
$("#fRecurRule").addEventListener("input", updateRecurHint);
$("#fDue").addEventListener("change", updateRecurHint);

function openTaskModal(taskId = null, presetColumn = null) {
  const modal = $("#taskModal");
  const form = $("#taskForm");
  const proj = getProject();
  if (!proj) { toast("请先创建项目", "error"); return; }

  const cols = projectColumns(proj.id);
  $("#fColumn").innerHTML = cols.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");

  // 负责人候选
  const people = [...new Set(state.tasks.map(t => t.assignee).filter(Boolean))];
  $("#assigneeList").innerHTML = people.map(p => `<option value="${esc(p)}">`).join("");

  const t = taskId ? state.tasks.find(t2 => t2.id === taskId) : null;
  $("#taskModalTitle").textContent = t ? "编辑任务" : "新建任务";
  $("#taskModalCode").hidden = !t;
  $("#taskModalCode").textContent = t?.code || "";

  // 前置任务候选：同项目内除自己以外的任务
  const others = state.tasks.filter(x => x.projectId === proj.id && !x.archived && x.id !== taskId);
  $("#fBlockedBy").innerHTML = others.length
    ? others.map(x => `<option value="${x.id}" ${t?.blockedBy?.includes(x.id) ? "selected" : ""}>${esc(x.code || "")} ${esc(x.title)}</option>`).join("")
    : `<option disabled>当前项目没有其他任务可选</option>`;

  $("#fTitle").value = t?.title || "";
  $("#fDesc").value = t?.desc || "";
  $("#fColumn").value = t?.columnId || presetColumn || cols[0]?.id || "";
  $("#fPriority").value = t?.priority || "medium";
  $("#fAssignee").value = t?.assignee || "";
  $("#fDue").value = t?.due || "";
  $("#fEstimate").value = t?.estimate ?? "";
  $("#fTags").value = t?.tags.join(", ") || "";
  $("#fSubtasks").value = (t?.subtasks || []).map(s => `[${s.done ? "x" : " "}] ${s.text}`).join("\n");
  $("#fRecurRule").value = t?.recurrence || "";
  updateRecurHint();
  $("#btnDeleteTask").hidden = !t;
  $("#btnArchiveTask").hidden = !t;
  form.dataset.editing = taskId || "";
  renderCustomFields(t);
  renderApproval(t);
  renderWorklog(t);
  renderThread(t);

  modal.showModal();
  $("#fTitle").focus();
}

/* 审批：徽标 + 只列出当前状态允许的动作。界面不自己判断状态，
 * 允许的动作由状态机给出，按钮文案也来自同一张表，避免两处各写一套。 */
function renderApproval(t) {
  const box = $("#taskApproval");
  if (!box) return;
  if (!t) { box.hidden = true; return; }
  box.hidden = false;
  const a = normalizeApproval(t.approval);
  const chip = $("#taskApprovalState");
  chip.textContent = APPROVAL_LABEL[a.state];
  chip.className = `ap-chip ${APPROVAL_TONE[a.state]}`;
  $("#fApprovalAction").innerHTML = `<option value="">不改动</option>` +
    availableActions(a).map(name => `<option value="${name}">${esc(APPROVAL_ACTIONS[name].label)}</option>`).join("");
  $("#fApprovalNote").value = "";
  $("#taskApprovalHint").textContent = a.state === "none"
    ? "提交送审后，卡片上会标出当前状态与经手人。"
    : `${a.by || "某人"}${a.at ? ` · ${fmtTime(a.at)}` : ""}${a.note ? ` · ${a.note}` : ""}`;
}

/* 评论与动态合并成一条时间线：评论是正序可读的对话，动态是系统记录 */
function renderThread(t) {
  const box = $("#taskThread");
  if (!box) return;
  if (!t) {
    box.hidden = true;
    $("#threadList").innerHTML = "";
    $("#threadMeta").textContent = "";
    return;
  }
  box.hidden = false;
  const items = [
    ...t.comments.map(c => ({ at: c.at, author: c.author, text: c.text, kind: "comment" })),
    ...t.activity.map(a => ({ at: a.at, author: a.author, text: a.text, kind: "system" })),
  ].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 20);

  $("#threadMeta").textContent = `${t.comments.length} 条评论 · ${t.activity.length} 条动态`;
  $("#threadList").innerHTML = items.length
    ? items.map(it => `
      <li class="thread-item${it.kind === "system" ? " system" : ""}">
        <span class="avatar" style="background:${avatarColor(it.author || "?")}">${esc((it.author || "?")[0])}</span>
        <div class="thread-body">
          <span class="thread-who">${esc(it.author || "系统")}</span>
          <span class="thread-time">${fmtTime(it.at)}</span>
          <div class="thread-text">${renderMarkdown(it.text)}</div>
        </div>
      </li>`).join("")
    : `<li class="thread-empty">还没有评论与动态。保存后可在这里留言。</li>`;
  $("#fComment").value = "";
}

function addComment() {
  const id = $("#taskForm").dataset.editing;
  const task = state.tasks.find(t => t.id === id);
  if (!task) { toast("请先保存任务，再添加评论", "info"); return; }
  const text = $("#fComment").value.trim();
  if (!text) return;
  mark("添加评论");
  task.comments.unshift({ id: uid("cm"), author: currentUserName(), text, at: Date.now() });
  task.comments = task.comments.slice(0, 50);
  // @提及 → 通知；@所有人 走广播
  mentionNotifications({ text, author: currentUserName(), task }).forEach(addNotification);
  audit("评论", `${task.code || task.title}：${text.slice(0, 60)}`, task.id);
  save();
  renderThread(task);
  if (state.view === "board") renderBoard();
  toast("评论已发送", "success");
}

$("#btnAddComment").onclick = addComment;
$("#fComment").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); addComment(); }
});

$("#taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const editing = e.target.dataset.editing;
  const data = {
    title: $("#fTitle").value.trim(),
    desc: $("#fDesc").value.trim(),
    columnId: $("#fColumn").value,
    priority: $("#fPriority").value,
    assignee: $("#fAssignee").value.trim(),
    due: $("#fDue").value,
    estimate: parseFloat($("#fEstimate").value) || 0,
    tags: $("#fTags").value.split(/[,，]/).map(s => s.trim()).filter(Boolean),
    subtasks: $("#fSubtasks").value.split("\n").map(line => line.trim()).filter(Boolean).map(line => {
      const m = line.match(/^\[( |x|X)\]\s*(.+)$/);
      return m ? { done: m[1].toLowerCase() === "x", text: m[2] } : { done: false, text: line };
    }),
    blockedBy: [...$("#fBlockedBy").selectedOptions].map(o => o.value).filter(Boolean),
    fields: readCustomFields(),
    recurrence: $("#fRecurRule").value.trim(),
  };

  // 规则先解析再落库：非法 RRULE 不能写进快照，否则下次打开直接报错
  if (data.recurrence) {
    const recurErr = updateRecurHint();
    if (recurErr) { toast(`重复规则有误：${recurErr}`, "error"); return; }
  }

  // 字段级必填：与流转规则无关，任何时候都要先补齐
  const missing = missingRequired({ fields: data.fields }, state.customFields);
  if (missing.length) {
    toast(`请先填写：${missing.join("、")}`, "error");
    return;
  }

  // 循环依赖直接丢弃：A 依赖 B、B 又依赖 A 会让两边永远阻塞
  const cyclic = data.blockedBy.filter(id => wouldCycle(editing, id));
  if (cyclic.length) {
    data.blockedBy = data.blockedBy.filter(id => !cyclic.includes(id));
    toast(`已忽略 ${cyclic.length} 个会形成循环依赖的前置任务`, "error");
  }

  const prev = editing ? state.tasks.find(t2 => t2.id === editing) : null;
  if (editing && !prev) return;

  // 审批动作先干跑一遍再落库：拦下来的时候不能留下「字段已改、审批没生效」的半截状态
  let approvalNext = null;
  if (prev) {
    const act = $("#fApprovalAction")?.value || "";
    if (act) {
      const verdict = applyAction(prev.approval, act, {
        by: currentUserName(), at: Date.now(), note: $("#fApprovalNote").value,
      });
      if (!verdict.ok) { toast(verdict.reason, "error"); return; }
      approvalNext = verdict;
    }
  }

  // 流转规则：新建任务或换列时才校验；同列编辑不重复拦
  const fromColId = prev ? prev.columnId : "__new__";
  if (!prev || fromColId !== data.columnId) {
    const verdict = checkTransition({
      task: { ...(prev || { id: "__new__", title: data.title }), ...data, columnId: fromColId },
      toColumnId: data.columnId,
      columns: state.columns,
      workflow: state.workflow,
      customFields: state.customFields,
      tasks: state.tasks,
    });
    if (!verdict.ok) { toast(verdict.reason, "error"); return; }
  }

  if (editing) {
    const t = prev;
    mark("编辑任务");
    const before = {
      title: t.title, columnId: t.columnId, priority: t.priority,
      assignee: t.assignee, due: t.due, completed: !!t.completedAt,
    };
    Object.assign(t, data);
    // 编辑换列与拖拽遵循同一完成状态规则：首次进入完成列写入时间，移出清空
    syncCompletion(t);
    const colName = state.columns.find(c => c.id === t.columnId)?.name || "";
    const changes = [];
    if (!before.completed && t.completedAt) changes.push("标记为完成");
    if (before.completed && !t.completedAt) changes.push("恢复为进行中");
    if (before.title !== t.title) changes.push(`标题改为「${t.title}」`);
    if (before.columnId !== t.columnId) changes.push(`移动到「${colName}」`);
    if (before.priority !== t.priority) changes.push(`优先级改为${PRIORITY_LABEL[t.priority] || t.priority}`);
    if (before.assignee !== t.assignee) changes.push(`负责人改为${t.assignee || "未分配"}`);
    if (before.due !== t.due) changes.push(t.due ? `截止日期改为 ${t.due}` : "清除截止日期");
    if (approvalNext) {
      const ap = approvalNext.approval;
      t.approval = ap;
      changes.push(`审批改为「${APPROVAL_LABEL[ap.state]}」${ap.by ? `（${ap.by}）` : ""}${ap.note ? `：${ap.note}` : ""}`);
    }
    if (changes.length) logActivity(t, changes.join("；"));

    const colChanged = before.columnId !== t.columnId;
    runAutomations(
      colChanged
        ? { type: "task.moved", toColumnId: t.columnId, fromColumnId: before.columnId }
        : { type: "task.updated" },
      t
    );
    if (!before.completed && t.completedAt) runAutomations({ type: "task.completed" }, t);

    audit("编辑任务", `${t.code || t.title}：${changes.join("；") || "更新字段"}`, t.id);
    toast("任务已更新", "success");
  } else {
    mark("新建任务");
    const order = state.tasks.filter(t2 => t2.columnId === data.columnId).length;
    const task = {
      id: uid("t"), code: nextTaskCode(), projectId: state.activeProjectId, order, archived: false,
      createdAt: Date.now(), completedAt: null, comments: [], approval: normalizeApproval(null),
      activity: [{ at: Date.now(), author: currentUserName(), text: "创建了任务" }],
      ...data,
    };
    state.tasks.push(task);
    runAutomations({ type: "task.created" }, task);
    audit("创建任务", `${task.code} ${task.title}`, task.id);
    toast("任务已创建", "success");
  }
  save();
  $("#taskModal").close();
  renderAll();
});

$("#btnCancelTask").onclick = () => $("#taskModal").close();
$("#btnDeleteTask").onclick = () => {
  const id = $("#taskForm").dataset.editing;
  if (id && confirm("删除该任务？")) {
    const gone = state.tasks.find(t => t.id === id);
    mark("删除任务");
    state.tasks = state.tasks.filter(t => t.id !== id);
    dropDependencies([id]);
    audit("删除任务", `${gone?.code || ""} ${gone?.title || id}`, id);
    save(); $("#taskModal").close(); renderAll(); toast("任务已删除", "success");
  }
};
$("#btnArchiveTask").onclick = () => {
  const id = $("#taskForm").dataset.editing;
  const t = state.tasks.find(t2 => t2.id === id);
  if (t) {
    mark("归档任务");
    t.archived = true;
    audit("归档任务", `${t.code || t.title}`, t.id);
    save(); $("#taskModal").close(); renderAll(); toast("已归档", "success");
  }
};

/* ---------- 视图切换 ---------- */
const VIEW_TITLES = {
  board: "看板视图", dashboard: "数据仪表盘", timeline: "时间线", gantt: "甘特与依赖",
  list: "任务列表", calendar: "日历视图", team: "团队视图", import: "识图建计划", archive: "归档箱",
  db: "MySQL 接入",
};
const VIEWS = Object.keys(VIEW_TITLES);

/** 视图进场：挂类 → 播放 → 到时摘掉。用完即摘而不是 fill:both，
    否则 transform:none 会留成终态，压住列拖拽的缩放与卡片倾斜。 */
const VIEW_TIMERS = new WeakMap();
function playViewEnter(el, dir) {
  if (!el) return;
  clearTimeout(VIEW_TIMERS.get(el));
  el.classList.remove("view-enter", "from-above", "from-below");
  void el.offsetWidth;               // 强制回流，同一个视图连点两次也能重播
  // 顺着导航顺序给方向：往下的视图从下方浮起，往上的从上方落下。
  if (dir > 0) el.classList.add("from-below");
  else if (dir < 0) el.classList.add("from-above");
  el.classList.add("view-enter");
  VIEW_TIMERS.set(el, setTimeout(() => {
    el.classList.remove("view-enter", "from-above", "from-below");
    VIEW_TIMERS.delete(el);
  }, 380));
}

function switchView(view) {
  if (!VIEW_TITLES[view]) view = "board";
  const prev = state.view;
  const dir = VIEWS.indexOf(view) - VIEWS.indexOf(prev);
  state.view = view;
  // 每次进入仪表盘都重播一次入场：数字滚动和图表揭开是「回来了」的信号
  if (view === "dashboard") { lastDashKey = ""; dashEntered = true; }
  $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  VIEWS.forEach(v => {
    const el = $("#view-" + v);
    if (!el) return;
    const on = v === view;
    el.hidden = !on;
    if (on) playViewEnter(el, dir);
  });
  $("#viewTitle").textContent = VIEW_TITLES[view];
  // 入场动画只在「进入视图」时播一次；renderBoard / renderList 之后的重绘不再重播
  if (view === "board") playIntro($("#board"), "board-anim", 900);
  if (view === "list") playIntro($("#view-list"), "list-anim", 760);
  if (view === "db") syncDbForm();
  playIntro($("#viewTitle"), "title-in", 480);
  // 搜索等工具仅在看板视图生效，但保留显示
  renderAll();
}
$$(".nav-item").forEach(b => b.onclick = () => {
  history.replaceState(null, "", "#" + b.dataset.view);
  switchView(b.dataset.view);
});

/* ---------- 主题 ---------- */
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  $("#themeIcon").textContent = state.theme === "dark" ? "☀️" : "🌙";
}
$("#btnTheme").onclick = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme(); save(); renderAll();
  toast(state.theme === "dark" ? "已切换到深色主题" : "已切换到浅色主题", "info");
};

/* ---------- 项目管理 ---------- */
$("#btnAddProject").onclick = () => {
  const name = prompt("新项目名称：");
  if (!name || !name.trim()) return;
  const p = { id: uid("p"), name: name.trim(), color: PALETTE[state.projects.length % PALETTE.length], createdAt: Date.now() };
  state.projects.push(p);
  state.activeProjectId = p.id;
  ["待办", "进行中", "已完成"].forEach((n, i) =>
    state.columns.push({ id: uid("c"), projectId: p.id, name: n, order: i }));
  save(); renderAll(); toast("项目已创建", "success");
};

/* ---------- 导入 / 导出 / 重置 ---------- */
$("#btnExport").onclick = () => {
  const blob = new Blob([JSON.stringify({ projects: state.projects, columns: state.columns, tasks: state.tasks }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `nexusboard-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("已导出 JSON", "success");
};
$("#btnImport").onclick = () => {
  // 文件选择器是系统弹窗：先给一句提示，用户才知道点下去之后该做什么
  toast("选择要导入的 JSON 文件", "info");
  $("#importFile").click();
};
$("#importFile").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const d = JSON.parse(reader.result);
      if (!Array.isArray(d.projects) || !Array.isArray(d.tasks)) throw new Error("格式不正确");
      state.projects = d.projects; state.columns = d.columns || []; state.tasks = d.tasks;
      state.activeProjectId = state.projects[0]?.id || null;
      save(); renderAll(); toast("导入成功", "success");
    } catch (err) { toast("导入失败：" + err.message, "error"); }
  };
  reader.readAsText(file);
  e.target.value = "";
};
/* CSV 报表：加 BOM 让 Excel 直接识别 UTF-8，字段按 RFC 4180 转义 */
function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/* ICS：把当前项目任务交给纯函数生成 RFC 5545 文本，再走浏览器下载 */
$("#btnExportIcs").onclick = () => {
  const proj = getProject();
  if (!proj) { toast("请先创建项目", "error"); return; }
  const tasks = state.tasks
    .filter(t => t.projectId === proj.id && !t.archived)
    .map(t => ({ ...t, description: t.desc }));
  const ics = buildTaskIcs(tasks, { calName: proj.name, rruleForTask: t => t.recurrence || null });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = `nexusboard-${proj.name.replace(/[\\/:*?"<>|]/g, "_")}-${new Date().toISOString().slice(0, 10)}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("已导出 ICS 日历", "success");
};

$("#btnExportCsv").onclick = () => {
  const proj = getProject();
  if (!proj) { toast("请先创建项目", "error"); return; }
  const cols = projectColumns(proj.id);
  const rows = [["编号", "标题", "所属列", "优先级", "负责人", "截止日期", "预估工时", "标签", "子任务", "状态", "创建时间", "完成时间"]];
  state.tasks.filter(t => t.projectId === proj.id).forEach(t => {
    const sp = subProgress(t);
    rows.push([
      t.code || "", t.title,
      cols.find(c => c.id === t.columnId)?.name || "",
      PRIORITY_LABEL[t.priority] || t.priority,
      t.assignee || "", t.due || "", t.estimate || 0,
      t.tags.join(" / "), sp ? `${sp.done}/${sp.total}` : "",
      t.archived ? "已归档" : t.completedAt ? "已完成" : "进行中",
      new Date(t.createdAt).toLocaleString("zh-CN"),
      t.completedAt ? new Date(t.completedAt).toLocaleString("zh-CN") : "",
    ]);
  });
  const csv = "\ufeff" + rows.map(r => r.map(csvCell).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `nexusboard-${proj.name.replace(/[\\/:*?"<>|]/g, "_")}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("已导出 CSV 报表", "success");
};

/* XLSX 工作簿：与 CSV 同一批列，多一列审批状态。
 * 零依赖实现见 js/lib/export-xlsx.js（store 模式 zip + inlineStr）。 */
$("#btnExportXlsx").onclick = () => {
  const proj = getProject();
  if (!proj) { toast("请先创建项目", "error"); return; }
  const cols = projectColumns(proj.id);
  const rows = [[
    "编号", "标题", "所属列", "优先级", "负责人", "截止日期", "预估工时",
    "标签", "子任务", "状态", "审批", "创建时间", "完成时间",
  ]];
  state.tasks.filter(t => t.projectId === proj.id).forEach(t => {
    const sp = subProgress(t);
    const ap = normalizeApproval(t.approval);
    rows.push([
      t.code || "", t.title,
      cols.find(c => c.id === t.columnId)?.name || "",
      PRIORITY_LABEL[t.priority] || t.priority,
      t.assignee || "", t.due || "", t.estimate || 0,
      t.tags.join(" / "), sp ? `${sp.done}/${sp.total}` : "",
      t.archived ? "已归档" : t.completedAt ? "已完成" : "进行中",
      APPROVAL_LABEL[ap.state] + (ap.by ? ` · ${ap.by}` : ""),
      new Date(t.createdAt).toLocaleString("zh-CN"),
      t.completedAt ? new Date(t.completedAt).toLocaleString("zh-CN") : "",
    ]);
  });
  try {
    const bytes = buildWorkbook({ sheets: [{ name: proj.name, rows }] });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    a.download = xlsxFilename(proj.name, new Date().toISOString().slice(0, 10));
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`已导出 XLSX（${rows.length - 1} 行）`, "success");
  } catch (err) {
    toast(`导出失败：${err.message}`, "error");
  }
};

/* 仪表盘布局：按钮只切「编辑态」，真正的顺序与显隐都在 lib/dashboard-layout.js 里算 */
$("#btnDashLayout").onclick = () => {
  layoutEditing = !layoutEditing;
  const btn = $("#btnDashLayout");
  btn.setAttribute("aria-pressed", String(layoutEditing));
  btn.textContent = layoutEditing ? "完成" : "布局";
  const box = $("#btnDashReset");
  if (box) box.hidden = !layoutEditing;
  applyDashboardLayout();
  renderHiddenCardsBar();
  toast(layoutEditing ? "布局模式：↑ ↓ 调顺序，⊘ 隐藏；隐藏的卡片在顶部可找回" : `布局已保存 · ${summarizeLayout(state.dashboard)}`, "info");
};

$("#btnDashReset").onclick = () => {
  state.dashboard = resetLayout();
  save();
  applyDashboardLayout();
  renderHiddenCardsBar();
  renderDashboard();
  toast("仪表盘已恢复默认布局", "success");
};

/* 打印：样式表里已有 @media print，这里只负责唤起系统对话框 */
$("#btnPrint").onclick = () => {
  toast("在打印对话框里选「另存为 PDF」即可归档", "info");
  window.print();
};

$("#btnReset").onclick = () => {
  if (!confirm("清空所有数据并恢复演示数据？")) return;
  localStorage.removeItem(STORE_KEY);
  seed(); save(); applyTheme(); renderAll(); toast("已重置", "success");
};

/* ---------- 筛选与搜索 ---------- */
$("#searchInput").addEventListener("input", (e) => applyFilters({ search: e.target.value }));
$("#filterPriority").onchange = (e) => applyFilters({ priority: e.target.value });
$("#filterTag").onchange = (e) => applyFilters({ tag: e.target.value });
$("#filterMine").onchange = (e) => applyFilters({ mine: e.target.checked });

/**
 * 筛选的唯一写入口：改 state → 同步控件 → 重绘 → 择机落盘。
 * 走一个函数是因为「启动恢复」「应用保存的视图」「点清除」都需要同样的四步，
 * 各写一遍就会出现「state 变了但下拉框没变」这种两套真相。
 */
function applyFilters(patch) {
  state.filters = sanitizeFilters({ ...state.filters, ...patch });
  syncFilterControls();
  refreshTaskViews();
  persistFiltersSoon();
}

/** 把 state.filters 写回顶栏控件；值相同时不赋值，避免打断正在输入的选区 */
function syncFilterControls() {
  const f = state.filters;
  const pairs = [
    ["#searchInput", f.search],
    ["#filterPriority", f.priority],
    ["#filterTag", f.tag],
  ];
  for (const [sel, value] of pairs) {
    const el = $(sel);
    if (el && el.value !== value) el.value = value;
  }
  const mine = $("#filterMine");
  if (mine && mine.checked !== f.mine) mine.checked = f.mine;
  updateFilterChip();
}

/** 顶栏的「筛选中」提示：不加这个，用户回家看到十张卡片会以为是数据丢了 */
function updateFilterChip() {
  const chip = $("#filterChip");
  if (!chip) return;
  const empty = isEmptyFilters(state.filters);
  chip.hidden = empty;
  if (empty) return;
  const text = describeFilters(state.filters) || "筛选中";
  $("#filterChipText").textContent = text;
  chip.title = `当前筛选：${text}（点击清除）`;
}

$("#filterChip").onclick = () => {
  applyFilters(EMPTY_FILTERS);
  toast("已清除筛选", "info");
};

/**
 * 筛选落盘：防抖 400ms，只写本地镜像不走远端同步——
 * 「我在看哪批任务」是这台机器的视角，不该覆盖别人的数据源。
 */
let filterPersistTimer = null;
function persistFiltersSoon() {
  clearTimeout(filterPersistTimer);
  filterPersistTimer = setTimeout(() => {
    filterPersistTimer = null;
    saveMirror(snapshot());
  }, 400);
}
function flushFilters() {
  if (!filterPersistTimer) return;
  clearTimeout(filterPersistTimer);
  filterPersistTimer = null;
  saveMirror(snapshot());
}
window.addEventListener("pagehide", flushFilters);

function refreshTagFilter() {
  const proj = getProject();
  const tags = [...new Set(state.tasks.filter(t => t.projectId === proj?.id).flatMap(t => t.tags))];
  const sel = $("#filterTag");
  const cur = state.filters.tag;
  sel.innerHTML = `<option value="">全部标签</option>` + tags.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
  if (tags.includes(cur)) sel.value = cur; else state.filters.tag = "";
}

/* ---------- 保存的视图（视角收藏） ---------- */
/** 当前视角：视图类型 + 筛选 + 列表排序，三样都算，「同一个视角」的判定就靠它 */
function currentPerspective() {
  return captureView({ view: state.view, filters: state.filters, sort: listSort });
}

function saveCurrentView() {
  if (state.savedViews.length >= MAX_SAVED_VIEWS) {
    toast(`最多保存 ${MAX_SAVED_VIEWS} 个视图，先删一个再存`, "error");
    return;
  }
  const fallback = uniqueName(defaultViewName(state.filters, VIEW_TITLES[state.view]), state.savedViews);
  const input = prompt("给这个视图起个名字（保存视图类型、筛选条件与列表排序）", fallback);
  if (input === null) return;              // 取消：不写任何东西
  const name = uniqueName(sanitizeName(input) || fallback, state.savedViews);
  const entry = { id: uid("v"), name, ...currentPerspective(), createdAt: Date.now() };
  state.savedViews.push(entry);
  save();
  renderSavedViews();
  toast(`已保存视图「${entry.name}」`, "success");
}

function applySavedView(vid) {
  const entry = state.savedViews.find((v) => v.id === vid);
  if (!entry) return;
  state.filters = sanitizeFilters(entry.filters);
  const sort = sanitizeSort(entry.sort);
  listSort.key = sort.key;
  listSort.dir = sort.dir;
  syncFilterControls();
  if (VIEW_TITLES[entry.view] && entry.view !== state.view) {
    history.replaceState(null, "", "#" + entry.view);
    switchView(entry.view);               // switchView 内部会 renderAll
  } else {
    renderAll();
  }
  persistFiltersSoon();
  toast(`已切换到「${entry.name}」`, "info");
}

function removeSavedView(vid) {
  const entry = state.savedViews.find((v) => v.id === vid);
  if (!entry) return;
  if (!confirm(`删除视图「${entry.name}」？任务数据不受影响。`)) return;
  state.savedViews = state.savedViews.filter((v) => v.id !== vid);
  save();
  renderSavedViews();
  toast("已删除视图", "success");
}

function renderSavedViews() {
  const list = $("#savedViewList");
  if (!list) return;
  if (!state.savedViews.length) {
    list.innerHTML = `<li class="saved-view-empty">筛好条件后点顶栏「存视图」<br>下次一键回到这个视角</li>`;
    return;
  }
  const cur = currentPerspective();
  list.innerHTML = state.savedViews.map((v) => {
    const on = sameView(v, cur);
    const desc = describeFilters(v.filters);
    const sub = `${VIEW_TITLES[v.view] || v.view}${desc ? " · " + desc : ""}`;
    return `<li class="saved-view-item${on ? " active" : ""}">
      <button class="saved-view-main" type="button" data-apply="${v.id}"${on ? ' aria-current="true"' : ""}
              title="${esc(v.name)} · ${esc(sub)}">
        <span class="saved-view-name">${esc(v.name)}</span>
        <span class="saved-view-desc">${esc(sub)}</span>
      </button>
      <button class="icon-btn tiny saved-view-del" type="button" data-remove="${v.id}"
              aria-label="删除视图 ${esc(v.name)}" title="删除视图">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </li>`;
  }).join("");
  $$("#savedViewList [data-apply]").forEach((b) => { b.onclick = () => applySavedView(b.dataset.apply); });
  $$("#savedViewList [data-remove]").forEach((b) => {
    b.onclick = (e) => { e.stopPropagation(); removeSavedView(b.dataset.remove); };
  });
  syncSavedViewHighlight();
}

/** 只切换高亮，不重建 DOM：筛选每敲一个字符都会走到这里，重绘会打断侧边栏的焦点 */
function syncSavedViewHighlight() {
  const cur = currentPerspective();
  $$("#savedViewList [data-apply]").forEach((btn) => {
    const entry = state.savedViews.find((v) => v.id === btn.dataset.apply);
    const on = !!entry && sameView(entry, cur);
    btn.closest(".saved-view-item")?.classList.toggle("active", on);
    if (on) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
}

// 顶栏与侧边栏两个入口，落到同一个函数：用户在哪看到「+」都能存
$("#btnSaveView").onclick = () => saveCurrentView();
$("#btnSaveViewSide").onclick = () => saveCurrentView();

/* 侧栏全部可点元素统一挂反馈：导航、收藏、项目与底部工具条。
   只加监听不改 handler，功能照旧，按下就有可见响应。 */
bindTapFeedback(".side-nav .nav-item");
bindTapFeedback(".side-footer .icon-btn");
bindTapFeedback("#btnSaveViewSide, #btnSaveView, #btnAddProject");

/* ---------- 快捷键 ---------- */
document.addEventListener("keydown", (e) => {
  // 命令面板优先级最高：在任何位置都能唤出
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openPalette();
    return;
  }
  const tag = document.activeElement.tagName;
  const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(tag);
  if (e.key === "/" && !typing) { e.preventDefault(); $("#searchInput").focus(); }
  if (e.key.toLowerCase() === "n" && !typing && $("#taskModal").open === false && $("#paletteModal").open === false) {
    e.preventDefault(); openTaskModal();
  }
  if (e.key === "Escape" && $("#taskModal").open) $("#taskModal").close();
});
$("#btnNewTask").onclick = () => openTaskModal();
$("#btnAddColumn").onclick = () => {
  const proj = getProject();
  if (!proj) return;
  const name = prompt("新列名称：");
  if (!name || !name.trim()) return;
  const cols = projectColumns(proj.id);
  state.columns.push({ id: uid("c"), projectId: proj.id, name: name.trim(), order: cols.length });
  save(); renderAll();
};

/* ---------- 命令面板 ---------- */
let paletteItems = [];
let paletteIndex = 0;

function goView(v) {
  history.replaceState(null, "", "#" + v);
  switchView(v);
}

function paletteCommands() {
  // 收藏的视图排在所有命令之前：它们才是「我每天要回到的地方」
  const views = state.savedViews.map((v) => ({
    kind: "视图",
    saved: true,
    title: v.name,
    hint: `${VIEW_TITLES[v.view] || v.view}${describeFilters(v.filters) ? " · " + describeFilters(v.filters) : ""}`,
    run: () => applySavedView(v.id),
  }));
  return [
    ...views,
    { kind: "视图", title: "看板视图", hint: "board", run: () => goView("board") },
    { kind: "视图", title: "数据仪表盘", hint: "dashboard", run: () => goView("dashboard") },
    { kind: "视图", title: "时间线", hint: "timeline", run: () => goView("timeline") },
    { kind: "视图", title: "甘特与依赖", hint: "gantt", run: () => goView("gantt") },
    { kind: "视图", title: "日历视图", hint: "calendar", run: () => goView("calendar") },
    { kind: "视图", title: "任务列表", hint: "list", run: () => goView("list") },
    { kind: "视图", title: "团队视图", hint: "team", run: () => goView("team") },
    { kind: "视图", title: "识图建计划", hint: "import", run: () => goView("import") },
    { kind: "视图", title: "归档箱", hint: "archive", run: () => goView("archive") },
    { kind: "动作", title: "新建任务", hint: "N", run: () => openTaskModal() },
    { kind: "动作", title: "保存当前视图", hint: "存下筛选与排序", run: () => saveCurrentView() },
    { kind: "动作", title: "新建项目", run: () => $("#btnAddProject").click() },
    { kind: "动作", title: "导出 JSON 备份", run: () => $("#btnExport").click() },
    { kind: "动作", title: "导出 CSV 报表", run: () => $("#btnExportCsv").click() },
    { kind: "动作", title: "导出 ICS 日历", run: () => $("#btnExportIcs").click() },
    { kind: "动作", title: "切换明暗主题", run: () => $("#btnTheme").click() },
    { kind: "动作", title: "打开数据源设置", run: () => $("#btnDataSource").click() },
    { kind: "动作", title: "打开扩展中心", hint: "规则 / 字段 / 体检", run: () => openHub("rules") },
    { kind: "动作", title: "查看项目体检", run: () => openHub("health") },
    { kind: "动作", title: "生成本周周报", run: () => openHub("report") },
    { kind: "动作", title: "撤销上一步", hint: "Ctrl+Z", run: () => undo() },
    { kind: "动作", title: "重做", hint: "Ctrl+Shift+Z", run: () => redo() },
  ];
}

function buildPalette(query) {
  const q = String(query || "").trim().toLowerCase();
  const matched = paletteCommands().filter(c => !q || c.title.toLowerCase().includes(q));
  // 没有输入时收藏最多占 4 行：再多就会把「新建任务」「撤销」这些动作挤出可视区
  const cmds = q
    ? matched
    : [...matched.filter(c => c.saved).slice(0, 4), ...matched.filter(c => !c.saved)];
  const proj = getProject();
  // 有输入时才检索任务，避免一打开就铺满列表
  const taskItems = q && proj
    ? state.tasks
      .filter(t => t.projectId === proj.id && !t.archived)
      .filter(t => `${t.code || ""} ${t.title} ${t.tags.join(" ")} ${t.assignee}`.toLowerCase().includes(q))
      .slice(0, 8)
      .map(t => ({
        kind: "任务",
        title: `${t.code || ""} ${t.title}`,
        hint: PRIORITY_LABEL[t.priority] || "",
        run: () => openTaskModal(t.id),
      }))
    : [];
  paletteItems = [...cmds, ...taskItems].slice(0, 12);
  paletteIndex = 0;
  renderPalette();
}

function renderPalette() {
  const list = $("#paletteList");
  if (!list) return;
  if (!paletteItems.length) {
    list.innerHTML = `<li class="palette-empty">没有匹配的命令或任务</li>`;
    return;
  }
  list.innerHTML = paletteItems.map((it, i) => `
    <li class="palette-item${i === paletteIndex ? " active" : ""}" data-idx="${i}">
      <span class="pi-kind">${esc(it.kind)}</span>
      <span class="pi-title">${esc(it.title)}</span>
      ${it.hint ? `<span class="pi-hint">${esc(it.hint)}</span>` : ""}
    </li>`).join("");
  $$("#paletteList .palette-item").forEach(el => {
    el.onclick = () => runPaletteItem(Number(el.dataset.idx));
    el.onmouseenter = () => {
      paletteIndex = Number(el.dataset.idx);
      $$("#paletteList .palette-item").forEach((n, i) => n.classList.toggle("active", i === paletteIndex));
    };
  });
}

function movePalette(step) {
  if (!paletteItems.length) return;
  paletteIndex = (paletteIndex + step + paletteItems.length) % paletteItems.length;
  $$("#paletteList .palette-item").forEach((n, i) => n.classList.toggle("active", i === paletteIndex));
  const active = $("#paletteList .palette-item.active");
  if (active) active.scrollIntoView({ block: "nearest" });
}

function runPaletteItem(idx) {
  const item = paletteItems[idx];
  if (!item) return;
  const dlg = $("#paletteModal");
  if (dlg.open) dlg.close();   // 先关面板，命令里的 confirm/prompt 才能显示
  item.run();
}

function openPalette() {
  const dlg = $("#paletteModal");
  $("#paletteInput").value = "";
  buildPalette("");
  if (!dlg.open) dlg.showModal();
  $("#paletteInput").focus();
}

$("#btnPalette").onclick = openPalette;
$("#paletteInput").addEventListener("input", (e) => buildPalette(e.target.value));
$("#paletteInput").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); movePalette(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); movePalette(-1); }
  else if (e.key === "Enter") { e.preventDefault(); runPaletteItem(paletteIndex); }
});

/* ---------- 完成状态、审计与自动化 ---------- */
/** 只按列名同步完成时间，不弹提示；拖拽、编辑、规则、批量共用同一套语义 */
function syncCompletion(task) {
  const col = state.columns.find(c => c.id === task.columnId);
  if (col && /完成|done/i.test(col.name)) {
    if (!task.completedAt) task.completedAt = Date.now();
  } else {
    task.completedAt = null;
  }
}

function audit(kind, detail, taskId = null) {
  state.audit.unshift({
    id: uid("au"), at: Date.now(), actor: currentUserName(),
    kind, detail: String(detail || ""), taskId,
  });
  state.audit = state.audit.slice(0, 300);
}

let automationLock = false;

/**
 * 执行规则并把结果写回任务。
 * 规则引擎是纯函数，这里只负责把 patch 落到 state，并补完成状态与日志。
 */
function runAutomations(event, task) {
  if (!task || !state.rules.length || automationLock) return false;
  automationLock = true;
  try {
    const beforeCol = task.columnId;
    const beforeDone = !!task.completedAt;
    const res = runRules(state.rules, task, event, {
      columns: state.columns,
      me: currentUserName(),
      now: Date.now(),
      customFields: state.customFields,
    });
    if (!res.fires.length) return false;

    Object.assign(task, {
      priority: res.task.priority,
      assignee: res.task.assignee,
      tags: res.task.tags,
      due: res.task.due,
      columnId: res.task.columnId,
      subtasks: res.task.subtasks,
      comments: res.task.comments,
      archived: res.task.archived,
      fields: res.task.fields,
    });
    if (task.columnId !== beforeCol) syncCompletion(task);

    res.fires.forEach(fire => logActivity(task, `规则「${fire.name}」：${fire.changes.join("；")}`));
    res.notifications.forEach(item => addNotification({ ...item, kind: "rule" }));
    audit("自动化", `${res.fires.map(f => f.name).join("、")} · ${task.code || task.title}`, task.id);
    if (!beforeDone && task.completedAt) toast(`「${task.title}」已按规则标记完成`, "info");
    return true;
  } finally {
    automationLock = false;
  }
}

/* ---------- 通知中心 ---------- */
function addNotification(item) {
  state.notifications = pushNotification(state.notifications, item);
  renderNotifications();
}

function renderNotifications() {
  const badge = $("#notifBadge");
  const list = $("#notifList");
  if (!badge || !list) return;
  const user = currentUserName();
  const unread = unreadCount(state.notifications, user);
  badge.hidden = unread === 0;
  badge.textContent = unread > 99 ? "99+" : String(unread);

  const items = visibleTo(state.notifications, user).slice(0, 30);
  list.innerHTML = items.length
    ? items.map(n => `
      <li class="notif-item ${n.read ? "read" : "unread"}" data-nid="${esc(n.id)}" data-ntask="${esc(n.taskId || "")}">
        <span class="notif-dot"></span>
        <div class="notif-main">
          <div class="notif-title">${esc(n.title)}</div>
          ${n.body ? `<div class="notif-body">${esc(n.body)}</div>` : ""}
          <div class="notif-time">${fmtNotificationTime(n.at)}</div>
        </div>
      </li>`).join("")
    : `<li class="notif-empty">暂无通知。@提及、到期提醒与规则提醒会出现在这里。</li>`;

  $$("#notifList .notif-item").forEach(el => {
    el.onclick = () => {
      state.notifications = markRead(state.notifications, el.dataset.nid);
      mark("已读通知");
      save();
      renderNotifications();
      toggleNotif(false);
      if (el.dataset.ntask) openTaskModal(el.dataset.ntask);
    };
  });
}

function toggleNotif(force) {
  const panel = $("#notifPanel");
  if (!panel) return;
  const show = force === undefined ? panel.hidden : force;
  panel.hidden = !show;
  if (show) renderNotifications();
}

$("#btnNotif").onclick = (e) => { e.stopPropagation(); toggleNotif(); };
$("#btnNotifRead").onclick = () => {
  state.notifications = markAllRead(state.notifications, currentUserName());
  mark("通知全部已读");
  save();
  renderNotifications();
};
document.addEventListener("click", (e) => {
  const panel = $("#notifPanel");
  if (!panel || panel.hidden) return;
  if (panel.contains(e.target) || e.target.closest("#btnNotif")) return;
  toggleNotif(false);
});

/* ---------- 自定义字段：弹窗渲染与读取 ---------- */
function renderCustomFields(t) {
  const wrap = $("#customFieldsWrap");
  const box = $("#customFieldsBox");
  if (!wrap || !box) return;
  if (!state.customFields.length) {
    wrap.hidden = true;
    box.innerHTML = "";
    return;
  }
  wrap.hidden = false;
  box.innerHTML = state.customFields.map(def => {
    const value = t?.fields?.[def.key];
    const id = `cf_${def.key}`;
    let input;
    if (def.type === "select") {
      input = `<select id="${esc(id)}" data-cf="${esc(def.key)}">
        <option value="">未选择</option>
        ${def.options.map(o => `<option value="${esc(o)}" ${value === o ? "selected" : ""}>${esc(o)}</option>`).join("")}
      </select>`;
    } else if (def.type === "checkbox") {
      input = `<label class="checkbox-label"><input type="checkbox" id="${esc(id)}" data-cf="${esc(def.key)}" ${value ? "checked" : ""}> <span>是</span></label>`;
    } else {
      const type = def.type === "number" ? "number" : def.type === "date" ? "date" : "text";
      input = `<input type="${type}" id="${esc(id)}" data-cf="${esc(def.key)}" value="${esc(value ?? "")}"${def.unit ? ` placeholder="${esc(def.unit)}"` : ""}>`;
    }
    return `<div class="cf-item${def.type === "text" ? " wide" : ""}">
      <span>${esc(def.label)}${def.required ? " *" : ""}</span>${input}
    </div>`;
  }).join("");
}

function readCustomFields() {
  const out = {};
  $$("#customFieldsBox [data-cf]").forEach(el => {
    const def = state.customFields.find(f => f.key === el.dataset.cf);
    if (!def) return;
    out[def.key] = coerceValue(def, def.type === "checkbox" ? el.checked : el.value);
  });
  return out;
}

/* ---------- 工时 ---------- */
function hhmmss(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function taskLogs(taskId) {
  return state.worklogs.filter(w => w.taskId === taskId).sort((a, b) => b.at - a.at);
}

function updateTimerUI(t) {
  if (!t) return;
  const timer = state.meta.timer;
  const active = timer && timer.taskId === t.id;
  $("#btnTimer").textContent = active ? "停止计时" : "开始计时";
  $("#timerDisplay").textContent = hhmmss(active ? activeSeconds(timer) : 0);
}

let timerTicker = null;
function startTimerTicker() {
  if (timerTicker) return;
  timerTicker = setInterval(() => {
    const modal = $("#taskModal");
    if (!modal || !modal.open) return;
    const id = $("#taskForm").dataset.editing;
    const t = state.tasks.find(x => x.id === id);
    if (t) updateTimerUI(t);
  }, 1000);
}

function renderWorklog(t) {
  const box = $("#taskWorklog");
  if (!box) return;
  if (!t) { box.hidden = true; return; }
  box.hidden = false;
  const logs = taskLogs(t.id);
  const total = logs.reduce((sum, w) => sum + (Number(w.seconds) || 0), 0);
  $("#worklogTotal").textContent = `${logs.length} 条 · 合计 ${formatDuration(total)}`;
  $("#worklogList").innerHTML = logs.length
    ? logs.slice(0, 20).map(w => `
      <li>
        <span class="wl-time">${new Date(w.at).toLocaleDateString("zh-CN")}</span>
        <span class="wl-note">${esc(w.note || "—")} · ${esc(w.user || "")}</span>
        <b>${formatDuration(w.seconds)}</b>
        <button type="button" class="wl-del" data-wl="${esc(w.id)}" title="删除这条工时">✕</button>
      </li>`).join("")
    : `<li style="color:var(--text-faint)">还没有工时记录。</li>`;

  $$("#worklogList [data-wl]").forEach(btn => {
    btn.onclick = () => {
      mark("删除工时");
      state.worklogs = state.worklogs.filter(w => w.id !== btn.dataset.wl);
      save();
      renderWorklog(t);
      toast("已删除工时记录", "success");
    };
  });
  updateTimerUI(t);
  startTimerTicker();
}

function startTimer(t) {
  if (state.meta.timer && state.meta.timer.taskId !== t.id) {
    const other = state.tasks.find(x => x.id === state.meta.timer.taskId);
    if (other) stopTimer(other, true);
  }
  mark("开始计时");
  state.meta.timer = { taskId: t.id, startedAt: Date.now(), user: currentUserName() };
  audit("开始计时", `${t.code || t.title}`, t.id);
  save();
  updateTimerUI(t);
  toast(`开始为「${t.title}」计时`, "success");
}

function stopTimer(t, silent = false) {
  const timer = state.meta.timer;
  if (!timer || timer.taskId !== t.id) return;
  const seconds = Math.max(1, Math.round(activeSeconds(timer)));
  mark("停止计时");
  state.worklogs.unshift({
    id: uid("wl"), taskId: t.id, user: timer.user || currentUserName(),
    seconds, note: silent ? "切换任务自动结算" : "计时", at: Date.now(),
  });
  state.worklogs = state.worklogs.slice(0, 2000);
  state.meta.timer = null;
  audit("记录工时", `${t.code || t.title} +${formatDuration(seconds)}`, t.id);
  save();
  renderWorklog(t);
  if (!silent) toast(`已记录 ${formatDuration(seconds)}`, "success");
}

$("#btnTimer").onclick = () => {
  const id = $("#taskForm").dataset.editing;
  const t = state.tasks.find(x => x.id === id);
  if (!t) { toast("请先保存任务，再开始计时", "info"); return; }
  if (state.meta.timer && state.meta.timer.taskId === t.id) stopTimer(t);
  else startTimer(t);
};

$("#btnAddWork").onclick = () => {
  const id = $("#taskForm").dataset.editing;
  const t = state.tasks.find(x => x.id === id);
  if (!t) { toast("请先保存任务，再补录工时", "info"); return; }
  const minutes = Number($("#fWorkMinutes").value);
  if (!(minutes > 0)) { toast("补录分钟数要大于 0", "error"); return; }
  const note = $("#fWorkNote").value.trim() || "手工补录";
  mark("补录工时");
  state.worklogs.unshift({
    id: uid("wl"), taskId: t.id, user: currentUserName(),
    seconds: Math.round(minutes * 60), note, at: Date.now(),
  });
  audit("补录工时", `${t.code || t.title} +${formatDuration(minutes * 60)}`, t.id);
  save();
  $("#fWorkMinutes").value = "";
  $("#fWorkNote").value = "";
  renderWorklog(t);
  toast(`已补录 ${formatDuration(minutes * 60)}`, "success");
};

/* ---------- 甘特图 ---------- */
function dayStartTs(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function renderGantt() {
  const wrap = $("#ganttWrap");
  if (!wrap) return;
  const proj = getProject();
  if (!proj) { wrap.innerHTML = `<div class="gantt-empty">暂无项目，请先新建项目。</div>`; return; }

  const tasks = state.tasks
    .filter(t => t.projectId === proj.id && !t.archived)
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  if (!tasks.length) {
    wrap.innerHTML = `<div class="gantt-empty">当前项目没有任务。创建一个任务后，这里会按时间铺开。</div>`;
    $("#ganttHint").textContent = "按创建时间到截止日期铺排；依赖来自「前置任务」字段。";
    return;
  }

  const dayW = Number($("#ganttZoom")?.value) || 24;
  const showCritical = $("#ganttCritical")?.checked !== false;
  const now = Date.now();
  let min = Infinity;
  let max = -Infinity;

  const rows = tasks.map(t => {
    const start = dayStartTs(t.createdAt || now);
    const dueTs = t.due ? new Date(`${t.due}T00:00:00`).getTime() : NaN;
    const fallbackDays = Math.max(1, Math.ceil((Number(t.estimate) || 4) / 8));
    const end = Number.isFinite(dueTs) ? dueTs + DAY : start + fallbackDays * DAY;
    min = Math.min(min, start);
    max = Math.max(max, Math.max(end, start + DAY));
    return { task: t, start, end: Math.max(end, start + DAY) };
  });

  min = dayStartTs(min) - 2 * DAY;
  max = dayStartTs(max) + 2 * DAY;
  if ((max - min) / DAY > 120) max = min + 120 * DAY;
  const days = Math.max(7, Math.round((max - min) / DAY));

  const labelW = 208;
  const headH = 52;
  const rowH = 40;
  const barH = rowH - 18;
  const width = labelW + days * dayW + 48;
  const height = headH + rows.length * rowH + 20;
  const critical = new Set(criticalPath(tasks).ids);

  const xOf = (ts) => labelW + ((ts - min) / DAY) * dayW;
  const todayX = xOf(dayStartTs(now)) + dayW / 2;
  // 日期文字约 28px 宽，密度不够时隔天 / 隔三天画一次，否则会挤成一排
  const step = dayW >= 34 ? 1 : dayW >= 22 ? 2 : dayW >= 16 ? 3 : 7;

  // ① 行底色必须最先画：旧版把它放在条子里，整宽矩形把网格线、今日线全盖掉了
  const rowBgs = rows.map((row, i) => {
    const y = headH + i * rowH;
    return `<rect class="gantt-row-bg${i % 2 ? " alt" : ""}" x="0" y="${y - 4}" width="${width}" height="${rowH - 6}" rx="7"/>`;
  });

  // ② 周末色带 / 网格 / 表头。月份用左侧总跨度表示，不再逐月贴标签与「今天」胶囊抢位置
  const firstDate = new Date(min);
  const lastDate = new Date(min + days * DAY);
  const rangeLabel = `${firstDate.getFullYear()}/${String(firstDate.getMonth() + 1).padStart(2, "0")} — ${lastDate.getFullYear()}/${String(lastDate.getMonth() + 1).padStart(2, "0")}`;
  const grid = [
    `<rect class="gantt-head-bg" x="0" y="0" width="${width}" height="${headH}"/>`,
  ];
  for (let i = 0; i <= days; i += 1) {
    const x = labelW + i * dayW;
    const date = new Date(min + i * DAY);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    if (weekend) grid.push(`<rect class="gantt-weekend" x="${x}" y="${headH}" width="${dayW}" height="${height - headH}"/>`);
    grid.push(`<line class="gantt-grid-line${weekend ? " weekend" : ""}" x1="${x}" y1="${headH - 8}" x2="${x}" y2="${height - 12}"/>`);
    if (i % step === 0) {
      grid.push(`<text class="gantt-head-text" x="${x + 4}" y="${headH - 12}">${date.getMonth() + 1}/${date.getDate()}</text>`);
    }
  }
  // 分隔线画在粘性标签层里，见 ⑦

  // ③ 今日竖线与胶囊标签
  const today = `<line class="gantt-today" x1="${todayX}" y1="${headH - 6}" x2="${todayX}" y2="${height - 12}"/>
    <rect class="gantt-today-pill" x="${todayX - 21}" y="4" width="42" height="18" rx="9"/>
    <text class="gantt-today-text" x="${todayX}" y="17" text-anchor="middle">今天</text>`;

  // ④ 任务条：条心坐标同时登记给依赖线用
  const positions = new Map();
  const rowLabels = [];
  const bars = rows.map((row, i) => {
    const y = headH + i * rowH;
    const x = xOf(row.start);
    const w = Math.max(10, xOf(row.end) - x);
    const barY = y + 3;
    const cy = barY + barH / 2;
    positions.set(row.task.id, { x1: x, x2: x + w, y: cy });
    const isCritical = showCritical && critical.has(row.task.id);
    const color = PRIORITY_COLOR[row.task.priority] || PRIORITY_COLOR.medium;
    const title = row.task.title.length > 16 ? `${row.task.title.slice(0, 16)}…` : row.task.title;
    // 标签单独攒着，最后画进左侧粘性层：横向滚动时任务名不能跟着跑出去
    rowLabels.push(`<g class="gantt-row" data-gantt-tid="${row.task.id}">
      <text class="gantt-row-label" x="12" y="${y + 15}">${esc(title)}</text>
      <text class="gantt-row-code" x="12" y="${y + 29}">${esc(row.task.code || "")} · ${esc(row.task.assignee || "未分配")}</text>
    </g>`);
    return `<g class="gantt-row" data-gantt-tid="${row.task.id}">
      <rect class="gantt-bar${isCritical ? " critical" : ""}" x="${x}" y="${barY}" width="${w}" height="${barH}" fill="${color}" rx="6"/>
      <rect class="gantt-bar-gloss" x="${x + 1}" y="${barY + 1}" width="${Math.max(0, w - 2)}" height="${Math.max(0, barH / 2 - 1)}" rx="5"/>
      ${w > 46 ? `<text class="gantt-bar-hours" x="${x + 8}" y="${barY + barH / 2 + 3.5}">${row.task.estimate ? `${row.task.estimate}h` : ""}</text>` : ""}
    </g>`;
  });

  // ⑤ 依赖线：正交折线 + 独立垂直通道 + halo 衬底，最上层但不再糊成一团
  const labels = new Map(tasks.map(t => [t.id, t.code || t.title]));
  const depEdges = [];
  for (const row of rows) {
    for (const depId of row.task.blockedBy || []) {
      const from = positions.get(depId);
      const to = positions.get(row.task.id);
      if (!from || !to) continue;
      depEdges.push({
        fromId: depId, toId: row.task.id,
        fromLabel: labels.get(depId) || depId,
        toLabel: labels.get(row.task.id) || row.task.id,
        from: { x: from.x2, y: from.y },
        to: { x: to.x1, y: to.y },
        critical: showCritical && critical.has(depId) && critical.has(row.task.id),
      });
    }
  }
  const deps = assignLanes(depEdges).map((e) => {
    const r = routeDependency(e.from, e.to, e.lane);
    const cls = e.critical ? " critical" : "";
    return `<g class="gantt-dep-group${cls}" data-from="${esc(e.fromId)}" data-to="${esc(e.toId)}" data-lane="${e.lane}" data-lane-x="${r.laneX}">
      <title>${esc(e.fromLabel)} → ${esc(e.toLabel)}</title>
      <path class="gantt-dep-halo" d="${r.d}"/>
      <path class="gantt-dep${cls}" d="${r.d}" marker-end="url(#${e.critical ? "ganttArrowCritical" : "ganttArrow"})"/>
    </g>`;
  });

  wrap.innerHTML = `
    <svg class="gantt-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="任务甘特图">
      <defs>
        <marker id="ganttArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path class="gantt-arrow" d="M0 1L9 5L0 9z"/></marker>
        <marker id="ganttArrowCritical" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path class="gantt-arrow critical" d="M0 1L9 5L0 9z"/></marker>
      </defs>
      ${rowBgs.join("")}
      ${grid.join("")}
      ${today}
      ${bars.join("")}
      ${deps.join("")}
      <g class="gantt-pin">
        <rect class="gantt-pin-head" x="-8" y="0" width="${labelW + 8}" height="${headH}"/>
        ${rows.map((row, i) => `<rect class="gantt-pin-bg${i % 2 ? " alt" : ""}" x="-8" y="${headH + i * rowH - 4}" width="${labelW + 8}" height="${rowH - 6}" rx="7"/>`).join("")}
        <line class="gantt-grid-line" x1="${labelW}" y1="${headH - 8}" x2="${labelW}" y2="${height - 12}"/>
        <text class="gantt-range-text" x="12" y="19">${rangeLabel}</text>
        <text class="gantt-range-text dim" x="12" y="36">共 ${days} 天 · ${rows.length} 项</text>
        ${rowLabels.join("")}
        <line class="gantt-label-split" x1="${labelW}" y1="0" x2="${labelW}" y2="${height}"/>
      </g>
    </svg>
    <div class="gantt-legend">
      <span><i style="background:${PRIORITY_COLOR.high}"></i>高优先级</span>
      <span><i style="background:${PRIORITY_COLOR.medium}"></i>中优先级</span>
      <span><i style="background:${PRIORITY_COLOR.low}"></i>低优先级</span>
      <span><i style="background:transparent;border:2px solid ${PRIORITY_COLOR.high}"></i>关键路径</span>
      <span><i class="gantt-legend-dep"></i>依赖（悬停任务可高亮）</span>
      <span><i class="gantt-legend-today"></i>今天</span>
    </div>`;

  const cp = criticalPath(tasks);
  $("#ganttHint").textContent = `${tasks.length} 个任务 · ${depEdges.length} 条依赖边 · 关键路径 ${cp.ids.length} 项 / ${cp.hours}h`;

  wrap.onclick = (e) => {
    const g = e.target.closest("[data-gantt-tid]");
    if (g) openTaskModal(g.dataset.ganttTid);
  };
  const focusDeps = (tid) => {
    wrap.querySelectorAll(".gantt-dep-group").forEach((g) => {
      const on = !!tid && (g.dataset.from === tid || g.dataset.to === tid);
      g.classList.toggle("is-active", on);
      g.classList.toggle("is-dim", !!tid && !on);
    });
  };
  wrap.onmouseover = (e) => {
    const row = e.target.closest?.("[data-gantt-tid]");
    focusDeps(row ? row.dataset.ganttTid : null);
  };
  wrap.onmouseleave = () => focusDeps(null);
  // 打开视图时把今天滚到可视区中间，避免长项目落到最左侧
  const pin = wrap.querySelector(".gantt-pin");
  const stickLabels = () => {
    if (pin) pin.setAttribute("transform", `translate(${wrap.scrollLeft},0)`);
  };
  wrap.onscroll = stickLabels;
  wrap.scrollLeft = Math.max(0, todayX - 420);
  stickLabels();
}

$("#ganttZoom").onchange = renderGantt;
$("#ganttCritical").onchange = renderGantt;

/* ---------- 扩展中心 ---------- */
let hubTab = "rules";
let healthReport = null;
let reportOffset = 0;

function openHub(tab) {
  hubTab = tab || hubTab;
  renderHub();
  const dlg = $("#hubModal");
  if (!dlg.open) dlg.showModal();
}

function renderHub() {
  $$("#hubTabs .hub-tab").forEach(b => {
    const on = b.dataset.tab === hubTab;
    b.classList.toggle("active", on);
    // aria-selected 是页签的「当前项」唯一可靠信号，屏幕阅读器不认 class
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.tabIndex = on ? 0 : -1;
  });
  const body = $("#hubBody");
  if (!body) return;
  if (hubTab === "rules") body.innerHTML = rulesTabHTML();
  else if (hubTab === "fields") body.innerHTML = fieldsTabHTML();
  else if (hubTab === "workflow") body.innerHTML = workflowTabHTML();
  else if (hubTab === "health") body.innerHTML = healthTabHTML();
  else if (hubTab === "audit") body.innerHTML = auditTabHTML();
  else if (hubTab === "labs") body.innerHTML = labsTabHTML();
  else body.innerHTML = reportTabHTML();
  bindHubEvents();
}

function rulesTabHTML() {
  const list = state.rules.length
    ? `<ul class="rule-list">${state.rules.map(rule => `
      <li class="rule-item${rule.enabled === false ? " off" : ""}" data-rule="${esc(rule.id)}">
        <input type="checkbox" data-rule-toggle="${esc(rule.id)}" ${rule.enabled === false ? "" : "checked"} aria-label="启用规则">
        <div class="rule-main">
          <div class="rule-name">${esc(rule.name)}</div>
          <div class="rule-desc">${esc(describeRule(rule))}</div>
          <div class="rule-meta">已执行 ${Number(rule.runs) || 0} 次${rule.lastRunAt ? ` · 最近 ${fmtTime(rule.lastRunAt)}` : ""}</div>
        </div>
        <button class="btn danger" data-rule-del="${esc(rule.id)}" type="button">删除</button>
      </li>`).join("")}</ul>`
    : `<p class="hub-empty">还没有规则。示例：任务创建时，若优先级为 high，则添加标签「重点」。</p>`;

  const colOptions = projectColumns(getProject()?.id).map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
  return `
    <div class="hub-section">
      <h3>自动化规则</h3>
      <p class="hub-desc">触发后先判断条件，再执行一个动作。规则连锁最多 5 轮，同一规则对同一任务只执行一次。</p>
      ${list}
    </div>
    <div class="hub-section">
      <h3>新增规则</h3>
      <div class="hub-form">
        <label>规则名称<input id="ruleName" maxlength="30" placeholder="例如：高优任务自动打标"></label>
        <label>触发器<select id="ruleTrigger">${TRIGGERS.map(t => `<option value="${t.id}">${t.label}</option>`).join("")}</select></label>
        <label>目标列（换列触发时）<select id="ruleColumn">${colOptions}</select></label>
        <label>条件字段<select id="ruleField"><option value="">（无条件）</option>${CONDITION_FIELDS.map(f => `<option value="${f}">${f}</option>`).join("")}</select></label>
        <label>运算符<select id="ruleOp">${["=" , "!=", "~", ">", ">=", "<", "<=", "in", "not in"].map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select></label>
        <label>条件取值<input id="ruleValue" placeholder="high / 我 / today / a,b"></label>
        <label>动作<select id="ruleAction">${ACTIONS.map(a => `<option value="${a.id}">${a.label}</option>`).join("")}</select></label>
        <label>动作取值<input id="ruleActionValue" placeholder="按动作填写"></label>
        <div class="wide hub-actions">
          <button class="btn primary" id="btnAddRule" type="button">添加规则</button>
          <button class="btn ghost" id="btnClearRules" type="button">清空全部</button>
        </div>
      </div>
    </div>`;
}

function fieldsTabHTML() {
  const list = state.customFields.length
    ? `<ul class="field-list">${state.customFields.map(def => `
      <li class="field-item" data-field="${esc(def.id)}">
        <div class="rule-main">
          <div class="field-name">${esc(def.label)}${def.required ? " *" : ""}</div>
          <div class="field-type">field.${esc(def.key)} · ${esc(FIELD_TYPES.find(t => t.id === def.type)?.label || def.type)}${def.options.length ? ` · ${def.options.map(esc).join(" / ")}` : ""}</div>
        </div>
        <button class="btn danger" data-field-del="${esc(def.id)}" type="button">删除</button>
      </li>`).join("")}</ul>`
    : `<p class="hub-empty">还没有自定义字段。字段会出现在任务弹窗、卡片与 CSV 里，也可以在查询中用 field.&lt;key&gt; 过滤。</p>`;

  return `
    <div class="hub-section">
      <h3>自定义字段</h3>
      <p class="hub-desc">只加字段、不改存储语义；删除字段会同时清掉所有任务上的该字段值。</p>
      ${list}
    </div>
    <div class="hub-section">
      <h3>新增字段</h3>
      <div class="hub-form">
        <label>字段名称<input id="cfLabel" maxlength="20" placeholder="例如：客户"></label>
        <label>类型<select id="cfType">${FIELD_TYPES.map(t => `<option value="${t.id}">${t.label}</option>`).join("")}</select></label>
        <label>选项（单选时逗号分隔）<input id="cfOptions" placeholder="A, B, C"></label>
        <label class="wide">必填<label class="checkbox-label"><input type="checkbox" id="cfRequired"> <span>保存任务时必须填写</span></label></label>
        <div class="wide hub-actions"><button class="btn primary" id="btnAddField" type="button">添加字段</button></div>
      </div>
    </div>`;
}

function workflowTabHTML() {
  const cols = projectColumns(getProject()?.id);
  if (!cols.length) return `<p class="hub-empty">当前项目没有列。</p>`;
  const custom = state.customFields.map(f => ({ id: `field.${f.key}`, label: f.label }));
  const rules = cols.map(col => {
    const rule = state.workflow[col.id] || { requireFields: [], maxWip: 0, forbidFrom: [] };
    const checks = [...REQUIRE_FIELDS, ...custom].map(f => `
      <label><input type="checkbox" data-wf-field="${esc(f.id)}" ${rule.requireFields.includes(f.id) ? "checked" : ""}> ${esc(f.label)}</label>`).join("");
    const forbid = cols.filter(c => c.id !== col.id).map(c => `<option value="${esc(c.id)}" ${rule.forbidFrom.includes(c.id) ? "selected" : ""}>${esc(c.name)}</option>`).join("");
    return `<div class="workflow-row" data-col="${esc(col.id)}">
      <div class="workflow-col">${esc(col.name)}</div>
      <div class="workflow-checks">${checks}</div>
      <div class="workflow-wip"><input type="number" min="0" data-wf-wip value="${Number(rule.maxWip) || 0}" title="进入该列的最多任务数，0 表示不限"></div>
      <select multiple size="2" class="workflow-wip" data-wf-forbid title="禁止从这些列直接进入">${forbid}</select>
    </div>`;
  }).join("");

  return `
    <div class="hub-section">
      <h3>流转规则</h3>
      <p class="hub-desc">进入列之前校验：必填字段、最多任务数、禁止来源。校验不通过时，拖拽与保存都不会写入。</p>
      ${rules}
      <label class="checkbox-label" style="margin-top:12px">
        <input type="checkbox" id="wfBlockDone" ${state.workflow.__global?.blockDoneWithOpenDeps ? "checked" : ""}>
        <span>前置任务未完成时，禁止移动/保存到完成列</span>
      </label>
      <div class="hub-actions"><button class="btn primary" id="btnSaveWorkflow" type="button">保存流转规则</button></div>
    </div>`;
}

function healthTabHTML() {
  if (!healthReport) {
    return `<div class="hub-section">
      <h3>项目体检</h3>
      <p class="hub-desc">检查孤儿任务（列已删除）、悬空依赖、依赖环、逾期、重复标题、缺估算与 WIP 超限。</p>
      <div class="hub-actions"><button class="btn primary" id="btnRunHealth" type="button">运行体检</button></div>
      <p class="hub-empty">还没有运行过体检。</p>
    </div>`;
  }
  const stat = summarizeHealth(healthReport);
  const list = healthReport.length
    ? `<ul class="health-list">${healthReport.map(issue => `
      <li class="health-item ${issue.level}">
        <span class="health-level">${issue.level === "error" ? "错误" : "提醒"}</span>
        <div class="health-main">
          <div class="health-title">${esc(issue.title)}</div>
          <div class="health-detail">${esc(issue.detail)}</div>
          ${issue.fixable ? `<div class="health-fix">可一键修复：${esc(issue.fixLabel || "自动修复")}</div>` : ""}
        </div>
      </li>`).join("")}</ul>`
    : `<p class="hub-empty">体检通过，没有发现问题。</p>`;

  return `<div class="hub-section">
    <h3>项目体检</h3>
    <p class="hub-desc">共 ${stat.total} 项：${stat.errors} 个错误、${stat.warnings} 个提醒，其中 ${stat.fixable} 项可自动修复，涉及 ${stat.affected} 个任务。</p>
    <div class="hub-actions">
      <button class="btn" id="btnRunHealth" type="button">重新体检</button>
      <button class="btn primary" id="btnFixHealth" type="button" ${stat.fixable ? "" : "disabled"}>一键修复（${stat.fixable}）</button>
    </div>
    ${list}
  </div>`;
}

function auditTabHTML() {
  const list = state.audit.length
    ? `<ul class="audit-list">${state.audit.slice(0, 100).map(item => `
      <li class="audit-item">
        <span class="audit-time">${new Date(item.at).toLocaleString("zh-CN")}</span>
        <span class="audit-kind">${esc(item.kind)}</span>
        <span class="audit-actor">${esc(item.actor)}</span>
        <span class="audit-detail" title="${esc(item.detail)}">${esc(item.detail)}</span>
      </li>`).join("")}</ul>`
    : `<p class="hub-empty">还没有审计记录。创建、编辑、移动、删除与规则触发都会留下一条。</p>`;
  return `<div class="hub-section">
    <h3>审计日志</h3>
    <p class="hub-desc">最近 300 条，只追加不修改；用于回答「这个任务什么时候被谁改过」。</p>
    <div class="hub-actions"><button class="btn ghost" id="btnClearAudit" type="button">清空日志</button></div>
    ${list}
  </div>`;
}

function reportTabHTML() {
  const proj = getProject();
  const range = weekRange(Date.now(), reportOffset);
  const report = summarizeWork(state.worklogs, state.tasks, range);
  const projTasks = state.tasks.filter(t => t.projectId === proj?.id);
  const stats = {
    created: projTasks.filter(t => t.createdAt >= range.from && t.createdAt < range.to).length,
    completed: projTasks.filter(t => t.completedAt && t.completedAt >= range.from && t.completedAt < range.to).length,
    overdue: projTasks.filter(t => isOverdue(t)).length,
  };
  const md = formatWeekly(report, {
    projectName: proj?.name || "当前项目",
    from: range.from, to: range.to, stats, now: Date.now(),
  });
  const label = `${new Date(range.from).toLocaleDateString("zh-CN")} ~ ${new Date(range.to - DAY).toLocaleDateString("zh-CN")}`;
  return `<div class="hub-section">
    <h3>周报</h3>
    <p class="hub-desc">按工时记录汇总；切换周次后可直接下载 Markdown。</p>
    <div class="hub-actions">
      <button class="btn ghost" id="btnPrevWeek" type="button">上一周</button>
      <strong style="align-self:center;font-size:12px">${label}${reportOffset === 0 ? "（本周）" : ""}</strong>
      <button class="btn ghost" id="btnNextWeek" type="button" ${reportOffset >= 0 ? "disabled" : ""}>下一周</button>
      <button class="btn primary" id="btnDownloadReport" type="button">下载 Markdown</button>
    </div>
    <pre class="report-preview" id="reportPreview">${esc(md)}</pre>
  </div>`;
}

/* ---------- 工具实验室：把 js/lib 的纯函数库接成可交互面板 ----------
   状态只影响本页签的显示，不进 state、不落库、不参与撤销栈；
   结果永远以 esc() 转义后渲染，避免把用户输入当成 HTML。 */
let labToolId = "formula";
let labInput = "";
let labOutput = null;

function labsTabHTML() {
  const active = LAB_TOOLS.find(t => t.id === labToolId) || LAB_TOOLS[0];
  const tabs = LAB_TOOLS.map(t => `<button class="lab-chip${t.id === labToolId ? " active" : ""}" data-lab-tool="${esc(t.id)}" type="button" aria-pressed="${t.id === labToolId ? "true" : "false"}">${esc(t.label)}</button>`).join("");
  const rows = labOutput && labOutput.ok
    ? labOutput.rows.map(([k, v]) => `<div class="lab-row"><span class="lab-key">${esc(k)}</span><span class="lab-val">${esc(v)}</span></div>`).join("")
    : "";
  const result = !labOutput
    ? `<p class="lab-placeholder" id="labPlaceholder">选一个工具，填入内容后点「运行」，结果会显示在这里。</p>`
    : labOutput.ok
      ? `<div class="lab-result" id="labResult" data-tool="${esc(labOutput.id)}" data-rows="${labOutput.rows.length}">${rows}</div>`
      : `<p class="lab-error" id="labError">${esc(labOutput.error || "运行失败")}</p>`;
  const clock = labClock("work", 25);
  return `
    <div class="hub-section lab-section">
      <h3>工具实验室</h3>
      <p class="hub-desc">纯函数能力的即时演练：公式、报表、图、路线图、容量、图表、搜索、导出、校验与通用工具。结果只读，不会改动看板数据。</p>
      <div class="lab-chips" id="labChips" role="group" aria-label="选择工具">${tabs}</div>
      <div class="lab-hint" id="labHint">${esc(active.hint)}</div>
      <label class="lab-label" for="labInput">输入</label>
      <textarea class="lab-input" id="labInput" rows="4" placeholder="${esc(active.placeholder)}">${esc(labInput)}</textarea>
      <div class="hub-actions lab-actions">
        <button class="btn primary" id="btnLabRun" type="button">运行</button>
        <button class="btn ghost" id="btnLabSample" type="button">填入示例</button>
        <button class="btn ghost" id="btnLabClear" type="button">清空</button>
        <button class="btn ghost" id="btnLabAll" type="button">全部自检</button>
      </div>
      <div class="lab-output" id="labOutput">${result}</div>
      <div class="lab-foot" id="labFoot">
        <span>可用工具 <strong id="labCount">${LAB_TOOLS.length}</strong> 个</span>
        <span>番茄钟：${esc(clock["阶段"])} ${esc(clock["时长"])}</span>
        <span>全部结果均由纯函数计算</span>
      </div>
    </div>`;
}

function runLabTool(toolId) {
  if (!isLabTool(toolId)) return;
  labToolId = toolId;
  const input = $("#labInput") ? $("#labInput").value : labInput;
  labInput = input;
  labOutput = runLab(toolId, input);
  renderHub();
}

function bindHubEvents() {
  const add = (sel, handler) => { const el = $(sel); if (el) el.onclick = handler; };

  add("#btnAddRule", () => {
    const triggerType = $("#ruleTrigger").value;
    const field = $("#ruleField").value;
    const rule = {
      id: uid("rule"),
      name: $("#ruleName").value.trim() || "未命名规则",
      enabled: true,
      trigger: { type: triggerType, ...(triggerType === "task.moved" ? { toColumnId: $("#ruleColumn").value } : {}) },
      conditions: field ? [{ field, op: $("#ruleOp").value, value: $("#ruleValue").value.trim() }] : [],
      actions: [{ type: $("#ruleAction").value, value: $("#ruleActionValue").value.trim() }],
      runs: 0,
      lastRunAt: 0,
    };
    const check = validateRule(rule);
    if (!check.ok) { toast(check.errors[0], "error"); return; }
    mark("新增自动化规则");
    state.rules.push(rule);
    audit("自动化配置", `新增规则「${rule.name}」`);
    save();
    renderHub();
    toast("规则已添加", "success");
  });

  add("#btnClearRules", () => {
    if (!state.rules.length) return;
    if (!confirm(`清空全部 ${state.rules.length} 条规则？`)) return;
    mark("清空自动化规则");
    state.rules = [];
    audit("自动化配置", "清空全部规则");
    save();
    renderHub();
  });

  $$("[data-rule-toggle]").forEach(box => {
    box.onchange = () => {
      const rule = state.rules.find(r => r.id === box.dataset.ruleToggle);
      if (!rule) return;
      mark("启停自动化规则");
      rule.enabled = box.checked;
      audit("自动化配置", `${rule.enabled ? "启用" : "停用"}「${rule.name}」`);
      save();
      renderHub();
    };
  });

  $$("[data-rule-del]").forEach(btn => {
    btn.onclick = () => {
      const rule = state.rules.find(r => r.id === btn.dataset.ruleDel);
      if (!rule || !confirm(`删除规则「${rule.name}」？`)) return;
      mark("删除自动化规则");
      state.rules = state.rules.filter(r => r.id !== rule.id);
      audit("自动化配置", `删除规则「${rule.name}」`);
      save();
      renderHub();
    };
  });

  add("#btnAddField", () => {
    const label = $("#cfLabel").value.trim();
    const type = $("#cfType").value;
    const def = {
      id: uid("cf"),
      key: keyFromLabel(label, state.customFields.map(f => f.key)),
      label,
      type,
      options: $("#cfOptions").value.split(/[,，]/).map(s => s.trim()).filter(Boolean),
      required: $("#cfRequired").checked,
      unit: "",
    };
    const check = validateDef(def, state.customFields);
    if (!check.ok) { toast(check.errors[0], "error"); return; }
    mark("新增自定义字段");
    state.customFields.push(def);
    audit("字段配置", `新增字段「${def.label}」(field.${def.key})`);
    save();
    renderHub();
    toast("字段已添加", "success");
  });

  $$("[data-field-del]").forEach(btn => {
    btn.onclick = () => {
      const def = state.customFields.find(f => f.id === btn.dataset.fieldDel);
      if (!def || !confirm(`删除字段「${def.label}」？所有任务上的该字段值也会被清除。`)) return;
      mark("删除自定义字段");
      state.customFields = state.customFields.filter(f => f.id !== def.id);
      state.tasks.forEach(t => { if (t.fields) delete t.fields[def.key]; });
      audit("字段配置", `删除字段「${def.label}」`);
      save();
      renderHub();
    };
  });

  add("#btnSaveWorkflow", () => {
    const next = { __global: { blockDoneWithOpenDeps: $("#wfBlockDone").checked } };
    $$("[data-col]").forEach(row => {
      const colId = row.dataset.col;
      const requireFields = $$(`[data-col="${colId}"] [data-wf-field]`).filter(b => b.checked).map(b => b.dataset.wfField);
      const maxWip = Math.max(0, Number.parseInt($(`[data-col="${colId}"] [data-wf-wip]`).value, 10) || 0);
      const forbidFrom = [...$(`[data-col="${colId}"] [data-wf-forbid]`).selectedOptions].map(o => o.value);
      next[colId] = { requireFields, maxWip, forbidFrom };
    });
    mark("保存流转规则");
    state.workflow = normalizeWorkflow(next);
    audit("流转配置", `更新 ${projectColumns(getProject()?.id).length} 列的进入规则`);
    save();
    toast("流转规则已保存", "success");
    renderHub();
  });

  add("#btnRunHealth", () => {
    const proj = getProject();
    healthReport = auditProject(
      state.tasks.filter(t => t.projectId === proj?.id),
      projectColumns(proj?.id),
      Date.now()
    );
    renderHub();
    const stat = summarizeHealth(healthReport);
    toast(stat.total ? `体检完成：${stat.errors} 错误 / ${stat.warnings} 提醒` : "体检完成：没有发现问题", stat.errors ? "error" : "success");
  });

  add("#btnFixHealth", () => {
    if (!healthReport) return;
    const proj = getProject();
    const projTasks = state.tasks.filter(t => t.projectId === proj?.id);
    const fixed = autoFix(projTasks, projectColumns(proj?.id), healthReport);
    if (!fixed.fixed) { toast("没有可自动修复的项", "info"); return; }
    mark("一键修复");
    const fixedById = new Map(fixed.tasks.map(t => [t.id, t]));
    state.tasks = state.tasks.map(t => fixedById.get(t.id) || t);
    audit("项目体检", `自动修复 ${fixed.fixed} 个任务：${fixed.notes.slice(0, 4).join("；")}`, null);
    save();
    healthReport = auditProject(
      state.tasks.filter(t => t.projectId === proj?.id),
      projectColumns(proj?.id),
      Date.now()
    );
    renderHub();
    toast(`已修复 ${fixed.fixed} 个任务`, "success");
  });

  add("#btnClearAudit", () => {
    if (!state.audit.length) return;
    if (!confirm("清空审计日志？该操作本身也会留下记录。")) return;
    state.audit = [];
    audit("系统", "清空审计日志");
    mark("清空审计日志");
    save();
    renderHub();
  });

  add("#btnPrevWeek", () => { reportOffset -= 1; renderHub(); });
  add("#btnNextWeek", () => { reportOffset = Math.min(0, reportOffset + 1); renderHub(); });
  add("#btnDownloadReport", () => {
    const proj = getProject();
    const range = weekRange(Date.now(), reportOffset);
    const report = summarizeWork(state.worklogs, state.tasks, range);
    const projTasks = state.tasks.filter(t => t.projectId === proj?.id);
    const md = formatWeekly(report, {
      projectName: proj?.name || "当前项目",
      from: range.from, to: range.to,
      stats: {
        created: projTasks.filter(t => t.createdAt >= range.from && t.createdAt < range.to).length,
        completed: projTasks.filter(t => t.completedAt && t.completedAt >= range.from && t.completedAt < range.to).length,
        overdue: projTasks.filter(t => isOverdue(t)).length,
      },
      now: Date.now(),
    });
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(proj?.name || "nexusboard").replace(/[\\/:*?"<>|]/g, "_")}-周报-${new Date(range.from).toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("已下载周报", "success");
  });

  /* 工具实验室：切换工具 / 运行 / 填示例 / 清空 / 全部自检 */
  $$("#labChips .lab-chip").forEach(btn => {
    btn.onclick = () => {
      labToolId = btn.dataset.labTool;
      labInput = "";
      labOutput = null;
      renderHub();
    };
  });
  add("#btnLabRun", () => runLabTool(labToolId));
  add("#btnLabSample", () => {
    labInput = sampleFor(labToolId);
    labOutput = runLab(labToolId, labInput);
    renderHub();
  });
  add("#btnLabClear", () => {
    labInput = "";
    labOutput = null;
    renderHub();
  });
  add("#btnLabAll", () => {
    const all = runAllLabs();
    const passed = all.filter(r => r.ok).length;
    labOutput = {
      id: "all", label: "全部自检", ok: true, error: "",
      rows: [
        ["工具总数", String(all.length)],
        ["通过数", String(passed)],
        ["失败数", String(all.length - passed)],
        ...all.map(r => [r.label, r.ok ? `通过（${r.rows.length} 行）` : `失败：${r.error}`]),
      ],
    };
    renderHub();
  });
}

$("#btnHub").onclick = () => openHub();
$("#btnHubClose").onclick = () => $("#hubModal").close();
$$("#hubTabs .hub-tab").forEach(btn => {
  btn.onclick = () => { hubTab = btn.dataset.tab; renderHub(); };
});
// 页签按 WAI-ARIA 惯例走方向键：左右移动选中项并接管焦点
$("#hubTabs").addEventListener("keydown", (e) => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  const tabs = $$("#hubTabs .hub-tab");
  const cur = tabs.findIndex((b) => b.dataset.tab === hubTab);
  if (cur < 0) return;
  let next = cur;
  if (e.key === "ArrowLeft") next = (cur - 1 + tabs.length) % tabs.length;
  if (e.key === "ArrowRight") next = (cur + 1) % tabs.length;
  if (e.key === "Home") next = 0;
  if (e.key === "End") next = tabs.length - 1;
  e.preventDefault();
  hubTab = tabs[next].dataset.tab;
  renderHub();
  tabs[next].focus();
});

/* ---------- 快捷键：撤销 / 重做 ---------- */
document.addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (!mod) return;
  // 输入框里保留浏览器原生的文本撤销，不抢 Ctrl+Z
  const tag = document.activeElement?.tagName;
  if (["INPUT", "TEXTAREA"].includes(tag) || document.activeElement?.isContentEditable) return;
  const key = e.key.toLowerCase();
  if (key === "z" && !e.shiftKey) {
    e.preventDefault();
    undo();
  } else if ((key === "z" && e.shiftKey) || key === "y") {
    e.preventDefault();
    redo();
  }
});

/* ============================================================
 * 识图建计划：文件 → 识别 → 草稿 → 计划
 * 四步都在同一个视图里，靠 importState.step 切换；
 * 解析与启发式全部在 js/lib/import/ 里，这里只负责流程、渲染与落库。
 * ============================================================ */
const IMPORT_DRAFT_KEY = KEYS.importDraft;
const MAX_IMPORT_BYTES = 20 * 1024 * 1024;
const IMPORT_STEPS = ["pick", "scan", "edit", "done"];
const IMPORT_STEP_LABEL = { pick: "开始识别", scan: "确认草稿", edit: "建立计划", done: "打开看板" };
const IMPORT_CONFIDENCE = {
  high: { label: "高置信", tone: "high" },
  medium: { label: "中置信", tone: "medium" },
  low: { label: "低置信", tone: "low" },
  "very-low": { label: "低置信", tone: "low" },
};

const importState = {
  step: "pick",
  files: [],       // { key, name, size, ok, kind, doc, draft, selected, summary, reason }
  draft: null,     // 当前编辑中的草稿（阶段 + 任务）
  target: "new",   // "new" 或既有项目 id
  busy: false,
  status: "",
  error: false,
  result: null,
  restored: false,
  draftRender: true,
};

let importPersistTimer = 0;

function setImportStatus(text, isError = false) {
  importState.status = text || "";
  importState.error = isError;
  const el = $("#importStatus");
  if (el) {
    el.textContent = importState.status;
    el.classList.toggle("error", !!isError);
  }
}

function importKindTone(kind) {
  const tone = KIND_META[kind]?.tone || "unknown";
  return `kind-${tone}`;
}

function importKindShort(kind) {
  return KIND_META[kind]?.short || "?";
}

/** 勾选且解析成功的文件 */
function importPickedFiles() {
  return importState.files.filter((f) => f.ok && f.selected);
}

function importDraftCounts(draft) {
  const phases = draft?.phases || [];
  return {
    phases: phases.length,
    tasks: phases.reduce((n, p) => n + (p.tasks?.length || 0), 0),
  };
}

function updateImportCounts() {
  const el = $("#importCount");
  if (!el) return;
  const { phases, tasks } = importDraftCounts(importState.draft);
  el.textContent = `${phases} 个阶段 · ${tasks} 项任务`;
}

/* ---------- 草稿持久化：单独一个键，不进看板快照 ---------- */
function persistImportDraft() {
  if (!importState.draft) return;
  try {
    localStorage.setItem(IMPORT_DRAFT_KEY, JSON.stringify({
      at: Date.now(),
      title: $("#importTitle").value,
      target: importState.target,
      draft: importState.draft,
    }));
  } catch (e) {
    console.warn("import draft persist failed", e);
  }
}

function scheduleImportPersist() {
  window.clearTimeout(importPersistTimer);
  importPersistTimer = window.setTimeout(persistImportDraft, 320);
}

function clearImportDraft() {
  try { localStorage.removeItem(IMPORT_DRAFT_KEY); } catch { /* 隐私模式下可能不可写 */ }
}

function restoreImportDraft() {
  try {
    const raw = JSON.parse(localStorage.getItem(IMPORT_DRAFT_KEY) || "null");
    if (!raw || !raw.draft || !Array.isArray(raw.draft.phases)) return false;
    const { tasks } = importDraftCounts(raw.draft);
    if (!tasks) return false;
    importState.draft = raw.draft;
    importState.target = raw.target || "new";
    importState.step = "edit";
    importState.restored = true;
    importState.draftRender = true;
    importState.status = `已恢复上次未完成的草稿（${tasks} 项任务），改完可直接建立计划`;
    return true;
  } catch {
    return false;
  }
}

/* ---------- 解析文件 ---------- */
async function ingestImportFiles(fileList) {
  const incoming = [...(fileList || [])];
  if (!incoming.length || importState.busy) return;
  importState.busy = true;
  importState.error = false;
  setImportStatus(`正在识别 ${incoming.length} 个文件…`);
  $("#btnImportNext").disabled = true;

  for (const file of incoming) {
    const key = `${file.name}::${file.size}`;
    if (importState.files.some((f) => f.key === key)) continue;
    if (file.size > MAX_IMPORT_BYTES) {
      importState.files.push({
        key, name: file.name, size: file.size, ok: false, kind: "unknown",
        selected: false, reason: "文件超过 20MB，请拆分后再试",
      });
      continue;
    }
    let bytes;
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
    } catch (err) {
      importState.files.push({ key, name: file.name, size: file.size, ok: false, kind: "unknown", selected: false, reason: `读取失败：${err?.message || err}` });
      continue;
    }
    const parsed = await parseDocument(file.name, bytes);
    if (!parsed.ok) {
      importState.files.push({
        key, name: file.name, size: file.size, ok: false, kind: parsed.kind || "unknown",
        selected: false, reason: parsed.reason || "无法识别",
      });
      continue;
    }
    const draft = buildDraft(parsed.doc);
    importState.files.push({
      key, name: file.name, size: file.size, ok: true, kind: parsed.doc.kind,
      doc: parsed.doc, draft, selected: true, summary: docSummary(parsed.doc),
    });
  }

  importState.busy = false;
  $("#btnImportNext").disabled = false;
  importState.draftRender = true;
  const okCount = importState.files.filter((f) => f.ok).length;
  const failCount = importState.files.length - okCount;
  setImportStatus(okCount ? `识别完成：${okCount} 个文件可用${failCount ? `，${failCount} 个无法识别` : ""}` : "没有可用的文件，换个格式再试", !okCount);
  setImportStep("scan");
}

/** 用粘贴的文本直接生成一份文档模型 */
function ingestPasteText() {
  const text = $("#importPaste").value.trim();
  if (text.length < 4) {
    setImportStatus("粘贴的内容太短，至少写一行任务", true);
    return;
  }
  const firstLine = text.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || "";
  const doc = {
    kind: "text",
    name: "粘贴的文本",
    title: firstLine.replace(/^#+\s*/, "").slice(0, 40) || "粘贴计划",
    text,
    stats: { lines: text.split(/\r?\n/).length, chars: text.length },
  };
  const draft = buildDraft(doc);
  importState.files = [{
    key: `paste-${Date.now()}`, name: "粘贴的文本", size: text.length, ok: true,
    kind: "text", doc, draft, selected: true, summary: docSummary(doc),
  }];
  importState.draft = draft;
  importState.draftRender = true;
  $("#importTitle").value = draft.title;
  setImportStep("scan");
  setImportStatus(`已从文本生成草稿：${importDraftCounts(draft).tasks} 项任务`);
}

/* ---------- 步骤切换 ---------- */
function setImportStep(step) {
  if (!IMPORT_STEPS.includes(step)) step = "pick";
  importState.step = step;
  if (step === "edit") importState.draftRender = true;
  setImportStatus(importState.status);
  renderAll();
  // 进入草稿页就落一次盘：这是「用户已经看到的成果」，不能只等输入事件再存
  if (step === "edit" && importState.draft) persistImportDraft();
}

function rebuildImportDraft() {
  const drafts = importPickedFiles().map((f) => f.draft).filter(Boolean);
  const merged = drafts.length ? mergeDrafts(drafts) : null;
  importState.draft = merged;
  importState.draftRender = true;
  if (merged) {
    $("#importTitle").value = merged.title || "";
    importState.restored = false;
    scheduleImportPersist();
  }
  return merged;
}

/* ---------- 渲染：第二步 ---------- */
function renderImportScan() {
  const box = $("#importScan");
  const note = $("#importScanNote");
  if (!box) return;
  if (!importState.files.length) {
    box.innerHTML = `<div class="draft-empty">还没有文件。回到上一步选择，或在右侧粘贴一段文本。</div>`;
    note.hidden = true;
    return;
  }
  box.innerHTML = importState.files.map((file) => {
    if (!file.ok) {
      return `<div class="scan-item fail">
        <span class="scan-check" aria-hidden="true">!</span>
        <span class="kind-chip kind-unknown">?</span>
        <div class="scan-main">
          <div class="scan-name">${esc(file.name)}<span class="scan-badge low">无法识别</span></div>
          <div class="scan-fail">${esc(file.reason)}</div>
        </div>
        <div class="scan-actions"><button class="btn ghost" type="button" data-scan-remove="${esc(file.key)}">移除</button></div>
      </div>`;
    }
    const counts = importDraftCounts(file.draft);
    const conf = IMPORT_CONFIDENCE[file.draft.confidence] || IMPORT_CONFIDENCE.low;
    const warns = (file.draft.warnings || []).slice(0, 4).map((w) => `<li>${esc(w)}</li>`).join("");
    return `<div class="scan-item${file.selected ? "" : " off"}" data-scan-item="${esc(file.key)}">
      <input class="scan-check" type="checkbox" data-scan-toggle="${esc(file.key)}"${file.selected ? " checked" : ""} aria-label="启用 ${esc(file.name)}">
      <span class="kind-chip ${importKindTone(file.kind)}">${importKindShort(file.kind)}</span>
      <div class="scan-main">
        <div class="scan-name">${esc(file.name)}
          <span class="scan-badge ${conf.tone}">${esc(conf.label)}</span>
          <span class="scan-badge">${esc(KIND_META[file.kind]?.label || "文档")}</span>
        </div>
        <div class="scan-meta">识别标题：${esc(file.draft.title || "未命名")}　·　${esc(file.summary || "")}　→　${counts.phases} 个阶段 / ${counts.tasks} 项任务</div>
        ${warns ? `<ul class="scan-warn">${warns}</ul>` : ""}
      </div>
      <div class="scan-actions"><button class="btn ghost" type="button" data-scan-remove="${esc(file.key)}">移除</button></div>
    </div>`;
  }).join("");

  const picked = importPickedFiles();
  const merged = picked.length ? mergeDrafts(picked.map((f) => f.draft)) : null;
  const counts = importDraftCounts(merged);
  const low = picked.some((f) => f.draft.confidence !== "high");
  note.hidden = false;
  note.textContent = picked.length
    ? `已勾选 ${picked.length} 个文件，合并后 ${counts.phases} 个阶段 / ${counts.tasks} 项任务。${low ? "其中有低置信度来源，下一步请重点核对标题与负责人。" : "下一步可以逐条修改后再建立计划。"}`
    : "至少勾选一个文件才能继续。无法识别的文件可以先移除。";
}

/* ---------- 渲染：第三步 ---------- */
function renderImportDraft() {
  const box = $("#importDraft");
  if (!box) return;
  const draft = importState.draft;
  const counts = importDraftCounts(draft);
  if (!draft || !counts.phases) {
    box.innerHTML = `<div class="draft-empty">还没有可编辑的草稿。点「+ 阶段」手动搭结构，或返回上一步换一份文件。</div>`;
    importState.draftRender = false;
    updateImportCounts();
    return;
  }
  box.innerHTML = draft.phases.map((phase, pi) => {
    const rows = (phase.tasks || []).map((task, ti) => {
      const options = PRIORITIES.map((p) =>
        `<option value="${p}"${task.priority === p ? " selected" : ""}>${PRIORITY_LABEL[p]}</option>`).join("");
      return `<tr data-phase="${pi}" data-task="${ti}">
        <td class="col-title"><input type="text" data-field="title" maxlength="120" value="${esc(task.title || "")}" placeholder="任务标题"></td>
        <td class="col-who"><input type="text" data-field="assignee" maxlength="20" value="${esc(task.assignee || "")}" placeholder="未分配"></td>
        <td class="col-est"><input type="number" data-field="estimate" min="0" max="400" step="0.5" value="${task.estimate === null || task.estimate === undefined ? "" : esc(task.estimate)}"></td>
        <td class="col-pri"><select data-field="priority">${options}</select></td>
        <td class="col-due"><input type="text" data-field="due" maxlength="10" value="${esc(task.due || "")}" placeholder="2026-12-20"></td>
        <td class="col-del"><button class="row-del" type="button" data-del-task title="删除这一条">✕</button></td>
      </tr>`;
    }).join("");
    return `<div class="draft-phase" data-phase-box="${pi}">
      <div class="draft-phase-head">
        <input class="draft-phase-name" type="text" maxlength="40" value="${esc(phase.name)}" data-phase-name="${pi}" aria-label="阶段名称">
        <span class="draft-phase-count">${(phase.tasks || []).length} 项</span>
        <button class="row-del" type="button" data-del-phase="${pi}" title="删除这个阶段">✕</button>
      </div>
      <table class="draft-table">
        <thead><tr>
          <th class="col-title">任务</th><th class="col-who">负责人</th><th class="col-est">工时(h)</th>
          <th class="col-pri">优先级</th><th class="col-due">截止</th><th class="col-del"></th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <button class="draft-add" type="button" data-add-task="${pi}">+ 添加任务</button>
    </div>`;
  }).join("");
  importState.draftRender = false;
  updateImportCounts();
}

/* ---------- 渲染：第四步 ---------- */
function renderImportDone() {
  const box = $("#importDone");
  if (!box) return;
  const r = importState.result;
  if (!r) {
    box.innerHTML = `<h3>还没有建立计划</h3><p>选一份文档，识别出草稿后就能一键建立项目与任务。</p>
      <button class="btn primary" type="button" data-import-reset>重新开始</button>`;
    return;
  }
  box.innerHTML = `<h3>计划已建立</h3>
    <p>「${esc(r.title)}」已落成 ${r.tasks} 项任务，归入项目「${esc(r.projectName)}」的待办列。阶段已转成标签（阶段/xxx），可按标签筛选。</p>
    <div class="done-stats">
      <div class="done-stat"><b>${r.tasks}</b><span>任务</span></div>
      <div class="done-stat"><b>${r.phases}</b><span>阶段</span></div>
      <div class="done-stat"><b>${r.assigned}</b><span>已派负责人</span></div>
      <div class="done-stat"><b>${r.estimated}</b><span>有工时估算</span></div>
    </div>
    <p class="import-tip">来源文件：${esc(r.source || "粘贴文本")}。想再导一份可以直接重新开始，上一份计划已经保存。</p>
    <button class="btn primary" type="button" data-import-open>打开看板</button>
    <button class="btn ghost" type="button" data-import-reset>再导一份</button>`;
}

/* ---------- 渲染：框架 ---------- */
function renderImportTargets() {
  const sel = $("#importTarget");
  if (!sel) return;
  const prev = importState.target || "new";
  sel.innerHTML = `<option value="new">新建项目</option>` + state.projects
    .map((p) => `<option value="${esc(p.id)}">并入：${esc(p.name)}</option>`).join("");
  sel.value = [...sel.options].some((o) => o.value === prev) ? prev : "new";
  importState.target = sel.value;
}

function renderImportFooter() {
  const idx = IMPORT_STEPS.indexOf(importState.step);
  $("#btnImportBack").hidden = idx <= 0 || importState.step === "done";
  const next = $("#btnImportNext");
  next.textContent = IMPORT_STEP_LABEL[importState.step] || "下一步";
  next.disabled = !!importState.busy;
  // 完成页自带「打开看板 / 再导一份」，底部不再重复一个主按钮
  next.hidden = importState.step === "done";
  const status = $("#importStatus");
  status.textContent = importState.status;
  status.classList.toggle("error", !!importState.error);
}

function renderImport() {
  if (!importState.restored && importState.step === "pick" && !importState.files.length && !importState.draft) {
    restoreImportDraft();
  }
  const cur = IMPORT_STEPS.indexOf(importState.step);
  $$("#importSteps li").forEach((li) => {
    const idx = IMPORT_STEPS.indexOf(li.dataset.step);
    li.classList.toggle("active", idx === cur);
    li.classList.toggle("done", idx < cur);
  });
  $$("#view-import .import-pane").forEach((pane) => {
    pane.hidden = pane.dataset.pane !== importState.step;
  });
  if (importState.step === "scan") renderImportScan();
  if (importState.step === "edit") {
    renderImportTargets();
    const titleInput = $("#importTitle");
    if (!titleInput.value && importState.draft) titleInput.value = importState.draft.title || "";
    if (importState.draftRender) renderImportDraft();
    else updateImportCounts();
  }
  if (importState.step === "done") renderImportDone();
  renderImportFooter();
}

/* ---------- 建立计划 ---------- */
function createPlanFromDraft() {
  const draft = importState.draft;
  if (!draft) {
    setImportStatus("还没有草稿，先选择文件并完成识别", true);
    return;
  }
  const kept = draft.phases
    .map((p) => ({ name: (p.name || "").trim() || "未命名阶段", tasks: (p.tasks || []).filter((t) => String(t.title || "").trim()) }))
    .filter((p) => p.tasks.length);
  const total = kept.reduce((n, p) => n + p.tasks.length, 0);
  if (!total) {
    setImportStatus("草稿里没有有效任务，先补一条再建立", true);
    return;
  }
  const title = ($("#importTitle").value || draft.title || "导入计划").trim().slice(0, 60);
  const target = $("#importTarget").value || "new";

  let project;
  let column;
  mark("建立计划");
  if (target === "new") {
    project = { id: uid("p"), name: title, color: PALETTE[state.projects.length % PALETTE.length], createdAt: Date.now() };
    state.projects.push(project);
    ["待办", "进行中", "已完成"].forEach((name, i) => {
      state.columns.push({ id: uid("c"), projectId: project.id, name, order: i, wip: 0 });
    });
    column = state.columns.find((c) => c.projectId === project.id && c.order === 0);
    state.activeProjectId = project.id;
  } else {
    project = state.projects.find((p) => p.id === target);
    if (!project) {
      setImportStatus("目标项目不存在，可能已被删除", true);
      return;
    }
    column = state.columns.filter((c) => c.projectId === project.id).sort((a, b) => a.order - b.order)[0];
    if (!column) {
      column = { id: uid("c"), projectId: project.id, name: "待办", order: 0, wip: 0 };
      state.columns.push(column);
    }
  }

  const baseOrder = state.tasks
    .filter((t) => t.columnId === column.id)
    .reduce((max, t) => Math.max(max, Number(t.order) || 0), 0);
  const created = [];
  kept.forEach((phase) => {
    phase.tasks.forEach((task) => {
      const descParts = [];
      if (task.detail) descParts.push(task.detail);
      descParts.push(`来源：${draft.fileName || "粘贴文本"}${task.source ? ` · ${task.source}` : ""}`);
      state.tasks.push({
        id: uid("t"),
        code: nextTaskCode(),
        projectId: project.id,
        columnId: column.id,
        title: String(task.title).trim().slice(0, 120),
        desc: descParts.join("\n"),
        priority: PRIORITIES.includes(task.priority) ? task.priority : "medium",
        assignee: String(task.assignee || "").trim().slice(0, 20),
        due: toIsoDate(task.due),
        estimate: Number(task.estimate) > 0 ? Number(task.estimate) : 0,
        tags: [`阶段/${phase.name}`],
        subtasks: [],
        blockedBy: [],
        comments: [],
        activity: [],
        fields: {},
        createdAt: Date.now(),
        completedAt: null,
        archived: false,
        order: baseOrder + created.length + 1,
        origin: { file: draft.fileName || "粘贴文本", locator: task.source || "" },
      });
      created.push(state.tasks[state.tasks.length - 1]);
    });
  });

  importState.result = {
    title,
    projectId: project.id,
    projectName: project.name,
    tasks: created.length,
    phases: kept.length,
    assigned: created.filter((t) => t.assignee).length,
    estimated: created.filter((t) => t.estimate > 0).length,
    source: draft.fileName || "粘贴文本",
  };
  state.imports.unshift({
    id: uid("imp"),
    at: Date.now(),
    title,
    source: draft.fileName || "粘贴文本",
    kind: draft.kind,
    tasks: created.length,
    phases: kept.length,
    projectId: project.id,
  });
  state.imports = state.imports.slice(0, 20);
  audit("导入计划", `${title}：${created.length} 项任务 / ${kept.length} 个阶段`, created[0]?.id || null);
  save();
  clearImportDraft();
  importState.draft = null;
  importState.files = [];
  importState.step = "done";
  setImportStatus(`已建立 ${created.length} 项任务，可在看板继续调整`);
  renderAll();
  toast(`计划已建立：${created.length} 项任务`, "success");
}

function resetImportFlow() {
  importState.step = "pick";
  importState.files = [];
  importState.draft = null;
  importState.result = null;
  importState.restored = false;
  importState.draftRender = true;
  importState.target = "new";
  setImportStatus("");
  const title = $("#importTitle");
  if (title) title.value = "";
  const paste = $("#importPaste");
  if (paste) paste.value = "";
  clearImportDraft();
  renderAll();
}

/* ---------- 草稿编辑事件 ---------- */
function onImportDraftInput(e) {
  const draft = importState.draft;
  if (!draft) return;
  const el = e.target;
  if (el.dataset.phaseName !== undefined) {
    const phase = draft.phases[Number(el.dataset.phaseName)];
    if (!phase) return;
    phase.name = el.value;
    phase.tasks.forEach((t) => { t.phase = el.value; });
    updateImportCounts();
    scheduleImportPersist();
    return;
  }
  // 行号挂在 tr 上，输入框只有 data-field，必须往上找
  const row = el.closest("tr");
  if (!row || !el.dataset.field) return;
  const task = draft.phases[Number(row.dataset.phase)]?.tasks[Number(row.dataset.task)];
  if (!task) return;
  const field = el.dataset.field;
  if (field === "estimate") task.estimate = el.value === "" ? null : Math.max(0, Number(el.value) || 0);
  else if (field === "priority") task.priority = el.value;
  else task[field] = el.value;
  updateImportCounts();
  scheduleImportPersist();
}

$("#importDraft").addEventListener("input", onImportDraftInput);
$("#importDraft").addEventListener("change", onImportDraftInput);

$("#importDraft").addEventListener("click", (e) => {
  const draft = importState.draft;
  if (!draft) return;
  const delTask = e.target.closest("[data-del-task]");
  if (delTask) {
    const tr = delTask.closest("tr");
    const phase = draft.phases[Number(tr.dataset.phase)];
    if (phase) phase.tasks.splice(Number(tr.dataset.task), 1);
  } else {
    const delPhase = e.target.closest("[data-del-phase]");
    const addTask = e.target.closest("[data-add-task]");
    if (delPhase) {
      draft.phases.splice(Number(delPhase.dataset.delPhase), 1);
    } else if (addTask) {
      const phase = draft.phases[Number(addTask.dataset.addTask)];
      if (!phase) return;
      phase.tasks.push({ title: "", detail: "", assignee: "", estimate: null, priority: "medium", due: "", phase: phase.name, tags: [], source: "手动添加" });
    } else {
      return;
    }
  }
  importState.draftRender = true;
  renderImportDraft();
  scheduleImportPersist();
});

$("#importTitle").addEventListener("input", () => {
  if (importState.draft) importState.draft.title = $("#importTitle").value;
  scheduleImportPersist();
});

$("#importTarget").addEventListener("change", (e) => {
  importState.target = e.target.value;
  scheduleImportPersist();
});

$("#btnImportAddPhase").onclick = () => {
  if (!importState.draft) importState.draft = { title: $("#importTitle").value || "导入计划", phases: [], fileName: "", kind: "text" };
  importState.draft.phases.push({ name: `新阶段 ${importState.draft.phases.length + 1}`, tasks: [], note: "" });
  importState.draftRender = true;
  renderImportDraft();
  scheduleImportPersist();
};

/* ---------- 第二步：勾选与移除 ---------- */
$("#importScan").addEventListener("change", (e) => {
  const toggle = e.target.closest("[data-scan-toggle]");
  if (!toggle) return;
  const file = importState.files.find((f) => f.key === toggle.dataset.scanToggle);
  if (!file) return;
  file.selected = toggle.checked;
  renderImportScan();
  renderImportFooter();
});

$("#importScan").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-scan-remove]");
  if (!btn) return;
  importState.files = importState.files.filter((f) => f.key !== btn.dataset.scanRemove);
  renderImportScan();
  renderImportFooter();
});

/* ---------- 文件选择与拖拽 ---------- */
$("#importPlanFile").addEventListener("change", (e) => {
  // 先拷成数组：清空 input.value 会把这份 FileList 一起清掉
  const files = [...e.target.files];
  e.target.value = "";
  ingestImportFiles(files);
});

const importDrop = $("#importDrop");
["dragenter", "dragover"].forEach((type) => {
  importDrop.addEventListener(type, (e) => {
    e.preventDefault();
    importDrop.classList.add("over");
  });
});
["dragleave", "dragend", "drop"].forEach((type) => {
  importDrop.addEventListener(type, (e) => {
    e.preventDefault();
    if (type !== "dragleave" || !importDrop.contains(e.relatedTarget)) importDrop.classList.remove("over");
  });
});
importDrop.addEventListener("drop", (e) => {
  if (e.dataTransfer?.files?.length) ingestImportFiles(e.dataTransfer.files);
});

$("#btnImportPaste").onclick = ingestPasteText;

/* ---------- 步骤按钮 ---------- */
$("#btnImportNext").onclick = () => {
  if (importState.busy) return;
  if (importState.step === "pick") {
    if (!importState.files.length) {
      setImportStatus("先选择一个文件，或在右侧粘贴一段文本", true);
      return;
    }
    setImportStatus("");
    setImportStep("scan");
    return;
  }
  if (importState.step === "scan") {
    if (!importPickedFiles().length) {
      setImportStatus("至少要勾选一个能识别的文件", true);
      return;
    }
    rebuildImportDraft();
    setImportStatus("");
    setImportStep("edit");
    return;
  }
  if (importState.step === "edit") {
    createPlanFromDraft();
    return;
  }
  resetImportFlow();
  goView("board");
};

$("#btnImportBack").onclick = () => {
  const idx = IMPORT_STEPS.indexOf(importState.step);
  setImportStep(IMPORT_STEPS[Math.max(0, idx - 1)]);
};

$("#importDone").addEventListener("click", (e) => {
  if (e.target.closest("[data-import-open]")) {
    resetImportFlow();
    goView("board");
    return;
  }
  if (e.target.closest("[data-import-reset]")) resetImportFlow();
});

/* ---------- 任务列表视图 ----------
   表格内联编辑是「批量改字段」的主路径：勾选、按列排序、直接改单元格内容。
   所有写入仍走 state → save() → renderAll()，改列复用拖拽的流转校验与完成联动，
   避免「拖拽一条规则、表格另一条规则」的双标。 */
const LIST_FIELDS = [
  { key: "code", label: "编号", cls: "col-code", sortable: true },
  { key: "title", label: "任务", cls: "col-title", sortable: true },
  { key: "phase", label: "阶段", cls: "col-phase", sortable: true },
  { key: "assignee", label: "负责人", cls: "col-who", sortable: true },
  { key: "priority", label: "优先级", cls: "col-pri", sortable: true },
  { key: "due", label: "截止", cls: "col-due", sortable: true },
  { key: "estimate", label: "工时", cls: "col-est", sortable: true },
  { key: "column", label: "状态", cls: "col-status", sortable: true },
  { key: "subtasks", label: "子任务", cls: "col-sub", sortable: true },
];
const PRIORITY_RANK = { low: 0, medium: 1, high: 2, urgent: 3 };
const listSort = { key: "code", dir: "asc" };

/** 「自动排序」下拉里可选择的元素；用户最常提的四个排在最前面。
    表头只有真实存在的列，而「已完成 / 逾期」是派生状态，也能拿来排。 */
const LIST_SORT_OPTIONS = [
  { key: "code", label: "序号" },
  { key: "priority", label: "优先级" },
  { key: "completed", label: "已完成" },
  { key: "overdue", label: "逾期" },
  { key: "due", label: "截止" },
  { key: "title", label: "任务" },
  { key: "phase", label: "阶段" },
  { key: "assignee", label: "负责人" },
  { key: "estimate", label: "工时" },
  { key: "column", label: "状态" },
  { key: "subtasks", label: "子任务" },
];

/** 阶段在数据里是 `阶段/xxx` 标签，不额外存字段，避免迁移与双份真相 */
function phaseOf(task) {
  const tag = (task.tags || []).find((x) => x.startsWith("阶段/"));
  return tag ? tag.slice(3) : "";
}

function columnOrderOf(colId) {
  const col = state.columns.find((c) => c.id === colId);
  return col ? col.order : 99;
}

const LIST_SORT_VALUE = {
  code: (t) => t.code || "",
  title: (t) => (t.title || "").toLowerCase(),
  phase: (t) => phaseOf(t) || "\uffff",
  assignee: (t) => t.assignee || "\uffff",
  priority: (t) => PRIORITY_RANK[t.priority] ?? 9,
  due: (t) => t.due || "9999-12-31",
  estimate: (t) => Number(t.estimate) || 0,
  column: (t) => columnOrderOf(t.columnId),
  subtasks: (t) => (subProgress(t) ? subProgress(t).pct : -1),
  completed: (t) => (t.completedAt ? 1 : 0),
  overdue: (t) => (isOverdue(t) ? 1 : 0),
};

/** 当前项目下、未归档、且通过筛选的任务（不排顺序） */
function visibleTasks() {
  const proj = getProject();
  if (!proj) return [];
  return state.tasks.filter((t) => t.projectId === proj.id && !t.archived && matchFilter(t));
}

function sortListTasks(tasks) {
  const get = LIST_SORT_VALUE[listSort.key] || LIST_SORT_VALUE.code;
  return sortRows(tasks, {
    get,
    dir: listSort.dir,
    // 列表表头原本就是 JS 字典序，TC-E52 钉着这个契约，这里不换成拼音序；
    // 智能比较（优先级 / 日期 / 数字感知）给查询结果表用。
    compare: (a, b) => (a < b ? -1 : a > b ? 1 : 0),
    tie: (a, b) => (a.order ?? 0) - (b.order ?? 0),
  });
}

function listHeadHTML() {
  const cells = LIST_FIELDS.map((f) => {
    const on = listSort.key === f.key;
    const aria = on ? (listSort.dir === "desc" ? "descending" : "ascending") : "none";
    const mark = on ? (listSort.dir === "desc" ? "↓" : "↑") : "↕";
    return `<th scope="col" class="${f.cls}" aria-sort="${aria}">
      <button class="list-sort${on ? " on" : ""}" type="button" data-sort="${f.key}">
        ${f.label}<span class="sort-mark" aria-hidden="true">${mark}</span>
      </button>
    </th>`;
  }).join("");
  return `<tr>
    <th scope="col" class="col-check">
      <input type="checkbox" id="listAll" aria-label="全选当前列表中的任务">
    </th>${cells}
    <th scope="col" class="col-open"><span class="visually-hidden">操作</span></th>
  </tr>`;
}

function listRowHTML(t, cols) {
  const sp = subProgress(t);
  const pri = PRIORITIES.map(
    (p) => `<option value="${p}"${t.priority === p ? " selected" : ""}>${PRIORITY_LABEL[p]}</option>`
  ).join("");
  const colOpts = cols
    .map((c) => `<option value="${c.id}"${t.columnId === c.id ? " selected" : ""}>${esc(c.name)}</option>`)
    .join("");
  const on = selected.has(t.id);
  return `<tr data-tid="${t.id}" class="list-row${t.completedAt ? " done" : ""}${on ? " selected" : ""}">
    <td class="col-check">
      <input type="checkbox" data-select="${t.id}"${on ? " checked" : ""} aria-label="选择任务 ${esc(t.code || t.title)}">
    </td>
    <td class="col-code"><span class="list-code">${esc(t.code || "—")}</span></td>
    <td class="col-title"><input class="cell-input" type="text" data-field="title" value="${esc(t.title)}" aria-label="任务标题"></td>
    <td class="col-phase"><input class="cell-input" type="text" data-field="phase" value="${esc(phaseOf(t))}" placeholder="—" aria-label="阶段"></td>
    <td class="col-who"><input class="cell-input" type="text" data-field="assignee" value="${esc(t.assignee || "")}" placeholder="未指派" aria-label="负责人"></td>
    <td class="col-pri"><select class="cell-input cell-select" data-field="priority" aria-label="优先级">${pri}</select></td>
    <td class="col-due"><input class="cell-input" type="text" data-field="due" maxlength="10" value="${esc(t.due || "")}" placeholder="—" aria-label="截止日期"></td>
    <td class="col-est"><input class="cell-input" type="number" min="0" max="9999" step="1" data-field="estimate" value="${t.estimate || ""}" placeholder="—" aria-label="预估工时，小时"></td>
    <td class="col-status"><select class="cell-input cell-select" data-field="columnId" aria-label="状态">${colOpts}</select></td>
    <td class="col-sub"><span class="list-sub">${sp ? `${sp.done}/${sp.total}` : "—"}</span></td>
    <td class="col-open">
      <button class="row-open" type="button" data-open="${t.id}" title="打开详情" aria-label="打开任务 ${esc(t.title)}">›</button>
    </td>
  </tr>`;
}

/** 排序工具条与 listSort 保持同一份状态：表头点过、下拉选过、存视图切过都对得上。
    选项只填一次，之后只同步值，避免每次重绘都把下拉收起来。 */
function syncListSortControls() {
  const sel = $("#listSortKey");
  if (!sel) return;
  if (!sel.options.length) {
    sel.innerHTML = LIST_SORT_OPTIONS
      .map((o) => `<option value="${esc(o.key)}">${esc(o.label)}</option>`)
      .join("");
  }
  sel.value = LIST_SORT_OPTIONS.some((o) => o.key === listSort.key) ? listSort.key : "code";
  const dirBtn = $("#listSortDir");
  if (dirBtn) {
    const desc = listSort.dir === "desc";
    dirBtn.textContent = desc ? "↓ 降序" : "↑ 升序";
    dirBtn.setAttribute("aria-label", desc ? "当前降序，点击切到升序" : "当前升序，点击切到降序");
    dirBtn.title = desc ? "降序 · 点击切到升序" : "升序 · 点击切到降序";
  }
}

function renderList() {
  const head = $("#listHead");
  const body = $("#listBody");
  const empty = $("#listEmpty");
  if (!head || !body) return;
  const proj = getProject();
  if (!proj) {
    head.innerHTML = "";
    body.innerHTML = "";
    empty.hidden = false;
    empty.textContent = "暂无项目，请先在左侧新建项目。";
    $("#listSummary").textContent = "—";
    $("#listFoot").textContent = "";
    return;
  }
  const cols = projectColumns(proj.id);
  const all = visibleTasks();
  const rows = sortListTasks(all);

  head.innerHTML = listHeadHTML();
  body.innerHTML = rows.map((t) => listRowHTML(t, cols)).join("");

  empty.hidden = rows.length > 0;
  if (!rows.length) {
    empty.textContent = all.length
      ? "没有符合条件的任务。清空搜索或筛选条件再试。"
      : "这个项目还没有任务，先在看板里添加一张卡片。";
  }
  refreshListMeta(rows);
  syncListSortControls();
}

/** 汇总行 / 底部风险提示 / 全选框：渲染与内联编辑后都要重算，只此一份逻辑 */
function refreshListMeta(rows) {
  const list = rows || sortListTasks(visibleTasks());
  const doneCount = list.filter((t) => t.completedAt).length;
  const hours = list.reduce((sum, t) => sum + (Number(t.estimate) || 0), 0);
  $("#listSummary").textContent = `${list.length} 项 · 已完成 ${doneCount} · 预估 ${hours}h`;
  updateListFoot(list);
  syncListAll(list);
}

/** 改完一个单元格：只有当前排序列受影响时才重绘整个表格，
   否则只刷新汇总，让用户能一路 Tab 改下去而不被打断。 */
function finishListEdit(sortKey) {
  save();
  if (listSort.key === sortKey) renderList();
  else refreshListMeta();
}

function updateListFoot(rows) {
  const foot = $("#listFoot");
  if (!foot) return;
  if (!rows.length) { foot.textContent = ""; return; }
  const overdue = rows.filter((t) => t.due && !t.completedAt && t.due < todayISO()).length;
  const unassigned = rows.filter((t) => !t.assignee).length;
  const parts = [];
  if (overdue) parts.push(`${overdue} 项已逾期`);
  if (unassigned) parts.push(`${unassigned} 项未指派`);
  foot.textContent = parts.length ? parts.join(" · ") : "全部任务都有负责人且未逾期";
  foot.classList.toggle("warn", overdue > 0 || unassigned > 0);
}

function syncListAll(rows) {
  const all = $("#listAll");
  if (!all) return;
  const picked = rows.filter((t) => selected.has(t.id)).length;
  all.checked = rows.length > 0 && picked === rows.length;
  all.indeterminate = picked > 0 && picked < rows.length;
}

/* ---------- 列表内联编辑 ---------- */

/** 统一的改列落库路径：拖拽 drop、列表下拉、批量移动之外的单条改列都从这里过，
   保证流转校验、完成联动、WIP 提示、活动日志、自动化规则、审计的口径完全一致。 */
function commitColumnChange(task, col, fromId) {
  const wasCompleted = !!task.completedAt;
  task.columnId = col.id;
  syncCompletion(task);
  if (wasCompleted && !task.completedAt) logActivity(task, `移回「${col.name}」，恢复进行中`);
  if (!wasCompleted && task.completedAt) {
    logActivity(task, "标记为完成");
    const blocked = blockedInfo(task);
    // 允许完成，但把「前置未完成」说出来，避免数据看起来自相矛盾
    if (blocked) toast(`「${task.title}」已完成，但还有 ${blocked.count} 项前置任务未完成`, "info");
    else toast(`「${task.title}」已标记完成 🎉`, "success");
  }
  if (fromId !== col.id) {
    const from = state.columns.find((c) => c.id === fromId);
    logActivity(task, `从「${from ? from.name : "未知列"}」移动到「${col.name}」`);
    audit("移动任务", `${task.code || task.title}：${from ? from.name : "未知列"} → ${col.name}`, task.id);
  }
  if (col.wip > 0) {
    const inCol = state.tasks.filter((t) => t.columnId === col.id && !t.archived).length;
    if (inCol > col.wip) toast(`「${col.name}」已超出 WIP 上限（${inCol}/${col.wip}）`, "error");
  }
  runAutomations({ type: "task.moved", toColumnId: col.id, fromColumnId: fromId }, task);
  if (!wasCompleted && task.completedAt) runAutomations({ type: "task.completed" }, task);
}

function onListSort(e) {
  const btn = e.target.closest("[data-sort]");
  if (!btn) return;
  const key = btn.dataset.sort;
  if (listSort.key === key) listSort.dir = listSort.dir === "asc" ? "desc" : "asc";
  else { listSort.key = key; listSort.dir = "asc"; }
  // 只重绘表格，保住页面滚动位置
  const wrap = document.querySelector(".list-wrap");
  const top = wrap ? wrap.scrollTop : 0;
  renderList();
  if (wrap) wrap.scrollTop = top;
  const field = LIST_SORT_OPTIONS.find((f) => f.key === key);
  toast(`按「${field ? field.label : key}」${listSort.dir === "asc" ? "升序" : "降序"}排列`, "info");
}

function onListClick(e) {
  const open = e.target.closest("[data-open]");
  if (open) { openTaskModal(open.dataset.open); return; }
  const row = e.target.closest(".list-row");
  if (!row) return;
  // 点行空白处（不是输入控件）等价于打开详情，符合表格的常规心智
  if (e.target.closest("input, select, button, label")) return;
  openTaskModal(row.dataset.tid);
}

function onListChange(e) {
  const el = e.target;
  if (el.id === "listAll") {
    const rows = $$("#listBody .list-row");
    rows.forEach((tr) => {
      const id = tr.dataset.tid;
      if (el.checked) selected.add(id); else selected.delete(id);
      tr.classList.toggle("selected", el.checked);
      const box = tr.querySelector("[data-select]");
      if (box) box.checked = el.checked;
    });
    updateBatchBar();
    return;
  }
  if (el.matches("[data-select]")) {
    const id = el.dataset.select;
    if (el.checked) selected.add(id); else selected.delete(id);
    el.closest(".list-row").classList.toggle("selected", el.checked);
    updateBatchBar();
    syncListAll(visibleTasks());
    return;
  }
  const field = el.dataset.field;
  if (!field) return;
  const row = el.closest(".list-row");
  const task = state.tasks.find((t) => t.id === row.dataset.tid);
  if (!task) return;
  applyListEdit(task, field, el);
}

function applyListEdit(task, field, el) {
  if (field === "title") {
    const value = el.value.trim();
    if (!value) { toast("任务标题不能为空", "error"); el.value = task.title; return; }
    if (value === task.title) return;
    mark("编辑任务标题");
    const before = task.title;
    task.title = value;
    logActivity(task, `标题从「${before}」改为「${value}」`);
    audit("编辑任务", `${task.code || ""} 标题改为「${value}」`, task.id);
    finishListEdit("title");
    return;
  }

  if (field === "phase") {
    const value = el.value.trim();
    if (value === phaseOf(task)) return;
    mark("编辑阶段");
    const tags = (task.tags || []).filter((x) => !x.startsWith("阶段/"));
    if (value) tags.push(`阶段/${value}`);
    task.tags = tags;
    refreshTagFilter();
    save();
    renderAll();
    return;
  }

  if (field === "assignee") {
    const value = el.value.trim().slice(0, 24);
    if (value === (task.assignee || "")) return;
    mark("编辑负责人");
    task.assignee = value;
    logActivity(task, value ? `负责人改为 ${value}` : "取消了负责人");
    finishListEdit("assignee");
    return;
  }

  if (field === "due") {
    const raw = el.value.trim();
    if (!raw) {
      mark("清除截止日期");
      task.due = "";
      logActivity(task, "清除了截止日期");
      finishListEdit("due");
      return;
    }
    const iso = toIsoDate(raw);
    if (!iso) {
      toast("日期格式应为 2026-12-20 或 2026/12/20", "error");
      el.value = task.due || "";
      return;
    }
    if (iso === task.due) { el.value = iso; return; }
    mark("编辑截止日期");
    const before = task.due;
    task.due = iso;
    logActivity(task, before ? `截止日期从 ${before} 改为 ${iso}` : `截止日期设为 ${iso}`);
    finishListEdit("due");
    return;
  }

  if (field === "estimate") {
    const raw = el.value.trim();
    const value = raw === "" ? 0 : Math.max(0, Math.min(9999, Math.round(Number(raw) || 0)));
    if (value === (Number(task.estimate) || 0)) { el.value = value || ""; return; }
    mark("编辑预估工时");
    task.estimate = value;
    logActivity(task, value ? `预估工时设为 ${value}h` : "清除了预估工时");
    finishListEdit("estimate");
    return;
  }

  if (field === "priority") {
    if (el.value === task.priority) return;
    mark("编辑优先级");
    task.priority = el.value;
    logActivity(task, `优先级改为${PRIORITY_LABEL[el.value]}`);
    finishListEdit("priority");
    return;
  }

  if (field === "columnId") {
    const col = state.columns.find((c) => c.id === el.value);
    if (!col || col.id === task.columnId) return;
    const fromId = task.columnId;
    const verdict = checkTransition({
      task, toColumnId: col.id, columns: state.columns,
      workflow: state.workflow, customFields: state.customFields, tasks: state.tasks,
    });
    if (!verdict.ok) {
      toast(verdict.reason, "error");
      el.value = fromId;   // 选择框退回原位，避免界面显示一个并未生效的状态
      return;
    }
    mark("移动任务");
    const base = state.tasks.filter((t) => t.columnId === col.id && !t.archived).length;
    task.order = base;
    commitColumnChange(task, col, fromId);
    save();
    renderAll();
    return;
  }
}

/* ---------- 列表底部操作 ---------- */
function bindListEvents() {
  const head = $("#listHead");
  const body = $("#listBody");
  if (!head || !body) return;
  head.addEventListener("click", onListSort);
  body.addEventListener("click", onListClick);
  body.addEventListener("change", onListChange);
  const csv = $("#btnListCsv");
  if (csv) csv.onclick = exportListCsv;
  const sortKey = $("#listSortKey");
  if (sortKey) sortKey.onchange = () => {
    listSort.key = LIST_SORT_OPTIONS.some((o) => o.key === sortKey.value) ? sortKey.value : "code";
    renderList();
    const label = (LIST_SORT_OPTIONS.find((o) => o.key === listSort.key) || {}).label || listSort.key;
    toast(`按「${label}」${listSort.dir === "asc" ? "升序" : "降序"}排列`, "info");
  };
  const sortDir = $("#listSortDir");
  if (sortDir) sortDir.onclick = () => {
    listSort.dir = listSort.dir === "asc" ? "desc" : "asc";
    renderList();
  };
}

/** 导出当前列表（尊重筛选与排序），带 BOM 以便 Excel 正确识别中文 */
function exportListCsv() {
  const proj = getProject();
  if (!proj) return;
  const rows = sortListTasks(visibleTasks());
  if (!rows.length) { toast("当前列表没有可导出的任务", "info"); return; }
  const cols = projectColumns(proj.id);
  const head = ["编号", "任务", "阶段", "负责人", "优先级", "截止", "工时", "状态", "子任务", "创建时间"];
  const lines = [head];
  rows.forEach((t) => {
    const sp = subProgress(t);
    const col = cols.find((c) => c.id === t.columnId);
    lines.push([
      t.code || "",
      t.title,
      phaseOf(t),
      t.assignee || "",
      PRIORITY_LABEL[t.priority] || t.priority || "",
      t.due || "",
      t.estimate || "",
      col ? col.name : "",
      sp ? `${sp.done}/${sp.total}` : "",
      t.createdAt ? new Date(t.createdAt).toLocaleString("zh-CN") : "",
    ]);
  });
  const csv = lines.map((cells) => cells.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `nexusboard-${proj.name}-${todayISO()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`已导出 ${rows.length} 项任务`, "success");
}

function todayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** 顶栏筛选变更后：按当前视图重绘任务区，避免筛选只对看板生效 */
function refreshTaskViews() {
  if (state.view === "list") renderList();
  else renderBoard();
  updateBatchBar();
  updateQueryHint();
  syncSavedViewHighlight();
}

/* ---------- 仪表盘下钻 ---------- */
let lastDrill = null;
let drillRows = [];
let drillOpen = false;

/* 开关用一个显式状态，而不是「看 class 在不在」：
   打开时挂的 rAF 可能在关闭之后才执行，只看 class 会把它又加回来，
   于是面板关不掉、下一次点击还停在上一份明细里。 */
function closeDrill() {
  if (!drillOpen) return;
  drillOpen = false;
  const panel = $("#drillPanel");
  panel.classList.remove("open");
  setTimeout(() => {
    if (!drillOpen) panel.hidden = true;
  }, 240);
}

function renderDrill(res) {
  $("#drillTitle").textContent = res.title;
  $("#drillSub").textContent = res.subtitle || "";
  $("#drillMeta").innerHTML = (res.meta || [])
    .map((m) => `<span>${esc(m.label)}<b>${esc(m.value)}</b></span>`).join("");
  const top = Math.max(1, ...(res.breakdown || []).map((b) => b.value));
  $("#drillBreakdown").innerHTML = (res.breakdown || []).map((b) => `
    <div class="drill-bar">
      <span title="${esc(b.label)}">${esc(b.label)}</span>
      <i style="width:${Math.max(4, Math.round((b.value / top) * 100))}%"></i>
      <em>${b.value}</em>
    </div>`).join("");

  const list = $("#drillList");
  if (!res.tasks.length) {
    list.innerHTML = `<li class="drill-empty">这一项暂时没有任务。试试别的区块。</li>`;
    return;
  }
  const cols = projectColumns(getProject()?.id);
  list.innerHTML = res.tasks.slice(0, 200).map((t) => {
    const col = cols.find((c) => c.id === t.columnId);
    const overdue = isOverdue(t);
    const state = t.completedAt ? "已完成" : overdue ? "逾期" : "进行中";
    const tone = t.completedAt ? "var(--green)" : overdue ? "var(--red)" : "var(--text-faint)";
    return `<li>
      <button class="drill-task" type="button" data-drill-task="${esc(t.id)}" title="打开任务详情">
        <span class="drill-code">${esc(t.code || "")}</span>
        <span class="drill-main">
          <strong>${esc(t.title)}</strong>
          <small>${esc(col ? col.name : "未分组")} · ${esc(PRIORITY_LABEL[t.priority] || t.priority)}${t.assignee ? ` · ${esc(t.assignee)}` : ""}</small>
        </span>
        <span class="drill-side"><em>${esc(t.due || "—")}</em><em style="color:${tone}">${state}</em></span>
      </button>
    </li>`;
  }).join("");
  $$("#drillList [data-drill-task]").forEach((btn) => {
    btn.onclick = () => openTaskModal(btn.dataset.drillTask);
  });
}

function openDrill(hit, source) {
  const proj = getProject();
  if (!proj || !hit) return;
  const tasks = state.tasks.filter((t) => t.projectId === proj.id && !t.archived);
  const res = resolveDrill(hit, { tasks, columns: projectColumns(proj.id), now: Date.now() });
  lastDrill = hit;
  drillRows = res.tasks;
  renderDrill(res);
  const panel = $("#drillPanel");
  drillOpen = true;
  panel.hidden = false;
  requestAnimationFrame(() => {
    if (drillOpen) panel.classList.add("open");
  });
  if (source && source.closest) nudge(source);
}

function exportDrillCsv() {
  if (!drillRows.length) {
    toast("这份明细是空的，没有可导出的任务", "info");
    return;
  }
  const cols = projectColumns(getProject()?.id);
  const rows = [["编号", "标题", "阶段", "优先级", "负责人", "截止日期", "预估工时", "状态"]];
  drillRows.forEach((t) => rows.push([
    t.code || "", t.title, cols.find((c) => c.id === t.columnId)?.name || "",
    PRIORITY_LABEL[t.priority] || t.priority, t.assignee || "", t.due || "",
    t.estimate ?? "", t.completedAt ? "已完成" : isOverdue(t) ? "逾期" : "进行中",
  ]));
  const csv = "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `nexusboard-明细-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

const CHART_IDS = [
  "chartStatus", "chartPriority", "chartTrend", "chartAssignee",
  "chartCompletion", "chartFlow", "chartHeatmap", "chartBurndown", "chartCycle",
];

function bindChartDrill() {
  CHART_IDS.forEach((id) => {
    const cv = document.getElementById(id);
    if (!cv) return;
    // canvas 本身不可聚焦，补上 tabindex 后键盘也能进；Enter 取这一项里最大的一块
    cv.tabIndex = 0;
    cv.setAttribute("role", "button");
    cv.addEventListener("click", (ev) => {
      const rect = cv.getBoundingClientRect();
      const p = toCanvasPoint(rect, { width: cv.width, height: cv.height }, ev.clientX, ev.clientY);
      const region = hitChart(CHART_HITS.get(id), p.x, p.y);
      if (region && region.hit) openDrill(region.hit);
    });
    cv.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      const best = (CHART_HITS.get(id) || [])
        .filter((r) => r.hit)
        .sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0))[0];
      if (best) openDrill(best.hit);
    });
  });

  $$(".stat-card[data-stat]").forEach((card) => {
    const go = () => openDrill({ chart: "stat", key: card.dataset.stat }, card);
    card.addEventListener("click", go);
    card.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      go();
    });
  });

  $("#drillClose").onclick = closeDrill;
  $("#drillDone").onclick = closeDrill;
  $("#drillCsv").onclick = exportDrillCsv;
  document.addEventListener("keydown", (ev) => {
    const panel = $("#drillPanel");
    if (ev.key === "Escape" && panel && !panel.hidden) closeDrill();
  });
}

/* ---------- MySQL 接入 ---------- */
const DB_KEY = KEYS.db;
const DB_SQL_KEY = KEYS.dbSql;
let dbRemember = false;
let dbConfig = { ...DEFAULT_DB_CONFIG };
let dbFormReady = false;
const DB_PAGE_SIZE = 12;
const dbState = {
  connected: false, databaseExists: false, serverVersion: "",
  bootstrapped: false, queried: false, tables: [], result: null,
  // 结果表的排序与翻页只影响本地渲染，不重新查库
  resultSort: { key: -1, dir: "asc" },
  page: 1,
};

function loadDbConfig() {
  try {
    const raw = JSON.parse(localStorage.getItem(DB_KEY) || "{}");
    dbRemember = Boolean(raw.remember);
    dbConfig = sanitizeDbConfig({ ...DEFAULT_DB_CONFIG, ...(raw.config || {}) });
    if (!dbRemember) dbConfig.password = "";
  } catch {
    dbRemember = false;
    dbConfig = { ...DEFAULT_DB_CONFIG };
  }
}

function persistDbConfig() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify({
      remember: dbRemember,
      // 不勾「记住密码」就把密码从本地存储里剔掉：下次打开会要求重填
      config: { ...dbConfig, password: dbRemember ? dbConfig.password : "" },
    }));
  } catch { /* 隐私模式下写不了本地存储，不影响本次使用 */ }
}

function readDbForm() {
  dbConfig = sanitizeDbConfig({
    host: $("#dbHost").value,
    port: $("#dbPort").value,
    user: $("#dbUser").value,
    password: $("#dbPass").value,
    database: $("#dbName").value,
    tls: $("#dbTls").checked,
  });
  dbRemember = $("#dbRemember").checked;
  persistDbConfig();
  return dbConfig;
}

function syncDbForm() {
  $("#dbHost").value = dbConfig.host;
  $("#dbPort").value = dbConfig.port;
  $("#dbUser").value = dbConfig.user;
  $("#dbPass").value = dbConfig.password;
  $("#dbName").value = dbConfig.database;
  $("#dbTls").checked = !!dbConfig.tls;
  $("#dbRemember").checked = dbRemember;
  dbFormReady = true;
}

function dbSetStatus(target, kind, title, hint = "", code = "") {
  const node = typeof target === "string" ? $(target) : target;
  if (!node) return;
  node.dataset.kind = kind;
  node.innerHTML = `<strong>${esc(title)}</strong>${hint ? esc(hint) : ""}${code ? `<span class="db-code">${esc(code)}</span>` : ""}`;
}

function dbFail(payload, target = "#dbStatus") {
  const info = payload && payload.error ? payload.error : explainDbError(null);
  dbSetStatus(target, "bad", info.title || "执行没有成功", info.hint || "", info.code || "");
}

async function dbRequest(route, body) {
  const res = await fetch(`/__nexusboard/db/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw Object.assign(new Error(`本地服务返回 ${res.status}`), { code: `HTTP_${res.status}` });
  }
  return res.json();
}

function renderDbSteps() {
  const prog = wizardProgress(dbState);
  $$("#dbSteps li").forEach((li) => {
    const i = Number(li.dataset.step);
    li.dataset.state = prog.done[i] ? "done" : i === prog.current ? "current" : "todo";
  });
  const badge = $("#dbConnBadge");
  if (!dbState.connected) {
    badge.dataset.state = "idle";
    badge.textContent = "未连接";
  } else if (dbState.databaseExists || dbState.bootstrapped) {
    badge.dataset.state = "ok";
    badge.textContent = `已连接 · ${dbState.serverVersion || "MySQL"}`;
  } else {
    badge.dataset.state = "warn";
    badge.textContent = "已连接 · 待建库";
  }
}

function renderDbTables() {
  const box = $("#dbTables");
  if (!box) return;
  box.innerHTML = dbState.tables.length
    ? dbState.tables.map((t) => `<div class="db-table-row"><b>${esc(t.name)}</b><span>${t.rows} 行${t.engine ? ` · ${esc(t.engine)}` : ""}</span></div>`).join("")
    : "";
}

function renderDbRunSteps(steps) {
  const box = $("#dbRunSteps");
  if (!box) return;
  box.innerHTML = (steps || []).map((s) => `
    <li data-ok="${s.ok}"><em>${s.ok ? "✓" : "✕"}</em><span>${esc(s.label)}</span><small>${s.ms}ms</small></li>`).join("");
}

function renderDbView() {
  if (!dbFormReady) syncDbForm();
  renderDbSteps();
  renderDbTables();
  const catalog = $("#dbTableCatalog");
  if (catalog && !catalog.childElementCount) {
    catalog.innerHTML = tableCatalog().map((t) => `
      <div class="db-cat" title="${esc(t.note)}"><b>${esc(t.name)}</b><span>${t.columns.length} 列</span></div>`).join("");
  }
  const presets = $("#dbPresets");
  if (presets && !presets.childElementCount) {
    presets.innerHTML = DB_PRESETS.map((p) => `<button class="db-chip" type="button" data-preset="${p.id}" title="${esc(p.hint)}">${esc(p.label)}</button>`).join("");
    $$("#dbPresets [data-preset]").forEach((btn) => {
      btn.onclick = () => {
        const preset = DB_PRESETS.find((p) => p.id === btn.dataset.preset);
        if (!preset) return;
        dbConfig = { ...dbConfig, ...preset.config };
        syncDbForm();
        dbSetStatus("#dbStatus", "info", `已填入「${preset.label}」`, preset.hint);
      };
    });
  }
  const qp = $("#dbQueryPresets");
  if (qp && !qp.childElementCount) {
    qp.innerHTML = QUERY_PRESETS.map((p) => `<button class="db-chip" type="button" data-query="${p.id}">${esc(p.label)}</button>`).join("");
    $$("#dbQueryPresets [data-query]").forEach((btn) => {
      btn.onclick = () => {
        const preset = QUERY_PRESETS.find((p) => p.id === btn.dataset.query);
        if (!preset) return;
        $("#dbSql").value = preset.sql;
        try {
          localStorage.setItem(DB_SQL_KEY, preset.sql);
        } catch { /* 忽略 */ }
      };
    });
  }
  const sql = $("#dbSql");
  if (sql && !sql.value) {
    let saved = "";
    try {
      saved = localStorage.getItem(DB_SQL_KEY) || "";
    } catch { saved = ""; }
    sql.value = saved || QUERY_PRESETS[0].sql;
  }
}

async function dbTestConnection() {
  const cfg = readDbForm();
  const issues = validateDbConfig(cfg);
  if (issues.length) {
    dbSetStatus("#dbStatus", "bad", "还有几项没填好", issues[0].message);
    return;
  }
  dbSetStatus("#dbStatus", "info", "正在连接…", `${maskDbConfig(cfg).user}@${cfg.host}:${cfg.port}`);
  try {
    const r = await dbRequest("test", { config: cfg });
    if (!r.ok) {
      dbState.connected = false;
      dbFail(r);
      renderDbSteps();
      return;
    }
    dbState.connected = true;
    dbState.databaseExists = Boolean(r.data.databaseExists);
    dbState.serverVersion = r.data.serverVersion;
    dbSetStatus("#dbStatus", "ok", `连上了：MySQL ${r.data.serverVersion}`,
      r.data.databaseExists
        ? `库「${cfg.database}」已经在，可以直接建表或查询。`
        : `库「${cfg.database}」还不存在——下一步建库建表会创建它。`);
    renderDbSteps();
    if (r.data.databaseExists) dbLoadTables(true);
  } catch (err) {
    dbSetStatus("#dbStatus", "bad", "本地服务没有响应数据库接口",
      "请用 NexusBoard.vbs 或「启动NexusBoard.cmd」打开应用；静态预览模式下没有这个接口。", String(err.code || err.message));
  }
}

async function dbLoadTables(silent = false) {
  const cfg = readDbForm();
  const issues = validateDbConfig(cfg);
  if (issues.length) {
    if (!silent) dbSetStatus("#dbStatus", "bad", "还有几项没填好", issues[0].message);
    return;
  }
  try {
    const r = await dbRequest("tables", { config: cfg });
    if (!r.ok) {
      if (!silent) dbFail(r);
      return;
    }
    dbState.tables = r.data.tables || [];
    renderDbTables();
    if (!silent) {
      dbSetStatus("#dbStatus", dbState.tables.length ? "ok" : "warn",
        dbState.tables.length ? `库里有 ${dbState.tables.length} 个对象` : "库里还没有 nb_ 开头的表",
        dbState.tables.length ? "下面列出来了，可以直接查询。" : "点右侧「执行建库建表」创建。");
    }
  } catch {
    if (!silent) dbSetStatus("#dbStatus", "bad", "读不到表清单", "确认服务在运行，且账号有该库的权限。");
  }
}

function dbPreviewSql() {
  const cfg = readDbForm();
  const applySeed = $("#dbSeed").checked;
  let plan;
  try {
    plan = buildBootstrapStatements({
      database: cfg.database,
      createDatabase: $("#dbCreateDatabase").checked,
      createTables: true,
      seed: applySeed ? snapshot() : null,
    });
  } catch (err) {
    dbSetStatus("#dbStatus", "bad", "库名还不能用", err.message);
    return;
  }
  const pre = $("#dbSqlPreview");
  pre.hidden = false;
  pre.textContent = plan.preview;
  dbSetStatus("#dbStatus", "info", `共 ${plan.summary.statements} 条语句`,
    applySeed ? `包含当前看板的数据（${plan.summary.tasks} 个任务）。` : "只建结构，不写数据。");
}

async function dbBootstrap() {
  const cfg = readDbForm();
  const issues = validateDbConfig(cfg);
  if (issues.length) {
    dbSetStatus("#dbStatus", "bad", "还有几项没填好", issues[0].message);
    return;
  }
  const btn = $("#dbBootstrap");
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "正在执行…";
  dbSetStatus("#dbStatus", "info", "正在建库建表…", "第一次执行要建 9 个对象，通常 1 秒内完成。");
  try {
    const r = await dbRequest("bootstrap", {
      config: cfg,
      database: cfg.database,
      createDatabase: $("#dbCreateDatabase").checked,
      createTables: true,
      seed: $("#dbSeed").checked ? snapshot() : null,
    });
    renderDbRunSteps((r.data && r.data.steps) || []);
    if (!r.ok) {
      dbFail(r);
      return;
    }
    dbState.bootstrapped = true;
    dbState.databaseExists = true;
    dbState.tables = (r.data && r.data.tables) || [];
    dbSetStatus("#dbStatus", "ok",
      `建好了：${r.data.summary.tables} 个对象，写入 ${r.data.summary.tasks} 个任务`,
      "往下滚到「查询」跑一句 SELECT 核对一下。");
    renderDbSteps();
    renderDbTables();
  } catch (err) {
    dbSetStatus("#dbStatus", "bad", "请求没发出去", "确认应用是用 NexusBoard.vbs 启动的，本地服务在运行。", String(err.code || err.message));
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
}

/** 新查询结果进来：回到第一页、不沿用上一次的列排序（列可能完全变了） */
function renderQueryResult(data) {
  dbState.result = data;
  dbState.resultSort = { key: -1, dir: "asc" };
  dbState.page = 1;
  renderDbResultTable();
}

/** 结果表：列头或下拉选一个元素就自动排序，行数多就上下翻页。
    排序与分页都走 js/lib/db-sort.js 的纯逻辑，且只动本地渲染，不重查库。 */
function renderDbResultTable() {
  const box = $("#dbResult");
  const data = dbState.result;
  const cols = data && Array.isArray(data.columns) ? data.columns : [];
  if (!cols.length) {
    box.innerHTML = `<p class="db-empty">${data && data.affectedRows ? `执行成功，影响 ${data.affectedRows} 行。` : "执行成功，这条语句没有返回结果集。"}</p>`;
    $("#dbExport").hidden = true;
    return;
  }
  const raw = Array.isArray(data.rows) ? data.rows : [];
  const s = dbState.resultSort;
  const sorted = s.key >= 0 ? sortRows(raw, { key: s.key, dir: s.dir }) : raw;
  const pg = paginate(sorted, { page: dbState.page, pageSize: DB_PAGE_SIZE });
  dbState.page = pg.page;
  const nameOf = (i) => friendlyColumn(cols[i]?.name ?? "");

  const head = cols.map((c, i) => {
    const on = s.key === i;
    const aria = on ? (s.dir === "desc" ? "descending" : "ascending") : "none";
    const mark = on ? (s.dir === "desc" ? " ↓" : " ↑") : " ↕";
    return `<th scope="col" aria-sort="${aria}"><button class="db-th-sort${on ? " on" : ""}" type="button" data-col="${i}" title="按「${esc(nameOf(i))}」排序">${esc(nameOf(i))}<span aria-hidden="true">${mark}</span></button></th>`;
  }).join("");
  const body = pg.rows.map((row) => `<tr>${row.map((v) => (v === null
    ? `<td class="null">NULL</td>`
    : `<td title="${esc(v)}">${esc(v)}</td>`)).join("")}</tr>`).join("");
  const options = [`<option value="-1"${s.key < 0 ? " selected" : ""}>原始顺序</option>`]
    .concat(cols.map((c, i) => `<option value="${i}"${s.key === i ? " selected" : ""}>${esc(nameOf(i))}</option>`))
    .join("");
  const bar = `<div class="db-result-bar" role="group" aria-label="结果排序与翻页">
    <label class="visually-hidden" for="dbSortKey">排序字段</label>
    <select id="dbSortKey" title="选择排序元素">${options}</select>
    <button class="btn ghost" id="dbSortDir" type="button" title="切换升序 / 降序">${s.dir === "desc" ? "↓ 降序" : "↑ 升序"}</button>
    <span class="db-result-info" id="dbResultInfo">第 <b>${pg.page}</b> / ${pg.totalPages} 页 · 共 ${pg.total} 行</span>
    <button class="btn ghost" type="button" data-page="prev"${pg.page <= 1 ? " disabled" : ""}>← 上一页</button>
    <button class="btn ghost" type="button" data-page="next"${pg.page >= pg.totalPages ? " disabled" : ""}>下一页 →</button>
  </div>`;
  box.innerHTML = `<table>
    <thead><tr>${head}</tr></thead>
    <tbody>${body}</tbody>
  </table>${bar}`;
  $("#dbExport").hidden = false;
}

/** 结果表的事件委托：表头、下拉、方向按钮、上一页 / 下一页都在同一个容器里 */
function bindDbResultEvents() {
  const box = $("#dbResult");
  if (!box) return;
  box.addEventListener("click", (e) => {
    const th = e.target.closest("[data-col]");
    if (th) {
      const key = Number(th.dataset.col);
      const s = dbState.resultSort;
      if (s.key === key) s.dir = s.dir === "asc" ? "desc" : "asc";
      else { s.key = key; s.dir = "asc"; }
      dbState.page = 1;
      renderDbResultTable();
      return;
    }
    const dir = e.target.closest("#dbSortDir");
    if (dir) {
      const s = dbState.resultSort;
      s.dir = s.dir === "asc" ? "desc" : "asc";
      dbState.page = 1;
      renderDbResultTable();
      return;
    }
    const pg = e.target.closest("[data-page]");
    if (pg && !pg.disabled) {
      dbState.page += pg.dataset.page === "next" ? 1 : -1;
      renderDbResultTable();
    }
  });
  box.addEventListener("change", (e) => {
    if (e.target.id !== "dbSortKey") return;
    const key = Number(e.target.value);
    dbState.resultSort = { key: key >= 0 ? key : -1, dir: "asc" };
    dbState.page = 1;
    renderDbResultTable();
  });
}

/** 同级盒子统一挂「收起 / 展开」：内容比邻居长时先收起来，整行就不会被撑歪。
    图表卡与数据仓面板都是静态 DOM，重绘不会重建它们，所以只注入一次。 */
function bindBoxCollapse() {
  $$(".chart-card, .db-panel").forEach((box) => {
    const head = box.querySelector(":scope > h3") || box.querySelector(":scope > .db-query-head > h3");
    if (!head || head.querySelector(".box-collapse")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "box-collapse";
    btn.textContent = "−";
    btn.title = "收起这个盒子";
    btn.setAttribute("aria-label", "收起这个盒子");
    btn.setAttribute("aria-expanded", "true");
    btn.onclick = () => {
      const collapsed = box.classList.toggle("collapsed");
      btn.textContent = collapsed ? "+" : "−";
      btn.title = collapsed ? "展开这个盒子" : "收起这个盒子";
      btn.setAttribute("aria-label", collapsed ? "展开这个盒子" : "收起这个盒子");
      btn.setAttribute("aria-expanded", String(!collapsed));
      nudge(btn);
    };
    head.appendChild(btn);
  });
}

async function dbRunQuery() {
  const cfg = readDbForm();
  const issues = validateDbConfig(cfg);
  if (issues.length) {
    dbSetStatus("#dbQueryStatus", "bad", "还差连接信息", issues[0].message);
    return;
  }
  const raw = $("#dbSql").value;
  const allowWrite = $("#dbAllowWrite").checked;
  const guard = guardQuery(raw, { allowWrite });
  if (!guard.ok) {
    dbSetStatus("#dbQueryStatus", "bad", "这句还不能执行", guard.reason);
    return;
  }
  try {
    localStorage.setItem(DB_SQL_KEY, raw);
  } catch { /* 忽略 */ }
  const btn = $("#dbRun");
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "查询中…";
  dbSetStatus("#dbQueryStatus", "info", "执行中…");
  try {
    const r = await dbRequest("query", { config: cfg, sql: raw, allowWrite, limit: 200 });
    if (!r.ok) {
      dbFail(r, "#dbQueryStatus");
      return;
    }
    dbState.queried = true;
    renderQueryResult(r.data);
    dbSetStatus("#dbQueryStatus", "ok",
      `${r.data.rowCount} 行 · ${r.data.ms} ms${r.data.truncated ? " · 已截断到 200 行" : ""}`);
    renderDbSteps();
  } catch (err) {
    dbSetStatus("#dbQueryStatus", "bad", "请求没发出去",
      "确认应用是用 NexusBoard.vbs 启动的。", String(err.code || err.message));
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
}

function exportQueryCsv() {
  const data = dbState.result;
  if (!data || !Array.isArray(data.columns) || !data.columns.length) {
    toast("还没有查询结果可导出", "info");
    return;
  }
  // 导出的是「当前看到的那套顺序」的全量，不是被翻页截掉的那一页
  const s = dbState.resultSort;
  const raw = Array.isArray(data.rows) ? data.rows : [];
  const sorted = s.key >= 0 ? sortRows(raw, { key: s.key, dir: s.dir }) : raw;
  const rows = [data.columns.map((c) => friendlyColumn(c.name)), ...sorted.map((r) => r.map((v) => (v === null ? "" : v)))];
  const csv = "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `nexusboard-query-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function bindDbUI() {
  loadDbConfig();
  $("#dbPasteBtn").onclick = () => {
    const text = $("#dbPaste").value.trim();
    const parsed = parseConnectionText(text);
    if (!parsed) {
      dbSetStatus("#dbStatus", "warn", "没认出这段连接信息",
        "支持 mysql://user:pass@host:3306/db、mysql -h host -u user -p*** 与 host=...;user=... 三种写法；也可以直接手填下面的各项。");
      return;
    }
    dbConfig = sanitizeDbConfig({ ...dbConfig, ...parsed.config });
    if (parsed.config.password !== undefined) dbRemember = true;
    syncDbForm();
    dbSetStatus("#dbStatus", "info", "已自动填入", parsed.source === "uri" ? "来自连接串" : parsed.source === "cli" ? "来自命令行参数" : "来自键值对");
  };
  $("#dbTest").onclick = dbTestConnection;
  $("#dbTablesBtn").onclick = () => dbLoadTables(false);
  $("#dbPreview").onclick = dbPreviewSql;
  $("#dbBootstrap").onclick = dbBootstrap;
  $("#dbRun").onclick = dbRunQuery;
  $("#dbExport").onclick = exportQueryCsv;
  $("#dbRemember").onchange = () => {
    dbRemember = $("#dbRemember").checked;
    readDbForm();
  };
  ["#dbHost", "#dbPort", "#dbUser", "#dbPass", "#dbName", "#dbTls"].forEach((sel) => {
    $(sel).addEventListener("change", () => {
      // 换了连接信息，之前的「已连接 / 已建表」就不再作数，步骤条要退回第一步
      readDbForm();
      dbState.connected = false;
      dbState.databaseExists = false;
      dbState.bootstrapped = false;
      renderDbSteps();
    });
  });
  bindDbResultEvents();
}

/* ---------- 总渲染 ---------- */
function renderAll() {
  // 任务集合变了就把分批状态清掉：保证新加或拖进来的卡片一定在视野里
  columnLimits.clear();
  renderSidebar();
  renderSavedViews();
  updateUserChip();
  refreshTagFilter();
  syncFilterControls();
  const proj = getProject();
  $("#taskCount").textContent = `${state.tasks.filter(t => t.projectId === proj?.id && !t.archived).length} 任务`;
  if (state.view === "board") renderBoard();
  if (state.view === "dashboard") renderDashboard();
  if (state.view === "timeline") renderTimeline();
  if (state.view === "gantt") renderGantt();
  if (state.view === "list") renderList();
  if (state.view === "calendar") renderCalendar();
  if (state.view === "team") renderTeam();
  if (state.view === "import") renderImport();
  if (state.view === "archive") renderArchive();
  if (state.view === "db") renderDbView();
  if (drillOpen && lastDrill && $("#drillPanel")) openDrill(lastDrill);
  updateBatchBar();
  updateQueryHint();
  renderNotifications();
}

/* ---------- 启动 ---------- */
// 应用窗口模式下，本地服务靠心跳判断窗口是否还开着；心跳停止 3 分钟后服务自动退出。
// 用相对地址，node 服务会应答 204；其他静态服务返回 404 也无副作用。
function startHeartbeat() {
  if (!/^https?:$/.test(location.protocol)) return;
  const ping = () => fetch("/__nexusboard/ping", { cache: "no-store" }).catch(() => {});
  ping();
  setInterval(ping, 30000);
}

/* ---------- 网络时间 ----------
   顺延判据是「今天几号」，用一个可以被随手改掉的系统时钟当基准不踏实。
   两条路，同源优先：
     1) `/__nexusboard/now` —— 本地服务用 Node 代取（scripts/lib/net-time-server.mjs）。
        国内能秒回的时间接口（苏宁、百度）都不发 CORS 头，浏览器直连拿不到，只有本机
        服务能取。走这条路 100ms 量级，也是 exe / 双击启动时的正常路径。
     2) 纯静态部署（把文件丢到别人的 WebDAV 上）没有那个接口，才退到直连；能通的
        境外源极少，所以只留三个给了 `Access-Control-Allow-Origin: *` 的。
   全挂就返回 null，调用方静默回退本机时钟——这是校正，不是强依赖，绝不拦住启动。 */
const NET_TIME_TIMEOUT_MS = 1000;
const NET_TIME_DIRECT_TIMEOUT_MS = 600;

const NET_TIME_PROBES = [
  { source: "timeapi", url: "https://timeapi.io/api/Time/current/zone?timeZone=Asia%2FShanghai", pick: parseTimeApiIo },
  { source: "worldtimeapi", url: "https://worldtimeapi.org/api/ip", pick: parseWorldTimeApi },
  { source: "worldclockapi", url: "https://worldclockapi.com/api/json/utc/now", pick: parseWorldClockApi },
];

/** 带超时的 fetch。AbortSignal.timeout 在旧内核上缺席，这里手写，行为一致且可控 */
function fetchWithTimeout(url, { timeoutMs, method = "GET" } = {}) {
  const ctrl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, timeoutMs);
  const init = { cache: "no-store", method };
  if (ctrl) init.signal = ctrl.signal;
  return fetch(url, init).finally(() => clearTimeout(timer));
}

/** 本地服务代取：同源、无 CORS 问题，是正常路径 */
async function fetchSameOriginNow(timeoutMs = NET_TIME_TIMEOUT_MS) {
  if (!/^https?:$/.test(location.protocol)) return null;
  try {
    const res = await fetchWithTimeout("/__nexusboard/now", { timeoutMs });
    if (!res.ok) return null;
    const data = await res.json();
    const ts = data ? Number(data.ts) : 0;
    if (!data || !data.ok || !isPlausibleNetTime(ts, Date.now())) return null;
    return { ts, source: String(data.source || "server") };
  } catch {
    return null; // 没有本地服务，或服务自己也取不到
  }
}

/** 直连兜底：只有纯静态部署才会走到这里 */
async function fetchDirectNow(timeoutMs = NET_TIME_DIRECT_TIMEOUT_MS) {
  const refTs = Date.now();
  const probes = NET_TIME_PROBES.map(async ({ source, url, pick }) => {
    const res = await fetchWithTimeout(url, { timeoutMs });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const ts = pick(await res.json());
    if (!isPlausibleNetTime(ts, refTs)) throw new Error("时间不像真的");
    return { ts, source };
  });
  try {
    return await Promise.any(probes);
  } catch {
    return null; // Promise.any 全部失败时抛 AggregateError，等价于「三个源都不通」
  }
}

/** 拿到就用，拿不到返回 null。永远不 reject。 */
async function fetchNetworkNow() {
  if (typeof fetch !== "function" || navigator.onLine === false) return null;
  const hit = await fetchSameOriginNow();
  return hit || fetchDirectNow();
}

async function startApp() {
  await initAccounts();
  initDataSource();
  const loaded = await loadFromDataSource();
  let reseeded = false;
  let shiftedDays = 0;
  /* 只有「要种数据」或「原样演示数据」才需要网络时间：用户自己用过的板子
     一次外部请求都不发，省得每次开都等一次往返。 */
  const needNetTime = !loaded || needsDemoReseed(state, SEED_VERSION) || isPristineDemo(state);
  const net = needNetTime ? await fetchNetworkNow() : null;
  const nowTs = net ? net.ts : Date.now();
  const todayIso = dayLocal(nowTs);
  const timeSource = net ? net.source : "local";
  if (!loaded) {
    seed(nowTs, timeSource); save();
  } else if (needsDemoReseed(state, SEED_VERSION)) {
    // 本地是上一版原样演示数据（用户没动过）：整份重建，否则改完 seed 也看不到新数据
    seed(nowTs, timeSource); save(); reseeded = true;
  } else if (isPristineDemo(state)) {
    /* 原样演示数据按天顺延：种子里所有日期都是相对「种下去那一刻」算的，
       隔几天不打开，到期日就全掉到过去、整块板逐条变红。这里每次打开只补「建立日到今天」
       与「已经补过多少天」的差额，用户自己动过（改标题 / 加任务 / 写评论）就不再碰。
       「今天」优先取网络时间：本机时钟被随手改到明年，整块板就会跟着跑到明年。 */
    state.meta = state.meta || {};
    const plan = demoShiftPlan(state, todayIso);
    let touched = false;
    if (plan.delta > 0) {
      state.tasks = rebaseDemoDates(state.tasks, plan.delta, nowTs);
      state.meta.demoShifted = plan.target;
      shiftedDays = plan.delta;
      touched = true;
    }
    if (plan.born && state.meta.demoBorn !== plan.born) {
      // 老数据第一次升上来：把「上次对齐日」认领为建立日，游标从 0 起步，补的正是差额
      state.meta.demoBorn = plan.born;
      touched = true;
    }
    if (state.meta.demoDay !== todayIso) { state.meta.demoDay = todayIso; touched = true; }
    if (state.meta.timeSource !== timeSource) { state.meta.timeSource = timeSource; touched = true; }
    if (touched) save();
  }
  applyTheme();
  bindAuthUI();
  bindDataSourceUI();
  bindListEvents();
  bindChartDrill();
  bindDbUI();
  bindBoxCollapse();
  switchView((location.hash || "").replace("#", "") || "board");
  showLoginIfNeeded();
  if (reseeded || shiftedDays > 0) {
    const msg = reseeded
      ? `演示数据已更新到 ${SEED_VERSION}，共 ${state.tasks.length} 条示例任务`
      : `演示数据已按今天顺延 ${shiftedDays} 天，逾期仍为 2 条`;
    if ($("#authOverlay").hidden) toast(msg, "success");
    else pendingBootToast = msg;
  }

  // 启动基线：从这一刻起，任何真实数据变化才进撤销栈
  bootDone = true;
  lastSignature = stateSignature();

  // 到期提醒按 key 去重；这一步属于系统行为，不占用撤销栈
  historyLock = true;
  const beforeReminders = state.notifications.length;
  state.notifications = mergeNotifications(state.notifications, dueReminders(state.tasks, Date.now(), 1));
  let ruleFired = false;
  state.tasks.filter(t => !t.archived).forEach(t => {
    if (runAutomations({ type: "app.start" }, t)) ruleFired = true;
  });
  if (state.notifications.length !== beforeReminders || ruleFired) saveMirror(snapshot());
  historyLock = false;
  lastSignature = stateSignature();

  startHeartbeat();
  window.__nexusBoardReady = true; // 供 index.html 的启动兜底判断模块是否真的跑起来了
  window.addEventListener("hashchange", () => {
    const v = location.hash.replace("#", "") || "board";
    if (v !== state.view) switchView(v);
  });
}
startApp();
