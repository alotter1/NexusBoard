/**
 * workflow — 列流转规则（进入列之前的硬校验）
 *
 * 与列头 WIP 的区别：WIP 只提示、不拦人；流转规则是硬门槛，校验不过就不写入。
 * 规则结构：{ [columnId]: { requireFields[], maxWip, forbidFrom[] }, __global: { blockDoneWithOpenDeps } }
 */
export const REQUIRE_FIELDS = [
  { id: "assignee", label: "负责人" },
  { id: "estimate", label: "预估工时" },
  { id: "due", label: "截止日期" },
  { id: "tags", label: "标签" },
  { id: "desc", label: "描述" },
  { id: "subtasks", label: "子任务" },
  { id: "blockedBy", label: "前置任务" },
];

export function normalizeWorkflow(raw) {
  if (!raw || typeof raw !== "object") return { __global: { blockDoneWithOpenDeps: false } };
  const out = { __global: { blockDoneWithOpenDeps: !!raw.__global?.blockDoneWithOpenDeps } };
  for (const [key, value] of Object.entries(raw)) {
    if (key === "__global" || !value || typeof value !== "object") continue;
    out[key] = {
      requireFields: Array.isArray(value.requireFields)
        ? value.requireFields.filter((f) => typeof f === "string")
        : [],
      maxWip: Math.max(0, Number(value.maxWip) || 0),
      forbidFrom: Array.isArray(value.forbidFrom) ? value.forbidFrom.filter((f) => typeof f === "string") : [],
    };
  }
  return out;
}

function isEmptyValue(field, task) {
  switch (field) {
    case "assignee": return !String(task.assignee || "").trim();
    case "estimate": return !(Number(task.estimate) > 0);
    case "due": return !task.due;
    case "tags": return !(task.tags || []).length;
    case "desc": return !String(task.desc || "").trim();
    case "subtasks": return !(task.subtasks || []).length;
    case "blockedBy": return !(task.blockedBy || []).length;
    default:
      if (field.startsWith("field.")) {
        const key = field.slice(6);
        const value = task.fields?.[key];
        return value === "" || value == null || value === false;
      }
      return false;
  }
}

export function fieldLabel(field, customFields = []) {
  if (field.startsWith("field.")) {
    const key = field.slice(6);
    return customFields.find((f) => f.key === key)?.label || key;
  }
  return REQUIRE_FIELDS.find((f) => f.id === field)?.label || field;
}

/**
 * 校验一次流转。
 * 返回 { ok, reason, missing[] }；reason 直接用于 toast。
 */
export function checkTransition({ task, toColumnId, columns = [], workflow = {}, customFields = [], tasks = [] }) {
  const target = columns.find((c) => c.id === toColumnId);
  if (!target) return { ok: false, reason: "目标列不存在", missing: [] };
  if (task.columnId === toColumnId) return { ok: true, reason: "", missing: [] };

  const rule = workflow[toColumnId] || {};
  const fromName = columns.find((c) => c.id === task.columnId)?.name || "原列";

  if ((rule.forbidFrom || []).includes(task.columnId)) {
    return { ok: false, reason: `规则不允许从「${fromName}」直接进入「${target.name}」`, missing: [] };
  }

  const missing = (rule.requireFields || []).filter((field) => isEmptyValue(field, task));
  if (missing.length) {
    return {
      ok: false,
      reason: `进入「${target.name}」前需要先补：${missing.map((f) => fieldLabel(f, customFields)).join("、")}`,
      missing,
    };
  }

  if (rule.maxWip > 0) {
    const count = (tasks || []).filter((t) => t.columnId === toColumnId && !t.archived && t.id !== task.id).length;
    if (count + 1 > rule.maxWip) {
      return { ok: false, reason: `「${target.name}」最多容纳 ${rule.maxWip} 个任务，当前已满`, missing: [] };
    }
  }

  if (workflow.__global?.blockDoneWithOpenDeps && /完成|done/i.test(target.name)) {
    const open = (task.blockedBy || [])
      .map((id) => (tasks || []).find((t) => t.id === id))
      .filter((t) => t && !t.completedAt && !t.archived);
    if (open.length) {
      return { ok: false, reason: `还有 ${open.length} 个前置任务未完成，不能直接完成`, missing: [] };
    }
  }

  return { ok: true, reason: "", missing: [] };
}
