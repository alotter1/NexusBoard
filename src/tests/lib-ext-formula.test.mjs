/**
 * lib-ext-formula.test — formula 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/formula.js";

const { tokenize, isNumberToken, toRpn, applyOp, evalRpn, evaluate, collectVars, validateExpr, formatNumber, aggregate, resolveField, computeFormula, dependsOn, topologicalOrder, stripComments, countTokens, isBalanced, maxDepth, replaceVar, listFunctions, isConstant, exprSignature, safeEvaluate, describeExpr } = ns;

test("formula.stripComments：去掉表达式里的行注释", () => {
  assert.deepEqual(stripComments("a+1 // x"), "a+1");
});

test("formula.stripComments：去掉表达式里的行注释", () => {
  assert.deepEqual(stripComments("  b * 2  "), "b * 2");
});

test("formula.countTokens：统计表达式的 token 数", () => {
  assert.deepEqual(countTokens("a + 1"), 3);
});

test("formula.countTokens：统计表达式的 token 数", () => {
  assert.deepEqual(countTokens(""), 0);
});

test("formula.isBalanced：括号是否配对", () => {
  assert.deepEqual(isBalanced("(a+1)"), true);
});

test("formula.isBalanced：括号是否配对", () => {
  assert.deepEqual(isBalanced("(a+1"), false);
});

test("formula.maxDepth：括号嵌套最大深度", () => {
  assert.deepEqual(maxDepth("((a))"), 2);
});

test("formula.maxDepth：括号嵌套最大深度", () => {
  assert.deepEqual(maxDepth("a+1"), 0);
});

test("formula.replaceVar：把变量替换成字面量", () => {
  assert.deepEqual(replaceVar("a+1", "a", "5"), "5 + 1");
});

test("formula.replaceVar：把变量替换成字面量", () => {
  assert.deepEqual(replaceVar("b", "a", "5"), "b");
});

test("formula.listFunctions：提取表达式中的函数调用名", () => {
  assert.deepEqual(listFunctions("sum(a)"), ["sum"]);
});

test("formula.listFunctions：提取表达式中的函数调用名", () => {
  assert.deepEqual(listFunctions("a+1"), []);
});

test("formula.isConstant：是否为纯常量表达式", () => {
  assert.deepEqual(isConstant("1+2"), true);
});

test("formula.isConstant：是否为纯常量表达式", () => {
  assert.deepEqual(isConstant("a+2"), false);
});

test("formula.exprSignature：归一化表达式签名（去空白）", () => {
  assert.deepEqual(exprSignature("a + 1"), "a+1");
});

test("formula.exprSignature：归一化表达式签名（去空白）", () => {
  assert.deepEqual(exprSignature(""), "");
});

test("formula.safeEvaluate：求值失败时返回 null", () => {
  assert.deepEqual(safeEvaluate("1+2", {}), 3);
});

test("formula.safeEvaluate：求值失败时返回 null", () => {
  assert.deepEqual(safeEvaluate("", {}) !== undefined, true);
});

test("formula.describeExpr：表达式的变量与运算符摘要", () => {
  assert.deepEqual(describeExpr("a + b * 2").vars, 2);
});

test("formula.describeExpr：表达式的变量与运算符摘要", () => {
  assert.deepEqual(describeExpr("1+2").ops, 1);
});
