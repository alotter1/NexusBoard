import test from "node:test";
import assert from "node:assert/strict";
import { formatBytes, formatPercent, groupDigits, pluralize, truncateMiddle, formatDuration, maskEmail } from "../utils/format.js";

test("format.formatBytes 用例1：字节数转人类可读大小", () => {
  assert.deepEqual(formatBytes(0), '0 B');
});

test("format.formatBytes 用例2：字节数转人类可读大小", () => {
  assert.deepEqual(formatBytes(2048), '2.0 KB');
});

test("format.formatBytes 用例3：字节数转人类可读大小", () => {
  assert.deepEqual(formatBytes(1048576), '1.0 MB');
});

test("format.formatPercent 用例1：0~1 的比值转百分比", () => {
  assert.deepEqual(formatPercent(0.125, 1), '12.5%');
});

test("format.formatPercent 用例2：0~1 的比值转百分比", () => {
  assert.deepEqual(formatPercent(1, 0), '100%');
});

test("format.groupDigits 用例1：整数加千分位", () => {
  assert.deepEqual(groupDigits(1234567), '1,234,567');
});

test("format.groupDigits 用例2：整数加千分位", () => {
  assert.deepEqual(groupDigits(999), '999');
});

test("format.pluralize 用例1：按数量选单复数词", () => {
  assert.deepEqual(pluralize(1,'任务','任务'), '任务');
});

test("format.pluralize 用例2：按数量选单复数词", () => {
  assert.deepEqual(pluralize(3,'item','items'), 'items');
});

test("format.truncateMiddle 用例1：超长时保留首尾，中间省略", () => {
  assert.deepEqual(truncateMiddle('abcdefgh', 5), 'ab…gh');
});

test("format.truncateMiddle 用例2：超长时保留首尾，中间省略", () => {
  assert.deepEqual(truncateMiddle('abc', 10), 'abc');
});

test("format.formatDuration 用例1：秒数转 H:MM:SS", () => {
  assert.deepEqual(formatDuration(3661), '1:01:01');
});

test("format.formatDuration 用例2：秒数转 H:MM:SS", () => {
  assert.deepEqual(formatDuration(59), '0:00:59');
});

test("format.maskEmail 用例1：邮箱用户名打码", () => {
  assert.deepEqual(maskEmail('alice@example.com'), 'a***@example.com');
});

test("format.maskEmail 用例2：邮箱用户名打码", () => {
  assert.deepEqual(maskEmail('x@y'), 'x@y');
});
