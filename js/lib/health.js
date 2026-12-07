/**
 * health — 项目体检规则集
 *
 * 只做检测与「安全修复」：能确定正确结果的才自动修（孤儿列、悬空依赖、环），
 * 涉及人的判断（补估算、改负责人、拆任务）只报告，不代替用户决策。
 */
import { findCycleNodes } from "./dag.js";

const DAY = 86400000;

function isOverdue(task, now) {
  if (!task.due || task.completedAt || task.archived) return false;
  const due = new Date(`${task.due}T23:59:59`).getTime();
  return Number.isFinite(due) && due < now;
}

/**
 * 体检入口。
 * tasks 需已按项目过滤；columns 为当前项目的列。
 */
export function auditProject(tasks, columns, now = Date.now()) {
  const issues = [];
  const list = (tasks || []).filter((t) => t && t.id);
  const colIds = new Set((columns || []).map((c) => c.id));
  const firstCol = (columns || [])[0]?.id || null;
  const byId = new Map(list.map((t) => [t.id, t]));

  const orphans = list.filter((t) => !colIds.has(t.columnId));
  if (orphans.length) {
    issues.push({
      code: "ORPHAN_COLUMN",
      level: "error",
      title: "任务指向了不存在的列",
      detail: `${orphans.length} 个任务的列已被删除，看板上看不到它们`,
      tasks: orphans.map((t) => t.id),
      fixable: Boolean(firstCol),
      fixLabel: firstCol ? "移入第一列" : "",
    });
  }

  const dangling = list.filter((t) => (t.blockedBy || []).some((id) => !byId.has(id)));
  if (dangling.length) {
    issues.push({
      code: "DANGLING_DEP",
      level: "error",
      title: "前置依赖指向已删除的任务",
      detail: `${dangling.length} 个任务残留了悬空依赖 id`,
      tasks: dangling.map((t) => t.id),
      fixable: true,
      fixLabel: "清除悬空依赖",
    });
  }

  const cycle = findCycleNodes(list);
  if (cycle.length) {
    issues.push({
      code: "DEP_CYCLE",
      level: "error",
      title: "依赖关系存在环",
      detail: `${cycle.length} 个任务互相等待，永远无法开始`,
      tasks: cycle,
      fixable: true,
      fixLabel: "断开环内依赖",
    });
  }

  const overdue = list.filter((t) => isOverdue(t, now));
  if (overdue.length) {
    issues.push({
      code: "OVERDUE",
      level: "warn",
      title: "任务已逾期",
      detail: `${overdue.length} 个任务超过截止日期仍未完成`,
      tasks: overdue.map((t) => t.id),
      fixable: false,
    });
  }

  const doneWithOpen = list.filter((t) => {
    if (!t.completedAt || t.archived) return false;
    return (t.blockedBy || []).some((id) => {
      const dep = byId.get(id);
      return dep && !dep.completedAt;
    });
  });
  if (doneWithOpen.length) {
    issues.push({
      code: "DONE_WITH_OPEN_DEPS",
      level: "warn",
      title: "已完成但前置任务未完成",
      detail: `${doneWithOpen.length} 个任务的完成状态与依赖关系矛盾`,
      tasks: doneWithOpen.map((t) => t.id),
      fixable: false,
    });
  }

  const groups = new Map();
  for (const task of list) {
    if (task.archived) continue;
    const key = String(task.title || "").trim().toLowerCase();
    if (!key) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(task.id);
  }
  const dupes = [...groups.values()].filter((ids) => ids.length > 1);
  if (dupes.length) {
    issues.push({
      code: "DUPLICATE_TITLE",
      level: "warn",
      title: "存在重复标题",
      detail: `${dupes.length} 组任务标题完全相同，容易重复劳动`,
      tasks: dupes.flat(),
      fixable: false,
    });
  }

  const noEstimate = list.filter((t) => !t.archived && !t.completedAt && !(Number(t.estimate) > 0));
  if (noEstimate.length) {
    issues.push({
      code: "NO_ESTIMATE",
      level: "warn",
      title: "进行中的任务没有预估工时",
      detail: `${noEstimate.length} 个任务缺少估算，燃尽与关键路径会失真`,
      tasks: noEstimate.map((t) => t.id),
      fixable: false,
    });
  }

  const doingCol = (columns || []).find((c) => /进行|doing|progress/i.test(c.name));
  const noOwner = doingCol ? list.filter((t) => t.columnId === doingCol.id && !t.assignee && !t.archived) : [];
  if (noOwner.length) {
    issues.push({
      code: "NO_ASSIGNEE_DOING",
      level: "warn",
      title: "进行中的任务没有负责人",
      detail: `${noOwner.length} 个任务无人认领`,
      tasks: noOwner.map((t) => t.id),
      fixable: false,
    });
  }

  const wip = (columns || [])
    .filter((c) => Number(c.wip) > 0)
    .map((c) => ({ col: c, count: list.filter((t) => t.columnId === c.id && !t.archived).length }))
    .filter((x) => x.count > x.col.wip);
  if (wip.length) {
    issues.push({
      code: "WIP_EXCEEDED",
      level: "warn",
      title: "列超出在制品上限",
      detail: wip.map((x) => `${x.col.name} ${x.count}/${x.col.wip}`).join("，"),
      tasks: [],
      fixable: false,
    });
  }

  return issues;
}

/** 汇总：给徽标与面板顶部用 */
export function summarize(issues) {
  const list = issues || [];
  return {
    total: list.length,
    errors: list.filter((i) => i.level === "error").length,
    warnings: list.filter((i) => i.level === "warn").length,
    fixable: list.filter((i) => i.fixable).length,
    affected: new Set(list.flatMap((i) => i.tasks || [])).size,
  };
}

/**
 * 一键修复：只处理 fixable 的三类问题。
 * 返回 { tasks, fixed, notes }，不改动传入数组内的对象。
 */
export function autoFix(tasks, columns, issues, now = Date.now()) {
  const colIds = new Set((columns || []).map((c) => c.id));
  const firstCol = (columns || [])[0]?.id || null;
  const ids = new Set((tasks || []).map((t) => t.id));
  const cycle = new Set(findCycleNodes(tasks));
  const codes = new Set((issues || []).filter((i) => i.fixable).map((i) => i.code));

  let fixed = 0;
  const notes = [];
  const next = (tasks || []).map((task) => {
    let changed = false;
    const copy = { ...task, blockedBy: [...(task.blockedBy || [])] };

    if (codes.has("ORPHAN_COLUMN") && firstCol && !colIds.has(copy.columnId)) {
      copy.columnId = firstCol;
      changed = true;
      notes.push(`${copy.code || copy.id} 移入第一列`);
    }
    if (codes.has("DANGLING_DEP")) {
      const kept = copy.blockedBy.filter((id) => ids.has(id));
      if (kept.length !== copy.blockedBy.length) {
        copy.blockedBy = kept;
        changed = true;
        notes.push(`${copy.code || copy.id} 清除悬空依赖`);
      }
    }
    if (codes.has("DEP_CYCLE") && cycle.has(copy.id)) {
      const kept = copy.blockedBy.filter((id) => !cycle.has(id));
      if (kept.length !== copy.blockedBy.length) {
        copy.blockedBy = kept;
        changed = true;
        notes.push(`${copy.code || copy.id} 断开环内依赖`);
      }
    }
    if (changed) fixed += 1;
    return changed ? copy : task;
  });

  return { tasks: next, fixed, notes, at: now };
}
