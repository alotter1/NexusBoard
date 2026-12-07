import test from "node:test";
import assert from "node:assert/strict";
import { makeProject, renameProject, archiveProject, activeProjects, projectById, projectStats, sortByCreated, canDelete, statusLabel, projectSummary } from "../features/project.js";

test("project.makeProject 用例1：构造项目", () => {
  assert.deepEqual(makeProject('X').name, 'X');
});

test("project.renameProject 用例1：重命名项目", () => {
  assert.deepEqual(renameProject({},'Y').name, 'Y');
});

test("project.archiveProject 用例1：归档项目", () => {
  assert.deepEqual(archiveProject({}).status, 'archived');
});

test("project.activeProjects 用例1：进行中的项目", () => {
  assert.deepEqual(activeProjects([{status:'active'},{}]).length, 1);
});

test("project.projectById 用例1：按 ID 找项目", () => {
  assert.deepEqual(projectById([{id:'p1'}],'p1').id, 'p1');
});

test("project.projectStats 用例1：项目统计", () => {
  assert.deepEqual(projectStats([{status:'active'}],[]).active, 1);
});

test("project.sortByCreated 用例1：按创建时间排序", () => {
  assert.deepEqual(sortByCreated([{createdAt:'b'},{createdAt:'a'}]).map(p=>p.createdAt), ['a','b']);
});

test("project.canDelete 用例1：项目是否可删（无任务）", () => {
  assert.deepEqual(canDelete({id:'p1'},[{projectId:'p1'}]), false);
});

test("project.statusLabel 用例1：状态中文名", () => {
  assert.deepEqual(statusLabel({status:'active'}), '进行中');
});

test("project.projectSummary 用例1：项目摘要", () => {
  assert.deepEqual(projectSummary({id:'p1',name:'A'},[{projectId:'p1',done:true}]).done, 1);
});
