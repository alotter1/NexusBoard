import test from "node:test";
import assert from "node:assert/strict";
import { steps, isComplete, completeStep, nextStep, progressRate, resetProgress, stepIndex, tipFor, shouldShow, formatProgress } from "../features/onboarding.js";

test("onboarding.steps 用例1：引导步骤", () => {
  assert.deepEqual(steps().includes('拖拽'), true);
});

test("onboarding.isComplete 用例1：引导是否完成", () => {
  assert.deepEqual(isComplete(steps()), true);
});

test("onboarding.isComplete 用例2：引导是否完成", () => {
  assert.deepEqual(isComplete([]), false);
});

test("onboarding.completeStep 用例1：完成一步", () => {
  assert.deepEqual(completeStep([], '登录'), ['登录']);
});

test("onboarding.nextStep 用例1：下一步", () => {
  assert.deepEqual(nextStep(['登录']), '建项目');
});

test("onboarding.nextStep 用例2：下一步", () => {
  assert.deepEqual(nextStep(steps()), null);
});

test("onboarding.progressRate 用例1：引导进度", () => {
  assert.deepEqual(progressRate([]), 0);
});

test("onboarding.resetProgress 用例1：重置引导", () => {
  assert.deepEqual(resetProgress(), []);
});

test("onboarding.stepIndex 用例1：步骤序号（从1起）", () => {
  assert.deepEqual(stepIndex('拖拽'), 4);
});

test("onboarding.tipFor 用例1：步骤提示", () => {
  assert.deepEqual(tipFor('登录'), '完成「登录」即可继续');
});

test("onboarding.shouldShow 用例1：是否应显示引导", () => {
  assert.deepEqual(shouldShow([]), true);
});

test("onboarding.formatProgress 用例1：进度文本", () => {
  assert.deepEqual(formatProgress(['登录']), '1/5');
});
