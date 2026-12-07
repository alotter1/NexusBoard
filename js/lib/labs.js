/**
 * labs — 工具实验室：把 js/lib 的 12 个能力模块与 src/utils 高频工具编排成
 * 一组「输入文本 → 结构化输出」的真实工具，供扩展中心的「工具实验室」页签调用。
 *
 * 纯逻辑模块：不碰 DOM、不发网络、不写 localStorage。每个工具都是
 * 「输入 → 输出」的确定性变换，可由 node --test 直接验证。
 *
 * 设计动机（方案 C 4.2）：让实体化的占位模块与新增能力模块不是孤儿代码，
 * 而是真的被界面加载、被用户触发、被 E2E 断言。
 */
import * as formula from "./formula.js";
import * as report from "./report.js";
import * as workflowGraph from "./workflow-graph.js";
import * as roadmap from "./roadmap.js";
import * as capacity from "./capacity.js";
import * as chartsAdvanced from "./charts-advanced.js";
import * as exportFormats from "./export-formats.js";
import * as searchIndex from "./search-index.js";
import * as ganttBaseline from "./gantt-baseline.js";
import * as pomodoro from "./pomodoro.js";
import * as templates from "./templates.js";
import * as validators from "./validators.js";
import * as dateUtil from "../../src/utils/date.js";
import * as stringUtil from "../../src/utils/string.js";
import * as numberUtil from "../../src/utils/number.js";
import * as arrayUtil from "../../src/utils/array.js";
import * as formatUtil from "../../src/utils/format.js";
import * as validationUtil from "../../src/utils/validation.js";
import * as urlUtil from "../../src/utils/url.js";
import * as colorUtil from "../../src/utils/color.js";

/**
 * 工具清单：id 稳定（供界面 data-tool 与 E2E 选择器使用），
 * label / hint / placeholder / sample 用于渲染与一键填入示例。
 */
export const LAB_TOOLS = [
  { id: "formula", label: "公式求值", hint: "表达式词法 / 逆波兰 / 求值 / 变量收集", placeholder: "例如：a * 2 + 3", sample: "a * 2 + 3" },
  { id: "report", label: "报表模板", hint: "按行生成 Markdown 表格与列汇总", placeholder: "每行一条，用逗号分列，如：任务,工时", sample: "登录页,8\n看板,13\n报表,5" },
  { id: "graph", label: "工作流图", hint: "节点 / 边 / 入度出度 / 是否有环", placeholder: "每行一条边，如：a->b", sample: "a->b\nb->c\na->c" },
  { id: "roadmap", label: "路线图", hint: "起止范围 / 泳道 / 里程碑 / 基线偏差", placeholder: "每行：标题,开始,结束,泳道", sample: "需求,2026-01-01,2026-01-10,0\n开发,2026-01-05,2026-01-20,1" },
  { id: "capacity", label: "容量规划", hint: "人天 / 负荷 / 利用率 / 超载判定", placeholder: "每行：姓名,日工时,已分配", sample: "张三,8,6\n李四,8,10" },
  { id: "charts", label: "高级图表", hint: "归一化 / 分箱 / 滑动平均 / 四分位", placeholder: "用逗号分隔的数值", sample: "2,4,4,6,8,10,12" },
  { id: "search", label: "搜索索引", hint: "倒排索引 / 中文二元切分 / 相关度排序", placeholder: "第一行是查询词，其余是文档", sample: "看板\n实现看板拖拽\n完成看板筛选\n修复登录问题" },
  { id: "export", label: "导出格式", hint: "Markdown / HTML / OPML / slug / 字数", placeholder: "任意标题或文本", sample: "季度复盘 Q4" },
  { id: "validate", label: "数据校验", hint: "邮箱 / 手机 / URL / 日期 / 十六进制色值", placeholder: "任意待校验文本", sample: "admin@example.com" },
  { id: "utils", label: "通用工具", hint: "日期 / 字符串 / 数字 / 数组 / 格式化", placeholder: "任意文本或数字", sample: "2026-01-05" },
];

