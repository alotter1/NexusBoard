/**
 * worklog — 工时记录与周报生成（纯函数）
 *
 * 记录粒度是「一次计时」：{ id, taskId, user, seconds, note, at }。
 * 汇总只按结束时点归周，跨周计时不拆分（一次计时通常不会跨周）。
 */

const DAY = 86400000;

/** 正在进行的计时器已走秒数；参数非法返回 0 */
export function activeSeconds(timer, now = Date.now()) {
  if (!timer || !Number.isFinite(timer.startedAt)) return 0;
  return Math.max(0, Math.floor((now - timer.startedAt) / 1000));
}

/** 把秒格式化成 1h 20m / 45m，列表与周报共用 */
export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.round((total % 3600) / 60);
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** 本周区间（周一 00:00 起） */
export function weekRange(now = Date.now(), offsetWeeks = 0) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  const shift = (d.getDay() + 6) % 7;
  const start = d.getTime() - shift * DAY + offsetWeeks * 7 * DAY;
  return { from: start, to: start + 7 * DAY };
}

/**
 * 汇总工时。
 * 返回 { total, users:[{user, seconds, entries, tasks}], tasks:[{id,code,title,seconds}], days:[{date,seconds}] }
 */
export function summarize(worklogs, tasks, range, now = Date.now()) {
  const from = Number(range?.from) || 0;
  const to = Number(range?.to) || now;
  const list = (worklogs || []).filter((w) => {
    const at = Number(w.at) || 0;
    return at >= from && at < to && Number(w.seconds) > 0;
  });
  const byTaskId = new Map((tasks || []).map((t) => [t.id, t]));

  const users = new Map();
  const taskMap = new Map();
  const days = new Map();
  let total = 0;

  for (const log of list) {
    const seconds = Number(log.seconds) || 0;
    total += seconds;
    const user = log.user || "未署名";
    if (!users.has(user)) users.set(user, { user, seconds: 0, entries: 0, tasks: new Set() });
    const bucket = users.get(user);
    bucket.seconds += seconds;
    bucket.entries += 1;
    bucket.tasks.add(log.taskId);

    if (!taskMap.has(log.taskId)) {
      const task = byTaskId.get(log.taskId);
      taskMap.set(log.taskId, {
        id: log.taskId,
        code: task?.code || "",
        title: task?.title || "已删除的任务",
        seconds: 0,
      });
    }
    taskMap.get(log.taskId).seconds += seconds;

    const date = new Date(Number(log.at)).toISOString().slice(0, 10);
    days.set(date, (days.get(date) || 0) + seconds);
  }

  return {
    total,
    entries: list.length,
    users: [...users.values()]
      .map((u) => ({ ...u, tasks: u.tasks.size }))
      .sort((a, b) => b.seconds - a.seconds),
    tasks: [...taskMap.values()].sort((a, b) => b.seconds - a.seconds),
    days: [...days.entries()].map(([date, seconds]) => ({ date, seconds })).sort((a, b) => a.date.localeCompare(b.date)),
  };
}

function fmtDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * 生成 Markdown 周报。
 * stats = { completed, overdue, created } 由调用方按项目统计。
 */
export function formatWeekly(report, options = {}) {
  const projectName = options.projectName || "当前项目";
  const from = options.from || 0;
  const to = options.to || Date.now();
  const stats = options.stats || {};
  const lines = [];

  lines.push(`# ${projectName} · 周报`);
  lines.push("");
  lines.push(`> 周期：${fmtDate(from)} ~ ${fmtDate(to - 1)}　生成时间：${new Date(options.now || Date.now()).toLocaleString("zh-CN")}`);
  lines.push("");
  lines.push("## 一、工时概览");
  lines.push("");
  lines.push(`- 总工时：**${formatDuration(report.total)}**（${report.entries} 次记录）`);
  lines.push(`- 参与成员：${report.users.length} 人`);
  lines.push(`- 本周新增 / 完成 / 逾期：${stats.created ?? 0} / ${stats.completed ?? 0} / ${stats.overdue ?? 0}`);
  lines.push("");

  lines.push("## 二、成员投入");
  lines.push("");
  if (!report.users.length) {
    lines.push("暂无工时记录。");
  } else {
    lines.push("| 成员 | 工时 | 记录数 | 涉及任务 |");
    lines.push("| --- | --- | --- | --- |");
    for (const user of report.users) {
      lines.push(`| ${user.user} | ${formatDuration(user.seconds)} | ${user.entries} | ${user.tasks} |`);
    }
  }
  lines.push("");

  lines.push("## 三、任务耗时 Top 5");
  lines.push("");
  if (!report.tasks.length) {
    lines.push("暂无任务工时。");
  } else {
    lines.push("| 编号 | 任务 | 工时 |");
    lines.push("| --- | --- | --- |");
    for (const task of report.tasks.slice(0, 5)) {
      lines.push(`| ${task.code || "—"} | ${task.title} | ${formatDuration(task.seconds)} |`);
    }
  }
  lines.push("");

  lines.push("## 四、每日分布");
  lines.push("");
  if (!report.days.length) {
    lines.push("暂无记录。");
  } else {
    for (const day of report.days) {
      const bar = "█".repeat(Math.max(1, Math.round(day.seconds / 3600)));
      lines.push(`- ${day.date}　${formatDuration(day.seconds)}　${bar}`);
    }
  }
  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("_由 NexusBoard 自动生成；工时来自任务计时与手工补录。_");

  return lines.join("\n");
}
