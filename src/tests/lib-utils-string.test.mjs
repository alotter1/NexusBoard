import test from "node:test";
import assert from "node:assert/strict";
import { truncate, slugify, camelToKebab, kebabToCamel, capitalize, escapeRegExp, pad, reverse, words, normalizeSpace } from "../utils/string.js";

test("string.truncate 用例1：超过 max 字符则截断并加后缀", () => {
  assert.deepEqual(truncate('abcdef', 4, '..'), 'ab..');
});

test("string.truncate 用例2：超过 max 字符则截断并加后缀", () => {
  assert.deepEqual(truncate('abc', 5), 'abc');
});

test("string.slugify 用例1：转成小写连字符 slug", () => {
  assert.deepEqual(slugify('Hello World'), 'hello-world');
});

test("string.slugify 用例2：转成小写连字符 slug", () => {
  assert.deepEqual(slugify('  A  B  '), 'a-b');
});

test("string.camelToKebab 用例1：camelCase 转 kebab-case", () => {
  assert.deepEqual(camelToKebab('fooBarBaz'), 'foo-bar-baz');
});

test("string.camelToKebab 用例2：camelCase 转 kebab-case", () => {
  assert.deepEqual(camelToKebab('AB'), 'ab');
});

test("string.kebabToCamel 用例1：kebab-case 转 camelCase", () => {
  assert.deepEqual(kebabToCamel('foo-bar-baz'), 'fooBarBaz');
});

test("string.kebabToCamel 用例2：kebab-case 转 camelCase", () => {
  assert.deepEqual(kebabToCamel('abc'), 'abc');
});

test("string.capitalize 用例1：首字母大写", () => {
  assert.deepEqual(capitalize('hello'), 'Hello');
});

test("string.capitalize 用例2：首字母大写", () => {
  assert.deepEqual(capitalize(''), '');
});

test("string.escapeRegExp 用例1：转义正则元字符", () => {
  assert.deepEqual(escapeRegExp('a.b'), 'a\\.b');
});

test("string.escapeRegExp 用例2：转义正则元字符", () => {
  assert.deepEqual(escapeRegExp('x+y'), 'x\\+y');
});

test("string.pad 用例1：左侧补字符到指定长度", () => {
  assert.deepEqual(pad('7', 3, '0'), '007');
});

test("string.pad 用例2：左侧补字符到指定长度", () => {
  assert.deepEqual(pad('1234', 3), '1234');
});

test("string.reverse 用例1：反转字符串", () => {
  assert.deepEqual(reverse('abc'), 'cba');
});

test("string.reverse 用例2：反转字符串", () => {
  assert.deepEqual(reverse(''), '');
});

test("string.words 用例1：按空白切词，过滤空串", () => {
  assert.deepEqual(words('  a  b c '), ['a','b','c']);
});

test("string.words 用例2：按空白切词，过滤空串", () => {
  assert.deepEqual(words(''), []);
});

test("string.normalizeSpace 用例1：合并连续空白为单个空格并去首尾", () => {
  assert.deepEqual(normalizeSpace(' a   b\n c '), 'a b c');
});

test("string.normalizeSpace 用例2：合并连续空白为单个空格并去首尾", () => {
  assert.deepEqual(normalizeSpace(''), '');
});
