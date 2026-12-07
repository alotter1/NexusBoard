/**
 * automation — 自动化规则引擎（纯函数）
 *
 * 规则 = 触发器 + 条件列表 + 动作列表。
 * 约束：一次事件最多连锁 MAX_CHAIN 轮，且同一条规则对同一任务只执行一次，
 *       避免 A→B→A 这种互相触发的死循环。
 */
import { testCondition } from "./query/evaluator.js";

export const MAX_CHAIN = 5;

export const TRIGGERS = [
  { id: "task.created", label: "任务创建时", needsColumn: false },
  { id: "task.moved", label: "任务换列时", needsColumn: true },
  { id: "task.updated", label: "任务更新时", needsColumn: false },
  { id: "task.completed", label: "任务完成时", needsColumn: false },
  { id: "app.start", label: "每次启动时", needsColumn: false },
];

export const ACTIONS = [
  { id: "setPriority", label: "设置优先级", valueHint: "low / medium / high / urgent" },
  { id: "setAssignee", label: "指派负责人", valueHint: "成员名，留空表示清空" },
  { id: "addTag", label: "添加标签", valueHint: "标签名" },
  { id: "removeTag", label: "移除标签", valueHint: "标签名" },
  { id: "setDue", label: "设置截止日", valueHint: "相对今天的天数，如 3" },
  { id: "moveTo", label: "移动到列", valueHint: "目标列" },
  { id: "comment", label: "添加评论", valueHint: "评论内容" },
  { id: "addSubtask", label: "添加子任务", valueHint: "子任务标题" },
  { id: "notify", label: "发送通知", valueHint: "通知标题" },
  { id: "archive", label: "归档任务", valueHint: "无需取值" },
];

export const CONDITION_FIELDS = [
  "priority", "assignee", "tag", "due", "estimate", "title", "status", "column", "done",
];

const OPS = ["=", "!=", "~", ">", ">=", "<", "<=", "in", "not in"];

const DAY = 86400000;

function conditionToAst(cond) {
  if (!cond || !cond.field || !cond.op) return null;
  const raw = String(cond.value ?? "").trim();
  let value;
  if (cond.op === "in" || cond.op === "not in") {
    const items = raw.split(/[,，]/).map((s) => s.trim()).filter(Boolean);
    value = {
      kind: "list",
      items: items.map((s) => ({ kind: /^-?\d+(\.\d+)?$/.test(s) ? "number" : "string", value: /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s })),
    };
  } else if (/^-?\d+(\.\d+)?$/.test(raw)) {
    value = { kind: "number", value: Number(raw) };
  } else if (raw === "true" || raw === "false") {
    value = { kind: "bool", value: raw === "true" };
  } else {
    value = { kind: "string", value: raw };
  }
  return { type: "cmp", field: cond.field, op: cond.op, value };
}

/** 规则结构校验；返回 { ok, errors[] } */
export function validateRule(rule) {
  const errors = [];
  if (!rule || typeof rule !== "object") return { ok: false, errors: ["规则为空"] };
  if (!String(rule.name || "").trim()) errors.push("规则名称不能为空");
  if (!TRIGGERS.some((t) => t.id === rule.trigger?.type)) errors.push("触发器无效");
  if (rule.trigger?.type === "task.moved" && !rule.trigger?.toColumnId) errors.push("换列触发需要指定目标列");
  for (const cond of rule.conditions || []) {
    if (!CONDITION_FIELDS.includes(cond.field)) errors.push(`条件字段无效：${cond.field}`);
    if (!OPS.includes(cond.op)) errors.push(`条件运算符无效：${cond.op}`);
    if (cond.op !== "in" && cond.op !== "not in" && cond.value === "") errors.push("条件取值不能为空");
  }
  if (!Array.isArray(rule.actions) || !rule.actions.length) errors.push("至少需要一个动作");
  for (const act of rule.actions || []) {
    if (!ACTIONS.some((a) => a.id === act.type)) errors.push(`动作无效：${act.type}`);
    if (["setPriority", "addTag", "removeTag", "moveTo"].includes(act.type) && !String(act.value ?? "").trim()) {
      errors.push(`动作「${act.type}」需要取值`);
    }
  }
  return { ok: errors.length === 0, errors };
}

/** 触发器是否命中本次事件 */
export function matchTrigger(rule, event) {
  if (!rule || rule.enabled === false) return false;
  const trigger = rule.trigger || {};
  if (trigger.type !== event.type) return false;
  if (trigger.type === "task.moved" && trigger.toColumnId && trigger.toColumnId !== event.toColumnId) return false;
  return true;
}

