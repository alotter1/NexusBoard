/**
 * draft — 把「识别到的文档结构」变成「可编辑的计划草稿」
 *
 * 这一层是纯函数：输入是 normalize 过的文档模型，输出是阶段 + 任务。
 * 不做 DOM、不读 state，所有猜测都能在单测里逐条钉住。
 *
 * 设计取向：宁可少猜，也不要生成一堆看不懂的任务。
 * 因此「段落变任务」有严格条件（编号 / 动作动词 / TODO 标记），
 * 普通叙述段落只作为阶段说明保留一行摘要。
 */

export const PHASE_DEFAULT = "默认阶段";
export const MAX_TASKS = 200;
const MAX_PER_PHASE = 60;

const BULLET_RE = /^[\s\-*•·—–>＞·]+/;
const NUMBER_RE = /^(?:\d+[.、)）]|[（(]\d+[)）]|[①-⑩]|[一二三四五六七八九十]+[、.])\s*/;
const VERB_RE = /^(完成|实现|设计|编写|开发|测试|评审|联调|部署|准备|整理|收集|确认|调研|输出|搭建|接入|优化|修复|迁移|培训|验收|上线|归档|绘制|梳理|跟进|推进|组织|制定|评估|排查|重构|补充|校对|发布|交付|采购|编写)/;
const HEADER_NOISE = /^(合计|小计|总计|备注|说明|序号|编号|total|sum)$/i;

const COLUMN_ROLES = [
  { role: "title", re: /(任务|事项|工作内容|工作项|需求|功能|名称|标题|产出|交付物|task|item|feature|deliverable)/i },
  { role: "assignee", re: /(负责人|责任人|执行人|经办人|owner|assignee|负责)/i },
  { role: "estimate", re: /(工时|预估|估算|工期|工作量|人日|人天|estimate|effort|hours|days)/i },
  { role: "due", re: /(截止|完成时间|计划完成|deadline|due|end\s*date)/i },
  { role: "priority", re: /(优先级|重要程度|priority)/i },
  { role: "phase", re: /(阶段|模块|分组|分类|迭代|sprint|phase|epic)/i },
  { role: "status", re: /(状态|进度|status|progress)/i },
  { role: "detail", re: /(说明|描述|备注|验收|detail|note|desc)/i },
];

/** 去掉项目符号、编号、序号，得到干净的任务标题 */
export function cleanTitle(text) {
  let s = String(text || "").replace(/\s+/g, " ").trim();
  s = s.replace(BULLET_RE, "").replace(NUMBER_RE, "");
  s = s.replace(/^(?:TODO|待办|任务|事项)\s*[:：]\s*/i, "");
  s = s.replace(/\s*[；;，,]\s*$/, "");
  s = s.replace(/[。.]$/, "");
  return s.trim();
}

/** 一行文本是否像「一件可执行的事」 */
export function isTaskLike(text) {
  const s = cleanTitle(text);
  if (s.length < 2 || s.length > 60) return false;
  if (/[：:]$/.test(s)) return false; // 以冒号结尾通常是引导语
  if (HEADER_NOISE.test(s)) return false;
  if (!/[\u4e00-\u9fffA-Za-z]/.test(s)) return false;
  if (/^(年|月|日|第[一二三四五六七八九十\d]+[章节页])/.test(s)) return false;
  return true;
}

/**
 * 估时：统一换算成小时（与任务弹窗的「预估工时 (h)」一致）。
 * 支持 3d / 3天 / 2人日 / 4h / 90分钟 / 1.5 天。
 */
export function guessEstimate(text) {
  const s = String(text || "");
  const m = /(\d+(?:\.\d+)?)\s*(人日|人天|天|日|days?|d\b|小时|个?h(?:ours?)?|分钟|min)/i.exec(s);
  if (!m) return { hours: null, matched: "" };
  const value = Number(m[1]);
  if (!Number.isFinite(value)) return { hours: null, matched: "" };
  const unit = m[2].toLowerCase();
  let hours = value;
  if (/^(人日|人天|天|日|days?|d)$/.test(unit)) hours = value * 8;
  else if (/^(分钟|min)$/.test(unit)) hours = value / 60;
  hours = Math.round(hours * 2) / 2;
  if (hours <= 0 || hours > 400) return { hours: null, matched: "" };
  return { hours, matched: m[0] };
}

