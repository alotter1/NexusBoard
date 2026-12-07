/**
 * lib-ext-validators.test — validators 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/validators.js";

const { required, minLength, maxLength, range, pattern, email, oneOf, compose, when, validate, validateObject, isValid, fieldLabel, optional, trimmed, integer, positive, nonEmpty, url, dateString, lengthBetween, allOf, anyOf } = ns;

test("validators.optional：把布尔谓词变成可空", () => {
  assert.deepEqual(optional(nonEmpty)(null), true);
});

test("validators.optional：把布尔谓词变成可空", () => {
  assert.deepEqual(optional(nonEmpty)("x"), true);
});

test("validators.trimmed：去首尾空白", () => {
  assert.deepEqual(trimmed("  a  "), "a");
});

test("validators.trimmed：去首尾空白", () => {
  assert.deepEqual(trimmed(null), "");
});

test("validators.integer：是否为整数", () => {
  assert.deepEqual(integer("3"), true);
});

test("validators.integer：是否为整数", () => {
  assert.deepEqual(integer("3.5"), false);
});

test("validators.positive：是否为正数", () => {
  assert.deepEqual(positive(2), true);
});

test("validators.positive：是否为正数", () => {
  assert.deepEqual(positive(-1), false);
});

test("validators.nonEmpty：是否非空", () => {
  assert.deepEqual(nonEmpty("a"), true);
});

test("validators.nonEmpty：是否非空", () => {
  assert.deepEqual(nonEmpty(" "), false);
});

test("validators.url：是否为 http(s) URL", () => {
  assert.deepEqual(url("https://a.com"), true);
});

test("validators.url：是否为 http(s) URL", () => {
  assert.deepEqual(url("ftp://a"), false);
});

test("validators.dateString：是否为 YYYY-MM-DD", () => {
  assert.deepEqual(dateString("2026-01-01"), true);
});

test("validators.dateString：是否为 YYYY-MM-DD", () => {
  assert.deepEqual(dateString("x"), false);
});

test("validators.lengthBetween：长度是否在区间内", () => {
  assert.deepEqual(lengthBetween("abc", 1, 3), true);
});

test("validators.lengthBetween：长度是否在区间内", () => {
  assert.deepEqual(lengthBetween("abcd", 1, 3), false);
});

test("validators.allOf：全部谓词通过", () => {
  assert.deepEqual(allOf([nonEmpty, positive])("2"), true);
});

test("validators.allOf：全部谓词通过", () => {
  assert.deepEqual(allOf([nonEmpty])(""), false);
});

test("validators.anyOf：任一谓词通过", () => {
  assert.deepEqual(anyOf([nonEmpty, positive])(""), false);
});

test("validators.anyOf：任一谓词通过", () => {
  assert.deepEqual(anyOf([positive])("2"), true);
});
