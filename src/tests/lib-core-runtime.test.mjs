/**
 * core 层启动链路回归：真实读写、hash 归一、字段校验、事件总线。
 *
 * 这组用例的重点不是「每个函数都能返回点什么」，而是两条以前没人守的边：
 * 1) src/core/storage.js 的键必须与 js/app.js 的 STORE_KEY 一致——这里直接读源码比对，
 *    改一边漏改另一边会红，而不是等到线上「读不到数据」才发现；
 * 2) src/core/router.js 的视图白名单必须与 app.js 的 VIEW_TITLES 一致——漏一个视图，
 *    它就会被归一成 board，链接分享出去打开是错的页面。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

import {
  STORAGE_KEY,
  KEYS,
  readSnapshot,
  writeSnapshot,
  clearSnapshot,
} from "../core/storage.js";
import { VIEWS, DEFAULT_VIEW, parseHash, normalizeHash, linkFor } from "../core/router.js";
import { state, hydrate, reset, summarize } from "../core/state.js";
import { LIMITS, validateField, validateTask, validate } from "../core/validator.js";
import { createEventBus } from "../core/events.js";

const APP_SRC = readFileSync(new URL("../../js/app.js", import.meta.url), "utf8");

/** 内存版 localStorage，用来在 Node 里跑真实读写路径 */
function memStore(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    get size() { return map.size; },
  };
}

test("storage：js/app.js 只引用 KEYS，不自己写键名", () => {
  assert.match(APP_SRC, /const STORE_KEY\s*=\s*KEYS\.state;/, "app.js 应写成 const STORE_KEY = KEYS.state");
  assert.doesNotMatch(APP_SRC, /"nexusboard\.v\d+"/, "app.js 不应出现键名或快照键字面量，一律从 KEYS 取");
});

test("storage：全仓快照键只允许一种写法（升版本时不会只改一半）", () => {
  const files = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== "node_modules") walk(p);
      } else if (/\.(js|mjs)$/.test(e.name)) {
        files.push(p);
      }
    }
  };
  for (const root of ["js", "src", "scripts"]) {
    if (existsSync(root)) walk(root);
  }
  assert.ok(files.length > 50, `扫描范围异常，只找到 ${files.length} 个文件`);

  const offenders = [];
  const literals = new Set();
  for (const f of files) {
    const rel = f.replace(/\\/g, "/");
    // 测试与工具脚本里的键名是「故意写死」的夹具：写活了就测不到键被换掉
    if (rel.includes("src/tests/") || /\.test\.mjs$/.test(rel) || rel.startsWith("scripts/")) continue;
    for (const m of readFileSync(f, "utf8").matchAll(/["'](nexusboard\.[a-z0-9.-]+)["']/g)) {
      literals.add(m[1]);
      if (rel !== "src/utils/storage-keys.js") offenders.push(`${rel}: ${m[1]}`);
    }
  }
  assert.deepEqual(offenders, [], `键名字面量只允许出现在 src/utils/storage-keys.js：${offenders.join(" | ")}`);
  assert.deepEqual(
    [...literals].sort(),
    Object.values(KEYS).sort(),
    "storage-keys.js 里的键与 KEYS 声明不一致"
  );
});

test("constants：转出的 STORE_KEY 与 storage 的 STORAGE_KEY 是同一个值", async () => {
  const { STORE_KEY } = await import("../core/constants.js");
  assert.equal(STORE_KEY, STORAGE_KEY);
});

test("router：视图白名单与 app.js 的 VIEW_TITLES 键一致", () => {
  const block = APP_SRC.match(/const VIEW_TITLES\s*=\s*\{([\s\S]*?)\};/);
  assert.ok(block, "js/app.js 里应能解析出 VIEW_TITLES");
  const keys = [...block[1].matchAll(/([A-Za-z_$][\w$]*)\s*:/g)].map((x) => x[1]);
  assert.deepEqual([...VIEWS].sort(), keys.sort(), "两处视图集合不一致");
});

test("storage：读到正常快照", () => {
  const store = memStore({ [STORAGE_KEY]: JSON.stringify({ projects: [{ id: "p1" }], tasks: [] }) });
  const r = readSnapshot(store);
  assert.equal(r.ok, true);
  assert.equal(r.reason, "ok");
  assert.equal(r.data.projects.length, 1);
});

