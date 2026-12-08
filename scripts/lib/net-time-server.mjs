/**
 * net-time-server — 由本地服务代取网络时间
 *
 * 为什么不让浏览器直接取：跨域读时间接口要 `Access-Control-Allow-Origin`，而国内
 * 实测能秒回的几个源（苏宁、京东）都没给这个头；境外那几家在这类网络下又常常
 * 解析失败或证书被劫持。本机服务的 Node 进程没有 CORS 限制，取到后经同源接口
 * `/__nexusboard/now` 转给页面，页面就只剩一次普通同源请求。
 *
 * 三个源竞速，谁先给出合理值用谁：
 *   苏宁   —— 返回明确的 `sysTime1`（14 位本地时间），是最准的一个；
 *   百度/腾讯 —— 读响应头 `Date`，只作兜底。CDN 命中缓存时这个值会偏几十秒，
 *               但我们只需要「今天几号」，几十秒不影响判日。
 *
 * 拿不到就返回 null，调用方回退本机时钟——这是校正，不是强依赖。
 */

/** 与本机时钟的最大可接受偏差：超过就是坏数据（空值、1970、秒毫秒混用） */
const MAX_SKEW_MS = 400 * 86400000;

/** 苏宁 sysTime1："20261208165143" → 毫秒。字段无时区，按东八区解释 */
export function pickSuningTime(json) {
  if (!json || typeof json !== "object") return 0;
  const s1 = typeof json.sysTime1 === "string" ? json.sysTime1.trim() : "";
  if (/^\d{14}$/.test(s1)) {
    const iso = `${s1.slice(0, 4)}-${s1.slice(4, 6)}-${s1.slice(6, 8)}T${s1.slice(8, 10)}:${s1.slice(10, 12)}:${s1.slice(12, 14)}+08:00`;
    const ts = Date.parse(iso);
    if (Number.isFinite(ts)) return ts;
  }
  const s2 = typeof json.sysTime2 === "string" ? json.sysTime2.trim() : "";
  if (s2) {
    const ts = Date.parse(s2.replace(" ", "T") + "+08:00");
    if (Number.isFinite(ts)) return ts;
  }
  return 0;
}

/** 响应头 Date 是 RFC 1123（"Tue, 08 Dec 2026 08:51:55 GMT"），Date.parse 直接认 */
export function pickDateHeader(headers) {
  const raw = headers && typeof headers.get === "function" ? headers.get("date") : "";
  if (!raw) return 0;
  const ts = Date.parse(raw);
  return Number.isFinite(ts) ? ts : 0;
}

export function isPlausibleTime(ts, refTs, tolerance = MAX_SKEW_MS) {
  if (!Number.isFinite(ts) || ts <= 0) return false;
  if (!Number.isFinite(refTs) || refTs <= 0) return true;
  return Math.abs(ts - refTs) <= tolerance;
}

/** 加个时间戳参数，避开 CDN 把整份响应连同 Date 头一起缓存住。
 *  苏宁不吃这套：带未知参数直接 403（反爬），它自己就不缓存，所以标 noBust。 */
const bust = (url) => `${url}${url.includes("?") ? "&" : "?"}_=${Date.now()}`;

const PROBES = [
  {
    source: "suning",
    url: "https://quan.suning.com/getSysTime.do",
    noBust: true,
    pick: (r) => r.json().then(pickSuningTime),
  },
  {
    source: "baidu",
    url: "https://www.baidu.com/",
    method: "HEAD",
    pick: (r) => pickDateHeader(r.headers),
  },
  {
    source: "qq",
    url: "https://www.qq.com/",
    method: "HEAD",
    pick: (r) => pickDateHeader(r.headers),
  },
];

async function probe(probeDef, refTs, timeoutMs, fetchImpl) {
  const init = { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) };
  if (probeDef.method) init.method = probeDef.method;
  const res = await fetchImpl(probeDef.noBust ? probeDef.url : bust(probeDef.url), init);
  if (!res || !res.ok) throw new Error("HTTP " + (res ? res.status : "?"));
  const ts = await probeDef.pick(res);
  if (!isPlausibleTime(ts, refTs)) throw new Error("时间不像真的");
  return { ts, source: probeDef.source };
}

/**
 * @param {object} [opts]
 * @param {number} [opts.timeoutMs] 单个源的超时
 * @param {Function} [opts.fetchImpl] 注入点，单测用
 * @param {Function} [opts.now] 参考时钟，单测用来固定「本机现在几点」
 * @returns {Promise<{ts:number, source:string}|null>} 取不到返回 null，永不 reject
 */
export async function readNetworkNow({ timeoutMs = 800, fetchImpl = fetch, now = Date.now } = {}) {
  if (typeof fetchImpl !== "function") return null;
  const refTs = now();
  try {
    // 全部失败时 Promise.any 会立刻抛 AggregateError，不会白等满超时
    return await Promise.any(PROBES.map((p) => probe(p, refTs, timeoutMs, fetchImpl)));
  } catch {
    return null;
  }
}
