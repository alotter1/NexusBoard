/**
 * export-ics — 把任务快照导出成 RFC 5545 日历文本（纯函数）
 *
 * 不写文件、不碰 DOM。调用方拿到字符串后自行触发下载。
 * 日期用 VALUE=DATE 的全天事件口径，结束日为排他日期（与甘特/日历视图一致）。
 */

import { parseDate, formatDate, nextOccurrence, parseRule } from "./recurrence.js";

/** RFC 5545 文本转义：反斜杠、分号、逗号、换行。 */
export function escapeIcs(value) {
  return String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** YYYY-MM-DD → YYYYMMDD；非法日期返回空串。 */
export function formatIcsDate(value) {
  const d = parseDate(value);
  return d ? formatDate(d).replace(/-/g, "") : "";
}

/** 把 RRULE 对象/字符串规范成 ICS 里的 RRULE 值。 */
export function formatIcsRrule(rule) {
  const r = parseRule(rule);
  const parts = [`FREQ=${r.freq}`, `INTERVAL=${r.interval}`];
  if (r.byWeekday.length) {
    const names = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
    parts.push(`BYDAY=${r.byWeekday.map((d) => names[d]).join(",")}`);
  }
  if (r.byMonthDay.length) parts.push(`BYMONTHDAY=${r.byMonthDay.join(",")}`);
  if (r.until) parts.push(`UNTIL=${formatIcsDate(r.until)}`);
  if (r.count) parts.push(`COUNT=${r.count}`);
  return parts.join(";");
}

/** 长行折行：RFC 5545 要求每行不超过 75 字节，续行以空格开头。 */
export function foldLine(line) {
  const bytes = (s) => new TextEncoder().encode(s).length;
  if (bytes(line) <= 75) return line;
  const out = [];
  let current = "";
  let currentBytes = 0;
  for (const ch of line) {
    const size = bytes(ch);
    if (currentBytes + size > 74) {
      out.push(current);
      current = " ";
      currentBytes = 1;
    }
    current += ch;
    currentBytes += size;
  }
  out.push(current);
  return out.join("\r\n");
}

/**
 * 生成完整 VCALENDAR。events 为数组：
 * { uid, start, end, summary, description, rrule }
 * end 可省略，默认等于 start（全天事件在 ICS 里结束日需 +1，这里由本函数补）。
 */
export function buildIcs(events = [], options = {}) {
  const stamp = formatIcsDate(options.stamp || new Date().toISOString().slice(0, 10)) + "T000000Z";
  const calName = options.calName || "NexusBoard 任务";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NexusBoard//Task Workbench//ZH",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(calName)}`,
  ];
  events.forEach((event, index) => {
    const start = parseDate(event.start);
    if (!start) return;
    const endInput = parseDate(event.end) || start;
    const end = new Date(endInput.getTime() + 24 * 60 * 60 * 1000);
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcs(event.uid || `nexusboard-${index}@local`)}`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;VALUE=DATE:${formatIcsDate(start)}`);
    lines.push(`DTEND;VALUE=DATE:${formatIcsDate(end)}`);
    lines.push(`SUMMARY:${escapeIcs(event.summary || "未命名任务")}`);
    if (event.description) lines.push(`DESCRIPTION:${escapeIcs(event.description)}`);
    if (event.rrule) lines.push(`RRULE:${formatIcsRrule(event.rrule)}`);
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

/** 把任务数组映射为日历事件；due 缺失的任务跳过，rruleForTask 可返回重复规则。 */
export function buildTaskIcs(tasks = [], options = {}) {
  const events = [];
  for (const task of tasks) {
    const start = task.due || task.createdAt;
    if (!parseDate(start)) continue;
    const rrule = options.rruleForTask ? options.rruleForTask(task) : null;
    events.push({
      uid: `${task.code || task.id || "task"}@nexusboard`,
      start,
      end: task.completedAt && parseDate(task.completedAt) > parseDate(start) ? task.completedAt : start,
      summary: task.title || "未命名任务",
      description: [task.notes, task.description].filter(Boolean).join("\n"),
      rrule,
    });
  }
  return buildIcs(events, options);
}

/** 从起始日与规则算出下一批次日期，供导出时校验重复任务不会漏掉。 */
export function nextDue(task, rule, after = task.due) {
  return nextOccurrence(task.due, rule, after);
}
