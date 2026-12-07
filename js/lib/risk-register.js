/**
 * risk-register — 从看板现状推导风险清单
 *
 * 为什么是「推导」而不是「登记」：让用户自己填风险表，最后一定没人填。
 * 这里只读现有任务与列，把已经存在的坏状态命名出来——逾期、无人认领、长期不动、WIP 溢出。
 *
 * 纯函数：输入 { tasks, columns, now }，输出排好序的风险数组；不读时间、不碰 DOM。
 */

const DAY = 86400000;
export const LEVELS = ["low", "medium", "high", "critical"];
export const LEVEL_LABEL = { low: "低", medium: "中", high: "高", critical: "严重" };
/** 与 PRIORITY_COLOR 同一套色感，但这里不引界面常量，保持纯逻辑层独立 */
export const LEVEL_TONE = { low: "muted", medium: "info", high: "warn", critical: "bad" };

/** 风险种类：每条规则一个，便于界面分组与测试定位 */
export const KINDS = {
  overdue: "逾期未完成",
  stalled: "长期停滞",
  unassigned: "高优先级无人认领",
  overWip: "阶段超载",
  dueSoon: "临近截止仍未动",
  orphan: "任务无所属",
};

const START_COLUMN_RANK = 0;

/**
 * 推导风险。
 * @param {{ tasks?: any[], columns?: any[], now?: number, stalledDays?: number }} input
 * @returns {Array<{ id: string, kind: string, level: string, title: string, detail: string, taskId: string, score: number }>}
 */
export function collectRisks(input = {}) {
  const tasks = Array.isArray(input.tasks) ? input.tasks : [];
  const columns = Array.isArray(input.columns) ? input.columns : [];
  const now = Number.isFinite(input.now) ? input.now : Date.now();
  const stalledDays = Number.isFinite(input.stalledDays) ? input.stalledDays : 14;
  const today = startOfDay(now);
  const columnById = new Map(columns.map((c) => [c.id, c]));
  const rankById = new Map(columns.map((c, i) => [c.id, i]));
  const lastRank = Math.max(0, columns.length - 2); // 末列视为「已完成」，不计停滞

  const risks = [];
  const push = (risk) => risks.push({ score: 0, ...risk, score: levelScore(risk.level) });

  for (const task of tasks) {
    if (!task || task.archived) continue;
    const done = Boolean(task.completedAt);
    const due = task.due ? startOfDay(new Date(task.due).getTime()) : null;
    const overdueDays = due !== null && !done ? Math.round((today - due) / DAY) : null;

    // 1. 逾期未完成：拖得越久越严重，7 天以上按严重处理
    if (overdueDays !== null && overdueDays > 0) {
      push({
        id: `overdue:${task.id}`,
        kind: "overdue",
        level: overdueDays > 7 ? "critical" : overdueDays > 3 ? "high" : "medium",
        title: task.title || "未命名任务",
        detail: `已逾期 ${overdueDays} 天${task.assignee ? `，负责人 ${task.assignee}` : "，且没有负责人"}`,
        taskId: task.id,
      });
    }

    if (done) continue;

    // 2. 高优先级无人认领：越重要越没人接，风险越大
    if (!task.assignee && (task.priority === "urgent" || task.priority === "high")) {
      push({
        id: `unassigned:${task.id}`,
        kind: "unassigned",
        level: task.priority === "urgent" ? "high" : "medium",
        title: task.title || "未命名任务",
        detail: `${task.priority === "urgent" ? "紧急" : "高"}优先级，但没有指定负责人`,
        taskId: task.id,
      });
    }

    // 3. 长期停滞：超过 N 天没有更新，且还卡在中间列
    const touched = Number(task.updatedAt) || Number(task.createdAt) || 0;
    const rank = rankById.get(task.columnId);
    if (touched && rank !== undefined && rank <= lastRank) {
      const idleDays = Math.floor((now - touched) / DAY);
      if (idleDays >= stalledDays) {
        push({
          id: `stalled:${task.id}`,
          kind: "stalled",
          level: idleDays >= stalledDays * 2 ? "high" : "medium",
          title: task.title || "未命名任务",
          detail: `已 ${idleDays} 天没有变动，仍停在「${columnById.get(task.columnId)?.name || "未知阶段"}」`,
          taskId: task.id,
        });
      }
    }

    // 4. 临近截止但一步没动：还在第一列，说明可能压根没排期
    if (due !== null && overdueDays !== null && overdueDays <= 0 && overdueDays >= -3 && rank === START_COLUMN_RANK) {
      push({
        id: `dueSoon:${task.id}`,
        kind: "dueSoon",
        level: "medium",
        title: task.title || "未命名任务",
        detail: `${-overdueDays} 天后到期，但还停在起始阶段`,
        taskId: task.id,
      });
    }

    // 5. 任务没有所属列：界面里根本不显示，属于静默丢失
    if (!columnById.has(task.columnId)) {
      push({
        id: `orphan:${task.id}`,
        kind: "orphan",
        level: "high",
        title: task.title || "未命名任务",
        detail: "所属阶段已不存在，任务不会出现在任何一列里",
        taskId: task.id,
      });
    }
  }

  // 6. 阶段超载：WIP 上限是用户自己设的承诺，超了就是风险
  for (const column of columns) {
    const limit = Number(column.wip) || 0;
    if (limit <= 0) continue;
    const count = tasks.filter((t) => t && !t.archived && !t.completedAt && t.columnId === column.id).length;
    if (count > limit) {
      push({
        id: `overWip:${column.id}`,
        kind: "overWip",
        level: count > limit * 2 ? "critical" : "high",
        title: `${column.name || "某阶段"}超出 WIP 上限`,
        detail: `在制 ${count} 张，上限 ${limit} 张，超出 ${count - limit} 张`,
        taskId: "",
        columnId: column.id,
      });
    }
  }

  return sortRisks(risks);
}

/** 排序：严重度降序，同级按种类稳定排序，保证两次渲染顺序一致 */
export function sortRisks(risks) {
  const kindRank = Object.keys(KINDS);
  return [...risks].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const ka = kindRank.indexOf(a.kind);
    const kb = kindRank.indexOf(b.kind);
    if (ka !== kb) return ka - kb;
    return String(a.id).localeCompare(String(b.id));
  });
}

/** 等级对应的分值，用于排序 */
export function levelScore(level) {
  const i = LEVELS.indexOf(level);
  return i < 0 ? 0 : i + 1;
}

/** 汇总：总数与各等级计数，给卡片抬头用 */
export function summarize(risks) {
  const list = Array.isArray(risks) ? risks : [];
  const byLevel = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const r of list) if (byLevel[r.level] !== undefined) byLevel[r.level] += 1;
  const worst = list.reduce((acc, r) => (levelScore(r.level) > levelScore(acc) ? r.level : acc), "low");
  return { total: list.length, byLevel, worst: list.length ? worst : "" };
}

/** 只留前 N 条：卡片里放不下十几条，其余用「还有 N 条」交代 */
export function topRisks(risks, limit = 5) {
  const list = sortRisks(Array.isArray(risks) ? risks : []);
  const n = Math.max(0, Number(limit) || 0);
  return { items: list.slice(0, n), rest: Math.max(0, list.length - n) };
}

function startOfDay(ms) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
