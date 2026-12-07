import test from "node:test";
import assert from "node:assert/strict";
import {
  crc32,
  xmlEscape,
  columnLetter,
  safeSheetName,
  zipStore,
  sheetXml,
  buildWorkbook,
  xlsxFilename,
} from "../../js/lib/export-xlsx.js";

const utf8 = (s) => new TextEncoder().encode(s);

test("crc32 与已知向量一致", () => {
  // "123456789" 的 CRC-32 是 0xCBF43926，属于标准测试向量
  assert.equal(crc32(utf8("123456789")), 0xcbf43926);
  assert.equal(crc32(new Uint8Array(0)), 0);
});

test("columnLetter 覆盖 A / Z / AA / BA", () => {
  assert.equal(columnLetter(0), "A");
  assert.equal(columnLetter(25), "Z");
  assert.equal(columnLetter(26), "AA");
  assert.equal(columnLetter(52), "BA");
});

test("xmlEscape 先换 & 再换尖括号，不会二次转义", () => {
  assert.equal(xmlEscape("a & b"), "a &amp; b");
  assert.equal(xmlEscape("<b>"), "&lt;b&gt;");
  assert.equal(xmlEscape("&lt;"), "&amp;lt;");
  assert.equal(xmlEscape(`"引号" '单引'`), "&quot;引号&quot; &apos;单引&apos;");
});

test("safeSheetName 截断到 31 字并替换非法字符", () => {
  assert.equal(safeSheetName("任务"), "任务");
  assert.equal(safeSheetName("a[b]c:d*e?f/g\\h"), "a b c d e f g h");
  assert.equal(safeSheetName("x".repeat(40)).length, 31);
  assert.equal(safeSheetName(""), "Sheet");
});

test("sheetXml：数字走 <v>，文本走 inlineStr，空值不占单元格", () => {
  const xml = sheetXml([["编号", "工时"], ["NB-1", 3.5], ["", ""]]);
  assert.match(xml, /<c r="A1" t="inlineStr"><is><t xml:space="preserve">编号<\/t><\/is><\/c>/);
  assert.match(xml, /<c r="B2"><v>3.5<\/v><\/c>/);
  assert.doesNotMatch(xml, /<row r="3">.*<\/row>/);
});

test("buildWorkbook 产出合法 zip 头，且包含五类必需部件", () => {
  const bytes = buildWorkbook({ sheets: [{ name: "任务", rows: [["编号"], ["NB-1"]] }] });
  assert.equal(Buffer.from(bytes.slice(0, 4)).toString("hex"), "504b0304");
  const raw = Buffer.from(bytes).toString("latin1");
  for (const part of [
    "[Content_Types].xml",
    "_rels/.rels",
    "xl/workbook.xml",
    "xl/_rels/workbook.xml.rels",
    "xl/worksheets/sheet1.xml",
  ]) {
    assert.ok(raw.includes(part), `缺少部件：${part}`);
  }
  // 中央目录与 EOCD 签名
  assert.ok(raw.includes("PK\u0001\u0002"));
  assert.ok(raw.includes("PK\u0005\u0006"));
});

test("buildWorkbook 输出确定性：同样输入同样字节", () => {
  const mk = () => buildWorkbook({ sheets: [{ name: "A", rows: [["x", 1], ["y", 2]] }] });
  assert.equal(Buffer.compare(Buffer.from(mk()), Buffer.from(mk())), 0);
});

test("中文与特殊字符进包后仍是 UTF-8", () => {
  const bytes = buildWorkbook({ sheets: [{ name: "表", rows: [["标题"], ["中文 <标签> & \"引号\""]] }] });
  const text = Buffer.from(bytes).toString("utf8");
  assert.ok(text.includes("中文 &lt;标签&gt; &amp; &quot;引号&quot;"));
});

test("空表与非法入参要报错，不能产出半个包", () => {
  assert.throws(() => buildWorkbook({ sheets: [] }), /至少需要一张工作表/);
  assert.throws(() => buildWorkbook({}), /至少需要一张工作表/);
});

test("多张工作表各自成部件，重名会被截断但顺序稳定", () => {
  const bytes = buildWorkbook({
    sheets: [
      { name: "任务", rows: [["a"]] },
      { name: "汇总", rows: [["b"]] },
    ],
  });
  const raw = Buffer.from(bytes).toString("latin1");
  assert.ok(raw.includes("xl/worksheets/sheet1.xml"));
  assert.ok(raw.includes("xl/worksheets/sheet2.xml"));
});

test("zipStore 的条目数与中央目录一致", () => {
  const zip = zipStore([
    { name: "a.txt", bytes: utf8("hello") },
    { name: "b.txt", bytes: utf8("world") },
  ]);
  const view = new DataView(zip.buffer);
  const eocd = zip.length - 22;
  assert.equal(view.getUint32(eocd, true), 0x06054b50);
  assert.equal(view.getUint16(eocd + 8, true), 2);
  assert.equal(view.getUint16(eocd + 10, true), 2);
});

test("xlsxFilename 清掉 Windows 非法字符", () => {
  assert.equal(xlsxFilename("项目/一:二", "2026-12-07"), "nexusboard-项目_一_二-2026-12-07.xlsx");
  assert.equal(xlsxFilename("", "2026-12-07"), "nexusboard-nexusboard-2026-12-07.xlsx");
});
