import test from "node:test";
import assert from "node:assert/strict";
import { parseQuery, stringifyQuery, isHttpUrl, joinUrl, withQuery, originOf } from "../utils/url.js";

test("url.parseQuery 用例1：解析查询串为对象", () => {
  assert.deepEqual(parseQuery('?a=1&b=2'), {'a':'1','b':'2'});
});

test("url.parseQuery 用例2：解析查询串为对象", () => {
  assert.deepEqual(parseQuery(''), {});
});

test("url.stringifyQuery 用例1：对象转查询串（不含 ?）", () => {
  assert.deepEqual(stringifyQuery({a:1}), 'a=1');
});

test("url.stringifyQuery 用例2：对象转查询串（不含 ?）", () => {
  assert.deepEqual(stringifyQuery({}), '');
});

test("url.isHttpUrl 用例1：是否 http/https URL", () => {
  assert.deepEqual(isHttpUrl('https://example.com'), true);
});

test("url.isHttpUrl 用例2：是否 http/https URL", () => {
  assert.deepEqual(isHttpUrl('javascript:alert(1)'), false);
});

test("url.joinUrl 用例1：拼接 URL 路径，避免双斜杠", () => {
  assert.deepEqual(joinUrl('http://x/','/api'), 'http://x/api');
});

test("url.joinUrl 用例2：拼接 URL 路径，避免双斜杠", () => {
  assert.deepEqual(joinUrl('http://x','api'), 'http://x/api');
});

test("url.withQuery 用例1：给 URL 附加查询参数", () => {
  assert.deepEqual(withQuery('/p', {a:1}), '/p?a=1');
});

test("url.withQuery 用例2：给 URL 附加查询参数", () => {
  assert.deepEqual(withQuery('/p?x=1', {a:2}), '/p?x=1&a=2');
});

test("url.originOf 用例1：取 URL 的 origin", () => {
  assert.deepEqual(originOf('https://example.com/p'), 'https://example.com');
});

test("url.originOf 用例2：取 URL 的 origin", () => {
  assert.deepEqual(originOf('bad'), '');
});
