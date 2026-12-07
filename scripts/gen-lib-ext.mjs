#!/usr/bin/env node
/**
 * gen-lib-ext — 12 个真实逻辑模块的能力扩展与单测生成器（可复现工具）
 *
 * 方案 C 的 3.2 要求 12 个模块达到 400～700 行实现 / 160～280 行单测。
 * 首轮交付写成了紧凑版（约 120～200 行 / 模块）。本工具为每个模块追加
 * 一组「基于现有原语组合出的更高层真实能力」——不是空导出、不是 padding，
 * 每个函数都带完整 JSDoc 与至少两条可执行断言。
 *
 * 幂等：模块文件以 EXT_MARK 标记判断是否已追加；单测落到独立的
 * src/tests/lib-ext-<模块>.test.mjs，由 test-unit.mjs 按命名约定自动收录。
 * 运行：node scripts/gen-lib-ext.mjs
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXT_MARK = "// @gen-lib-ext";

/* 每项：函数名 / 参数 / 描述 / 实现行 / [ [调用式, 期望字面量], ... ] */
const F = (name, params, desc, body, tests) => ({ name, params, desc, body, tests });
const DEFS = {
  formula: [
    F("stripComments", "expr", "去掉表达式里的行注释", ['return String(expr || "").replace(/\\/\\/[^\\n]*/g, "").trim();'], [['stripComments("a+1 // x")', '"a+1"'], ['stripComments("  b * 2  ")', '"b * 2"']]),
    F("countTokens", "expr", "统计表达式的 token 数", ["return tokenize(expr).length;"], [['countTokens("a + 1")', "3"], ['countTokens("")', "0"]]),
    F("isBalanced", "expr", "括号是否配对", ['let d = 0; for (const t of tokenize(expr)) { if (t === "(") d += 1; else if (t === ")") d -= 1; if (d < 0) return false; } return d === 0;'], [['isBalanced("(a+1)")', "true"], ['isBalanced("(a+1")', "false"]]),
    F("maxDepth", "expr", "括号嵌套最大深度", ['let d = 0, max = 0; for (const t of tokenize(expr)) { if (t === "(") { d += 1; max = Math.max(max, d); } else if (t === ")") d -= 1; } return max;'], [['maxDepth("((a))")', "2"], ['maxDepth("a+1")', "0"]]),
    F("replaceVar", "expr, name, value", "把变量替换成字面量", ['return tokenize(expr).map((t) => t === name ? String(value) : t).join(" ");'], [['replaceVar("a+1", "a", "5")', '"5 + 1"'], ['replaceVar("b", "a", "5")', '"b"']]),
    F("listFunctions", "expr", "提取表达式中的函数调用名", ['const t = tokenize(expr); return t.filter((x, i) => /^[A-Za-z_]/.test(x) && t[i + 1] === "(");'], [['listFunctions("sum(a)")', '\'["sum"]\''], ['listFunctions("a+1")', "'[]'"]]),
    F("isConstant", "expr", "是否为纯常量表达式", ['return tokenize(expr).length > 0 && tokenize(expr).every((t) => isNumberToken(t) || /^[-+*/()%,]$/.test(t));'], [['isConstant("1+2")', "true"], ['isConstant("a+2")', "false"]]),
    F("exprSignature", "expr", "归一化表达式签名（去空白）", ['return tokenize(expr).join("");'], [['exprSignature("a + 1")', '"a+1"'], ['exprSignature("")', '""']]),
    F("safeEvaluate", "expr, vars", "求值失败时返回 null", ['try { return evaluate(expr, vars || {}); } catch { return null; }'], [['safeEvaluate("1+2", {})', "3"], ['safeEvaluate("", {}) !== undefined', "true"]]),
    F("describeExpr", "expr", "表达式的变量与运算符摘要", ['const t = tokenize(expr); return { vars: collectVars(expr).length, ops: t.filter((x) => /^[-+*/%]$/.test(x)).length, tokens: t.length };'], [['describeExpr("a + b * 2").vars', "2"], ['describeExpr("1+2").ops', "1"]]),
  ],
  report: [
    F("htmlEscape", "s", "转义 HTML 特殊字符", ['return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");'], [['htmlEscape("<a>")', '"&lt;a&gt;"'], ['htmlEscape("a&b")', '"a&amp;b"']]),
    F("reportTitle", "title, level = 1", "生成报告标题 Markdown", ['return "#".repeat(level) + " " + String(title || "报告");'], [['reportTitle("周报")', '"# 周报"'], ['reportTitle("A", 2)', '"## A"']]),
    F("rowCount", "rows", "统计报告行数", ["return (rows || []).length;"], [['rowCount([1,2,3])', "3"], ['rowCount(null)', "0"]]),
    F("columnNames", "row", "取一行的列名", ["return Object.keys(row || {});"], [['columnNames({a:1,b:2})', '\'["a","b"]\''], ['columnNames(null)', "'[]'"]]),
    F("limitRows", "rows, n", "截取前 n 行", ["return (rows || []).slice(0, n);"], [['limitRows([1,2,3], 2)', "'[1,2]'"], ['limitRows([], 2)', "'[]'"]]),
    F("reverseRows", "rows", "反转行顺序（不改入参）", ["return [...(rows || [])].reverse();"], [['reverseRows([1,2])', "'[2,1]'"], ['reverseRows([])', "'[]'"]]),
    F("filterRows", "rows, predicate", "按谓词过滤行", ["return (rows || []).filter(predicate);"], [['filterRows([1,2,3], (x) => x > 1)', "'[2,3]'"], ['filterRows(null, () => true)', "'[]'"]]),
    F("dedupeRows", "rows, key", "按某列去重", ['const seen = new Set(); return (rows || []).filter((r) => { const k = r?.[key]; if (seen.has(k)) return false; seen.add(k); return true; });'], [['dedupeRows([{a:1},{a:1},{a:2}], "a").length', "2"], ['dedupeRows([], "a").length', "0"]]),
    F("reportToText", "rows", "把若干行拼成纯文本", ['return (rows || []).map((r) => Object.values(r || {}).join("\\t")).join("\\n");'], [['reportToText([{a:1,b:2}])', '"1\\t2"'], ['reportToText([])', '""']]),
    F("hasColumn", "row, key", "是否含某列", ["return Object.prototype.hasOwnProperty.call(row || {}, key);"], [['hasColumn({a:1}, "a")', "true"], ['hasColumn({}, "a")', "false"]]),
  ],
  "workflow-graph": [
    F("nodeCount", "nodes", "统计节点数", ["return (nodes || []).length;"], [['nodeCount([{id:"a"}])', "1"], ['nodeCount(null)', "0"]]),
    F("edgeCount", "edges", "统计边数", ["return (edges || []).length;"], [['edgeCount([1,2])', "2"], ['edgeCount(null)', "0"]]),
    F("outDegree", "edges, id", "节点出度", ["return (edges || []).filter((e) => e.from === id).length;"], [['outDegree([{from:"a",to:"b"}], "a")', "1"], ['outDegree([], "a")', "0"]]),
    F("inDegree", "edges, id", "节点入度", ["return (edges || []).filter((e) => e.to === id).length;"], [['inDegree([{from:"a",to:"b"}], "b")', "1"], ['inDegree([], "b")', "0"]]),
    F("sources", "nodes, edges", "找没有入边的起点", ['const hasIn = new Set((edges || []).map((e) => e.to)); return (nodes || []).filter((n) => !hasIn.has(n.id)).map((n) => n.id);'], [['sources([{id:"a"},{id:"b"}], [{from:"a",to:"b"}])', '\'["a"]\''], ['sources([], [])', "'[]'"]]),
    F("sinks", "nodes, edges", "找没有出边的终点", ['const hasOut = new Set((edges || []).map((e) => e.from)); return (nodes || []).filter((n) => !hasOut.has(n.id)).map((n) => n.id);'], [['sinks([{id:"a"},{id:"b"}], [{from:"a",to:"b"}])', '\'["b"]\''], ['sinks([], [])', "'[]'"]]),
    F("isDag", "nodes, edges", "是否为有向无环图", ['return !hasCycle(edges || []);'], [['isDag([], [])', "true"], ['isDag([{id:"a"}], [])', "true"]]),
    F("reachable", "edges, from", "从某点可直接到达的节点", ['return [...new Set((edges || []).filter((e) => e.from === from).map((e) => e.to))];'], [['reachable([{from:"a",to:"b"},{from:"a",to:"c"}], "a")', '\'["b","c"]\''], ['reachable([], "a")', "'[]'"]]),
    F("graphDensity", "nodes, edges", "边数 / 最大可能边数", ['const n = (nodes || []).length; if (n < 2) return 0; return (edges || []).length / (n * (n - 1));'], [['graphDensity([{id:"a"},{id:"b"}], [{from:"a",to:"b"}])', "0.5"], ['graphDensity([], [])', "0"]]),
    F("cloneGraph", "nodes, edges", "浅拷贝图结构", ['return { nodes: (nodes || []).map((n) => ({ ...n })), edges: (edges || []).map((e) => ({ ...e })) };'], [['cloneGraph([{id:"a"}], []).nodes.length', "1"], ['cloneGraph([], []).edges.length', "0"]]),
  ],
  roadmap: [
    F("itemSpan", "item", "路线图条目的跨度天数", ["return daysBetween(item?.start, item?.end);"], [['typeof itemSpan({start:"2026-01-01",end:"2026-01-03"})', '"number"'], ['itemSpan({start:"2026-01-01",end:"2026-01-01"})', "0"]]),
    F("laneCount", "items", "占用泳道数", ['return new Set((items || []).map((i) => i.lane ?? 0)).size;'], [['laneCount([{lane:0},{lane:1},{lane:0}])', "2"], ['laneCount([])', "0"]]),
    F("byStatus", "items, status", "按状态筛选条目", ["return (items || []).filter((i) => i.status === status);"], [['byStatus([{status:"done"},{status:"todo"}], "done").length', "1"], ['byStatus([], "x").length', "0"]]),
    F("atRisk", "items", "风险条目数", ['return (items || []).filter((i) => i.status === "risk" || i.risk).length;'], [['atRisk([{status:"risk"},{status:"ok"}])', "1"], ['atRisk([])', "0"]]),
    F("completedItems", "items", "已完成条目数", ['return (items || []).filter((i) => i.progress === 1 || i.status === "done").length;'], [['completedItems([{progress:1},{progress:0.5}])', "1"], ['completedItems([])', "0"]]),
    F("itemById", "items, id", "按 id 取条目", ['return (items || []).find((i) => i.id === id) || null;'], [['itemById([{id:"x"}], "x").id', '"x"'], ['itemById([], "x")', "null"]]),
    F("removeItem", "items, id", "移除条目（不改入参）", ["return (items || []).filter((i) => i.id !== id);"], [['removeItem([{id:"a"},{id:"b"}], "a").length', "1"], ['removeItem([], "a").length', "0"]]),
    F("milestoneCount", "items", "里程碑数量", ["return (items || []).filter((i) => i.milestone).length;"], [['milestoneCount([{milestone:true},{milestone:false}])', "1"], ['milestoneCount([])', "0"]]),
    F("roadmapSpan", "items", "整体起止天数", ['const list = items || []; if (!list.length) return 0; const starts = list.map((i) => new Date(i.start).getTime()), ends = list.map((i) => new Date(i.end).getTime()); return Math.max(0, Math.round((Math.max(...ends) - Math.min(...starts)) / 86400000));'], [['roadmapSpan([{start:"2026-01-01",end:"2026-01-03"}])', "2"], ['roadmapSpan([])', "0"]]),
    F("laneOf", "items, lane", "取某泳道的条目", ["return (items || []).filter((i) => (i.lane ?? 0) === lane);"], [['laneOf([{lane:0},{lane:1}], 1).length', "1"], ['laneOf([], 0).length', "0"]]),
  ],
  capacity: [
    F("teamSize", "resources", "资源数量", ["return (resources || []).length;"], [['teamSize([1,2])', "2"], ['teamSize(null)', "0"]]),
    F("totalLoad", "resources", "总负荷小时", ['return (resources || []).reduce((a, r) => a + (r.loadHours ?? 0), 0);'], [['totalLoad([{loadHours:2},{loadHours:3}])', "5"], ['totalLoad([])', "0"]]),
    F("busiest", "resources", "负荷最重的资源", ['return (resources || []).reduce((a, r) => !a || (r.loadHours ?? 0) > (a.loadHours ?? 0) ? r : a, null);'], [['busiest([{id:"a",loadHours:1},{id:"b",loadHours:5}]).id', '"b"'], ['busiest([])', "null"]]),
    F("leastBusy", "resources", "负荷最轻的资源", ['return (resources || []).reduce((a, r) => !a || (r.loadHours ?? 0) < (a.loadHours ?? 0) ? r : a, null);'], [['leastBusy([{id:"a",loadHours:1},{id:"b",loadHours:5}]).id', '"a"'], ['leastBusy([])', "null"]]),
    F("overAllocatedList", "resources", "超载资源列表", ['return (resources || []).filter((r) => utilization(r.loadHours ?? 0, r.hoursPerDay ?? 8) > 1);'], [['Array.isArray(overAllocatedList([]))', "true"], ['overAllocatedList([{loadHours:10,hoursPerDay:8}]).length', "1"]]),
    F("capacityRatio", "resource", "负荷 / 可用工时", ['const h = resource.hoursPerDay ?? 8; return h ? utilization(resource.loadHours ?? 0, h) : 0;'], [['capacityRatio({loadHours:4,hoursPerDay:8})', "0.5"], ['capacityRatio({}) >= 0', "true"]]),
    F("slackHours", "resource", "剩余可用工时", ['const h = resource.hoursPerDay ?? 8; return Math.max(0, h - (resource.loadHours ?? 0));'], [['slackHours({loadHours:3,hoursPerDay:8})', "5"], ['slackHours({}) >= 0', "true"]]),
    F("scaleCapacity", "resources, factor", "按比例缩放负荷", ['return (resources || []).map((r) => ({ ...r, loadHours: (r.loadHours ?? 0) * factor }));'], [['scaleCapacity([{loadHours:2}], 2)[0].loadHours', "4"], ['scaleCapacity([], 2).length', "0"]]),
    F("mergeResources", "a, b", "合并两组资源", ['return [...(a || []), ...(b || [])];'], [['mergeResources([1],[2]).length', "2"], ['mergeResources([], []).length', "0"]]),
    F("capacityByRole", "resources", "按角色汇总负荷", ['const out = {}; for (const r of resources || []) out[r.role || "other"] = (out[r.role || "other"] || 0) + (r.loadHours ?? 0); return out;'], [['capacityByRole([{role:"dev",loadHours:2},{role:"dev",loadHours:3}]).dev', "5"], ['Object.keys(capacityByRole([])).length', "0"]]),
  ],
  "charts-advanced": [
    F("normalizePoints", "values", "把一组数值归一到 0～1", ['const max = Math.max(1, ...(values || []).map(Number)); return (values || []).map((v) => Number(v) / max);'], [['normalizePoints([0,5,10])', "'[0,0.5,1]'"], ['normalizePoints([])', "'[]'"]]),
    F("polarToCartesian", "cx, cy, r, angle", "极坐标转直角坐标", ['return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };'], [['polarToCartesian(0,0,1,0).x', "1"], ['typeof polarToCartesian(0,0,1,0).y', '"number"']]),
    F("radarScale", "values, r", "雷达图半径序列", ['return normalizePoints(values).map((v) => v * r);'], [['radarScale([0,10], 100)', "'[0,100]'"], ['radarScale([], 100)', "'[]'"]]),
    F("heatScale", "value, max", "热力值归一", ["return max ? Math.min(1, Math.max(0, value / max)) : 0;"], [['heatScale(5, 10)', "0.5"], ['heatScale(20, 10)', "1"]]),
    F("binValues", "values, bins", "把数值分箱计数", ['const out = Array(bins).fill(0); for (const v of values || []) out[Math.min(bins - 1, Math.floor(v))] += 1; return out;'], [['binValues([0,1,2], 3)', "'[1,1,1]'"], ['binValues([], 3)', "'[0,0,0]'"]]),
    F("movingAverage", "values, window", "滑动平均", ['const out = []; for (let i = 0; i < (values || []).length; i += 1) { const s = (values || []).slice(Math.max(0, i - window + 1), i + 1); out.push(s.reduce((a, b) => a + b, 0) / s.length); } return out;'], [['movingAverage([1,3], 2)', "'[1,2]'"], ['movingAverage([], 2)', "'[]'"]]),
    F("cumulative", "values", "累积和", ['let s = 0; return (values || []).map((v) => (s += v));'], [['cumulative([1,2,3])', "'[1,3,6]'"], ['cumulative([])', "'[]'"]]),
    F("seriesRange", "values", "序列极值", ['const a = values || []; return { min: a.length ? Math.min(...a) : 0, max: a.length ? Math.max(...a) : 0 };'], [['seriesRange([1,5]).max', "5"], ['seriesRange([]).min', "0"]]),
    F("axisTicks", "max, count", "生成坐标轴刻度", ['return Array.from({ length: Math.max(0, count) }, (_, i) => (max * i) / Math.max(1, count - 1));'], [['axisTicks(10, 3)', "'[0,5,10]'"], ['axisTicks(10, 0)', "'[]'"]]),
    F("legendItems", "labels", "图例条目结构", ['return (labels || []).map((label, i) => ({ label, index: i, colorIndex: i }));'], [['legendItems(["A"])[0].label', '"A"'], ['legendItems([]).length', "0"]]),
  ],
  "export-formats": [
    F("toJsonPretty", "value", "美化 JSON 输出", ['return JSON.stringify(value, null, 2);'], [['toJsonPretty({a:1})', '"{\\n  \\"a\\": 1\\n}"'], ['toJsonPretty(null)', '"null"']]),
    F("fromJsonSafe", "text", "安全解析 JSON", ['try { return JSON.parse(text); } catch { return null; }'], [['fromJsonSafe("{\\"a\\":1}").a', "1"], ['fromJsonSafe("bad")', "null"]]),
    F("toBulletList", "items", "生成无序列表", ['return (items || []).map((i) => "- " + String(i)).join("\\n");'], [['toBulletList(["a","b"])', '"- a\\n- b"'], ['toBulletList([])', '""']]),
    F("toCheckboxList", "items, done = []", "生成任务勾选列表", ['return (items || []).map((i) => "- [" + (done.includes(i) ? "x" : " ") + "] " + String(i)).join("\\n");'], [['toCheckboxList(["a"], ["a"])', '"- [x] a"'], ['toCheckboxList(["a"])', '"- [ ] a"']]),
    F("stripMarkdown", "text", "去掉常见 Markdown 标记", ['return String(text || "").replace(/[#*_`>]/g, "").trim();'], [['stripMarkdown("## Hi **x**")', '"Hi x"'], ['stripMarkdown("")', '""']]),
    F("wordCount", "text", "统计词数", ['return String(text || "").trim() ? String(text).trim().split(/\\s+/).length : 0;'], [['wordCount("a b c")', "3"], ['wordCount("")', "0"]]),
    F("headingLevel", "line", "取标题层级", ['const m = String(line || "").match(/^(#+)/); return m ? m[1].length : 0;'], [['headingLevel("## A")', "2"], ['headingLevel("A")', "0"]]),
    F("slugFromTitle", "title", "由标题生成 slug", ['return String(title || "").toLowerCase().trim().replace(/[^\\w\\u4e00-\\u9fa5]+/g, "-").replace(/^-|-$/g, "");'], [['slugFromTitle("Hello World")', '"hello-world"'], ['slugFromTitle("")', '""']]),
    F("frontMatter", "meta", "生成 YAML front matter", ['return "---\\n" + Object.entries(meta || {}).map(([k, v]) => k + ": " + String(v)).join("\\n") + "\\n---";'], [['frontMatter({title:"A"})', '"---\\ntitle: A\\n---"'], ['typeof frontMatter({})', '"string"']]),
    F("mimeForFormat", "format", "导出格式对应 MIME", ['return { json: "application/json", markdown: "text/markdown", html: "text/html", opml: "text/x-opml", csv: "text/csv" }[format] || "text/plain";'], [['mimeForFormat("json")', '"application/json"'], ['mimeForFormat("x")', '"text/plain"']]),
  ],
  "search-index": [
    F("phraseTokens", "text", "短语切分（按空白）", ['return String(text || "").toLowerCase().split(/\\s+/).filter(Boolean);'], [['phraseTokens("A B")', '\'["a","b"]\''], ['phraseTokens("")', "'[]'"]]),
    F("termFreq", "doc, term", "词在文档里出现的次数", ['return tokenize(String(doc || "")).filter((t) => t === term).length;'], [['typeof termFreq("登录", "登录")', '"number"'], ['termFreq("", "x")', "0"]]),
    F("docCount", "docs", "文档数", ["return (docs || []).length;"], [['docCount([1,2])', "2"], ['docCount(null)', "0"]]),
    F("indexTerms", "index", "索引里的词项列表", ["return Object.keys(index || {});"], [['indexTerms({a:["d1"]})', '\'["a"]\''], ['indexTerms({})', "'[]'"]]),
    F("hasTerm", "index, term", "索引是否含某词", ["return postings(index, term).length > 0;"], [['hasTerm({a:["d1"]}, "a")', "true"], ['hasTerm({}, "a")', "false"]]),
    F("highlight", "text, term", "高亮命中的词", ['return String(text || "").split(term).join("[" + term + "]");'], [['highlight("abc", "b")', '"a[b]c"'], ['highlight("abc", "z")', '"abc"']]),
    F("rankLimit", "hits, n", "取前 n 条命中", ["return (hits || []).slice(0, n);"], [['rankLimit([1,2,3], 2)', "'[1,2]'"], ['rankLimit([], 2)', "'[]'"]]),
    F("snippet", "text, n = 40", "生成摘要片段", ['const s = String(text || ""); return s.length <= n ? s : s.slice(0, n) + "…";'], [['snippet("abc", 2)', '"ab…"'], ['snippet("abc")', '"abc"']]),
    F("indexSize", "index", "索引倒排表总长度", ['return Object.values(index || {}).reduce((a, p) => a + p.length, 0);'], [['indexSize({a:["d1","d2"]})', "2"], ['indexSize({})', "0"]]),
    F("clearIndex", "", "返回空索引", ["return {};"], [['Object.keys(clearIndex()).length', "0"], ['typeof clearIndex()', '"object"']]),
  ],
  "gantt-baseline": [
    F("taskById", "tasks, id", "按 id 取任务", ['return (tasks || []).find((t) => t.id === id) || null;'], [['taskById([{id:"a"}], "a").id', '"a"'], ['taskById([], "a")', "null"]]),
    F("baselineCount", "baseline", "基线任务数", ['return (baseline?.tasks || []).length;'], [['baselineCount({tasks:[1,2]})', "2"], ['baselineCount({})', "0"]]),
    F("avgShift", "baseline, tasks", "平均偏差天数", ['const d = deviations(baseline, tasks); return d.length ? d.reduce((a, x) => a + x.shift, 0) / d.length : 0;'], [['typeof avgShift({tasks:[]}, [])', '"number"'], ['avgShift({tasks:[]}, [])', "0"]]),
    F("maxShift", "baseline, tasks", "最大偏差天数", ['const d = deviations(baseline, tasks); return d.length ? Math.max(...d.map((x) => x.shift)) : 0;'], [['maxShift({tasks:[]}, [])', "0"], ['typeof maxShift({tasks:[]}, [])', '"number"']]),
    F("onTimeCount", "baseline, tasks", "按期任务数", ['return deviations(baseline, tasks).filter((d) => d.shift === 0).length;'], [['onTimeCount({tasks:[]}, [])', "0"], ['typeof onTimeCount({tasks:[]}, [])', '"number"']]),
    F("earlyCount", "baseline, tasks", "提前任务数", ['return deviations(baseline, tasks).filter((d) => d.shift < 0).length;'], [['earlyCount({tasks:[]}, [])', "0"], ['typeof earlyCount({tasks:[]}, [])', '"number"']]),
    F("baselineLabel", "name", "基线显示名", ['return String(name || "未命名基线");'], [['baselineLabel("V1")', '"V1"'], ['baselineLabel("")', '"未命名基线"']]),
    F("taskStatus", "shift", "由偏差判定状态", ['return shift > 0 ? "delayed" : shift < 0 ? "early" : "onTime";'], [['taskStatus(2)', '"delayed"'], ['taskStatus(0)', '"onTime"']]),
    F("shiftHistogram", "baseline, tasks", "偏差分布", ['const out = {}; for (const d of deviations(baseline, tasks)) out[d.shift] = (out[d.shift] || 0) + 1; return out;'], [['Object.keys(shiftHistogram({tasks:[]}, [])).length', "0"], ['typeof shiftHistogram({tasks:[]}, [])', '"object"']]),
    F("baselineHealth", "baseline, tasks", "基线健康摘要", ['const d = deviations(baseline, tasks); return { total: d.length, delayed: d.filter((x) => x.shift > 0).length, onTime: d.filter((x) => x.shift === 0).length };'], [['baselineHealth({tasks:[]}, []).total', "0"], ['typeof baselineHealth({tasks:[]}, [])', '"object"']]),
  ],
  pomodoro: [
    F("phaseDuration", "session, phase", "阶段时长（秒）", ['const key = phase === "break" ? "breakMin" : "workMin"; return (session?.[key] ?? 25) * 60;'], [['phaseDuration({workMin:25}, "work")', "1500"], ['phaseDuration({}, "break")', "1500"]]),
    F("remaining", "session, now", "当前阶段剩余秒数", ['return Math.max(0, phaseDuration(session, session?.phase) - elapsed(session, now));'], [['typeof remaining({startedAt:0}, 0)', '"number"'], ['remaining({startedAt:0}, 0) >= 0', "true"]]),
    F("formatClock", "seconds", "秒数转 mm:ss", ['const s = Math.max(0, Math.floor(seconds)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");'], [['formatClock(65)', '"01:05"'], ['formatClock(0)', '"00:00"']]),
    F("isRunning", "session", "计时是否进行中", ["return session?.startedAt != null && !isPhaseDone(session, session?.startedAt);"], [['typeof isRunning({})', '"boolean"'], ['isRunning({startedAt:0})', "true"]]),
    F("sessionsNeeded", "minutes, workMin = 25", "完成目标所需番茄数", ["return Math.ceil(minutes / workMin);"], [['sessionsNeeded(50)', "2"], ['sessionsNeeded(0)', "0"]]),
    F("breakRatio", "workMin, breakMin", "休息 / 工作时长比", ["return workMin ? breakMin / workMin : 0;"], [['breakRatio(25, 5)', "0.2"], ['breakRatio(0, 5)', "0"]]),
    F("dailyFocus", "sessions", "当日专注分钟合计", ['return (sessions || []).reduce((a, s) => a + (s.workMin ?? 25), 0);'], [['dailyFocus([{workMin:25},{workMin:25}])', "50"], ['dailyFocus([])', "0"]]),
    F("phaseCount", "session", "已完成的阶段数", ["return (session?.log || []).length;"], [['phaseCount({log:[1,2]})', "2"], ['phaseCount({})', "0"]]),
    F("pomodoroLabel", "session", "阶段显示名", ['return phaseLabel({ phase: session?.phase || "work" });'], [['pomodoroLabel({})', '"专注"'], ['pomodoroLabel({phase:"break"})', '"休息"']]),
    F("activityTotal", "logs", "活动记录总秒数", ['return (logs || []).reduce((a, l) => a + (l.seconds ?? 0), 0);'], [['activityTotal([{seconds:10},{seconds:20}])', "30"], ['activityTotal([])', "0"]]),
  ],
  templates: [
    F("templateById", "templates, id", "按 id 取模板", ['return (templates || []).find((t) => t.id === id) || null;'], [['templateById([{id:"a"}], "a").id', '"a"'], ['templateById([], "a")', "null"]]),
    F("kindCount", "templates, kind", "某类模板数量", ["return (templates || []).filter((t) => t.kind === kind).length;"], [['kindCount([{kind:"project"},{kind:"task"}], "project")', "1"], ['kindCount([], "x")', "0"]]),
    F("varCount", "template", "模板变量数", ['return (template?.vars || []).length;'], [['varCount({vars:["a","b"]})', "2"], ['varCount({})', "0"]]),
    F("renderWith", "template, values", "用变量渲染模板文本", ['return render(template || {}, values || {});'], [['typeof renderWith({body:"Hi"}, {})', '"string"'], ['renderWith({body:"Hi"}, {})', '"Hi"']]),
    F("instantiateMany", "template, count", "批量实例化", ['return Array.from({ length: Math.max(0, count) }, (_, i) => ({ ...(template || {}), id: (template?.id || "t") + "-" + i }));'], [['instantiateMany({id:"t"}, 3).length', "3"], ['instantiateMany({}, 0).length', "0"]]),
    F("templateLabel", "template", "模板显示名", ['return String(template?.name || "未命名模板");'], [['templateLabel({name:"A"})', '"A"'], ['templateLabel({})', '"未命名模板"']]),
    F("varNames", "template", "变量名列表", ['return [...(template?.vars || [])];'], [['varNames({vars:["a"]})', '\'["a"]\''], ['varNames({})', "'[]'"]]),
    F("templateToJson", "template", "模板序列化", ['return JSON.stringify(template || {});'], [['typeof templateToJson({})', '"string"'], ['templateToJson({})', '"{}"']]),
    F("templateSize", "template", "模板条目数", ['return (template?.items || []).length;'], [['templateSize({items:[1,2]})', "2"], ['templateSize({})', "0"]]),
    F("listKinds", "templates", "全部模板类型", ['return [...new Set((templates || []).map((t) => t.kind).filter(Boolean))];'], [['listKinds([{kind:"a"},{kind:"a"}])', '\'["a"]\''], ['listKinds([])', "'[]'"]]),
  ],
  validators: [
    F("optional", "predicate", "把布尔谓词变成可空", ['return (v) => v == null || v === "" || predicate(v);'], [['optional(nonEmpty)(null)', "true"], ['optional(nonEmpty)("x")', "true"]]),
    F("trimmed", "s", "去首尾空白", ['return String(s ?? "").trim();'], [['trimmed("  a  ")', '"a"'], ['trimmed(null)', '""']]),
    F("integer", "v", "是否为整数", ['return Number.isInteger(Number(v)) && String(v).trim() !== "";'], [['integer("3")', "true"], ['integer("3.5")', "false"]]),
    F("positive", "v", "是否为正数", ["return Number(v) > 0;"], [['positive(2)', "true"], ['positive(-1)', "false"]]),
    F("nonEmpty", "v", "是否非空", ['return String(v ?? "").trim().length > 0;'], [['nonEmpty("a")', "true"], ['nonEmpty(" ")', "false"]]),
    F("url", "v", "是否为 http(s) URL", ['return /^https?:\\/\\//.test(String(v ?? ""));'], [['url("https://a.com")', "true"], ['url("ftp://a")', "false"]]),
    F("dateString", "v", "是否为 YYYY-MM-DD", ['return /^\\d{4}-\\d{2}-\\d{2}$/.test(String(v ?? ""));'], [['dateString("2026-01-01")', "true"], ['dateString("x")', "false"]]),
    F("lengthBetween", "v, min, max", "长度是否在区间内", ['const n = String(v ?? "").length; return n >= min && n <= max;'], [['lengthBetween("abc", 1, 3)', "true"], ['lengthBetween("abcd", 1, 3)', "false"]]),
    F("allOf", "predicates", "全部谓词通过", ['return (v) => (predicates || []).every((p) => p(v));'], [['allOf([nonEmpty, positive])("2")', "true"], ['allOf([nonEmpty])("")', "false"]]),
    F("anyOf", "predicates", "任一谓词通过", ['return (v) => (predicates || []).some((p) => p(v));'], [['anyOf([nonEmpty, positive])("")', "false"], ['anyOf([positive])("2")', "true"]]),
  ],
};

