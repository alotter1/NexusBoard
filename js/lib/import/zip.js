/**
 * zip — 极简 ZIP 读取器（只读，够用即可）
 *
 * docx / xlsx / pptx 都是 ZIP 容器，浏览器没有内置解压 API，
 * 但 Chrome/Edge 103+ 提供了 DecompressionStream("deflate-raw")，
 * 于是「零依赖解析 Office」只需要自己走一遍 ZIP 目录结构。
 *
 * 不支持：ZIP64（>4GB）、加密条目、多卷。课程作业的文档远达不到这些边界，
 * 遇到时抛出可读的错误，由界面层提示用户换文件，而不是静默失败。
 */

export class ZipError extends Error {
  constructor(message) {
    super(message);
    this.name = "ZipError";
  }
}

const SIG_EOCD = 0x06054b50;
const SIG_CENTRAL = 0x02014b50;
const SIG_LOCAL = 0x04034b50;

const decoder = new TextDecoder("utf-8");

function u16(view, off) {
  return view.getUint16(off, true);
}

function u32(view, off) {
  return view.getUint32(off, true);
}

/** 目录区在文件尾部，注释最长 65535，从后往前找签名 */
function findEocd(view, length) {
  const floor = Math.max(0, length - 65557);
  for (let i = length - 22; i >= floor; i -= 1) {
    if (u32(view, i) === SIG_EOCD) return i;
  }
  return -1;
}

/**
 * 读取 ZIP 目录。返回 { buf, entries, names }，
 * entries 是 Map<文件名, { method, compSize, rawSize, localOff }>。
 */
export function readZip(input) {
  const buf = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (buf.length < 22) throw new ZipError("文件太小，不是有效的 Office 文档");
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const eocd = findEocd(view, buf.length);
  if (eocd < 0) throw new ZipError("找不到 ZIP 目录区：可能不是 docx/xlsx/pptx，或文件已损坏");

  const count = u16(view, eocd + 10);
  const cdOffset = u32(view, eocd + 16);
  if (cdOffset <= 0 || cdOffset >= buf.length) throw new ZipError("ZIP 目录偏移非法，文件可能被截断");

  const entries = new Map();
  let p = cdOffset;
  for (let i = 0; i < count; i += 1) {
    if (p + 46 > buf.length || u32(view, p) !== SIG_CENTRAL) break;
    const method = u16(view, p + 10);
    const compSize = u32(view, p + 20);
    const rawSize = u32(view, p + 24);
    const nameLen = u16(view, p + 28);
    const extraLen = u16(view, p + 30);
    const commentLen = u16(view, p + 32);
    const localOff = u32(view, p + 42);
    if (p + 46 + nameLen > buf.length) break;
    const name = decoder.decode(buf.subarray(p + 46, p + 46 + nameLen));
    entries.set(name, { method, compSize, rawSize, localOff });
    p += 46 + nameLen + extraLen + commentLen;
  }
  if (!entries.size) throw new ZipError("ZIP 目录为空");
  return { buf, view, entries, names: [...entries.keys()] };
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== "function") {
    throw new ZipError("当前浏览器不支持解压（缺少 DecompressionStream），请使用 Chrome / Edge 103 及以上版本");
  }
  const ds = new DecompressionStream("deflate-raw");
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** 取出单个条目的原始字节；method 0 直存，method 8 走浏览器解压 */
export async function readEntry(zip, name) {
  const entry = zip.entries.get(name);
  if (!entry) return null;
  const { view, buf } = zip;
  if (entry.localOff + 30 > buf.length || u32(view, entry.localOff) !== SIG_LOCAL) {
    throw new ZipError(`条目 ${name} 的本地头损坏`);
  }
  const nameLen = u16(view, entry.localOff + 26);
  const extraLen = u16(view, entry.localOff + 28);
  const start = entry.localOff + 30 + nameLen + extraLen;
  const end = start + entry.compSize;
  if (end > buf.length) throw new ZipError(`条目 ${name} 越界，文件可能被截断`);
  const raw = buf.subarray(start, end);
  if (entry.method === 0) return raw.slice();
  if (entry.method === 8) return inflateRaw(raw);
  throw new ZipError(`不支持的压缩方式 ${entry.method}（${name}）`);
}

/** 读取文本条目；不存在返回 null，方便调用方决定降级策略 */
export async function readText(zip, name) {
  const bytes = await readEntry(zip, name);
  return bytes ? new TextDecoder("utf-8").decode(bytes) : null;
}

/** 是否存在某个前缀下的条目，例如 "word/" */
export function hasPrefix(zip, prefix) {
  return zip.names.some((n) => n.startsWith(prefix));
}
