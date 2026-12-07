/**
 * recurrence — RRULE 子集的纯函数实现
 *
 * 只回答「下一次是哪天」与「区间内有哪些日期」，不注册定时器、不碰 DOM、
 * 不写 localStorage。支持 FREQ=DAILY|WEEKLY|MONTHLY|YEARLY 与
 * INTERVAL / BYDAY / BYMONTHDAY / UNTIL / COUNT 五个常用字段。
 * 日期一律按 UTC 处理，避免浏览器时区把「截止日」挪到前一天。
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

/** 解析 YYYY-MM-DD，非法输入返回 null。 */
export function parseDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
  }
  if (typeof value !== "string") return null;
  const m = value.match(/^(\d{4})-?(\d{2})-?(\d{2})$/);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3])
    ? d
    : null;
}

/** 格式化为 YYYY-MM-DD。 */
export function formatDate(date) {
  const d = parseDate(date);
  if (!d) return "";
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** 日期加天数，返回新 Date。 */
export function addDays(date, days) {
  const d = parseDate(date);
  return d ? new Date(d.getTime() + days * DAY_MS) : null;
}

/** 日期加月数，溢出日回退到目标月最后一天。 */
export function addMonths(date, months) {
  const d = parseDate(date);
  if (!d) return null;
  const day = d.getUTCDate();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return target;
}

/** 解析 RRULE 字符串或已规范化对象；不认识的关键字直接报错，避免静默生成错误日期。 */
export function parseRule(rule) {
  if (rule && typeof rule === "object" && !Array.isArray(rule)) {
    const freq = String(rule.freq || "DAILY").toUpperCase();
    if (!["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].includes(freq)) {
      throw new Error(`不支持的重复频率：${freq}`);
    }
    return {
      freq,
      interval: Math.max(1, Number(rule.interval) || 1),
      byWeekday: Array.isArray(rule.byWeekday) ? rule.byWeekday.map(Number) : [],
      byMonthDay: Array.isArray(rule.byMonthDay) ? rule.byMonthDay.map(Number) : [],
      until: rule.until ? formatDate(rule.until) : "",
      count: Number(rule.count) > 0 ? Number(rule.count) : 0,
    };
  }
  const out = { freq: "DAILY", interval: 1, byWeekday: [], byMonthDay: [], until: "", count: 0 };
  for (const part of String(rule || "").split(";")) {
    if (!part) continue;
    const eq = part.indexOf("=");
    if (eq < 0) throw new Error(`重复规则片段缺少等号：${part}`);
    const key = part.slice(0, eq).toUpperCase();
    const value = part.slice(eq + 1).toUpperCase();
    if (key === "FREQ") {
      if (!["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].includes(value)) {
        throw new Error(`不支持的重复频率：${value}`);
      }
      out.freq = value;
    } else if (key === "INTERVAL") {
      if (!/^\d+$/.test(value) || Number(value) < 1) throw new Error(`INTERVAL 非法：${value}`);
      out.interval = Number(value);
    } else if (key === "BYDAY") {
      out.byWeekday = value.split(",").map((d) => {
        if (!(d in WEEKDAYS)) throw new Error(`BYDAY 非法：${d}`);
        return WEEKDAYS[d];
      });
    } else if (key === "BYMONTHDAY") {
      out.byMonthDay = value.split(",").map((d) => {
        if (!/^\d+$/.test(d) || Number(d) < 1 || Number(d) > 31) throw new Error(`BYMONTHDAY 非法：${d}`);
        return Number(d);
      });
    } else if (key === "UNTIL") {
      const until = parseDate(value);
      if (!until) throw new Error(`UNTIL 非法：${value}`);
      out.until = formatDate(until);
    } else if (key === "COUNT") {
      if (!/^\d+$/.test(value) || Number(value) < 1) throw new Error(`COUNT 非法：${value}`);
      out.count = Number(value);
    } else {
      throw new Error(`不支持的重复规则字段：${key}`);
    }
  }
  return out;
}

/** 某一天是否命中规则；anchor 提供默认星期与日号。 */
function matches(rule, day, anchor) {
  const d = parseDate(day);
  const a = parseDate(anchor);
  if (!d || !a) return false;
  if (rule.until && d.getTime() > parseDate(rule.until).getTime()) return false;
  if (rule.freq === "DAILY") {
    return Math.round((d.getTime() - a.getTime()) / DAY_MS) % rule.interval === 0;
  }
  if (rule.freq === "WEEKLY") {
    const weeks = Math.floor(Math.round((d.getTime() - a.getTime()) / DAY_MS) / 7);
    if (weeks % rule.interval !== 0) return false;
    const allowed = rule.byWeekday.length ? rule.byWeekday : [a.getUTCDay()];
    return allowed.includes(d.getUTCDay());
  }
  if (rule.freq === "MONTHLY") {
    const months = (d.getUTCFullYear() - a.getUTCFullYear()) * 12 + d.getUTCMonth() - a.getUTCMonth();
    if (months % rule.interval !== 0) return false;
    const allowed = rule.byMonthDay.length ? rule.byMonthDay : [a.getUTCDate()];
    return allowed.includes(d.getUTCDate());
  }
  const years = d.getUTCFullYear() - a.getUTCFullYear();
  if (years % rule.interval !== 0) return false;
  return d.getUTCMonth() === a.getUTCMonth() && d.getUTCDate() === a.getUTCDate();
}

/** 返回严格晚于 after 的下一次日期；找不到返回 ""。 */
export function nextOccurrence(anchor, rule, after = anchor) {
  const a = parseDate(anchor);
  const from = parseDate(after);
  if (!a || !from) return "";
  const r = parseRule(rule);
  const until = r.until ? parseDate(r.until) : null;
  let cursor = new Date(Math.max(a.getTime(), from.getTime()) + DAY_MS);
  const limit = until ? until.getTime() + DAY_MS : a.getTime() + 3660 * DAY_MS;
  while (cursor.getTime() <= limit) {
    if (matches(r, cursor, a)) return formatDate(cursor);
    cursor = new Date(cursor.getTime() + DAY_MS);
  }
  return "";
}

/** 展开 anchor 起、限定区间内的 occurrences；COUNT 从 anchor 当日算第 1 次。 */
export function expandOccurrences(anchor, rule, options = {}) {
  const a = parseDate(anchor);
  if (!a) return [];
  const r = parseRule(rule);
  const from = parseDate(options.from) || a;
  const to = parseDate(options.to) || new Date(a.getTime() + 365 * DAY_MS);
  const limit = Math.max(1, Number(options.limit) || 200);
  const out = [];
  let cursor = new Date(a.getTime());
  const until = r.until ? parseDate(r.until) : null;
  const hardStop = Math.min(to.getTime(), until ? until.getTime() : Number.MAX_SAFE_INTEGER);
  while (cursor.getTime() <= hardStop && out.length < limit) {
    if (cursor.getTime() >= from.getTime() && matches(r, cursor, a)) {
      out.push(formatDate(cursor));
      if (r.count && out.length >= r.count) break;
    }
    cursor = new Date(cursor.getTime() + DAY_MS);
  }
  return out;
}

const WEEKDAY_ZH = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

/** 生成中文摘要，供任务弹窗与日历提示复用。 */
export function describeRule(rule) {
  const r = parseRule(rule);
  const freq = { DAILY: "每天", WEEKLY: "每周", MONTHLY: "每月", YEARLY: "每年" }[r.freq];
  const every = r.interval > 1 ? `每 ${r.interval} ${freq.slice(1)}` : freq;
  const days = r.byWeekday.length
    ? `（${r.byWeekday.map((d) => WEEKDAY_ZH[d]).join("、")}）`
    : "";
  const tail = r.count ? `，共 ${r.count} 次` : r.until ? `，截至 ${r.until}` : "";
  return `${every}${days}${tail}`;
}
