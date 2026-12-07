import test from "node:test";
import assert from "node:assert/strict";
import { cardState, progressText, badgeClass, dueLabel, isSelected, ariaLabel, description, metaLine, hiddenByFilter, cardSummary } from "../components/card.js";

test("card.cardState 用例1：任务卡片展示状态", () => {
  assert.deepEqual(cardState({id:'t1',title:'A'}).title, 'A');
});

test("card.progressText 用例1：子任务进度文本", () => {
  assert.deepEqual(progressText({subtasks:[{done:true},{}]}), '1/2');
});

test("card.progressText 用例2：子任务进度文本", () => {
  assert.deepEqual(progressText({}), '');
});

test("card.badgeClass 用例1：优先级徽章类名", () => {
  assert.deepEqual(badgeClass('high'), 'badge-high');
});

test("card.dueLabel 用例1：到期标签", () => {
  assert.deepEqual(dueLabel({due:'2026-01-01'},'2026-01-02'), '已逾期');
});

test("card.isSelected 用例1：卡片是否选中", () => {
  assert.deepEqual(isSelected({id:'t1'},['t1']), true);
});

test("card.ariaLabel 用例1：卡片无障碍标签", () => {
  assert.deepEqual(ariaLabel({title:'A',done:true}), '任务 A，已完成');
});

test("card.description 用例1：卡片描述摘要", () => {
  assert.deepEqual(description({description:'abcdef'}, 3), 'abc…');
});

test("card.metaLine 用例1：卡片元信息行", () => {
  assert.deepEqual(metaLine({assignee:'u1',due:'2026-01-01'}), '@u1 · 2026-01-01');
});

test("card.hiddenByFilter 用例1：卡片是否被筛选隐藏", () => {
  assert.deepEqual(hiddenByFilter({priority:'low'},{priority:'high'}), true);
});

test("card.cardSummary 用例1：卡片集合摘要", () => {
  assert.deepEqual(cardSummary([{done:true}]).done, 1);
});
