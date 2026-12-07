import test from "node:test";
import assert from "node:assert/strict";
import { required, minLength, maxLength, range, pattern, email, oneOf, compose, when, validate, validateObject, isValid, fieldLabel } from "../../js/lib/validators.js";

test("validators.required 用例1：必填规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(required()(''), '必填');
});

test("validators.required 用例2：必填规则", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(required('请填')(null), '请填');
});

test("validators.minLength 用例1：最小长度规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(minLength(3)('ab'), '至少3字');
});

test("validators.maxLength 用例1：最大长度规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(maxLength(3)('abcd'), '最多3字');
});

test("validators.range 用例1：数值范围规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(range(1,10)(11), '需在1~10之间');
});

test("validators.pattern 用例1：正则规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(pattern(/^\d+$/)('abc'), '格式不符');
});

test("validators.pattern 用例2：正则规则", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(pattern(/^\d+$/)('123'), null);
});

test("validators.email 用例1：邮箱规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(email()('a@b.com'), null);
});

test("validators.oneOf 用例1：枚举规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(oneOf(['a','b'])('c'), '不在允许范围');
});

test("validators.compose 用例1：组合多条规则（短路）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(compose([required(), minLength(3)])(''), '必填');
});

test("validators.compose 用例2：组合多条规则（短路）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(compose([required(), minLength(3)])('abcd'), null);
});

test("validators.when 用例1：条件规则", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(when((v) => v > 0, required())(-1), null);
});

test("validators.validate 用例1：校验一个值，返回全部错误", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(validate('', [required(), minLength(3)]), ['必填','至少3字']);
});

test("validators.validateObject 用例1：校验对象，返回字段错误表", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(validateObject({a:''}, {a:[required()]}).a.length, 1);
});

test("validators.isValid 用例1：对象是否通过校验", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(isValid({a:'x'}, {a:[required()]}), true);
});

test("validators.fieldLabel 用例1：字段中文名", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(fieldLabel('a',{a:'标题'}), '标题');
});
