/* ============================================================
 * 网络时间解析
 * ------------------------------------------------------------
 * 顺延判据是「今天几号」，而本机时钟是可以被随手改掉的：把系统时间调到明年，
 * 一打开就会把演示数据的到期日整体推远。这里把「拿一个权威时间」拆成两半：
 *
 *   纯的一半（本文件）：只把各家的响应体读成毫秒时间戳，并判断它像不像真的；
 *   脏的一半（js/app.js）：真正发请求、设超时、失败回退本机时钟。
 *
 * 原因是 js/lib 是纯逻辑层，lint 明确禁止宿主 API，网络 I/O 更不能落在这里。
 *
 * 三个源互为备份：国内网络下淘宝那个最稳，境外两个源在部分网络不可达是常态，
 * 所以这套东西的定位只是「尽量校正」——全部失败就静默用本机时钟，绝不拦住启动。
 * ============================================================ */

const DAY = 86400000;

/** 与本机时钟的最大可接受偏差。超过这个量级基本可断定是坏数据：空值、1970、秒毫秒混用 */
export const MAX_NET_SKEW_MS = 400 * DAY;

/**
 * 秒 / 毫秒都收：小于 1e11 的当秒（1e11 毫秒 ≈ 1973 年，此后的时间戳都是毫秒）。
 * 各家接口有的给秒、有的给毫秒字符串，在这里一次抹平。
 */
export function parseEpochMs(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n < 1e11 ? Math.round(n * 1000) : Math.round(n);
}

/** ISO 串 → 毫秒。必须带 Z 或 ±hh:mm，否则按本机时区解释，跨时区就会错开几小时 */
export function parseIsoMs(text) {
  if (typeof text !== "string" || !text.trim()) return 0;
  const t = Date.parse(text.trim());
  return Number.isFinite(t) && t > 0 ? Math.round(t) : 0;
}

/** worldtimeapi.org/api/ip：{ unixtime: 1765000000, datetime: "2026-12-08T08:50:00+00:00" } */
export function parseWorldTimeApi(json) {
  if (!json || typeof json !== "object") return 0;
  return parseEpochMs(json.unixtime) || parseIsoMs(json.datetime) || parseIsoMs(json.utc_datetime);
}

/** worldclockapi.com/api/json/utc/now：{ currentDateTime: "2026-12-08T08:50Z", ... } */
export function parseWorldClockApi(json) {
  if (!json || typeof json !== "object") return 0;
  return parseIsoMs(json.currentDateTime) || parseIsoMs(json.currentDateTimeUtc);
}

/**
 * timeapi.io/api/Time/current/zone?timeZone=Asia%2FShanghai：
 * { dateTime: "2026-12-08T16:50:00.1234567" } —— 按请求的时区返回本地时间，不带偏移量。
 * 解析前补上 +08:00，否则 Date.parse 会按浏览器本地时区解释，跨时区就错开几小时。
 */
export function parseTimeApiIo(json) {
  if (!json || typeof json !== "object" || typeof json.dateTime !== "string") return 0;
  const raw = json.dateTime.trim();
  if (!raw) return 0;
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
  return parseIsoMs(hasZone ? raw : raw + "+08:00");
}

/**
 * 像不像真的：非零，且与参考时间（本机时钟）差不离谱。
 * 这里不要求「精确一致」——本机时钟本来就可能偏，只是不能偏到把排期带沟里。
 */
export function isPlausibleNetTime(ts, refTs, tolerance = MAX_NET_SKEW_MS) {
  if (!Number.isFinite(ts) || ts <= 0) return false;
  if (!Number.isFinite(refTs) || refTs <= 0) return true;
  return Math.abs(ts - refTs) <= tolerance;
}
