/**
 * 导入与识别层的单元测试
 *
 * 覆盖：ZIP 读取（直存 / deflate）、类型识别（含 OLE 与 OneNote 签名）、
 * docx / xlsx / pptx 解析、OneNote 明文扫描、草稿启发式（估时/负责人/截止/去重/表头映射）。
 * 夹具在测试内动态生成，不依赖外部二进制文件，也不把 Office 文档提交进仓库。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";

import { readZip, readEntry, readText } from "../../js/lib/import/zip.js";
import { detectKind, extOf } from "../../js/lib/import/detect.js";
import { parseDocxXml, docxTitle, decodeXml } from "../../js/lib/import/docx.js";
import { parseSheetXml, parseSharedStrings, parseWorkbook, colIndex, excelSerialToDate } from "../../js/lib/import/xlsx.js";
import { parseSlideXml, slideIndex } from "../../js/lib/import/pptx.js";
import { extractOneNote, looksLikeText } from "../../js/lib/import/onenote.js";
import {
  buildDraft, cleanTitle, isTaskLike, guessEstimate,
  guessDue, guessAssignee, guessPriority, mapHeader, tableToTasks, toIsoDate,
} from "../../js/lib/import/draft.js";
import { parseDocument, mergeDrafts, ACCEPT } from "../../js/lib/import/index.js";

/* ---------- 极简 ZIP 打包器（仅测试用） ---------- */
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0 ^ -1;
  for (const byte of buf) c = (c >>> 8) ^ CRC_TABLE[(c ^ byte) & 0xff];
  return (c ^ -1) >>> 0;
}

function makeZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, "utf8");
    const method = entry.deflate ? 8 : 0;
    const body = entry.deflate ? deflateRawSync(raw) : raw;
    const crc = crc32(raw);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, body);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(0, 38); // 外部属性
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);

    offset += local.length + nameBuf.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}

const DOCX_XML = `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>
<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>官网改版实施计划</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>阶段一 需求分析</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>整理需求清单 3天 @张三</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>用户访谈 5人</w:t></w:r></w:p>
<w:p><w:r><w:t>本阶段由产品组牵头，输出需求规格说明书，供后续设计与开发使用。</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>阶段二 设计</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>首页视觉稿</w:t></w:r></w:p>
<w:tbl><w:tr><w:tc><w:p><w:r><w:t>任务</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>负责人</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>工时</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>截止</w:t></w:r></w:p></w:tc></w:tr>
<w:tr><w:tc><w:p><w:r><w:t>输出两版首页方案</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>阿花</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>12</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>2026-12-20</w:t></w:r></w:p></w:tc></w:tr>
<w:tr><w:tc><w:p><w:r><w:t>图标规范整理</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>阿花</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>4</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t></w:t></w:r></w:p></w:tc></w:tr>
</w:tbl>
</w:body></w:document>`;

const SHARED_STRINGS = `<?xml version="1.0" encoding="UTF-8"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<si><t>任务</t></si><si><t>负责人</t></si><si><t>工时</t></si><si><t>截止</t></si>
<si><t>登录页改版</t></si><si><r><t>李</t></r><r><t>雷</t></r></si>
<si><t>接口联调</t></si><si><t>状态</t></si><si><t>已完成</t></si>
</sst>`;

const SHEET_XML = `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>
<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c><c r="D1" t="s"><v>3</v></c><c r="E1" t="s"><v>7</v></c></row>
<row r="2"><c r="A2" t="s"><v>4</v></c><c r="B2" t="s"><v>5</v></c><c r="C2"><v>8</v></c><c r="D2"><v>46000</v></c><c r="E2" t="s"><v>6</v></c></row>
<row r="3"><c r="A3" t="s"><v>6</v></c><c r="C3"><v>6</v></c><c r="E3" t="s"><v>8</v></c></row>
</sheetData></worksheet>`;

const SLIDE_1 = `<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree>
<p:sp><p:txBody><a:p><a:r><a:t>上线准备</a:t></a:r></a:p></p:txBody></p:sp>
<p:sp><p:nvSpPr><p:nvPr><p:ph type="body"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>灰度发布 2天</a:t></a:r></a:p><a:p><a:r><a:t>回滚预案演练</a:t></a:r></a:p></p:txBody></p:sp>
</p:spTree></p:cSld></p:sld>`;

