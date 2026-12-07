import test from "node:test";
import assert from "node:assert/strict";
import { makeTemplate, addItem, addVar, render, instantiate, cloneTemplate, validateTemplate, missingVars, byKind, templateSummary, mergeTemplates } from "../../js/lib/templates.js";

test("templates.makeTemplate 用例1：构造模板", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeTemplate('t1','X').kind, 'project');
});

test("templates.addItem 用例1：向模板添加条目", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(addItem({}, {title:'A'}).items.length, 1);
});

test("templates.addVar 用例1：添加模板变量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(addVar({},'x').vars, ['x']);
});

test("templates.render 用例1：渲染模板文本（替换 {{var}}）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(render({body:'Hi {{name}}'}, {name:'A'}), 'Hi A');
});

test("templates.instantiate 用例1：从模板实例化任务", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(instantiate({items:[{title:'{{name}}'}]},{name:'A'})[0].title, 'A');
});

test("templates.cloneTemplate 用例1：复制模板", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(cloneTemplate({name:'A'},'t2').name, 'A 副本');
});

test("templates.validateTemplate 用例1：校验模板结构", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(validateTemplate({}), '缺少 id');
});

test("templates.validateTemplate 用例2：校验模板结构", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(validateTemplate({id:'t1',name:'A'}), null);
});

test("templates.missingVars 用例1：模板缺失变量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(missingVars({vars:['a','b']},{a:1}), ['b']);
});

test("templates.byKind 用例1：按类型筛选模板", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(byKind([{kind:'project'}],'project').length, 1);
});

test("templates.templateSummary 用例1：模板库摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(templateSummary([{kind:'project'}]).total, 1);
});

test("templates.mergeTemplates 用例1：合并两个模板的条目", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(mergeTemplates({items:[1]},{items:[2]}).items.length, 2);
});
