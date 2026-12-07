import test from "node:test";
import assert from "node:assert/strict";
import {
  escapeIcs,
  formatIcsDate,
  formatIcsRrule,
  foldLine,
  buildIcs,
  buildTaskIcs,
  nextDue,
} from "../../js/lib/export-ics.js";

test("escapeIcs：反斜杠、分号、逗号与换行", () => {
  assert.equal(escapeIcs("a\\b;c,d\ne"), "a\\\\b\\;c\\,d\\ne");
  assert.equal(escapeIcs(null), "");
});

test("formatIcsDate：输出 YYYYMMDD", () => {
  assert.equal(formatIcsDate("2026-12-05"), "20261205");
  assert.equal(formatIcsDate("坏日期"), "");
});

test("formatIcsRrule：Rewrite RRULE 字段顺序稳定", () => {
  assert.equal(
    formatIcsRrule("FREQ=WEEKLY;BYDAY=MO,WE;INTERVAL=2"),
    "FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE"
  );
});

test("formatIcsRrule：带 UNTIL 与 COUNT", () => {
  assert.equal(
    formatIcsRrule("FREQ=DAILY;UNTIL=2026-12-31;COUNT=5"),
    "FREQ=DAILY;INTERVAL=1;UNTIL=20261231;COUNT=5"
  );
});

test("foldLine：短行原样返回", () => {
  assert.equal(foldLine("SUMMARY:短任务"), "SUMMARY:短任务");
});

test("foldLine：长行折行且续行以空格开头", () => {
  const line = `DESCRIPTION:${"很长的中文说明".repeat(12)}`;
  const folded = foldLine(line);
  const lines = folded.split("\r\n");
  assert.ok(lines.length > 1);
  assert.ok(lines.slice(1).every((l) => l.startsWith(" ")));
  assert.ok(lines.every((l) => new TextEncoder().encode(l).length <= 75));
});

test("buildIcs：生成完整 VCALENDAR 骨架", () => {
  const ics = buildIcs([], { stamp: "2026-12-05" });
  assert.match(ics, /BEGIN:VCALENDAR\r\nVERSION:2\.0/);
  assert.match(ics, /PRODID:-\/\/NexusBoard\/\//);
  assert.match(ics, /END:VCALENDAR\r\n$/);
});

test("buildIcs：全天事件结束日排他 +1 天", () => {
  const ics = buildIcs(
    [{ uid: "a@nb", start: "2026-12-05", summary: "评审" }],
    { stamp: "2026-12-05", calName: "我的任务" }
  );
  assert.match(ics, /DTSTART;VALUE=DATE:20261205/);
  assert.match(ics, /DTEND;VALUE=DATE:20261206/);
  assert.match(ics, /SUMMARY:评审/);
  assert.match(ics, /X-WR-CALNAME:我的任务/);
});

test("buildIcs：非法起始日的事件被跳过", () => {
  const ics = buildIcs([{ start: "不是日期", summary: "坏任务" }], { stamp: "2026-12-05" });
  assert.doesNotMatch(ics, /BEGIN:VEVENT/);
});

test("buildTaskIcs：把任务字段映射为事件", () => {
  const ics = buildTaskIcs(
    [
      { id: "t1", code: "NB-1", title: "写规格", due: "2026-12-06", notes: "第一行" },
      { id: "t2", title: "无截止日" },
    ],
    { stamp: "2026-12-05" }
  );
  assert.match(ics, /UID:NB-1@nexusboard/);
  assert.match(ics, /SUMMARY:写规格/);
  assert.match(ics, /DESCRIPTION:第一行/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
});

test("nextDue：按重复规则给出下一次截止日", () => {
  assert.equal(
    nextDue({ due: "2026-12-01" }, "FREQ=DAILY;INTERVAL=2", "2026-12-01"),
    "2026-12-03"
  );
});
