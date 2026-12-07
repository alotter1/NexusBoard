import test from "node:test";
import assert from "node:assert/strict";
import { isEmail, isPhone, minLength, maxLength, isNumber, isRequired, inRange, compose, isChineseId } from "../utils/validation.js";

test("validation.isEmail 用例1：粗略邮箱格式校验", () => {
  assert.deepEqual(isEmail('a@b.com'), true);
});

test("validation.isEmail 用例2：粗略邮箱格式校验", () => {
  assert.deepEqual(isEmail('abc'), false);
});

test("validation.isPhone 用例1：中国大陆手机号校验", () => {
  assert.deepEqual(isPhone('13800138000'), true);
});

test("validation.isPhone 用例2：中国大陆手机号校验", () => {
  assert.deepEqual(isPhone('12345'), false);
});

test("validation.minLength 用例1：长度至少为 n", () => {
  assert.deepEqual(minLength('abc', 3), true);
});

test("validation.minLength 用例2：长度至少为 n", () => {
  assert.deepEqual(minLength('ab', 3), false);
});

test("validation.maxLength 用例1：长度至多为 n", () => {
  assert.deepEqual(maxLength('abc', 3), true);
});

test("validation.maxLength 用例2：长度至多为 n", () => {
  assert.deepEqual(maxLength('abcd', 3), false);
});

test("validation.isNumber 用例1：是否为有限数字", () => {
  assert.deepEqual(isNumber(3.5), true);
});

test("validation.isNumber 用例2：是否为有限数字", () => {
  assert.deepEqual(isNumber('3'), false);
});

test("validation.isRequired 用例1：非空（去空白后）", () => {
  assert.deepEqual(isRequired('  '), false);
});

test("validation.isRequired 用例2：非空（去空白后）", () => {
  assert.deepEqual(isRequired(' x '), true);
});

test("validation.inRange 用例1：数值是否在闭区间", () => {
  assert.deepEqual(inRange(5,1,10), true);
});

test("validation.inRange 用例2：数值是否在闭区间", () => {
  assert.deepEqual(inRange(11,1,10), false);
});

test("validation.compose 用例1：依次执行校验规则，返回第一个错误或 null", () => {
  assert.deepEqual(compose([v => isRequired(v) ? null : '必填'], ''), '必填');
});

test("validation.compose 用例2：依次执行校验规则，返回第一个错误或 null", () => {
  assert.deepEqual(compose([v => isRequired(v) ? null : '必填'], 'x'), null);
});

test("validation.isChineseId 用例1：18 位身份证号格式校验（不含校验位算法）", () => {
  assert.deepEqual(isChineseId('11010119900101123X'), true);
});

test("validation.isChineseId 用例2：18 位身份证号格式校验（不含校验位算法）", () => {
  assert.deepEqual(isChineseId('123'), false);
});
