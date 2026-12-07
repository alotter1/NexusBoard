/**
 * 保存视图（saved views）的单元测试
 *
 * 覆盖：筛选清洗（类型/取值/长度）、排序清洗、条目清洗与去重、
 * 视角等价判定、人话摘要、默认命名与重名递增。
 * 这一层全是纯函数，脏输入的兜底比「正常输入能不能跑通」更值得测。
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  MAX_NAME_LEN, EMPTY_FILTERS, SORT_KEYS,
  sanitizeFilters, sanitizeSort, sanitizeName, sanitizeView, normalizeViewList,
  sameFilters, sameView, isEmptyFilters, describeFilters, defaultViewName,
  captureView, uniqueName, toRemoteState,
} from "../../js/lib/views.js";
import { migrateSnapshot, CURRENT_VERSION } from "../../js/lib/schema.js";

/* ---------- 筛选清洗 ---------- */

test("sanitizeFilters：缺省输入得到全空条件", () => {
  for (const bad of [undefined, null, 42, "x", [], true]) {
    assert.deepEqual(sanitizeFilters(bad), EMPTY_FILTERS);
  }
});

test("sanitizeFilters：只保留四个已知键，多余字段被丢弃", () => {
  const out = sanitizeFilters({ search: "a", priority: "high", tag: "bug", mine: true, evil: "<script>" });
  assert.deepEqual(out, { search: "a", priority: "high", tag: "bug", mine: true });
  assert.equal("evil" in out, false);
});

test("sanitizeFilters：非法优先级退回全部", () => {
  assert.equal(sanitizeFilters({ priority: "P0" }).priority, "");
  assert.equal(sanitizeFilters({ priority: null }).priority, "");
  assert.equal(sanitizeFilters({ priority: "urgent" }).priority, "urgent");
});

test("sanitizeFilters：mine 只认真正的 true", () => {
  assert.equal(sanitizeFilters({ mine: "true" }).mine, false);
  assert.equal(sanitizeFilters({ mine: 1 }).mine, false);
  assert.equal(sanitizeFilters({ mine: true }).mine, true);
});

test("sanitizeFilters：超长搜索词被截断到 200 字符，标签到 60", () => {
  assert.equal(sanitizeFilters({ search: "x".repeat(500) }).search.length, 200);
  assert.equal(sanitizeFilters({ tag: "y".repeat(200) }).tag.length, 60);
});

/* ---------- 排序清洗 ---------- */

test("sanitizeSort：未知键退回首个合法键，方向只认 desc", () => {
  assert.deepEqual(sanitizeSort({ key: "nope", dir: "DESC" }), { key: SORT_KEYS[0], dir: "asc" });
  assert.deepEqual(sanitizeSort({ key: "due", dir: "desc" }), { key: "due", dir: "desc" });
  assert.deepEqual(sanitizeSort(null), { key: SORT_KEYS[0], dir: "asc" });
});

test("sanitizeSort：全部列表排序键都被接受（含已完成 / 逾期）", () => {
  assert.ok(SORT_KEYS.includes("completed"));
  assert.ok(SORT_KEYS.includes("overdue"));
  for (const key of SORT_KEYS) {
    assert.equal(sanitizeSort({ key }).key, key);
  }
});

/* ---------- 名称 ---------- */

test("sanitizeName：折叠空白并截断到 24 字符", () => {
  assert.equal(sanitizeName("  高优先级   bug  "), "高优先级 bug");
  assert.equal(sanitizeName(null), "");
  assert.equal(sanitizeName("很长的视图名字".repeat(6)).length, MAX_NAME_LEN);
});

/* ---------- 条目清洗 ---------- */

test("sanitizeView：缺 id 或缺名称的条目判为不可用", () => {
  assert.equal(sanitizeView({ name: "有名字没 id" }), null);
  assert.equal(sanitizeView({ id: "v1", name: "   " }), null);
  assert.equal(sanitizeView(null), null);
});