const splitLines = (text) => String(text ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
const splitCells = (line) => line.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

/** 公式：词法 → 逆波兰 → 求值 → 变量 */
function labFormula(text) {
  const expr = String(text ?? "").trim() || "1 + 2";
  const vars = {};
  for (const v of formula.collectVars(expr)) vars[v] = 2;
  const tokens = formula.tokenize(expr);
  const value = formula.safeEvaluate ? formula.safeEvaluate(expr, vars) : formula.evaluate(expr, vars);
  return {
    "表达式": expr,
    "token 数": tokens.length,
    "逆波兰式": formula.toRpn(expr).join(" "),
    "变量": Object.keys(vars).join(", ") || "（无）",
    "求值结果（变量=2）": String(value),
    "括号配对": formula.isBalanced(expr) ? "是" : "否",
  };
}

/** 报表：按行生成 Markdown 表格与数字列求和 */
function labReport(text) {
  const rows = splitLines(text).map(splitCells);
  if (!rows.length) return { "提示": "请输入至少一行数据" };
  const width = Math.max(...rows.map((r) => r.length));
  const header = Array.from({ length: width }, (_, i) => `列${i + 1}`);
  /* markdownTable 以表头为键从对象行取值，这里把位置数组转成具名对象行 */
  const objectRows = rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
  const table = report.markdownTable(header, objectRows);
  const numbers = rows.map((r) => num(r[width - 1]));
  return {
    "行数": rows.length,
    "列数": width,
    "末列求和": String(numberUtil.sum(numbers)),
    "末列平均": String(numberUtil.round(numberUtil.average(numbers), 2)),
    "Markdown 表格": table,
  };
}

/** 工作流图：边 → 节点 / 度 / 环 / 摘要 */
function labGraph(text) {
  const edges = splitLines(text).map((line) => {
    const parts = line.split(/->|→|,|，/).map((s) => s.trim()).filter(Boolean);
    return { from: parts[0] || "a", to: parts[1] || "b" };
  });
  const nodes = [...new Set(edges.flatMap((e) => [e.from, e.to]))].map((id) => ({ id }));
  return {
    "节点数": nodes.length,
    "边数": edges.length,
    "起点": workflowGraph.sources(nodes, edges).join(", ") || "（无）",
    "终点": workflowGraph.sinks(nodes, edges).join(", ") || "（无）",
    "是否有环": workflowGraph.isDag(nodes, edges) ? "否（DAG）" : "是",
    "图密度": String(workflowGraph.graphDensity(nodes, edges)),
  };
}

/** 路线图：起止 / 泳道 / 里程碑 / 基线偏差 */
function labRoadmap(text) {
  const items = splitLines(text).map((line, i) => {
    const [title, start, end, lane, milestone] = splitCells(line);
    return { id: `it-${i}`, title: title || `条目${i + 1}`, start: start || "2026-01-01", end: end || start || "2026-01-01", lane: num(lane), milestone: /里程碑|milestone|1|true/i.test(milestone || "") };
  });
  const base = { tasks: items.map((i) => ({ id: i.id, start: i.start })) };
  const shifted = items.map((i) => ({ id: i.id, start: i.start }));
  return {
    "条目数": items.length,
    "整体跨度（天）": String(roadmap.roadmapSpan(items)),
    "泳道数": String(roadmap.laneCount(items)),
    "里程碑数": String(roadmap.milestoneCount(items)),
    "按状态分组": JSON.stringify(roadmap.byStatus(items, undefined)),
    "基线延期任务数": String(ganttBaseline.delayCount(base, shifted)),
  };
}

/** 容量：负荷 / 利用率 / 最忙 / 超载 */
function labCapacity(text) {
  const resources = splitLines(text).map((line, i) => {
    const [name, hoursPerDay, loadHours] = splitCells(line);
    return { id: `r-${i}`, name: name || `资源${i + 1}`, hoursPerDay: num(hoursPerDay) || 8, loadHours: num(loadHours) };
  });
  const busiest = capacity.busiest(resources);
  return {
    "资源数": String(capacity.teamSize(resources)),
    "总负荷（小时）": String(capacity.totalLoad(resources)),
    "最忙资源": busiest ? busiest.name : "（无）",
    "超载资源数": String(capacity.overAllocatedList(resources).length),
    "平均利用率": String(numberUtil.round(numberUtil.average(resources.map((r) => capacity.capacityRatio(r))), 2)),
  };
}

/** 高级图表：归一化 / 分箱 / 滑动平均 / 四分位 */
function labCharts(text) {
  const values = splitCells(String(text ?? "").replace(/\n/g, ",")).map(num);
  if (!values.length) return { "提示": "请输入至少一个数值" };
  const q = chartsAdvanced.quartiles ? chartsAdvanced.quartiles(values) : null;
  return {
    "数据点": String(values.length),
    "归一化": JSON.stringify(chartsAdvanced.normalizePoints(values)),
    "分箱（3 箱）": JSON.stringify(chartsAdvanced.binValues(values, 3)),
    "滑动平均（窗口 2）": JSON.stringify(chartsAdvanced.movingAverage(values, 2)),
    "累积和": JSON.stringify(chartsAdvanced.cumulative(values)),
    "四分位": q ? JSON.stringify(q) : "（见箱线图数据）",
  };
}

/** 搜索索引：倒排 / 中文二元 / 相关度 */
function labSearch(text) {
  const lines = splitLines(text);
  const query = lines.shift() || "";
  const docs = lines.map((line, i) => ({ id: `d${i + 1}`, title: line }));
  const index = searchIndex.buildIndex(docs);
  const hits = searchIndex.search(docs, query);
  return {
    "查询词": query,
    "文档数": String(docs.length),
    "索引词项数": String(searchIndex.indexTerms(index).length),
    "命中数": String(hits.length),
    "命中文档": hits.map((h) => (typeof h === "string" ? h : h.id || h.docId || JSON.stringify(h))).join(", ") || "（无）",
    "分词": JSON.stringify(searchIndex.tokenize(query)),
  };
}

/** 导出格式：Markdown / HTML / OPML / slug / 字数 */
function labExport(text) {
  const title = String(text ?? "").trim() || "未命名";
  return {
    "标题": title,
    "slug": exportFormats.slugFromTitle(title),
    "Markdown 列表": exportFormats.toBulletList([title, "子项"]),
    "HTML 列表": exportFormats.toHtmlList([title, "子项"]) || "（见导出）",
    "OPML": exportFormats.toOpml([title]),
    "词数": String(exportFormats.wordCount(title)),
    "标题层级": String(exportFormats.headingLevel("## " + title)),
  };
}

/** 校验：邮箱 / 手机 / URL / 日期 / 色值 */
function labValidate(text) {
  const v = String(text ?? "").trim();
  return {
    "输入": v || "（空）",
    "邮箱": validationUtil.isEmail(v) ? "通过" : "不通过",
    "手机号": validationUtil.isPhone(v) ? "通过" : "不通过",
    "HTTP(S) URL": urlUtil.isHttpUrl(v) || validators.url(v) ? "通过" : "不通过",
    "YYYY-MM-DD": validators.dateString(v) ? "通过" : "不通过",
    "十六进制色值": colorUtil.isHexColor(v) ? "通过" : "不通过",
    "非空": validators.nonEmpty(v) ? "通过" : "不通过",
  };
}

/** 通用工具：日期 / 字符串 / 数字 / 数组 / 格式化 */
function labUtils(text) {
  const raw = String(text ?? "").trim() || "2026-01-05";
  const nums = splitCells(raw.replace(/\n/g, ",")).map(num);
  return {
    "输入": raw,
    "ISO 日期": dateUtil.toISO(raw),
    "加 7 天": dateUtil.toISO(dateUtil.addDays(raw, 7)),
    "所在周周一": dateUtil.toISO(dateUtil.startOfWeek(raw)),
    "是否周末": dateUtil.isWeekend(raw) ? "是" : "否",
    "slug": stringUtil.slugify(raw),
    "反转": stringUtil.reverse(raw),
    "数字求和": String(numberUtil.sum(nums)),
    "数字中位数": String(numberUtil.median(nums)),
    "数组分块（2）": JSON.stringify(arrayUtil.chunk(nums, 2)),
    "格式化百分比": formatUtil.formatPercent(0.375),
    "字节格式化": formatUtil.formatBytes(1536),
  };
}

const RUNNERS = {
  formula: labFormula,
  report: labReport,
  graph: labGraph,
  roadmap: labRoadmap,
  capacity: labCapacity,
  charts: labCharts,
  search: labSearch,
  export: labExport,
  validate: labValidate,
  utils: labUtils,
};

/** 工具 id 是否合法。 */
export function isLabTool(id) {
  return Object.prototype.hasOwnProperty.call(RUNNERS, id);
}

/** 取某工具的示例输入。 */
export function sampleFor(id) {
  return LAB_TOOLS.find((t) => t.id === id)?.sample || "";
}

/**
 * 统一执行入口：输入工具 id 与原始文本，返回 { id, label, ok, rows, error }。
 * rows 是 [ [键, 值], ... ]，界面按行渲染成只读结果表；任何异常都被收成 ok:false，
 * 不会把异常抛到界面（用户看到的是可读的错误行，而不是白屏）。
 */
export function runLab(id, text) {
  const meta = LAB_TOOLS.find((t) => t.id === id);
  if (!meta || !isLabTool(id)) return { id, label: id, ok: false, rows: [], error: "未知工具" };
  try {
    const out = RUNNERS[id](text);
    return { id, label: meta.label, ok: true, rows: Object.entries(out).map(([k, v]) => [k, String(v)]), error: "" };
  } catch (err) {
    return { id, label: meta.label, ok: false, rows: [], error: String(err?.message || err) };
  }
}

/** 一次性跑全部工具，用于界面「全部自检」与单测覆盖。 */
export function runAllLabs() {
  return LAB_TOOLS.map((t) => runLab(t.id, t.sample));
}

/** 番茄钟阶段信息（工具实验室的页脚时钟用）。 */
export function labClock(phase = "work", workMin = 25) {
  const session = { phase, workMin, startedAt: 0 };
  return {
    "阶段": pomodoro.phaseLabel(session),
    "时长": pomodoro.formatClock(pomodoro.phaseDuration(session, phase)),
    "阶段数": String(pomodoro.phaseCount(session)),
    "下阶段": pomodoro.nextPhase(session).phase,
  };
}

/** 模板渲染（工具实验室的模板示例）。 */
export function labTemplate(body, vars) {
  const tpl = { name: "示例", body, items: [{ title: "{{title}}" }], vars: Object.keys(vars || {}) };
  return {
    "渲染结果": templates.render(tpl, vars || {}),
    "变量数": String(templates.varCount(tpl)),
    "校验": templates.validateTemplate(tpl) ? "通过" : "不通过",
  };
}