const SLIDE_2 = `<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree>
<p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>上线与复盘</a:t></a:r></a:p></p:txBody></p:sp>
<p:sp><p:txBody><a:p><a:r><a:t>正式发布</a:t></a:r></a:p><a:p><a:r><a:t>数据复盘会 1天 负责人：王五</a:t></a:r></a:p></p:txBody></p:sp>
</p:spTree></p:cSld></p:sld>`;

function makeDocxBuffer() {
  return makeZip([
    { name: "[Content_Types].xml", data: "<Types/>" },
    { name: "word/document.xml", data: DOCX_XML, deflate: true },
    { name: "docProps/core.xml", data: "<cp:coreProperties><dc:title>官网改版</dc:title></cp:coreProperties>" },
  ]);
}

function makeXlsxBuffer() {
  return makeZip([
    { name: "xl/workbook.xml", data: `<workbook><sheets><sheet name="迭代计划" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", data: `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>` },
    { name: "xl/sharedStrings.xml", data: SHARED_STRINGS },
    { name: "xl/worksheets/sheet1.xml", data: SHEET_XML, deflate: true },
  ]);
}

function makePptxBuffer() {
  return makeZip([
    { name: "ppt/presentation.xml", data: "<presentation/>" },
    { name: "ppt/slides/slide1.xml", data: SLIDE_1, deflate: true },
    { name: "ppt/slides/slide2.xml", data: SLIDE_2 },
  ]);
}

/* ---------- ZIP ---------- */
test("ZIP：直存条目可读，deflate 条目走浏览器解压", async () => {
  const zip = makeZip([
    { name: "a.txt", data: "hello" },
    { name: "b.txt", data: "压缩内容 compressed", deflate: true },
  ]);
  const parsed = readZip(zip);
  assert.equal(parsed.names.length, 2);
  assert.equal(new TextDecoder().decode(await readEntry(parsed, "a.txt")), "hello");
  assert.equal(await readText(parsed, "b.txt"), "压缩内容 compressed");
  assert.equal(await readText(parsed, "missing.txt"), null);
});

test("ZIP：非 ZIP 输入给出可读错误", () => {
  assert.throws(() => readZip(new Uint8Array([1, 2, 3, 4, 5])), /文件太小/);
  assert.throws(() => readZip(new Uint8Array(64)), /找不到 ZIP 目录区/);
});

/* ---------- 类型识别 ---------- */
test("类型识别：三种 OOXML 容器按内部条目区分", () => {
  assert.equal(detectKind("plan.docx", makeDocxBuffer()).kind, "docx");
  assert.equal(detectKind("plan.xlsx", makeXlsxBuffer()).kind, "xlsx");
  assert.equal(detectKind("plan.pptx", makePptxBuffer()).kind, "pptx");
  assert.equal(detectKind("renamed.xls", makeXlsxBuffer()).kind, "xlsx");
});

test("类型识别：OneNote 签名、旧版 OLE、纯文本与未知 ZIP", () => {
  const one = new Uint8Array(64);
  [0xe4, 0x52, 0x5c, 0x7b, 0x8c, 0xd8, 0xa7, 0x4d].forEach((b, i) => { one[i] = b; });
  assert.equal(detectKind("笔记.one", one).kind, "onenote");
  assert.equal(detectKind("笔记.one", one).confidence, "low");

  const ole = new Uint8Array(512);
  [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].forEach((b, i) => { ole[i] = b; });
  assert.equal(detectKind("旧文档.doc", ole).kind, "doc");
  assert.equal(detectKind("旧文档.doc", ole).parseable, false);

  assert.equal(detectKind("notes.md", new TextEncoder().encode("# 计划\n- 一条")).kind, "text");
  assert.equal(detectKind("archive.zip", makeZip([{ name: "x.txt", data: "x" }])).parseable, false);
  assert.equal(extOf("A.B.docx"), "docx");
});

/* ---------- docx ---------- */
test("docx：标题、列表、表格按文档顺序解析", () => {
  const { blocks, stats } = parseDocxXml(DOCX_XML);
  assert.equal(blocks[0].type, "heading");
  assert.equal(blocks[0].text, "官网改版实施计划");
  assert.equal(blocks.filter((b) => b.type === "list").length, 2);
  assert.equal(stats.tables, 1);
  const table = blocks.find((b) => b.type === "table");
  assert.equal(table.rows.length, 3);
  assert.equal(table.rows[1][0], "输出两版首页方案");
  assert.equal(docxTitle(blocks, "兜底"), "官网改版实施计划");
  assert.equal(decodeXml("A&amp;B&lt;C&gt;"), "A&B<C>");
});

test("docx：无标题样式时按段落兜底取标题", () => {
  const xml = `<w:document><w:body><w:p><w:r><w:t>季度目标</w:t></w:r></w:p><w:p><w:r><w:t>正文一段</w:t></w:r></w:p></w:body></w:document>`;
  const { blocks } = parseDocxXml(xml);
  assert.equal(docxTitle(blocks, "兜底"), "季度目标");
  assert.equal(docxTitle([], "兜底"), "兜底");
});

/* ---------- xlsx ---------- */
test("xlsx：共享字符串、稀疏单元格与列索引", () => {
  const shared = parseSharedStrings(SHARED_STRINGS);
  assert.equal(shared[4], "登录页改版");
  assert.equal(shared[5], "李雷", "富文本多段应拼接");
  const rows = parseSheetXml(SHEET_XML, shared);
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], ["任务", "负责人", "工时", "截止", "状态"]);
  assert.equal(rows[1][3], "46000");
  assert.equal(rows[2][1], "", "缺列应补空串");
  assert.equal(colIndex("A1"), 0);
  assert.equal(colIndex("AA3"), 26);
  assert.match(excelSerialToDate(46000), /^202\d-\d{2}-\d{2}$/);
  assert.equal(excelSerialToDate(3), null);
});

test("xlsx：工作簿表名与 rels 路径解析", () => {
  const sheets = parseWorkbook(
    `<workbook><sheets><sheet name="计划" r:id="rId1"/><sheet name="风险" r:id="rId2"/></sheets></workbook>`,
    `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>`
  );
  assert.equal(sheets.length, 2);
  assert.equal(sheets[0].path, "xl/worksheets/sheet1.xml");
  assert.equal(sheets[1].name, "风险");
});

/* ---------- pptx ---------- */
test("pptx：标题占位符与正文条目", () => {
  const s1 = parseSlideXml(SLIDE_1);
  assert.equal(s1.title, "上线准备");
  assert.deepEqual(s1.lines, ["灰度发布 2天", "回滚预案演练"]);
  const s2 = parseSlideXml(SLIDE_2);
  assert.equal(s2.title, "上线与复盘");
  assert.ok(s2.lines.includes("正式发布"));
  assert.equal(slideIndex("ppt/slides/slide12.xml"), 12);
  assert.equal(slideIndex("bad"), 0);
});

/* ---------- OneNote ---------- */
test("OneNote：UTF-16LE 明文扫描能捞出正文并过滤噪声", () => {
  const text = "项目启动会纪要\n确定里程碑与负责人\n张三负责接口联调";
  const bytes = new Uint8Array(text.length * 2 + 8);
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    bytes[i * 2] = code & 0xff;
    bytes[i * 2 + 1] = code >> 8;
  }
  const out = extractOneNote(bytes, "启动会");
  assert.ok(out.lines.length >= 2, `未提取到文本：${JSON.stringify(out.lines)}`);
  assert.match(out.confidence, /low/, "OneNote 一律标记为低置信度");
  assert.ok(looksLikeText("确定里程碑与负责人"));
  assert.ok(!looksLikeText("Calibri"));
  assert.ok(!looksLikeText("ab"));
  assert.ok(!looksLikeText("1234567890"));
});

/* ---------- 草稿启发式 ---------- */
test("草稿：标题清洗与任务判定", () => {
  assert.equal(cleanTitle("  1. 完成首页改版。 "), "完成首页改版");
  assert.equal(cleanTitle("- 任务：整理会议纪要"), "整理会议纪要");
  assert.equal(cleanTitle("①  梳理接口清单"), "梳理接口清单");
  assert.ok(isTaskLike("编写接口文档"));
  assert.ok(!isTaskLike("需求分析："));
  assert.ok(!isTaskLike("合计"));
  assert.ok(!isTaskLike("12345"));
});

test("草稿：估时、负责人、优先级、截止日期解析", () => {
  assert.equal(guessEstimate("灰度发布 2天").hours, 16);
  assert.equal(guessEstimate("联调 4h").hours, 4);
  assert.equal(guessEstimate("复盘 90分钟").hours, 1.5);
  assert.equal(guessEstimate("整理 1人日").hours, 8);
  assert.equal(guessEstimate("没有数字").hours, null);

  assert.equal(guessAssignee("整理清单 @张三").assignee, "张三");
  assert.equal(guessAssignee("负责人：李雷").assignee, "李雷");
  assert.equal(guessAssignee("由王五负责").assignee, "王五");
  assert.equal(guessAssignee("无人认领").assignee, "");

  assert.equal(guessPriority("紧急修复线上问题").priority, "urgent");
  assert.equal(guessPriority("高优先：登录改版").priority, "high");
  assert.equal(guessPriority("普通任务").priority, "medium");

  const fixed = new Date(2026, 11, 2);
  assert.equal(guessDue("2026-12-20 上线", fixed).due, "2026-12-20");
  assert.equal(guessDue("12月25日评审", fixed).due, "2026-12-25");
  assert.equal(guessDue("本周五提交", fixed).due, "2026-12-04");
  assert.equal(guessDue("没有日期", fixed).due, "");
});

test("草稿：手写日期统一成 ISO，非法日期不落库", () => {
  assert.equal(toIsoDate("2026-12-20"), "2026-12-20");
  assert.equal(toIsoDate("2026/2/3"), "2026-02-03");
  assert.equal(toIsoDate(" 2026.07.09 "), "2026-07-09");
  assert.equal(toIsoDate("2026-02-31"), "", "不存在的日期应被拒绝");
  assert.equal(toIsoDate("下周三"), "", "自然语言不走这个入口");
  assert.equal(toIsoDate(""), "");
});

test("草稿：表头映射与表格转任务", () => {
  const header = mapHeader(["任务", "负责人", "工时", "截止", "优先级", "阶段"]);
  assert.equal(header.title, 0);
  assert.equal(header.assignee, 1);
  assert.equal(header.estimate, 2);
  assert.equal(header.due, 3);
  assert.equal(header.priority, 4);
  assert.equal(header.phase, 5);

  const { tasks, warnings } = tableToTasks(
    [
      ["任务", "负责人", "工时", "状态"],
      ["登录页改版", "李雷", "8", "进行中"],
      ["接口联调", "韩梅梅", "6人日", "已完成"],
      ["合计", "", "", ""],
    ],
    "迭代一",
    0
  );
  assert.equal(tasks.length, 1, `应跳过已完成与合计行：${JSON.stringify(tasks)}`);
  assert.equal(tasks[0].title, "登录页改版");
  assert.equal(tasks[0].assignee, "李雷");
  assert.equal(tasks[0].estimate, 8);
  assert.ok(warnings.some((w) => /跳过 1 行已完成/.test(w)));
});

test("草稿：docx → 阶段与任务，元数据从标题里剥离", () => {
  const { blocks } = parseDocxXml(DOCX_XML);
  const draft = buildDraft({ kind: "docx", name: "plan.docx", title: "官网改版", blocks });
  assert.ok(draft.phases.length >= 2, `阶段数不足：${draft.phases.length}`);
  const first = draft.phases.find((p) => /需求分析/.test(p.name));
  assert.ok(first, "缺少需求分析阶段");
  const task = first.tasks.find((t) => /整理需求清单/.test(t.title));
  assert.equal(task.title, "整理需求清单", "标题里的工时与 @ 应被剥离");
  assert.equal(task.estimate, 24);
  assert.equal(task.assignee, "张三");
  assert.equal(draft.stats.tasks >= 4, true);
  assert.equal(draft.confidence, "high");
});

test("草稿：xlsx → 按表头取字段，已完成行被跳过", () => {
  const kind = detectKind("plan.xlsx", makeXlsxBuffer()).kind;
  const shared = parseSharedStrings(SHARED_STRINGS);
  const rows = parseSheetXml(SHEET_XML, shared);
  const draft = buildDraft({ kind, name: "plan.xlsx", title: "迭代计划", sheets: [{ name: "迭代计划", rows }] });
  const tasks = draft.phases.flatMap((p) => p.tasks);
  assert.equal(tasks.length, 1, `应只剩未完成的一行：${JSON.stringify(tasks.map((t) => t.title))}`);
  assert.equal(tasks[0].assignee, "李雷");
  assert.equal(tasks[0].estimate, 8);
  assert.match(tasks[0].due, /^202\d-\d{2}-\d{2}$/);
  assert.equal(draft.phases[0].name, "迭代计划");
});

test("草稿：pptx 每页一节，正文条目带元数据", () => {
  const slides = [
    { index: 1, ...parseSlideXml(SLIDE_1) },
    { index: 2, ...parseSlideXml(SLIDE_2) },
  ];
  const draft = buildDraft({ kind: "pptx", name: "kickoff.pptx", title: "上线评审", slides });
  assert.equal(draft.phases.length, 2);
  const first = draft.phases[0];
  assert.equal(first.name, "上线准备");
  assert.equal(first.tasks[0].title, "灰度发布");
  assert.equal(first.tasks[0].estimate, 16);
  const second = draft.phases[1];
  const review = second.tasks.find((t) => /复盘/.test(t.title));
  assert.equal(review.assignee, "王五");
  assert.equal(review.estimate, 8);
});

test("草稿：文本按标题与列表切分，重复项合并", () => {
  const text = [
    "# 发布计划",
    "## 准备",
    "- 备份数据库",
    "- 通知客户",
    "## 执行",
    "1. 部署新版本",
    "- 备份数据库",
  ].join("\n");
  const draft = buildDraft({ kind: "text", name: "plan.md", title: "发布计划", text });
  const tasks = draft.phases.flatMap((p) => p.tasks);
  assert.equal(tasks.length, 3, `去重后应为 3 条：${JSON.stringify(tasks.map((t) => t.title))}`);
  assert.equal(draft.phases[0].name, "准备");
  assert.ok(draft.warnings.some((w) => /重复/.test(w)));
});

test("草稿：空内容给出可执行提示而不是空计划", () => {
  const draft = buildDraft({ kind: "text", name: "empty.txt", title: "", text: "只有一句话的介绍。" });
  assert.equal(draft.stats.tasks, 0);
  assert.ok(draft.warnings.some((w) => /没有识别到可执行事项/.test(w)));
  assert.equal(draft.confidence, "low");
});

test("草稿：多文件合并不重名阶段", () => {
  const a = buildDraft({ kind: "text", title: "A", text: "# 准备\n- 任务一\n- 任务二" });
  const b = buildDraft({ kind: "text", title: "B", text: "# 准备\n- 任务三" });
  const merged = mergeDrafts([a, b]);
  assert.equal(merged.phases.length, 2);
  assert.notEqual(merged.phases[0].name, merged.phases[1].name);
  assert.equal(merged.mergedFrom, 2);
  assert.equal(merged.stats.tasks, 3);
});

/* ---------- 端到端解析（走 parseDocument） ---------- */
test("parseDocument：docx/xlsx/pptx 全链路返回归一化模型", async () => {
  const docx = await parseDocument("plan.docx", makeDocxBuffer());
  assert.equal(docx.ok, true);
  assert.equal(docx.doc.kind, "docx");
  assert.equal(docx.doc.title, "官网改版", "应优先取 docProps 标题");
  assert.ok(docx.doc.blocks.some((b) => b.type === "table"));

  const xlsx = await parseDocument("plan.xlsx", makeXlsxBuffer());
  assert.equal(xlsx.ok, true);
  assert.equal(xlsx.doc.sheets.length, 1);
  assert.equal(xlsx.doc.stats.rows, 3);

  const pptx = await parseDocument("plan.pptx", makePptxBuffer());
  assert.equal(pptx.ok, true);
  assert.equal(pptx.doc.slides.length, 2);
  assert.equal(pptx.doc.slides[0].title, "上线准备");
});

test("parseDocument：不支持与损坏文件返回原因，不抛异常", async () => {
  const old = new Uint8Array(600);
  [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].forEach((b, i) => { old[i] = b; });
  const doc = await parseDocument("旧计划.doc", old);
  assert.equal(doc.ok, false);
  assert.match(doc.reason, /另存为/);

  const broken = makeDocxBuffer().subarray(0, 40);
  const bad = await parseDocument("broken.docx", broken);
  assert.equal(bad.ok, false);
  assert.ok(bad.reason.length > 4);
});

test("ACCEPT 覆盖四种要求格式与文本兜底", () => {
  for (const ext of [".docx", ".xlsx", ".pptx", ".one", ".md"]) {
    assert.ok(ACCEPT.includes(ext), `accept 缺 ${ext}`);
  }
});
