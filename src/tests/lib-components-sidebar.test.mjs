import test from "node:test";
import assert from "node:assert/strict";
import { navItems, activeItem, isCollapsed, toggleCollapsed, sectionOpen, toggleSection, badgeCount, visibleItems, navSummary, hoverClass } from "../components/sidebar.js";

test("sidebar.navItems 用例1：侧栏导航项", () => {
  assert.deepEqual(navItems().length, 4);
});

test("sidebar.activeItem 用例1：当前激活项", () => {
  assert.deepEqual(activeItem([{id:'board'}],'board').id, 'board');
});

test("sidebar.activeItem 用例2：当前激活项", () => {
  assert.deepEqual(activeItem([{id:'board'}],'x'), null);
});

test("sidebar.isCollapsed 用例1：侧栏是否折叠", () => {
  assert.deepEqual(isCollapsed({collapsed:true}), true);
});

test("sidebar.toggleCollapsed 用例1：切换折叠", () => {
  assert.deepEqual(toggleCollapsed({}).collapsed, true);
});

test("sidebar.sectionOpen 用例1：某分组是否展开", () => {
  assert.deepEqual(sectionOpen({},'views'), true);
});

test("sidebar.sectionOpen 用例2：某分组是否展开", () => {
  assert.deepEqual(sectionOpen({sections:{views:false}},'views'), false);
});

test("sidebar.toggleSection 用例1：切换分组展开", () => {
  assert.deepEqual(toggleSection({},'views').sections.views, false);
});

test("sidebar.badgeCount 用例1：分组徽标数", () => {
  assert.deepEqual(badgeCount({badges:{inbox:3}},'inbox'), 3);
});

test("sidebar.visibleItems 用例1：可见导航项", () => {
  assert.deepEqual(visibleItems([{id:'a'},{id:'b'}], i=>i.id==='a').length, 1);
});

test("sidebar.navSummary 用例1：导航摘要", () => {
  assert.deepEqual(navSummary([{id:'a'}]).count, 1);
});

test("sidebar.hoverClass 用例1：悬停类名", () => {
  assert.deepEqual(hoverClass(true), 'nav-hover');
});
