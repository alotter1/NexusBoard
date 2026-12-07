import test from "node:test";
import assert from "node:assert/strict";
import { themes, isDark, next, cssVars, contrastText, normalize, systemTheme, themeLabel, mergedVars, isValidTheme } from "../features/theme.js";

test("theme.themes 用例1：主题列表", () => {
  assert.deepEqual(themes(), ['light','dark']);
});

test("theme.isDark 用例1：是否深色主题", () => {
  assert.deepEqual(isDark('dark'), true);
});

test("theme.isDark 用例2：是否深色主题", () => {
  assert.deepEqual(isDark('light'), false);
});

test("theme.next 用例1：切换主题", () => {
  assert.deepEqual(next('light'), 'dark');
});

test("theme.cssVars 用例1：主题 CSS 变量", () => {
  assert.deepEqual(cssVars('dark').bg, '#1a1a1a');
});

test("theme.cssVars 用例2：主题 CSS 变量", () => {
  assert.deepEqual(cssVars('light').bg, '#ffffff');
});

test("theme.contrastText 用例1：主题主文本色", () => {
  assert.deepEqual(contrastText('dark'), '#eee');
});

test("theme.normalize 用例1：规范化主题", () => {
  assert.deepEqual(normalize('x'), 'light');
});

test("theme.normalize 用例2：规范化主题", () => {
  assert.deepEqual(normalize('dark'), 'dark');
});

test("theme.systemTheme 用例1：按系统偏好返回主题", () => {
  assert.deepEqual(systemTheme(true), 'dark');
});

test("theme.themeLabel 用例1：主题中文名", () => {
  assert.deepEqual(themeLabel('dark'), '深色');
});

test("theme.mergedVars 用例1：合并主题变量", () => {
  assert.deepEqual(mergedVars('light',{accent:'red'}).accent, 'red');
});

test("theme.isValidTheme 用例1：是否合法主题", () => {
  assert.deepEqual(isValidTheme('dark'), true);
});

test("theme.isValidTheme 用例2：是否合法主题", () => {
  assert.deepEqual(isValidTheme('blue'), false);
});
