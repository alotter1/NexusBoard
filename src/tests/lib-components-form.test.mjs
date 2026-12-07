import test from "node:test";
import assert from "node:assert/strict";
import { fieldState, validateField, validateForm, isValidForm, requiredRule, minLenRule, normalizeValues, firstError, dirtyFields, formSummary } from "../components/form.js";

test("form.fieldState 用例1：字段状态", () => {
  assert.deepEqual(fieldState('', true).invalid, true);
});

test("form.fieldState 用例2：字段状态", () => {
  assert.deepEqual(fieldState('x', true).invalid, false);
});

test("form.validateField 用例1：校验单字段，返回错误或 null", () => {
  assert.deepEqual(validateField('', [v => v ? null : '必填']), '必填');
});

test("form.validateForm 用例1：校验整个表单", () => {
  assert.deepEqual(validateForm({}, {title:[v=>v?'':'必填']}).title, '必填');
});

test("form.isValidForm 用例1：表单是否有效", () => {
  assert.deepEqual(isValidForm({}), true);
});

test("form.requiredRule 用例1：生成必填校验规则", () => {
  assert.deepEqual(requiredRule('标题')(''), '标题必填');
});

test("form.minLenRule 用例1：生成最小长度校验规则", () => {
  assert.deepEqual(minLenRule(3,'密码')('ab'), '密码至少3字');
});

test("form.normalizeValues 用例1：规范化表单值", () => {
  assert.deepEqual(normalizeValues({a:1}, ['a','b']), {'a':1,'b':''});
});

test("form.firstError 用例1：第一个错误", () => {
  assert.deepEqual(firstError({a:'x'}), 'x');
});

test("form.dirtyFields 用例1：变更过的字段", () => {
  assert.deepEqual(dirtyFields({a:2},{a:1}), ['a']);
});

test("form.formSummary 用例1：表单校验摘要", () => {
  assert.deepEqual(formSummary({}), '校验通过');
});
