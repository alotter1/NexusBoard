import test from "node:test";
import assert from "node:assert/strict";
import { topbarItems, isVisible, toggleItem, breadcrumb, userLabel, notificationBadge, searchPlaceholder, themeIcon, topbarSummary, responsiveItems } from "../components/topbar.js";

test("topbar.topbarItems 用例1：顶栏元素", () => {
  assert.deepEqual(topbarItems().includes('search'), true);
});

test("topbar.isVisible 用例1：元素是否显示", () => {
  assert.deepEqual(isVisible(['search'],'search'), true);
});

test("topbar.toggleItem 用例1：切换元素显示", () => {
  assert.deepEqual(toggleItem(['a'],'b'), ['a','b']);
});

test("topbar.breadcrumb 用例1：面包屑文本", () => {
  assert.deepEqual(breadcrumb(['项目','看板']), '项目 / 看板');
});

test("topbar.userLabel 用例1：顶栏用户显示", () => {
  assert.deepEqual(userLabel({name:'admin'}), 'admin');
});

test("topbar.notificationBadge 用例1：通知徽标文本", () => {
  assert.deepEqual(notificationBadge(100), '99+');
});

test("topbar.notificationBadge 用例2：通知徽标文本", () => {
  assert.deepEqual(notificationBadge(3), '3');
});

test("topbar.searchPlaceholder 用例1：搜索框占位文本", () => {
  assert.deepEqual(searchPlaceholder('列表'), '在列表中搜索…');
});

test("topbar.themeIcon 用例1：主题按钮图标", () => {
  assert.deepEqual(themeIcon('dark'), '☀');
});

test("topbar.topbarSummary 用例1：顶栏摘要", () => {
  assert.deepEqual(topbarSummary(['search']).hasSearch, true);
});

test("topbar.responsiveItems 用例1：窄屏隐藏元素", () => {
  assert.deepEqual(responsiveItems(800).length, 3);
});
