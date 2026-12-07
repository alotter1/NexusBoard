/**
 * approval — 轻量审批状态机（纯逻辑，不碰 DOM、不碰存储）
 *
 * 任务在协作里有一件事一直缺着：谁在等谁。评论能说「麻烦看下」，但说不清
 * 「现在轮到谁」。这里把它压成四个状态、四条边，边之外一律拒绝：
 *
 *   none（未提交） ──submit──▶ pending（待审）
 *   pending ──approve──▶ approved（已通过）
 *   pending ──reject───▶ rejected（已驳回）
 *   rejected ──submit──▶ pending（改完重提）
 *   pending / rejected / approved ──withdraw──▶ none
 *
 * 两条硬规则：
 *   1. 驳回必须写理由——没有理由的驳回等于没说，改的人无从下手；
 *   2. 已通过不能直接驳回，要先撤回。保留「通过之后被翻案」的痕迹。
 */

export const APPROVAL_STATES = ["none", "pending", "approved", "rejected"];

export const APPROVAL_LABEL = {
  none: "未提交",
  pending: "待审",
  approved: "已通过",
  rejected: "已驳回",
};

/** 与 css 既有的 tag 色调对齐：muted / warn / ok / bad */
export const APPROVAL_TONE = {
  none: "muted",
  pending: "warn",
  approved: "ok",
  rejected: "bad",
};

/** 动作表：from 是允许的前置状态，to 是目标状态 */
export const APPROVAL_ACTIONS = {
  submit: { from: ["none", "rejected"], to: "pending", label: "提交送审" },
  approve: { from: ["pending"], to: "approved", label: "通过" },
  reject: { from: ["pending"], to: "rejected", label: "驳回" },
  withdraw: { from: ["pending", "rejected", "approved"], to: "none", label: "撤回" },
};

/** 读入时补齐：老快照没有这个字段，渲染层要能假定结构完整 */
export function normalizeApproval(raw) {
  if (typeof raw === "string" && APPROVAL_STATES.includes(raw)) {
    return { state: raw, by: "", at: 0, note: "" };
  }
  if (!raw || typeof raw !== "object" || !APPROVAL_STATES.includes(raw.state)) {
    return { state: "none", by: "", at: 0, note: "" };
  }
  return {
    state: raw.state,
    by: typeof raw.by === "string" ? raw.by : "",
    at: Number.isFinite(raw.at) ? raw.at : 0,
    note: typeof raw.note === "string" ? raw.note : "",
  };
}

const EDGES = {
  none: ["pending"],
  pending: ["approved", "rejected", "none"],
  rejected: ["pending", "none"],
  approved: ["none"],
};

export function canTransition(from, to) {
  const list = EDGES[normalizeApproval(from).state];
  return Array.isArray(list) && list.includes(to);
}

/** 当前状态下可用的动作名（界面按这个渲染按钮，不自己判断状态） */
export function availableActions(state) {
  const cur = normalizeApproval(state).state;
  return Object.keys(APPROVAL_ACTIONS).filter((name) => APPROVAL_ACTIONS[name].from.includes(cur));
}

/**
 * 执行一次流转。返回新的 approval 对象，不修改入参。
 * @returns {{ok: boolean, approval: object, action: string, reason: string}}
 */
export function applyAction(current, action, { by = "", at = 0, note = "" } = {}) {
  const cur = normalizeApproval(current);
  const def = APPROVAL_ACTIONS[action];
  if (!def) return { ok: false, approval: cur, action, reason: `没有这个动作：${action}` };
  if (!def.from.includes(cur.state)) {
    return {
      ok: false,
      approval: cur,
      action,
      reason: `「${APPROVAL_LABEL[cur.state]}」状态不能执行「${def.label}」`,
    };
  }
  const text = String(note || "").trim();
  if (action === "reject" && !text) {
    return { ok: false, approval: cur, action, reason: "驳回必须填写理由" };
  }
  return {
    ok: true,
    action,
    reason: "",
    approval: {
      state: def.to,
      by: String(by || "").trim(),
      at: Number.isFinite(at) ? at : 0,
      note: text || (action === "withdraw" ? cur.note : ""),
    },
  };
}

/** 看板徽标：未提交不占地方，其余返回 {label, tone, title} */
export function approvalBadge(raw) {
  const a = normalizeApproval(raw);
  if (a.state === "none") return null;
  const who = a.by ? ` · ${a.by}` : "";
  const why = a.note ? ` · ${a.note}` : "";
  return {
    label: APPROVAL_LABEL[a.state],
    tone: APPROVAL_TONE[a.state],
    title: `${APPROVAL_LABEL[a.state]}${who}${why}`,
  };
}

/** 汇总：给「待我审」这类统计用 */
export function summarize(tasks) {
  const out = { none: 0, pending: 0, approved: 0, rejected: 0 };
  for (const t of Array.isArray(tasks) ? tasks : []) {
    const s = normalizeApproval(t?.approval).state;
    if (out[s] !== undefined) out[s] += 1;
  }
  return out;
}
