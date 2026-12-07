import test from "node:test";
import assert from "node:assert/strict";
import { variantClass, sizeClass, buttonProps, isDanger, withLoading, iconButtonAria, splitLabel, confirmText, buttonGroup, shortcutHint } from "../components/button.js";

test("button.variantClass 用例1：变体类名", () => {
  assert.deepEqual(variantClass('danger'), 'btn-danger');
});

test("button.variantClass 用例2：变体类名", () => {
  assert.deepEqual(variantClass('x'), 'btn-primary');
});

test("button.sizeClass 用例1：尺寸类名", () => {
  assert.deepEqual(sizeClass('sm'), 'btn-sm');
});

test("button.buttonProps 用例1：生成按钮属性", () => {
  assert.deepEqual(buttonProps('保存').label, '保存');
});

test("button.buttonProps 用例2：生成按钮属性", () => {
  assert.deepEqual(buttonProps('删除','danger',true).disabled, true);
});

test("button.isDanger 用例1：是否危险按钮", () => {
  assert.deepEqual(isDanger('danger'), true);
});

test("button.withLoading 用例1：加载态按钮属性", () => {
  assert.deepEqual(withLoading({label:'提交'}, true).label, '处理中…');
});

test("button.iconButtonAria 用例1：图标按钮无障碍标签", () => {
  assert.deepEqual(iconButtonAria('trash','删除'), '删除');
});

test("button.splitLabel 用例1：按钮文字截断", () => {
  assert.deepEqual(splitLabel('保存更改', 3), '保存…');
});

test("button.confirmText 用例1：确认按钮文案", () => {
  assert.deepEqual(confirmText('delete'), '确认删除');
});

test("button.buttonGroup 用例1：按钮组布局数据", () => {
  assert.deepEqual(buttonGroup([{variant:'primary'}])[0].first, true);
});

test("button.shortcutHint 用例1：按钮快捷键提示", () => {
  assert.deepEqual(shortcutHint('N'), ' (N)');
});
