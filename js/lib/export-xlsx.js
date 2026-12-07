/**
 * export-xlsx — 零依赖 XLSX 生成
 *
 * 约束：不引第三方包、不引 CDN。xlsx 本质是一个 zip 包着若干 XML：
 *   [Content_Types].xml / _rels/.rels / xl/workbook.xml / xl/_rels/workbook.xml.rels / xl/worksheets/sheetN.xml
 *
 * 这里只做两件足够的事：
 *   1. ZIP 用 store（不压缩）——省掉 deflate 实现，代价是文件偏大；
 *   2. 单元格用 inlineStr，不写 sharedStrings.xml——省掉一张索引表。
 * Excel / WPS / Numbers 都能正常打开，体积换实现成本。
 *
 * 输出是确定性的：同样的输入得到同样的字节（时间戳默认固定 1980-01-01），
 * 便于在 node --test 里逐字节断言，也便于「导出两次应当一致」这种回归。
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

/** CRC-32（zip 每个条目都要） */
export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const encoder = new TextEncoder();
const utf8 = (text) => encoder.encode(String(text));

/** XML 文本转义：& 必须第一个换，否则会把后面替换出来的实体再转一次 */
export function xmlEscape(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 列号转字母：0→A、25→Z、26→AA */
export function columnLetter(index) {
  let n = Number(index);
  let out = "";
  while (n >= 0) {
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26) - 1;
  }
  return out;
}

/** DOS 时间戳（zip 头用）；默认固定值，保证输出确定性 */
function dosStamp(date) {
  const d = date instanceof Date ? date : new Date(1980, 0, 1, 0, 0, 0);
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
  const day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time, day };
}

/** store 模式打 zip（entries 顺序即文件顺序，不做排序，保证确定性） */
export function zipStore(entries, date) {
  const { time, day } = dosStamp(date);
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const entry of entries) {
    const name = utf8(entry.name);
    const data = entry.bytes;
    const sum = crc32(data);

    const local = new Uint8Array(30 + name.length + data.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // bit 11：文件名按 UTF-8 解释
    lv.setUint16(8, 0, true); // method 0 = store
    lv.setUint16(10, time, true);
    lv.setUint16(12, day, true);
    lv.setUint32(14, sum, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    local.set(data, 30 + name.length);

    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, day, true);
    cv.setUint32(16, sum, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);

    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }

  const centralSize = centrals.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + centralSize + end.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const chunk of [...locals, ...centrals, end]) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}

/** 一个单元格：数字原样写，其余按内联字符串，空值跳过 */
function cellXml(ref, value) {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "number" && Number.isFinite(value)) {
    return `<c r="${ref}"><v>${value}</v></c>`;
  }
  return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
}

/** 一张工作表：rows 是二维数组；整行为空的直接跳过，行号仍按原始位置算 */
export function sheetXml(rows) {
  const body = (Array.isArray(rows) ? rows : [])
    .map((row, r) => {
      const cells = (row || []).map((value, c) => cellXml(`${columnLetter(c)}${r + 1}`, value)).join("");
      return cells ? `<row r="${r + 1}">${cells}</row>` : "";
    })
    .filter(Boolean)
    .join("");
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<sheetData>${body}</sheetData></worksheet>`
  );
}

/** 工作表名有硬限制：≤31 字符，且不能含 []:*?/\ */
export function safeSheetName(name, fallback = "Sheet") {
  const cleaned = String(name || "")
    .replace(/[\[\]:*?/\\]/g, " ")
    .trim()
    .slice(0, 31);
  return cleaned || fallback;
}

/**
 * 生成 xlsx 字节。
 * @param {{sheets: Array<{name: string, rows: Array<Array<string|number>>}>, date?: Date}} input
 * @returns {Uint8Array}
 */
export function buildWorkbook({ sheets, date } = {}) {
  const list = Array.isArray(sheets) ? sheets.filter((s) => s && Array.isArray(s.rows)) : [];
  if (!list.length) throw new Error("至少需要一张工作表");

  const names = list.map((s, i) => safeSheetName(s.name, `Sheet${i + 1}`));
  const sheetFiles = list.map((s, i) => ({
    name: `xl/worksheets/sheet${i + 1}.xml`,
    bytes: utf8(sheetXml(s.rows)),
  }));

  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    list
      .map(
        (_, i) =>
          `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
      )
      .join("") +
    "</Types>";

  const rootRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    "</Relationships>";

  const workbook =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
    names
      .map((n, i) => `<sheet name="${xmlEscape(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
      .join("") +
    "</sheets></workbook>";

  const workbookRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    list
      .map(
        (_, i) =>
          `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
      )
      .join("") +
    "</Relationships>";

  return zipStore(
    [
      { name: "[Content_Types].xml", bytes: utf8(contentTypes) },
      { name: "_rels/.rels", bytes: utf8(rootRels) },
      { name: "xl/workbook.xml", bytes: utf8(workbook) },
      { name: "xl/_rels/workbook.xml.rels", bytes: utf8(workbookRels) },
      ...sheetFiles,
    ],
    date
  );
}

/** 文件名：项目名里的 Windows 非法字符换成下划线 */
export function xlsxFilename(projectName, dateText) {
  const safe = String(projectName || "nexusboard").replace(/[\\/:*?"<>|]/g, "_");
  return `nexusboard-${safe}-${dateText}.xlsx`;
}
