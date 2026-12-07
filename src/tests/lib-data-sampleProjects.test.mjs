import test from "node:test";
import assert from "node:assert/strict";
import { makeProject, makeProjects, statuses, activeProjects, projectById, projectSummary } from "../data/sampleProjects.js";

test("sampleProjects.makeProject 用例1：构造一个项目样本", () => {
  assert.deepEqual(makeProject({name:'X'}).name, 'X');
});

test("sampleProjects.makeProject 用例2：构造一个项目样本", () => {
  assert.deepEqual(makeProject().status, 'active');
});

test("sampleProjects.makeProjects 用例1：批量生成项目", () => {
  assert.deepEqual(makeProjects(3).length, 3);
});

test("sampleProjects.makeProjects 用例2：批量生成项目", () => {
  assert.deepEqual(makeProjects(0), []);
});

test("sampleProjects.statuses 用例1：项目状态枚举", () => {
  assert.deepEqual(statuses().includes('archived'), true);
});

test("sampleProjects.activeProjects 用例1：筛选进行中项目", () => {
  assert.deepEqual(activeProjects([{status:'active'},{status:'archived'}]).length, 1);
});

test("sampleProjects.projectById 用例1：按 ID 找项目", () => {
  assert.deepEqual(projectById([{id:'p1'}], 'p1').id, 'p1');
});

test("sampleProjects.projectById 用例2：按 ID 找项目", () => {
  assert.deepEqual(projectById([], 'x'), null);
});

test("sampleProjects.projectSummary 用例1：项目摘要文本", () => {
  assert.deepEqual(projectSummary({name:'A',id:'p1'}), 'A（p1）');
});
