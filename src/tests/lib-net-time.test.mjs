/* ============================================================
 * lib-net-time：网络时间解析
 * 只测「把响应体读成毫秒时间戳」这一段纯逻辑。
 * 真正发请求那半边在 js/app.js，依赖网络，不进单测。
 * ============================================================ */
import test from "node:test";
import assert from "node:assert/strict";
import {
  parseEpochMs, parseIsoMs, parseWorldTimeApi, parseWorldClockApi, parseTimeApiIo,
  isPlausibleNetTime, MAX_NET_SKEW_MS,
} from "../../js/lib/net-time.js";

const DAY = 86400000;

test("parseEpochMs：秒与毫秒都能认，非法值归零", () => {
  assert.equal(parseEpochMs(1765000000), 1765000000000);
  assert.equal(parseEpochMs("1765000000000"), 1765000000000);
  assert.equal(parseEpochMs(0), 0);
  assert.equal(parseEpochMs(-1), 0);
  assert.equal(parseEpochMs(NaN), 0);
  assert.equal(parseEpochMs("x"), 0);
  assert.equal(parseEpochMs(undefined), 0);
});

test("parseIsoMs：只认带时区的 ISO 串", () => {
  assert.equal(parseIsoMs("2026-12-08T08:50:00Z"), Date.UTC(2026, 11, 8, 8, 50));
  assert.equal(parseIsoMs("2026-12-08T16:50:00+08:00"), Date.UTC(2026, 11, 8, 8, 50));
  assert.equal(parseIsoMs(""), 0);
  assert.equal(parseIsoMs(null), 0);
  assert.equal(parseIsoMs(20261208), 0);
});

test("parseWorldTimeApi：优先 unixtime，缺了才读 datetime", () => {
  assert.equal(parseWorldTimeApi({ unixtime: 1765000000 }), 1765000000000);
  assert.equal(parseWorldTimeApi({ datetime: "2026-12-08T08:50:00+00:00" }), Date.UTC(2026, 11, 8, 8, 50));
  assert.equal(parseWorldTimeApi({}), 0);
  assert.equal(parseWorldTimeApi(null), 0);
});

test("parseWorldClockApi：读 currentDateTime", () => {
  assert.equal(parseWorldClockApi({ currentDateTime: "2026-12-08T08:50Z" }), Date.UTC(2026, 11, 8, 8, 50));
  assert.equal(parseWorldClockApi({ currentDateTime: "不是时间" }), 0);
  assert.equal(parseWorldClockApi(undefined), 0);
});

test("parseTimeApiIo：不带偏移的本地时间按 +08:00 解释", () => {
  // Asia/Shanghai 的 16:50 就是 UTC 的 08:50，错当成 UTC 会整整差 8 小时
  assert.equal(parseTimeApiIo({ dateTime: "2026-12-08T16:50:00" }), Date.UTC(2026, 11, 8, 8, 50));
  // 接口实际会带 7 位小数秒，多余的精度截到毫秒
  assert.equal(parseTimeApiIo({ dateTime: "2026-12-08T16:50:00.1234567" }), Date.UTC(2026, 11, 8, 8, 50) + 123);
  assert.equal(parseTimeApiIo({ dateTime: "2026-12-08T08:50:00Z" }), Date.UTC(2026, 11, 8, 8, 50));
  assert.equal(parseTimeApiIo({ dateTime: "" }), 0);
  assert.equal(parseTimeApiIo({}), 0);
});

test("isPlausibleNetTime：离本机时钟太远的一律当坏数据", () => {
  const ref = Date.UTC(2026, 11, 8, 8);
  assert.equal(isPlausibleNetTime(ref + 60000, ref), true);
  assert.equal(isPlausibleNetTime(0, ref), false);
  assert.equal(isPlausibleNetTime(NaN, ref), false);
  assert.equal(isPlausibleNetTime(ref + MAX_NET_SKEW_MS * 2, ref), false);
  // 本机时钟自己都不可信时，不做上下界判断
  assert.equal(isPlausibleNetTime(ref, 0), true);
});

test("isPlausibleNetTime：容差覆盖「系统时间被改了一年」这类事故", () => {
  const ref = Date.UTC(2026, 11, 8, 8);
  assert.equal(isPlausibleNetTime(ref + 300 * DAY, ref), true);
  assert.equal(isPlausibleNetTime(ref + 401 * DAY, ref), false);
});
