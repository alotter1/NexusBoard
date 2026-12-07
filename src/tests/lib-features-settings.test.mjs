import test from "node:test";
import assert from "node:assert/strict";
import { defaults, applySettings, validateSetting, normalizeSettings, toggleTheme, getSetting, setSetting, resetSettings, settingsSummary, changedKeys } from "../features/settings.js";

test("settings.defaults 用例1：默认设置", () => {
  assert.deepEqual(defaults().theme, 'light');
});

test("settings.applySettings 用例1：应用设置覆盖", () => {
  assert.deepEqual(applySettings({theme:'dark'}).theme, 'dark');
});

test("settings.validateSetting 用例1：校验单个设置", () => {
  assert.deepEqual(validateSetting('theme','dark'), true);
});

test("settings.validateSetting 用例2：校验单个设置", () => {
  assert.deepEqual(validateSetting('theme','x'), false);
});

test("settings.normalizeSettings 用例1：规范化设置", () => {
  assert.deepEqual(normalizeSettings({theme:'bad'}).theme, 'light');
});

test("settings.toggleTheme 用例1：切换主题", () => {
  assert.deepEqual(toggleTheme({theme:'light'}).theme, 'dark');
});

test("settings.getSetting 用例1：读取设置", () => {
  assert.deepEqual(getSetting({}, 'theme', 'light'), 'light');
});

test("settings.setSetting 用例1：写入设置", () => {
  assert.deepEqual(setSetting({}, 'x', 1).x, 1);
});

test("settings.resetSettings 用例1：重置为默认", () => {
  assert.deepEqual(resetSettings().theme, 'light');
});

test("settings.settingsSummary 用例1：设置摘要", () => {
  assert.deepEqual(settingsSummary({theme:'dark',pageSize:10}), 'dark · 10条/页');
});

test("settings.changedKeys 用例1：与默认不同的键", () => {
  assert.deepEqual(changedKeys({theme:'dark'}).includes('theme'), true);
});

test("settings.changedKeys 用例2：与默认不同的键", () => {
  assert.deepEqual(changedKeys(defaults(), defaults()), []);
});
