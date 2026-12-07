import test from "node:test";
import assert from "node:assert/strict";
import { tabs, activeTab, nextTab, ariaSelected, tabIndex, tabPanelId, visiblePanel, isFirst, isLast, tabsSummary } from "../components/tabs.js";

test("tabs.tabs 用例1：标签页定义", () => {
  assert.deepEqual(tabs().length, 3);
});

test("tabs.activeTab 用例1：当前标签", () => {
  assert.deepEqual(activeTab('comments').label, '评论');
});

test("tabs.nextTab 用例1：相邻标签", () => {
  assert.deepEqual(nextTab('detail', 1).id, 'comments');
});

test("tabs.ariaSelected 用例1：aria-selected 值", () => {
  assert.deepEqual(ariaSelected({id:'a'},'a'), 'true');
});

test("tabs.tabIndex 用例1：tabindex 值（键盘可达）", () => {
  assert.deepEqual(tabIndex({id:'a'},'a'), '0');
});

test("tabs.tabPanelId 用例1：面板 id", () => {
  assert.deepEqual(tabPanelId({id:'detail'}), 'panel-detail');
});

test("tabs.visiblePanel 用例1：当前可见面板", () => {
  assert.deepEqual(visiblePanel('history'), 'history');
});

test("tabs.isFirst 用例1：是否首个标签", () => {
  assert.deepEqual(isFirst('detail'), true);
});

test("tabs.isLast 用例1：是否末个标签", () => {
  assert.deepEqual(isLast('history'), true);
});

test("tabs.tabsSummary 用例1：标签栏摘要", () => {
  assert.deepEqual(tabsSummary('comments'), '评论 (2/3)');
});
