import test from "node:test";
import assert from "node:assert/strict";
import { makeRisk, levels, riskScore, classify, highRisks, mitigate, sortByScore, riskSummary, isAccepted, ownerOf } from "../features/risk.js";

test("risk.makeRisk 用例1：构造风险", () => {
  assert.deepEqual(makeRisk('X').title, 'X');
});

test("risk.levels 用例1：风险等级", () => {
  assert.deepEqual(levels()[3], 'critical');
});

test("risk.riskScore 用例1：风险分数（概率×影响）", () => {
  assert.deepEqual(riskScore({probability:3,impact:4}), 12);
});

test("risk.classify 用例1：按分数分级", () => {
  assert.deepEqual(classify({probability:3,impact:4}), 'critical');
});

test("risk.classify 用例2：按分数分级", () => {
  assert.deepEqual(classify({}), 'low');
});

test("risk.highRisks 用例1：高风险列表", () => {
  assert.deepEqual(highRisks([{probability:3,impact:4}]).length, 1);
});

test("risk.mitigate 用例1：添加缓解措施", () => {
  assert.deepEqual(mitigate({},'加测试').mitigated, true);
});

test("risk.sortByScore 用例1：按风险分数降序", () => {
  assert.deepEqual(sortByScore([{probability:1,impact:1},{probability:3,impact:3}])[0].probability, 3);
});

test("risk.riskSummary 用例1：风险摘要", () => {
  assert.deepEqual(riskSummary([{level:'high'}]).high, 1);
});

test("risk.isAccepted 用例1：是否已接受", () => {
  assert.deepEqual(isAccepted({accepted:true}), true);
});

test("risk.ownerOf 用例1：负责人", () => {
  assert.deepEqual(ownerOf({owner:'u1'}), 'u1');
});