/** 优先级：只认明确措辞，默认交给中优先 */
export function guessPriority(text) {
  const s = String(text || "");
  if (/(紧急|最高优先|P0|blocker|阻塞)/i.test(s)) return { priority: "urgent", matched: /(紧急|最高优先|P0|blocker|阻塞)/i.exec(s)[0] };
  if (/(高优先|重要|P1|critical)/i.test(s)) return { priority: "high", matched: /(高优先|重要|P1|critical)/i.exec(s)[0] };
  if (/(低优先|可选|nice\s*to\s*have|P3)/i.test(s)) return { priority: "low", matched: /(低优先|可选|nice\s*to\s*have|P3)/i.exec(s)[0] };
  return { priority: "medium", matched: "" };
}

/** 负责人：@张三、负责人：张三、由张三负责 */
export function guessAssignee(text) {
  const s = String(text || "");
  const patterns = [
    /@([\u4e00-\u9fffA-Za-z][\u4e00-\u9fffA-Za-z0-9_]{0,11})/,
    /(?:负责人|责任人|执行人|owner)\s*[:：]\s*([\u4e00-\u9fffA-Za-z][\u4e00-\u9fffA-Za-z0-9_]{0,11})/i,
    /由\s*([\u4e00-\u9fff]{2,4})\s*(?:负责|跟进|牵头)/,
  ];
  for (const re of patterns) {
    const m = re.exec(s);
    if (m) return { assignee: m[1], matched: m[0] };
  }
  return { assignee: "", matched: "" };
}

const WEEKDAY = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 0, 天: 0 };

function iso(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Excel 序列日期 → ISO；只接受 1954~2119 的合理区间 */
function serialToIso(n) {
  if (!Number.isFinite(n) || n < 20000 || n > 80000) return "";
  return new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 86400000).toISOString().slice(0, 10);
}

/**
 * 截止日期：只认明确日期，不猜「尽快」。
 * 支持 2026-12-20 / 2026/12/20 / 12月20日 / 12.20 / 本周五 / 下周一 / 月底。
 */
export function guessDue(text, now = new Date()) {
  const s = String(text || "");
  const full = /(20\d{2})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?/.exec(s);
  if (full) {
    const d = new Date(Number(full[1]), Number(full[2]) - 1, Number(full[3]));
    if (!Number.isNaN(d.getTime())) return { due: iso(d), matched: full[0] };
  }
  const md = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(s);
  if (md) {
    const d = new Date(now.getFullYear(), Number(md[1]) - 1, Number(md[2]));
    if (d.getMonth() === Number(md[1]) - 1) return { due: iso(d), matched: md[0] };
  }
  const week = /(本|下|这)\s*(?:周|星期)\s*([一二三四五六日天])/.exec(s);
  if (week) {
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = WEEKDAY[week[2]];
    const current = base.getDay();
    let delta = (target - current + 7) % 7;
    if (week[1] !== "本" && week[1] !== "这") delta += 7;
    base.setDate(base.getDate() + delta);
    return { due: iso(base), matched: week[0] };
  }
  if (/月底/.test(s)) {
    const d = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { due: iso(d), matched: "月底" };
  }
  return { due: "", matched: "" };
}

