import test from "node:test";
import assert from "node:assert/strict";
import { makeTemplate, fromProject, applyTemplate, templateNames, findTemplate, taskCount, renameTemplate, duplicate, templateSummary, isEmpty } from "../features/template.js";

test("template.makeTemplate 用例1：构造模板", () => {
  assert.deepEqual(makeTemplate('X').name, 'X');
});

test("template.fromProject 用例1：从项目抽取模板", () => {
  assert.deepEqual(fromProject({name:'P'},[]).name, 'P');
});

test("template.applyTemplate 用例1：应用模板生成任务", () => {
  assert.deepEqual(applyTemplate({tasks:[{title:'A'}]},'p1')[0].projectId, 'p1');
});

test("template.templateNames 用例1：模板名列表", () => {
  assert.deepEqual(templateNames([{name:'A'}]).length, 1);
});

test("template.findTemplate 用例1：按名查找模板", () => {
  assert.deepEqual(findTemplate([{name:'A'}],'A').name, 'A');
});

test("template.taskCount 用例1：模板任务数", () => {
  assert.deepEqual(taskCount({tasks:[1,2]}), 2);
});

test("template.renameTemplate 用例1：重命名模板", () => {
  assert.deepEqual(renameTemplate({},'Y').name, 'Y');
});

test("template.duplicate 用例1：复制模板", () => {
  assert.deepEqual(duplicate({name:'A'},'tpl-2').name, 'A 副本');
});

test("template.templateSummary 用例1：模板摘要", () => {
  assert.deepEqual(templateSummary({name:'A',tasks:[1]}).tasks, 1);
});

test("template.isEmpty 用例1：模板是否为空", () => {
  assert.deepEqual(isEmpty({tasks:[]}), true);
});