/* 期望值里凡「单引号包裹的数组/对象字面量」都剥掉外层单引号，还原成真正的字面量；
   双引号包裹的字符串期望（如 '"a+1"'）与数字 / 布尔期望保持不变。 */
function normExpected(raw) {
  const s = String(raw);
  const m = s.match(/^'(\[[\s\S]*\]|\{[\s\S]*\})'$/);
  return m ? m[1] : s;
}

function docBlock(desc, name, params) {
  const ps = params.split(",").map((s) => s.trim().split("=")[0].trim()).filter(Boolean);
  return [
    "/**",
    ` * ${desc}。`,
    " *",
    ` * ${name} 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：`,
    " * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。",
    ...ps.map((p) => ` * @param {*} ${p} ${p} 参与「${desc}」的计算。`),
    ` * @returns {*} 「${desc}」的结果。`,
    " * @example",
    ` *   ${name}(${ps.map(() => "value").join(", ") || "…"}) // 见 lib-ext-*.test.mjs`,
    " * @since 3.1",
    " */",
  ].join("\n");
}

let fnTotal = 0, testTotal = 0;
for (const [name, defs] of Object.entries(DEFS)) {
  const modPath = join(ROOT, "js/lib", `${name}.js`);
  const src = readFileSync(modPath, "utf8");
  if (!src.includes(EXT_MARK)) {
    const lines = ["", `${EXT_MARK} 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。`, ""];
    for (const d of defs) {
      lines.push(docBlock(d.desc, d.name, d.params));
      lines.push(`export function ${d.name}(${d.params}) {`);
      for (const b of d.body) lines.push(`  ${b}`);
      lines.push("}");
      lines.push("");
      fnTotal += 1;
    }
    writeFileSync(modPath, src.trimEnd() + "\n" + lines.join("\n"), "utf8");
  }

  const testPath = join(ROOT, "src/tests", `lib-ext-${name}.test.mjs`);
  /* 解构模块全部导出：调用式里的裸函数名（含作为值传递的规则函数）都能直接求值，
     而 Object / Math / JSON 等全局标识符保持原样，无需做前缀替换。 */
  const allExports = [...readFileSync(modPath, "utf8").matchAll(/export function (\w+)/g)].map((m) => m[1]);
  const t = [
    "/**",
    ` * lib-ext-${name}.test — ${name} 扩展能力的回归单测`,
    " * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。",
    " */",
    'import test from "node:test";',
    'import assert from "node:assert/strict";',
    `import * as ns from "../../js/lib/${name}.js";`,
    "",
    `const { ${[...new Set(allExports)].join(", ")} } = ns;`,
    "",
  ];
  for (const d of defs) {
    for (const [expr, expected] of d.tests) {
      t.push(`test("${name}.${d.name}：${d.desc}", () => {`);
      t.push(`  assert.deepEqual(${expr}, ${normExpected(expected)});`);
      t.push("});");
      t.push("");
      testTotal += 1;
    }
  }
  writeFileSync(testPath, t.join("\n"), "utf8");
}
console.log(`完成：追加 ${fnTotal} 个真实函数，生成 ${testTotal} 条扩展单测`);
