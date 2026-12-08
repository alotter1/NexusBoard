/* ============================================================
 * net-time-server：本地服务代取网络时间
 * 只测解析与降级，不打真实网络：readNetworkNow 用注入的 fetchImpl 模拟。
 * ============================================================ */
import test from "node:test";
import assert from "node:assert/strict";
import { pickSuningTime, pickDateHeader, isPlausibleTime, readNetworkNow } from "./net-time-server.mjs";

const shanghai = (y, mo, d, h, mi, s) => Date.UTC(y, mo - 1, d, h - 8, mi, s);

test("pickSuningTime：优先 14 位的 sysTime1，按东八区解释", () => {
  const ts = pickSuningTime({ sysTime1: "20261208165143", sysTime2: "2026-12-08 16:51:43" });
  assert.equal(ts, shanghai(2026, 12, 8, 16, 51, 43));
});

test("pickSuningTime：只有 sysTime2 时也能认", () => {
  assert.equal(pickSuningTime({ sysTime2: "2026-12-08 16:51:43" }), shanghai(2026, 12, 8, 16, 51, 43));
});

test("pickSuningTime：字段缺失或格式不对时归零", () => {
  assert.equal(pickSuningTime({}), 0);
  assert.equal(pickSuningTime({ sysTime1: "2026-12-08" }), 0);
  assert.equal(pickSuningTime(null), 0);
  assert.equal(pickSuningTime("20261208165143"), 0);
});

test("pickDateHeader：读响应头 Date", () => {
  const headers = new Headers({ date: "Tue, 08 Dec 2026 08:51:55 GMT" });
  assert.equal(pickDateHeader(headers), Date.UTC(2026, 11, 8, 8, 51, 55));
});

test("pickDateHeader：没有头或值非法时归零", () => {
  assert.equal(pickDateHeader(new Headers()), 0);
  assert.equal(pickDateHeader(new Headers({ date: "not-a-date" })), 0);
  assert.equal(pickDateHeader(null), 0);
});

test("isPlausibleTime：离本机时钟太远的当坏数据", () => {
  const ref = Date.UTC(2026, 11, 8, 8);
  assert.equal(isPlausibleTime(ref + 5000, ref), true);
  assert.equal(isPlausibleTime(0, ref), false);
  assert.equal(isPlausibleTime(NaN, ref), false);
  assert.equal(isPlausibleTime(ref + 500 * 86400000, ref), false);
  assert.equal(isPlausibleTime(ref, 0), true); // 本机时钟不可信时不做上下界判断
});

test("readNetworkNow：有一个源成功就返回它", async () => {
  const hit = await readNetworkNow({
    now: () => Date.UTC(2026, 11, 8, 8, 51, 50),
    fetchImpl: async (url) => ({
      ok: true,
      headers: new Headers({ date: "Tue, 08 Dec 2026 08:51:55 GMT" }),
      json: async () => ({ sysTime1: "20261208165143" }),
      url,
    }),
  });
  assert.ok(hit && hit.ts > 0);
  assert.ok(["suning", "baidu", "qq"].includes(hit.source));
});

test("readNetworkNow：全部失败时返回 null，不抛异常", async () => {
  const hit = await readNetworkNow({
    fetchImpl: async () => { throw new Error("断网"); },
  });
  assert.equal(hit, null);
});

test("readNetworkNow：返回坏数据（1970）时宁可当作没取到", async () => {
  const hit = await readNetworkNow({
    now: () => Date.UTC(2026, 11, 8, 8, 51, 50),
    fetchImpl: async () => ({
      ok: true,
      headers: new Headers({ date: "Thu, 01 Jan 1970 00:00:00 GMT" }),
      json: async () => ({ sysTime1: "" }),
    }),
  });
  assert.equal(hit, null);
});