test("storage：空 / 损坏 / 数组 / 无 store 都不抛，且各自给出原因", () => {
  assert.equal(readSnapshot(memStore()).reason, "empty");
  assert.equal(readSnapshot(memStore({ [STORAGE_KEY]: "{坏掉的 JSON" })).reason, "corrupt");
  assert.equal(readSnapshot(memStore({ [STORAGE_KEY]: "[1,2]" })).reason, "corrupt");
  assert.equal(readSnapshot(memStore({ [STORAGE_KEY]: "\"字符串\"" })).reason, "corrupt");
  assert.equal(readSnapshot(null).reason, "no-store");
});

test("storage：写入成功、坏数据被拒、配额错误单独报出", () => {
  const store = memStore();
  assert.equal(writeSnapshot({ projects: [] }, store).ok, true);
  assert.equal(JSON.parse(store.getItem(STORAGE_KEY)).projects.length, 0);

  assert.equal(writeSnapshot(null, store).reason, "bad-data");
  assert.equal(writeSnapshot("str", store).reason, "bad-data");

  const full = {
    getItem: () => null,
    setItem: () => { const e = new Error("full"); e.name = "QuotaExceededError"; throw e; },
    removeItem: () => {},
  };
  assert.equal(writeSnapshot({ a: 1 }, full).reason, "quota", "配额满应单独报 quota，而不是笼统的写入失败");
});

test("storage：清空后读回 empty", () => {
  const store = memStore({ [STORAGE_KEY]: "{}" });
  assert.equal(clearSnapshot(store).ok, true);
  assert.equal(readSnapshot(store).reason, "empty");
});

test("state：hydrate(null) 回到空摘要，且不残留上一次的数据", () => {
  hydrate({ projects: [{ id: "p1" }, { id: "p2" }], tasks: [{ id: "t1" }], version: 8 });
  assert.equal(summarize().projects, 2);
  const s = hydrate(null);
  assert.equal(s.projects, 0);
  assert.equal(s.tasks, 0);
  assert.equal(s.loaded, false);
});

test("state：坏字段被跳过，好字段照常读入", () => {
  const s = hydrate({
    projects: [{ id: "p1" }],
    tasks: "不是数组",
    columns: [{ id: "c1" }],
    activeProjectId: 42,
    filters: null,
    version: "八",
  });
  assert.equal(s.projects, 1, "项目应读入");
  assert.equal(s.columns, 1, "看板列应读入");
  assert.equal(state.tasks.length, 0, "坏掉的 tasks 不该塞进状态");
  assert.equal(state.activeProjectId, null, "非字符串的 activeProjectId 应忽略");
  assert.equal(s.version, null, "非数字版本应记为未知");
});

test("state：没有任何项目时 loaded 为假（只有任务也算没读成功）", () => {
  const s = hydrate({ tasks: [{ id: "t1" }] });
  assert.equal(s.tasks, 1);
  assert.equal(s.loaded, false);
  reset();
});

test("router：四种写法都能解析出同一视图", () => {
  for (const raw of ["#board", "#/board", "board", "#/BOARD"]) {
    assert.equal(parseHash(raw).view, "board", `解析失败：${raw}`);
    assert.equal(parseHash(raw).known, true);
  }
});

test("router：空 hash 回默认视图且标记 fallback", () => {
  const r = parseHash("");
  assert.equal(r.view, DEFAULT_VIEW);
  assert.equal(r.known, true);
  assert.equal(r.fallback, true);
});

test("router：非法 hash 被识别为未知并回落到 board", () => {
  const r = parseHash("#不存在的视图");
  assert.equal(r.known, false);
  assert.equal(r.view, "board");
});

test("router：查询串被单独取出，不污染视图名", () => {
  const r = parseHash("#calendar?month=2026-12");
  assert.equal(r.view, "calendar");
  assert.equal(r.query, "month=2026-12");
});

test("router：normalizeHash 只在真的不同时才标 changed", () => {
  assert.deepEqual(normalizeHash("#board"), { hash: "#board", changed: false });
  assert.deepEqual(normalizeHash("#/board"), { hash: "#board", changed: true });
  assert.deepEqual(normalizeHash("#xyz"), { hash: "#board", changed: true });
  assert.deepEqual(normalizeHash(""), { hash: "#board", changed: true });
});

test("router：linkFor 生成可分享片段，非法视图回落默认", () => {
  assert.equal(linkFor("dashboard"), "#dashboard");
  assert.equal(linkFor("calendar", "?month=2026-12"), "#calendar?month=2026-12");
  assert.equal(linkFor("calendar", "month=2026-12"), "#calendar?month=2026-12");
  assert.equal(linkFor("nope"), "#board");
});