export function matchConditions(rule, task, ctx) {
  const list = rule.conditions || [];
  if (!list.length) return true;
  return list.every((cond) => {
    const ast = conditionToAst(cond);
    return ast ? testCondition(ast, task, ctx) : true;
  });
}

const PRIORITY_LABEL = { low: "低", medium: "中", high: "高", urgent: "紧急" };

function defaultDue(offset) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * 应用动作到任务副本。
 * 返回 { changes[], notifications[] }；不直接修改传入对象。
 */
function applyActions(task, actions, ctx) {
  const next = { ...task, tags: [...(task.tags || [])], subtasks: [...(task.subtasks || [])] };
  const changes = [];
  const notifications = [];

  for (const action of actions || []) {
    const value = String(action.value ?? "").trim();
    switch (action.type) {
      case "setPriority":
        if (PRIORITY_LABEL[value] && next.priority !== value) {
          next.priority = value;
          changes.push(`优先级改为${PRIORITY_LABEL[value]}`);
        }
        break;
      case "setAssignee":
        if ((next.assignee || "") !== value) {
          next.assignee = value;
          changes.push(`负责人改为${value || "未分配"}`);
        }
        break;
      case "addTag":
        if (value && !next.tags.includes(value)) {
          next.tags.push(value);
          changes.push(`添加标签「${value}」`);
        }
        break;
      case "removeTag":
        if (next.tags.includes(value)) {
          next.tags = next.tags.filter((tag) => tag !== value);
          changes.push(`移除标签「${value}」`);
        }
        break;
      case "setDue": {
        const offset = Number.parseInt(value, 10);
        if (Number.isFinite(offset)) {
          const due = defaultDue(offset);
          if (next.due !== due) {
            next.due = due;
            changes.push(`截止日改为 ${due}`);
          }
        }
        break;
      }
      case "moveTo": {
        const col = (ctx.columns || []).find((c) => c.id === value);
        if (col && next.columnId !== col.id) {
          next.columnId = col.id;
          changes.push(`移动到「${col.name}」`);
        }
        break;
      }
      case "comment":
        if (value) {
          next.comments = [{ id: `auto_${Date.now()}`, author: "自动化规则", text: value, at: Date.now() }, ...(next.comments || [])];
          changes.push("添加评论");
        }
        break;
      case "addSubtask":
        if (value) {
          next.subtasks.push({ text: value, done: false });
          changes.push(`添加子任务「${value}」`);
        }
        break;
      case "notify":
        notifications.push({
          title: value || "自动化提醒",
          body: `规则「${ctx.ruleName || ""}」触发了任务 ${next.code || next.title}`,
          taskId: next.id,
        });
        changes.push("发送通知");
        break;
      case "archive":
        if (!next.archived) {
          next.archived = true;
          changes.push("归档任务");
        }
        break;
      default:
        break;
    }
  }

  return { task: next, changes, notifications };
}

/**
 * 执行所有命中规则。
 * 返回 { task, fires:[{ruleId,name,changes}], notifications[] }，task 为应用后的副本。
 */
export function runRules(rules, task, event, ctx = {}) {
  let current = { ...task };
  const fires = [];
  const notifications = [];
  const fired = new Set();
  const context = { ...ctx, columns: ctx.columns || [], now: ctx.now || Date.now() };

  for (let pass = 0; pass < MAX_CHAIN; pass += 1) {
    let changed = false;
    for (const rule of rules || []) {
      if (fired.has(rule.id)) continue;
      if (!matchTrigger(rule, event)) continue;
      if (!matchConditions(rule, current, context)) continue;

      const result = applyActions(current, rule.actions, { ...context, ruleName: rule.name });
      fired.add(rule.id);
      if (!result.changes.length) continue;

      current = result.task;
      fires.push({ ruleId: rule.id, name: rule.name, changes: result.changes });
      notifications.push(...result.notifications);
      changed = true;
    }
    if (!changed) break;
  }

  return { task: current, fires, notifications };
}

/** 界面上的一行摘要 */
export function describeRule(rule) {
  const trigger = TRIGGERS.find((t) => t.id === rule?.trigger?.type)?.label || "未知触发";
  const cond = (rule?.conditions || []).map((c) => `${c.field} ${c.op} ${c.value}`).join(" 且 ");
  const act = (rule?.actions || []).map((a) => ACTIONS.find((x) => x.id === a.type)?.label || a.type).join("、");
  return `${trigger}${cond ? ` · 当 ${cond}` : ""} → ${act || "无动作"}`;
}