test("sanitizeView：未知视图类型退回看板，其余字段补齐", () => {
  const v = sanitizeView({ id: "v1", name: "我的", view: "bogus" }, ["board", "list"]);
  assert.equal(v.view, "board");
  assert.deepEqual(v.filters, EMPTY_FILTERS);
  assert.deepEqual(v.sort, { key: SORT_KEYS[0], dir: "asc" });
  assert.equal(v.createdAt, 0);
});

test("sanitizeView：合法视图类型被保留", () => {
  const v = sanitizeView({ id: "v2", name: "列表", view: "list", createdAt: 1700000000000 }, ["board", "list"]);
  assert.equal(v.view, "list");
  assert.equal(v.createdAt, 1700000000000);
});

test("normalizeViewList：丢非法项、按 id 去重且保留先出现的", () => {
  const out = normalizeViewList([
    { id: "a", name: "第一个" },
    { id: "a", name: "重复的" },
    { name: "无 id" },
    { id: "b", name: "第二个" },
  ], ["board"]);
  assert.deepEqual(out.map((v) => v.name), ["第一个", "第二个"]);
});

test("normalizeViewList：非数组与超量输入都被收住", () => {
  assert.deepEqual(normalizeViewList(null), []);
  assert.deepEqual(normalizeViewList("x"), []);
  const many = Array.from({ length: 40 }, (_, i) => ({ id: `v${i}`, name: `视图${i}` }));
  assert.equal(normalizeViewList(many, ["board"]).length, 12);
});

/* ---------- 等价判定 ---------- */

test("sameFilters：字段顺序与多余键不影响判定", () => {
  assert.equal(sameFilters({ search: "a", priority: "high" }, { priority: "high", search: "a", mine: false }), true);
  assert.equal(sameFilters({ search: "a" }, { search: "b" }), false);
  assert.equal(sameFilters({ mine: true }, {}), false);
});

test("sameView：视图类型、筛选、排序三样都要一致", () => {
  const base = { view: "list", filters: { priority: "high" }, sort: { key: "due", dir: "asc" } };
  assert.equal(sameView(base, { ...base }), true);
  assert.equal(sameView(base, { ...base, view: "board" }), false);
  assert.equal(sameView(base, { ...base, filters: { priority: "low" } }), false);
  assert.equal(sameView(base, { ...base, sort: { key: "due", dir: "desc" } }), false);
  assert.equal(sameView(null, base), false);
});

test("sameView：脏条目经过清洗后仍能对上「默认视角」", () => {
  const dirty = { view: "board", filters: { priority: "nope" }, sort: { key: "??" } };
  const plain = { view: "board", filters: {}, sort: {} };
  assert.equal(sameView(dirty, plain), true);
});

/* ---------- 摘要与命名 ---------- */

test("isEmptyFilters：任一条件非空即为非空", () => {
  assert.equal(isEmptyFilters({}), true);
  assert.equal(isEmptyFilters({ search: "" }), true);
  assert.equal(isEmptyFilters({ search: " " }), false);   // 空格是用户写的，不替他去重
  assert.equal(isEmptyFilters({ mine: true }), false);
});

test("describeFilters：顺序固定为 搜索 → 优先级 → 标签 → 只看我的", () => {
  assert.equal(
    describeFilters({ search: "登录", priority: "high", tag: "bug", mine: true }),
    "登录 · 高优先 · #bug · 只看我的"
  );
  assert.equal(describeFilters({}), "");
  assert.equal(describeFilters({ priority: "urgent" }), "紧急");
});

test("describeFilters：超长搜索词截断成 16 字加省略号", () => {
  const text = describeFilters({ search: "一二三四五六七八九十一二三四五六七八" });
  assert.equal(text, "一二三四五六七八九十一二三四五六…");
});

test("defaultViewName：有筛选时描述筛选，没筛选时落到视图标题", () => {
  assert.equal(defaultViewName({ priority: "high", tag: "bug" }, "看板视图"), "高优先 · #bug");
  assert.equal(defaultViewName({}, "任务列表"), "任务列表");
  assert.equal(defaultViewName({}, ""), "当前视图");
});

test("defaultViewName：结果被截断到名称上限", () => {
  const name = defaultViewName({ search: "x".repeat(40) }, "看板视图");
  assert.ok(name.length <= MAX_NAME_LEN, `实际长度 ${name.length}`);
});

