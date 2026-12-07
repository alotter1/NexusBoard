import test from "node:test";
import assert from "node:assert/strict";
import { inviteMember, removeMember, memberRoles, canEdit, canView, teamSize, assignTask, unassignTask, memberSummary, collaborationScore } from "../features/collaboration.js";

test("collaboration.inviteMember 用例1：邀请成员", () => {
  assert.deepEqual(inviteMember([], {id:'u1'}).length, 1);
});

test("collaboration.inviteMember 用例2：邀请成员", () => {
  assert.deepEqual(inviteMember([{id:'u1'}],{id:'u1'}).length, 1);
});

test("collaboration.removeMember 用例1：移除成员", () => {
  assert.deepEqual(removeMember([{id:'u1'}],'u1').length, 0);
});

test("collaboration.memberRoles 用例1：角色列表", () => {
  assert.deepEqual(memberRoles().includes('owner'), true);
});

test("collaboration.canEdit 用例1：是否可编辑", () => {
  assert.deepEqual(canEdit({role:'member'}), true);
});

test("collaboration.canEdit 用例2：是否可编辑", () => {
  assert.deepEqual(canEdit({role:'viewer'}), false);
});

test("collaboration.canView 用例1：是否可查看", () => {
  assert.deepEqual(canView({role:'viewer'}), true);
});

test("collaboration.teamSize 用例1：团队人数", () => {
  assert.deepEqual(teamSize([1,2]), 2);
});

test("collaboration.assignTask 用例1：分配任务", () => {
  assert.deepEqual(assignTask({id:'t1'},'u1').assignee, 'u1');
});

test("collaboration.unassignTask 用例1：取消分配", () => {
  assert.deepEqual(unassignTask({assignee:'u1'}).assignee, undefined);
});

test("collaboration.memberSummary 用例1：成员摘要", () => {
  assert.deepEqual(memberSummary([{role:'admin'},{role:'admin'}]).admin, 2);
});

test("collaboration.collaborationScore 用例1：协作分（有负责人的任务比例）", () => {
  assert.deepEqual(collaborationScore([{assignee:'u1'},{}]), 0.5);
});