/** 用户手写的日期统一成 ISO：2026-12-20 / 2026/12/20 / 2026.12.20 均可，非法日期返回空串 */
export function toIsoDate(value) {
  const m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(String(value || "").trim());
  if (!m) return "";
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  return `${m[1]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** 一次性剥掉标题里已经用作元数据的片段（负责人 / 工时 / 日期 / 优先级） */
export function stripMeta(title, matches) {
  let s = title;
  for (const frag of matches) {
    if (frag) s = s.replace(frag, " ");
  }
  s = s.replace(/[（(]\s*[)）]/g, " ");
  s = s.replace(/\s*[-—–|·,，;；]\s*$/, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  return s;
}

function makeTask(raw, phase, source) {
  const base = cleanTitle(raw);
  if (!base) return null;
  const est = guessEstimate(base);
  const pri = guessPriority(base);
  const who = guessAssignee(base);
  const due = guessDue(base);
  const title = stripMeta(base, [est.matched, pri.matched, who.matched, due.matched]);
  if (!isTaskLike(title)) return null;
  return {
    title,
    detail: "",
    assignee: who.assignee,
    estimate: est.hours,
    priority: pri.priority,
    due: due.due,
    phase,
    tags: [],
    source: source || "",
  };
}

/** 表头 → 角色索引；一个角色只取第一列 */
export function mapHeader(cells) {
  const map = {};
  (cells || []).forEach((cell, idx) => {
    const text = String(cell || "").replace(/\s/g, "");
    if (!text) return;
    for (const { role, re } of COLUMN_ROLES) {
      if (map[role] === undefined && re.test(text)) {
        map[role] = idx;
        return;
      }
    }
  });
  return map;
}

function looksLikeHeader(cells) {
  const map = mapHeader(cells);
  return map.title !== undefined && Object.keys(map).length >= 2;
}

/** 表格 → 任务；无法定位标题列时退化为「第一列即标题」 */
export function tableToTasks(rows, phaseName, idx) {
  const tasks = [];
  const warnings = [];
  if (!rows || !rows.length) return { tasks, warnings };
  let header = null;
  let body = rows;
  if (looksLikeHeader(rows[0])) {
    header = mapHeader(rows[0]);
    body = rows.slice(1);
  }
  const titleCol = header ? header.title : 0;
  if (!header) warnings.push(`表格 ${idx + 1} 未识别到表头，按「第一列是任务名」处理`);
  else if (header.assignee === undefined) warnings.push(`表格 ${idx + 1} 没有负责人列，负责人留空待填`);
  let skippedDone = 0;
  for (const row of body) {
    const raw = String(row[titleCol] ?? "").trim();
    if (!raw || HEADER_NOISE.test(raw)) continue;
    if (header && header.status !== undefined && /完成|done|已上线|closed/i.test(String(row[header.status] || ""))) {
      skippedDone += 1;
      continue;
    }
    const estText = header && header.estimate !== undefined ? String(row[header.estimate] || "") : "";
    const dueText = header && header.due !== undefined ? String(row[header.due] || "") : "";
    const whoText = header && header.assignee !== undefined ? String(row[header.assignee] || "") : "";
    const priText = header && header.priority !== undefined ? String(row[header.priority] || "") : "";
    const detailText = header && header.detail !== undefined ? String(row[header.detail] || "") : "";
    const phaseText = header && header.phase !== undefined ? String(row[header.phase] || "").trim() : "";

    let est = guessEstimate(estText);
    // 「工时」列里常常只写数字，此时单位由表头确定，按小时算
    if (est.hours === null && /^\d+(?:\.\d+)?$/.test(estText)) {
      const n = Number(estText);
      if (n > 0 && n <= 400) est = { hours: n, matched: "" };
    }
    if (est.hours === null) est = guessEstimate(raw);
    const pri = guessPriority(priText || raw);
    let due = guessDue(dueText);
    if (!due.due) due = guessDue(raw);
    // Excel 里日期常常是「序列数字 + 日期格式」，没有样式表时只能靠数值区间兜底
    if (!due.due && /^\d{5}(?:\.\d+)?$/.test(dueText)) {
      const serial = serialToIso(Number(dueText));
      if (serial) due = { due: serial, matched: "" };
    }
    const who = whoText ? { assignee: whoText.trim().slice(0, 12), matched: "" } : guessAssignee(raw);
    const title = stripMeta(cleanTitle(raw), [who.matched || "", est.matched || "", due.matched || ""]);
    if (!isTaskLike(title)) continue;
    tasks.push({
      title,
      detail: detailText.slice(0, 200),
      assignee: who.assignee || "",
      estimate: est.hours ?? null,
      priority: pri.priority,
      due: due.due,
      phase: phaseText && phaseText !== phaseName ? `${phaseName} / ${phaseText}` : phaseName,
      tags: [],
      source: `表格 ${idx + 1}`,
    });
  }
  if (skippedDone) warnings.push(`表格 ${idx + 1} 跳过 ${skippedDone} 行已完成事项`);
  return { tasks, warnings };
}

function newPhase(name) {
  return { name: name || PHASE_DEFAULT, tasks: [], note: "" };
}

function pushTask(phases, task) {
  if (!task) return false;
  const host = phases[phases.length - 1];
  if (!host || host.tasks.length >= MAX_PER_PHASE) return false;
  host.tasks.push(task);
  return true;
}

function docxDraft(doc, warnings) {
  const phases = [];
  const blocks = doc.blocks || [];
  let current = null;
  let title = doc.title || "";

  // 标题是「分组」还是「一件事」，看它后面有没有列表/表格跟着：
  // 跟着内容的多半是章节名（开阶段），孤零零的多半是事项（当任务）。
  const hasChildren = (idx, level) => {
    for (let j = idx + 1; j < blocks.length; j += 1) {
      const b = blocks[j];
      if (b.type === "heading" && b.level <= level) return false;
      if (b.type === "list" || b.type === "table") return true;
    }
    return false;
  };

  blocks.forEach((block, i) => {
    if (block.type === "heading") {
      const text = cleanTitle(block.text);
      if (!text) return;
      if (block.level === 0) {
        if (!title) title = text;
        return;
      }
      if (block.level === 1 || hasChildren(i, block.level)) {
        current = newPhase(text);
        phases.push(current);
        return;
      }
      if (!current) {
        current = newPhase(PHASE_DEFAULT);
        phases.push(current);
      }
      pushTask(phases, makeTask(text, current.name, "标题"));
      return;
    }
    if (block.type === "list") {
      if (!current) {
        current = newPhase(PHASE_DEFAULT);
        phases.push(current);
      }
      const task = makeTask(block.text, current.name, "列表");
      if (task) pushTask(phases, task);
      else if (block.text.length > 4 && current.tasks.length === 0 && !current.note) {
        current.note = block.text.slice(0, 60);
      }
      return;
    }
    if (block.type === "para") {
      const text = String(block.text || "").trim();
      if (!text) return;
      if (!current) {
        current = newPhase(PHASE_DEFAULT);
        phases.push(current);
      }
      const numbered = NUMBER_RE.test(text) || /TODO|待办/i.test(text);
      const verbed = VERB_RE.test(cleanTitle(text)) && text.length <= 50;
      if (numbered || verbed) {
        const task = makeTask(text, current.name, "段落");
        if (task) pushTask(phases, task);
      } else if (!current.note && text.length <= 80) {
        current.note = text.slice(0, 80);
      }
      return;
    }
    if (block.type === "table") {
      if (!current) {
        current = newPhase(PHASE_DEFAULT);
        phases.push(current);
      }
      const { tasks, warnings: w } = tableToTasks(block.rows, current.name, i);
      warnings.push(...w);
      tasks.slice(0, MAX_PER_PHASE - current.tasks.length).forEach((t) => current.tasks.push(t));
    }
  });
  return { phases, title };
}

function xlsxDraft(doc, warnings) {
  const phases = [];
  const sheets = doc.sheets || [];
  sheets.forEach((sheet, i) => {
    const { tasks, warnings: w } = tableToTasks(sheet.rows, sheet.name || `工作表 ${i + 1}`, i);
    warnings.push(...w);
    if (!tasks.length) return;
    phases.push({ name: sheet.name || `工作表 ${i + 1}`, tasks, note: "" });
  });
  // 单表且任务全部归在同一阶段时，把阶段名换成更中性的说法，避免「Sheet1」出现在看板上
  if (phases.length === 1 && /^(sheet|工作表)\s*\d*$/i.test(phases[0].name)) phases[0].name = PHASE_DEFAULT;
  return { phases, title: doc.title || (sheets[0]?.name ?? "") };
}

function pptxDraft(doc, warnings) {
  const phases = [];
  const overall = newPhase("整体安排");
  (doc.slides || []).forEach((slide, i) => {
    const name = cleanTitle(slide.title) || `第 ${i + 1} 页`;
    const tasks = [];
    for (const line of slide.lines || []) {
      const task = makeTask(line, name, `第 ${i + 1} 页`);
      if (task) tasks.push(task);
    }
    if (tasks.length) phases.push({ name, tasks: tasks.slice(0, MAX_PER_PHASE), note: "" });
    else if (slide.title) {
      const t = makeTask(slide.title, "整体安排", `第 ${i + 1} 页`);
      if (t) overall.tasks.push(t);
    }
  });
  if (overall.tasks.length) phases.push(overall);
  return { phases, title: doc.title || "" };
}

function textDraft(doc, warnings) {
  const lines = String(doc.text || "").split(/\r?\n/);
  const phases = [];
  let current = newPhase(PHASE_DEFAULT);
  phases.push(current);
  let headings = 0;
  for (const line of lines) {
    const raw = line.trim();
    if (!raw) continue;
    const md = /^(#{1,4})\s+(.*)$/.exec(raw);
    if (md) {
      headings += 1;
      const name = cleanTitle(md[2]);
      if (!name) continue;
      if (md[1].length <= 2) {
        current = newPhase(name);
        phases.push(current);
      } else {
        pushTask(phases, makeTask(name, current.name, "标题"));
      }
      continue;
    }
    if (/^[-*•]\s+/.test(raw) || NUMBER_RE.test(raw) || VERB_RE.test(cleanTitle(raw))) {
      pushTask(phases, makeTask(raw, current.name, "文本"));
    } else if (!current.note && raw.length <= 80) {
      current.note = raw;
    }
  }
  if (headings && phases[0].tasks.length === 0 && phases[0].name === PHASE_DEFAULT) phases.shift();
  return { phases, title: doc.title || "" };
}

function oneNoteDraft(doc, warnings) {
  const phases = [];
  const host = newPhase(doc.title || "OneNote 笔记");
  phases.push(host);
  for (const line of doc.lines || []) {
    const task = makeTask(line, host.name, "明文片段");
    if (task) host.tasks.push(task);
  }
  warnings.push(doc.warning || "OneNote 为二进制格式，识别结果为尽力提取，请核对后再建立计划");
  return { phases, title: doc.title || "OneNote 笔记" };
}

/** 去重、封顶、算置信度 */
function finalize(rawPhases, warnings) {
  const seen = new Set();
  let duplicates = 0;
  let truncated = 0;
  const phases = [];
  for (const phase of rawPhases) {
    const kept = [];
    for (const task of phase.tasks) {
      const key = task.title.replace(/\s/g, "").toLowerCase();
      if (!key) continue;
      if (seen.has(key)) {
        duplicates += 1;
        continue;
      }
      if (seen.size >= MAX_TASKS) {
        truncated += 1;
        continue;
      }
      seen.add(key);
      kept.push(task);
    }
    if (kept.length) phases.push({ ...phase, tasks: kept });
  }
  if (!phases.length) return { phases: [], total: 0, warnings, duplicates, truncated };
  if (duplicates) warnings.push(`已合并 ${duplicates} 条重复任务`);
  if (truncated) warnings.push(`任务超过 ${MAX_TASKS} 条，已截断 ${truncated} 条`);
  return { phases, total: seen.size, warnings, duplicates, truncated };
}

/**
 * 主入口。
 * doc: { kind, name, title, blocks?, sheets?, slides?, text?, lines?, warning? }
 * 返回计划草稿；界面层只负责渲染与让用户改。
 */
export function buildDraft(doc) {
  const warnings = [];
  let result;
  if (doc.kind === "docx") result = docxDraft(doc, warnings);
  else if (doc.kind === "xlsx") result = xlsxDraft(doc, warnings);
  else if (doc.kind === "pptx") result = pptxDraft(doc, warnings);
  else if (doc.kind === "onenote") result = oneNoteDraft(doc, warnings);
  else result = textDraft(doc, warnings);

  const fin = finalize(result.phases, warnings);
  const phases = fin.phases;
  const total = phases.reduce((n, p) => n + p.tasks.length, 0);

  if (!total) warnings.push("没有识别到可执行事项，可在下一步手动添加，或换一份结构更清晰的文件");
  else if (phases.length === 1) warnings.push("只识别到一个阶段，建议在下一步按模块拆分");

  const structured =
    (doc.kind === "docx" && (doc.blocks || []).some((b) => b.type === "heading")) ||
    (doc.kind === "xlsx" && total >= 3) ||
    (doc.kind === "pptx" && (doc.slides || []).length >= 3) ||
    (doc.kind === "text" && /\n#{1,4}\s/.test(String(doc.text || "")));

  let confidence = "low";
  if (doc.kind === "onenote") confidence = "low";
  else if (structured && total >= 3) confidence = "high";
  else if (total >= 3) confidence = "medium";

  const mapped = { assignee: 0, estimate: 0, due: 0, priority: 0 };
  phases.forEach((p) => p.tasks.forEach((t) => {
    if (t.assignee) mapped.assignee += 1;
    if (t.estimate) mapped.estimate += 1;
    if (t.due) mapped.due += 1;
    if (t.priority !== "medium") mapped.priority += 1;
  }));

  return {
    title: (result.title || doc.title || doc.name || "未命名计划").slice(0, 60),
    kind: doc.kind,
    fileName: doc.name || "",
    confidence,
    warnings: [...new Set(warnings)],
    phases,
    stats: {
      phases: phases.length,
      tasks: total,
      duplicates: fin.duplicates || 0,
      mapped,
    },
  };
}

export function draftCounts(draft) {
  const tasks = (draft?.phases || []).reduce((n, p) => n + p.tasks.length, 0);
  return { phases: (draft?.phases || []).length, tasks };
}
