import test from "node:test";
import assert from "node:assert/strict";
import { validateRule, matchTrigger, evaluateCondition, matchConditions, applyAction, runActions, shouldRun, describeRule, isEnabled, sortRules } from "../features/automation.js";

test("automation.validateRule 用例1：校验规则，返回错误或 null", () => {
  assert.deepEqual(validateRule({}), '缺少触发器');
});

test("automation.validateRule 用例2：校验规则，返回错误或 null", () => {
  assert.deepEqual(validateRule({trigger:'x',actions:[]}), null);
});

test("automation.matchTrigger 用例1：触发器是否匹配", () => {
  assert.deepEqual(matchTrigger({trigger:'create'},'create'), true);
});

test("automation.evaluateCondition 用例1：单条件求值", () => {
  assert.deepEqual(evaluateCondition({field:'p',op:'eq',value:'high'},{p:'high'}), true);
});

test("automation.matchConditions 用例1：所有条件是否成立", () => {
  assert.deepEqual(matchConditions({conditions:[{field:'p',op:'eq',value:'high'}]},{p:'high'}), true);
});

test("automation.applyAction 用例1：应用单个动作", () => {
  assert.deepEqual(applyAction({type:'tag',value:'x'}, {tags:[]}).tags, ['x']);
});

test("automation.runActions 用例1：依次应用动作", () => {
  assert.deepEqual(runActions([{type:'priority',value:'high'}], {}).priority, 'high');
});

test("automation.shouldRun 用例1：规则是否应触发", () => {
  assert.deepEqual(shouldRun({trigger:'create',conditions:[]},'create',{}), true);
});

test("automation.describeRule 用例1：规则中文摘要", () => {
  assert.deepEqual(describeRule({trigger:'create',actions:[1,2]}), '当 create 时执行 2 个动作');
});

test("automation.isEnabled 用例1：规则是否启用", () => {
  assert.deepEqual(isEnabled({enabled:false}), false);
});

test("automation.isEnabled 用例2：规则是否启用", () => {
  assert.deepEqual(isEnabled({}), true);
});

test("automation.sortRules 用例1：按优先级排序", () => {
  assert.deepEqual(sortRules([{order:2},{order:1}]).map(r=>r.order), [1,2]);
});
