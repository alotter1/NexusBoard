import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, isNumberToken, toRpn, applyOp, evalRpn, evaluate, collectVars, validateExpr, formatNumber, aggregate, resolveField, computeFormula, dependsOn, topologicalOrder } from "../../js/lib/formula.js";

test("formula.tokenize 用例1：把表达式切成 token 数组", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(tokenize('a + 1'), ['a','+','1']);
});

test("formula.tokenize 用例2：把表达式切成 token 数组", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(tokenize('(x*2)'), ['(','x','*','2',')']);
});

test("formula.isNumberToken 用例1：token 是否为数字字面量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(isNumberToken('1.5'), true);
});

test("formula.isNumberToken 用例2：token 是否为数字字面量", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(isNumberToken('a'), false);
});

test("formula.toRpn 用例1：把中缀表达式转逆波兰式（Shunting-yard）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(toRpn('a + b * 2'), ['a','b','2','*','+']);
});

test("formula.toRpn 用例2：把中缀表达式转逆波兰式（Shunting-yard）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(toRpn('(1+2)*3'), ['1','2','+','3','*']);
});

test("formula.applyOp 用例1：二元运算", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(applyOp('+', 2, 3), 5);
});

test("formula.applyOp 用例2：二元运算", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(applyOp('/', 1, 0), 0);
});

test("formula.evalRpn 用例1：求值逆波兰式", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(evalRpn(['a','2','*'], {a:3}), 6);
});

test("formula.evalRpn 用例2：求值逆波兰式", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(evalRpn(['1','2','+']), 3);
});

test("formula.evaluate 用例1：直接求值表达式", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(evaluate('a + b * 2', {a:1,b:3}), 7);
});

test("formula.evaluate 用例2：直接求值表达式", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(evaluate('10 / 0'), 0);
});

test("formula.collectVars 用例1：收集表达式中的变量名", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(collectVars('a + b * a'), ['a','b']);
});

test("formula.validateExpr 用例1：校验表达式括号配对", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(validateExpr('(1+2)'), true);
});

test("formula.validateExpr 用例2：校验表达式括号配对", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(validateExpr('(1+2'), false);
});

test("formula.validateExpr 用例3：校验表达式括号配对", () => {
  // 断言第 3 组输入的输出符合预期
  assert.deepEqual(validateExpr(''), false);
});

test("formula.formatNumber 用例1：格式化数值（去尾随零）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(formatNumber(1.500), '1.5');
});

test("formula.formatNumber 用例2：格式化数值（去尾随零）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(formatNumber(2, 2), '2');
});

test("formula.aggregate 用例1：聚合函数（sum/avg/min/max/count）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(aggregate([1,2,3],'sum'), 6);
});

test("formula.aggregate 用例2：聚合函数（sum/avg/min/max/count）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(aggregate([1,2,3],'avg'), 2);
});

test("formula.aggregate 用例3：聚合函数（sum/avg/min/max/count）", () => {
  // 断言第 3 组输入的输出符合预期
  assert.deepEqual(aggregate([],'count'), 0);
});

test("formula.resolveField 用例1：读取任务字段（含自定义字段）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(resolveField({hours:3},'hours'), 3);
});

test("formula.resolveField 用例2：读取任务字段（含自定义字段）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(resolveField({customFields:{x:5}},'custom.x'), 5);
});

test("formula.computeFormula 用例1：对任务求值公式字段", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(computeFormula({a:2,b:3},'a*b'), '6');
});

test("formula.dependsOn 用例1：表达式是否依赖某字段", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(dependsOn('a + b','b'), true);
});

test("formula.dependsOn 用例2：表达式是否依赖某字段", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(dependsOn('a','b'), false);
});

test("formula.topologicalOrder 用例1：按依赖关系排序公式字段", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(topologicalOrder({a:'b+1',b:'2'}), ['b','a']);
});