test("uniqueName：重名时递增序号，首位仍保留原名", () => {
  const existing = [{ name: "高优先" }, { name: "高优先 (2)" }];
  assert.equal(uniqueName("高优先", existing), "高优先 (3)");
  assert.equal(uniqueName("新视图", existing), "新视图");
  assert.equal(uniqueName("", []), "未命名视图");
});

test("uniqueName：递增后的名字不越过长度上限", () => {
  const long = "长".repeat(MAX_NAME_LEN);
  const name = uniqueName(long, [{ name: long }]);
  assert.ok(name.length <= MAX_NAME_LEN, `实际长度 ${name.length}`);
  assert.ok(name.endsWith(")"));
});

/* ---------- 视角抽取 ---------- */

test("captureView：只抽出 view / filters / sort 三个字段", () => {
  const out = captureView({
    view: "list", filters: { search: "a", priority: "high" },
    sort: { key: "due", dir: "desc" }, theme: "dark", tasks: [1, 2, 3],
  });
  assert.deepEqual(Object.keys(out).sort(), ["filters", "sort", "view"]);
  assert.equal(out.view, "list");
  assert.equal(out.sort.key, "due");
});

test("captureView：非法入参得到可用的默认视角", () => {
  const out = captureView(null);
  assert.deepEqual(out, { view: "board", filters: EMPTY_FILTERS, sort: { key: SORT_KEYS[0], dir: "asc" } });
});

/* ---------- 远端副本：筛选不跟着业务数据同步 ---------- */

test("toRemoteState：剥掉 filters，任务与收藏原样带过去", () => {
  const data = {
    version: 6, tasks: [{ id: "t1" }], savedViews: [{ id: "v1" }],
    filters: { search: "本机视角", priority: "high" }, theme: "dark",
  };
  const out = toRemoteState(data);
  assert.equal("filters" in out, false);
  assert.deepEqual(out.tasks, [{ id: "t1" }]);
  assert.deepEqual(out.savedViews, [{ id: "v1" }]);
  assert.equal(out.theme, "dark");
  // 必须是浅拷贝：调用方拿同一份 data 写本地镜像，filters 还得在
  assert.equal(data.filters.search, "本机视角");
});

test("toRemoteState：非法输入原样返回，不抛错", () => {
  for (const bad of [null, undefined, 0, ""]) assert.equal(toRemoteState(bad), bad);
});

/* ---------- 快照迁移：v5 → v6 的 savedViews / filters ---------- */

test("schema：v5 快照迁到 v6 补齐 savedViews 与 filters", () => {
  const { data, applied } = migrateSnapshot({ version: 5, projects: [], tasks: [] });
  assert.deepEqual(data.savedViews, []);
  assert.deepEqual(data.filters, EMPTY_FILTERS);
  assert.equal(data.version, CURRENT_VERSION);
  assert.ok(applied.some((s) => s.includes("v5→v6")), `迁移步骤未记录：${JSON.stringify(applied)}`);
});

test("schema：v6 快照里非法的 savedViews / filters 类型被收住", () => {
  const { data } = migrateSnapshot({ version: 6, projects: [], tasks: [], savedViews: "nope", filters: [1, 2] });
  assert.deepEqual(data.savedViews, []);
  assert.equal(Array.isArray(data.filters), false);
  assert.equal(typeof data.filters, "object");
});

test("schema：v5→v6 迁移幂等，已有收藏与筛选不被改写", () => {
  const view = {
    id: "v1", name: "高优先", view: "list",
    filters: { search: "", priority: "high", tag: "", mine: false },
    sort: { key: "due", dir: "asc" }, createdAt: 1,
  };
  const filters = { search: "登录", priority: "", tag: "bug", mine: true };
  const first = migrateSnapshot({ version: 5, projects: [], tasks: [], savedViews: [view], filters }).data;
  const second = migrateSnapshot(first).data;
  assert.deepEqual(second.savedViews, first.savedViews);
  assert.deepEqual(second.filters, filters);
});