test("validator：标题超长被拒、恰好等于上限通过", () => {
  const atLimit = "字".repeat(LIMITS.title);
  assert.equal(validateField("title", atLimit).ok, true, "等于上限应通过");
  const over = validateField("title", atLimit + "字");
  assert.equal(over.ok, false);
  assert.match(over.errors[0], /120/);
});

test("validator：必填项空值被拒，非必填空值放行", () => {
  assert.equal(validateField("title", "   ", { required: true }).ok, false);
  assert.equal(validateField("desc", "").ok, true);
});

test("validator：工时必须是 0.5 的整数倍且非负", () => {
  assert.equal(validateField("estimate", 1.5).ok, true);
  assert.equal(validateField("estimate", 1.3).ok, false);
  assert.equal(validateField("estimate", -1).ok, false);
  assert.equal(validateField("estimate", "abc").ok, false);
});

test("validator：用户名与密码规则", () => {
  assert.equal(validateField("username", "ab").ok, false, "少于 3 位应拒");
  assert.equal(validateField("username", "张三丰").ok, true);
  assert.equal(validateField("username", "a b").ok, false, "含空格应拒");
  assert.equal(validateField("password", "abcd1234").ok, true);
  assert.equal(validateField("password", "abcdefgh").ok, false, "纯字母应拒");
  assert.equal(validateField("password", "a1").ok, false, "少于 8 位应拒");
});

test("validator：任务草案汇总多条错误", () => {
  const r = validateTask({ title: "", desc: "x".repeat(LIMITS.desc + 1) });
  assert.equal(r.ok, false);
  assert.ok(r.errors.title, "标题必填");
  assert.ok(r.errors.desc, "描述超长");

  const manyTags = validateTask({ title: "ok", tags: Array.from({ length: LIMITS.tags + 1 }, (_, i) => `t${i}`) });
  assert.ok(manyTags.errors.tags, "标签数量应被限制");

  const blankTag = validateTask({ title: "ok", tags: ["  "] });
  assert.ok(blankTag.errors.tags, "空标签应被拒");

  assert.equal(validateTask({ title: "正常任务" }).ok, true);
});

test("validator：旧入口 validate 只判断有没有内容", () => {
  assert.equal(validate("x"), true);
  assert.equal(validate("  "), false);
  assert.equal(validate(null), false);
  assert.equal(validate(0), true, "0 是有内容的值，不该被判空");
});

test("events：on / emit / off / has / count 基本语义", () => {
  const bus = createEventBus();
  const got = [];
  const off = bus.on("x", (p) => got.push(p));
  assert.equal(bus.has("x"), true);
  assert.equal(bus.count("x"), 1);
  assert.equal(bus.emit("x", 1), 1);
  off();
  assert.equal(bus.has("x"), false);
  bus.emit("x", 2);
  assert.deepEqual(got, [1], "解绑后不该再收到");
});

test("events：once 只触发一次，且 off 传原函数也能解掉", () => {
  const bus = createEventBus();
  let n = 0;
  const fn = () => { n += 1; };
  bus.once("y", fn);
  bus.emit("y");
  bus.emit("y");
  assert.equal(n, 1);

  let m = 0;
  const fn2 = () => { m += 1; };
  bus.once("z", fn2);
  bus.off("z", fn2);
  bus.emit("z");
  assert.equal(m, 0, "off 用原函数也应解掉 once 的包装");
});

test("events：一个监听器抛错不中断其余派发", () => {
  const errors = [];
  const bus = createEventBus({ onError: (err) => errors.push(err.message) });
  const got = [];
  bus.on("e", () => { throw new Error("boom"); });
  bus.on("e", (p) => got.push(p));
  const delivered = bus.emit("e", "payload");
  assert.deepEqual(got, ["payload"], "后面的监听器仍应收到消息");
  assert.equal(delivered, 1, "只统计成功派发的数量");
  assert.deepEqual(errors, ["boom"], "错误仍要上报");
});

test("events：clear 支持清单个事件与全部", () => {
  const bus = createEventBus();
  bus.on("a", () => {});
  bus.on("b", () => {});
  bus.clear("a");
  assert.equal(bus.has("a"), false);
  assert.equal(bus.has("b"), true);
  bus.clear();
  assert.equal(bus.has("b"), false);
});
