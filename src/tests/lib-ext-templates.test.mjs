/**
 * lib-ext-templates.test — templates 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/templates.js";

const { makeTemplate, addItem, addVar, render, instantiate, cloneTemplate, validateTemplate, missingVars, byKind, templateSummary, mergeTemplates, templateById, kindCount, varCount, renderWith, instantiateMany, templateLabel, varNames, templateToJson, templateSize, listKinds } = ns;

test("templates.templateById：按 id 取模板", () => {
  assert.deepEqual(templateById([{id:"a"}], "a").id, "a");
});

test("templates.templateById：按 id 取模板", () => {
  assert.deepEqual(templateById([], "a"), null);
});

test("templates.kindCount：某类模板数量", () => {
  assert.deepEqual(kindCount([{kind:"project"},{kind:"task"}], "project"), 1);
});

test("templates.kindCount：某类模板数量", () => {
  assert.deepEqual(kindCount([], "x"), 0);
});

test("templates.varCount：模板变量数", () => {
  assert.deepEqual(varCount({vars:["a","b"]}), 2);
});

test("templates.varCount：模板变量数", () => {
  assert.deepEqual(varCount({}), 0);
});

test("templates.renderWith：用变量渲染模板文本", () => {
  assert.deepEqual(typeof renderWith({body:"Hi"}, {}), "string");
});

test("templates.renderWith：用变量渲染模板文本", () => {
  assert.deepEqual(renderWith({body:"Hi"}, {}), "Hi");
});

test("templates.instantiateMany：批量实例化", () => {
  assert.deepEqual(instantiateMany({id:"t"}, 3).length, 3);
});

test("templates.instantiateMany：批量实例化", () => {
  assert.deepEqual(instantiateMany({}, 0).length, 0);
});

test("templates.templateLabel：模板显示名", () => {
  assert.deepEqual(templateLabel({name:"A"}), "A");
});

test("templates.templateLabel：模板显示名", () => {
  assert.deepEqual(templateLabel({}), "未命名模板");
});

test("templates.varNames：变量名列表", () => {
  assert.deepEqual(varNames({vars:["a"]}), ["a"]);
});

test("templates.varNames：变量名列表", () => {
  assert.deepEqual(varNames({}), []);
});

test("templates.templateToJson：模板序列化", () => {
  assert.deepEqual(typeof templateToJson({}), "string");
});

test("templates.templateToJson：模板序列化", () => {
  assert.deepEqual(templateToJson({}), "{}");
});

test("templates.templateSize：模板条目数", () => {
  assert.deepEqual(templateSize({items:[1,2]}), 2);
});

test("templates.templateSize：模板条目数", () => {
  assert.deepEqual(templateSize({}), 0);
});

test("templates.listKinds：全部模板类型", () => {
  assert.deepEqual(listKinds([{kind:"a"},{kind:"a"}]), ["a"]);
});

test("templates.listKinds：全部模板类型", () => {
  assert.deepEqual(listKinds([]), []);
});
