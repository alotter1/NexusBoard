import test from "node:test";
import assert from "node:assert/strict";
import { activeChips, removeChip, clearAll, hasActive, keywordInput, priorityOptions, filterBarSummary, tagChip, mergeKeyword, countActive } from "../components/filterBar.js";

test("filterBar.activeChips 用例1：生成生效筛选标签", () => {
  assert.deepEqual(activeChips({keyword:'x'}).length, 1);
});

test("filterBar.removeChip 用例1：移除一个筛选条件", () => {
  assert.deepEqual(removeChip({keyword:'x',priority:'high'},'keyword').keyword, undefined);
});

test("filterBar.clearAll 用例1：清空筛选", () => {
  assert.deepEqual(clearAll().keyword, '');
});

test("filterBar.hasActive 用例1：是否有生效筛选", () => {
  assert.deepEqual(hasActive({}), false);
});

test("filterBar.hasActive 用例2：是否有生效筛选", () => {
  assert.deepEqual(hasActive({keyword:'x'}), true);
});

test("filterBar.keywordInput 用例1：关键词输入框值", () => {
  assert.deepEqual(keywordInput({keyword:'x'}), 'x');
});

test("filterBar.priorityOptions 用例1：优先级筛选项", () => {
  assert.deepEqual(priorityOptions().length, 3);
});

test("filterBar.filterBarSummary 用例1：筛选栏摘要", () => {
  assert.deepEqual(filterBarSummary({}), '全部任务');
});

test("filterBar.tagChip 用例1：标签筛选芯片", () => {
  assert.deepEqual(tagChip('a').label, '#a');
});

test("filterBar.mergeKeyword 用例1：合并关键词", () => {
  assert.deepEqual(mergeKeyword({},'x').keyword, 'x');
});

test("filterBar.countActive 用例1：生效筛选数", () => {
  assert.deepEqual(countActive({keyword:'x',priority:'high'}), 2);
});
