import test from "node:test";
import assert from "node:assert/strict";
import {
  APPROVAL_STATES,
  APPROVAL_ACTIONS,
  normalizeApproval,
  canTransition,
  availableActions,
  applyAction,
  approvalBadge,
  summarize,
} from "../../js/lib/approval.js";

test("normalizeApproval 补齐老数据与脏数据", () => {
  assert.deepEqual(normalizeApproval(undefined), { state: "none", by: "", at: 0, note: "" });
  assert.deepEqual(normalizeApproval("approved"), { state: "approved", by: "", at: 0, note: "" });
  assert.deepEqual(normalizeApproval({ state: "pending", by: "admin", at: 1, note: "看下" }), {
    state: "pending",
    by: "admin",
    at: 1,
    note: "看下",
  });
  assert.equal(normalizeApproval({ state: "乱写" }).state, "none");
  assert.equal(normalizeApproval(42).state, "none");
});

test("流转矩阵：四条边放行，其余全拒绝", () => {
  assert.equal(canTransition("none", "pending"), true);
  assert.equal(canTransition("pending", "approved"), true);
  assert.equal(canTransition("pending", "rejected"), true);
  assert.equal(canTransition("rejected", "pending"), true);
  assert.equal(canTransition("pending", "none"), true);
  assert.equal(canTransition("approved", "none"), true);
  // 边之外
  assert.equal(canTransition("none", "approved"), false);
  assert.equal(canTransition("approved", "rejected"), false);
  assert.equal(canTransition("rejected", "approved"), false);
});

test("已通过不能直接驳回，要先撤回", () => {
  const r = applyAction({ state: "approved" }, "reject", { note: "不行" });
  assert.equal(r.ok, false);
  assert.match(r.reason, /不能执行/);
});

test("驳回必须写理由", () => {
  const empty = applyAction({ state: "pending" }, "reject", { note: "   " });
  assert.equal(empty.ok, false);
  assert.match(empty.reason, /理由/);
  const ok = applyAction({ state: "pending" }, "reject", { note: "缺测试", by: "张三", at: 9 });
  assert.equal(ok.ok, true);
  assert.equal(ok.approval.state, "rejected");
  assert.equal(ok.approval.note, "缺测试");
  assert.equal(ok.approval.by, "张三");
});

test("applyAction 不修改入参，返回新对象", () => {
  const before = { state: "none", by: "", at: 0, note: "" };
  const r = applyAction(before, "submit", { by: "李四", at: 5 });
  assert.equal(r.ok, true);
  assert.equal(r.approval.state, "pending");
  assert.equal(before.state, "none");
  assert.notEqual(r.approval, before);
});

test("availableActions 跟着状态走", () => {
  assert.deepEqual(availableActions("none"), ["submit"]);
  assert.deepEqual(availableActions("pending").sort(), ["approve", "reject", "withdraw"]);
  assert.deepEqual(availableActions("rejected").sort(), ["submit", "withdraw"]);
  assert.deepEqual(availableActions("approved"), ["withdraw"]);
  assert.deepEqual(availableActions(undefined), ["submit"]);
});

test("approvalBadge 未提交不占地方", () => {
  assert.equal(approvalBadge({ state: "none" }), null);
  const badge = approvalBadge({ state: "rejected", by: "张三", note: "缺测试" });
  assert.equal(badge.label, "已驳回");
  assert.equal(badge.tone, "bad");
  assert.match(badge.title, /张三/);
  assert.match(badge.title, /缺测试/);
});

test("summarize 按状态计数，脏数据归到未提交", () => {
  const s = summarize([
    { approval: { state: "pending" } },
    { approval: { state: "pending" } },
    { approval: { state: "approved" } },
    {},
    null,
  ]);
  assert.deepEqual(s, { none: 2, pending: 2, approved: 1, rejected: 0 });
});

test("动作表只引用合法状态，且都有中文标签", () => {
  assert.deepEqual(APPROVAL_STATES, ["none", "pending", "approved", "rejected"]);
  for (const [name, def] of Object.entries(APPROVAL_ACTIONS)) {
    assert.ok(def.from.length > 0, `${name} 没有前置状态`);
    for (const s of def.from) assert.ok(APPROVAL_STATES.includes(s), `${name} 的前置状态非法：${s}`);
    assert.ok(APPROVAL_STATES.includes(def.to), `${name} 的目标状态非法：${def.to}`);
    assert.ok(def.label.length > 0, `${name} 缺标签`);
  }
});
