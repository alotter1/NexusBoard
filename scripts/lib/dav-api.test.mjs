import test from "node:test";
import assert from "node:assert/strict";
import { validateTarget, explainDavError } from "./dav-api.mjs";

test("合法地址：保留路径与查询串", () => {
  const r = validateTarget("https://dav.jianguoyun.com/dav/nb/state.json");
  assert.equal(r.ok, true);
  assert.equal(r.url.pathname, "/dav/nb/state.json");
});

test("拒绝非 http(s)：file: 不能拿去读本机文件", () => {
  for (const raw of ["file:///C:/Windows/win.ini", "ftp://h/x.json", "javascript:alert(1)"]) {
    const r = validateTarget(raw);
    assert.equal(r.ok, false);
    assert.match(r.hint, /http/);
  }
});

test("拒绝把账号密码写进地址", () => {
  const r = validateTarget("https://user:pass@dav.example.com/x.json");
  assert.equal(r.ok, false);
  assert.match(r.hint, /账号密码/);
});

test("拒绝只有域名没有文件路径", () => {
  assert.equal(validateTarget("https://dav.example.com").ok, false);
  assert.equal(validateTarget("https://dav.example.com/").ok, false);
});

test("非法字符串与空值都不炸", () => {
  for (const raw of ["", "   ", "not a url", null, undefined, 42]) {
    assert.equal(validateTarget(raw).ok, false);
  }
});

/* 下面这组盯的是 undici 的老毛病：它只把 "fetch failed" 抛到外层，
   真正的原因在 err.cause 里。早期版本只看 err.message，用户看到的永远是
   「无法连接 WebDAV：fetch failed」——等于什么都没说。 */
test("连接被拒：原因藏在 cause 里也要翻译出来", () => {
  const err = new TypeError("fetch failed", { cause: Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:80"), { code: "ECONNREFUSED" }) });
  assert.match(explainDavError(err), /拒绝连接/);
});

test("证书问题：顺着 cause 链认出是证书", () => {
  const err = new TypeError("fetch failed", { cause: Object.assign(new Error("self-signed certificate"), { code: "DEPTH_ZERO_SELF_SIGNED_CERT" }) });
  assert.match(explainDavError(err), /证书/);
});

test("DNS 失败：提示检查地址而不是报错码", () => {
  const err = new TypeError("fetch failed", { cause: Object.assign(new Error("getaddrinfo ENOTFOUND dav.example.com"), { code: "ENOTFOUND" }) });
  assert.match(explainDavError(err), /域名解析失败/);
});

test("超时：abort 与被包装的 abort 都算", () => {
  const plain = Object.assign(new Error("The operation was aborted"), { name: "AbortError" });
  assert.match(explainDavError(plain), /连接超时/);
  const wrapped = new TypeError("fetch failed", { cause: new Error("This operation was aborted") });
  assert.match(explainDavError(wrapped), /连接超时/);
});

test("体积超限：说清是数据太大，而不是「连不上」", () => {
  assert.match(explainDavError(Object.assign(new Error("返回内容过大，超出 8 MB 上限"), { code: "ERESP" })), /8 MB/);
  assert.match(explainDavError(Object.assign(new Error("请求体过大"), { code: "EBODY" })), /4 MB/);
  assert.doesNotMatch(explainDavError(Object.assign(new Error("请求体过大"), { code: "EBODY" })), /无法连接/);
});

test("认不出的错误：保留原文，不假装懂了", () => {
  assert.match(explainDavError(new Error("some weird thing")), /some weird thing/);
  assert.match(explainDavError(undefined), /无法连接 WebDAV/);
});
