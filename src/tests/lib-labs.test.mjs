/**
 * lib-labs.test — 工具实验室编排层的回归单测
 *
 * 覆盖：工具清单完整性、每个工具的正常输出、空输入 / 未知工具的降级、
 * runAllLabs 全量自检、番茄钟与模板辅助函数，以及纯函数的确定性。
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  LAB_TOOLS, isLabTool, sampleFor, runLab, runAllLabs, labClock, labTemplate,
} from "../../js/lib/labs.js";

test("LAB_TOOLS 清单完整且 id 唯一", () => {
  assert.equal(LAB_TOOLS.length, 10);
  assert.equal(new Set(LAB_TOOLS.map((t) => t.id)).size, 10);
  for (const t of LAB_TOOLS) {
    assert.equal(typeof t.label, "string");
    assert.equal(typeof t.hint, "string");
    assert.ok(typeof t.sample === "string" && t.sample.length > 0);
    assert.equal(isLabTool(t.id), true);
  }
});

test("isLabTool 拒绝未知 id；sampleFor 返回示例", () => {
  assert.equal(isLabTool("nope"), false);
  assert.equal(isLabTool("formula"), true);
  assert.equal(sampleFor("formula"), "a * 2 + 3");
  assert.equal(sampleFor("unknown"), "");
});

test("runLab · formula：词法 / 逆波兰 / 求值 / 变量", () => {
  const r = runLab("formula", "a * 2 + 3");
  assert.equal(r.ok, true);
  assert.equal(r.id, "formula");
  assert.equal(r.label, "公式求值");
  const map = Object.fromEntries(r.rows);
  assert.equal(map["表达式"], "a * 2 + 3");
  assert.equal(map["token 数"], "5");
  assert.equal(map["求值结果（变量=2）"], "7");
  assert.equal(map["括号配对"], "是");
});

test("runLab · formula：空输入回退到默认表达式，不抛异常", () => {
  const r = runLab("formula", "");
  assert.equal(r.ok, true);
  assert.equal(Object.fromEntries(r.rows)["表达式"], "1 + 2");
});

test("runLab · formula：括号不配对被如实报告", () => {
  const r = runLab("formula", "(1+2");
  const map = Object.fromEntries(r.rows);
  assert.equal(map["括号配对"], "否");
});

test("runLab · report：行数 / 列数 / 求和 / Markdown 表格", () => {
  const r = runLab("report", "登录页,8\n看板,13\n报表,5");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["行数"], "3");
  assert.equal(map["列数"], "2");
  assert.equal(map["末列求和"], "26");
  assert.ok(map["Markdown 表格"].includes("|"));
  assert.ok(map["Markdown 表格"].includes("登录页"), "Markdown 表格应包含输入的行数据");
  assert.ok(map["Markdown 表格"].includes("---"), "Markdown 表格应含分隔行");
});

test("runLab · report：空输入给出可读提示", () => {
  const r = runLab("report", "  ");
  assert.equal(r.ok, true);
  assert.equal(Object.fromEntries(r.rows)["提示"], "请输入至少一行数据");
});

test("runLab · graph：节点 / 边 / 起点 / 终点 / DAG", () => {
  const r = runLab("graph", "a->b\nb->c\na->c");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["节点数"], "3");
  assert.equal(map["边数"], "3");
  assert.equal(map["起点"], "a");
  assert.equal(map["终点"], "c");
  assert.equal(map["是否有环"], "否（DAG）");
});

test("runLab · graph：成环时如实报告", () => {
  const r = runLab("graph", "a->b\nb->a");
  assert.equal(Object.fromEntries(r.rows)["是否有环"], "是");
});

test("runLab · roadmap：跨度 / 泳道 / 里程碑 / 基线", () => {
  const r = runLab("roadmap", "需求,2026-01-01,2026-01-10,0\n开发,2026-01-05,2026-01-20,1");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["条目数"], "2");
  assert.equal(map["泳道数"], "2");
  assert.equal(map["整体跨度（天）"], "19");
});

test("runLab · capacity：资源 / 负荷 / 超载 / 最忙", () => {
  const r = runLab("capacity", "张三,8,6\n李四,8,10");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["资源数"], "2");
  assert.equal(map["总负荷（小时）"], "16");
  assert.equal(map["超载资源数"], "1");
  assert.equal(map["最忙资源"], "李四");
});

test("runLab · charts：归一化 / 分箱 / 滑动平均 / 累积和", () => {
  const r = runLab("charts", "2,4,4,6,8,10,12");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["数据点"], "7");
  assert.ok(map["归一化"].startsWith("["));
  assert.ok(map["分箱（3 箱）"].startsWith("["));
  assert.ok(map["累积和"].startsWith("["));
});

test("runLab · charts：空输入给出可读提示", () => {
  const r = runLab("charts", "");
  assert.equal(Object.fromEntries(r.rows)["提示"], "请输入至少一个数值");
});

test("runLab · search：查询 / 索引词项 / 分词", () => {
  const r = runLab("search", "看板\n实现看板拖拽\n完成看板筛选\n修复登录问题");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["查询词"], "看板");
  assert.equal(map["文档数"], "3");
  assert.ok(Number(map["索引词项数"]) > 0);
  assert.ok(map["分词"].startsWith("["));
});

test("runLab · export：slug / 列表 / 词数 / 标题层级", () => {
  const r = runLab("export", "季度复盘 Q4");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["slug"], "季度复盘-q4");
  assert.ok(map["Markdown 列表"].includes("- "));
  assert.equal(map["词数"], "2");
  assert.equal(map["标题层级"], "2");
});

test("runLab · validate：邮箱通过、非邮箱不通过", () => {
  const good = Object.fromEntries(runLab("validate", "admin@example.com").rows);
  const bad = Object.fromEntries(runLab("validate", "not-an-email").rows);
  assert.equal(good["邮箱"], "通过");
  assert.equal(bad["邮箱"], "不通过");
  assert.equal(good["HTTP(S) URL"], "不通过");
  assert.equal(bad["非空"], "通过");
});

test("runLab · validate：日期与色值", () => {
  const d = Object.fromEntries(runLab("validate", "2026-01-05").rows);
  const c = Object.fromEntries(runLab("validate", "#4f6ef7").rows);
  assert.equal(d["YYYY-MM-DD"], "通过");
  assert.equal(c["十六进制色值"], "通过");
});

test("runLab · utils：日期 / 字符串 / 数字 / 格式化", () => {
  const r = runLab("utils", "2026-01-05");
  assert.equal(r.ok, true);
  const map = Object.fromEntries(r.rows);
  assert.equal(map["ISO 日期"], "2026-01-05");
  assert.equal(map["加 7 天"], "2026-01-12");
  assert.equal(map["是否周末"], "否");
  assert.ok(map["数组分块（2）"].startsWith("["));
  assert.ok(map["字节格式化"].includes("1"));
});

test("runLab · 未知工具降级为 ok:false，不抛异常", () => {
  const r = runLab("unknown", "x");
  assert.equal(r.ok, false);
  assert.equal(r.error, "未知工具");
  assert.deepEqual(r.rows, []);
});

test("runLab · 每个工具都是确定性的（同输入两次结果一致）", () => {
  for (const t of LAB_TOOLS) {
    const a = runLab(t.id, t.sample);
    const b = runLab(t.id, t.sample);
    assert.deepEqual(a, b, `${t.id} 结果不稳定`);
    assert.equal(a.ok, true, `${t.id} 示例未跑通`);
  }
});

test("runAllLabs：10 个工具全部可跑通且结果结构完整", () => {
  const all = runAllLabs();
  assert.equal(all.length, 10);
  for (const r of all) {
    assert.equal(r.ok, true, `${r.id}: ${r.error}`);
    assert.ok(r.rows.length >= 4, `${r.id} 输出行过少`);
    for (const row of r.rows) {
      assert.equal(row.length, 2);
      assert.equal(typeof row[0], "string");
      assert.equal(typeof row[1], "string");
    }
  }
});

test("labClock：专注 / 休息阶段与下阶段切换", () => {
  const work = labClock("work", 25);
  const rest = labClock("break", 5);
  assert.equal(work["阶段"], "专注");
  assert.equal(work["时长"], "25:00");
  assert.equal(work["下阶段"], "break");
  assert.equal(rest["阶段"], "休息");
  assert.equal(rest["下阶段"], "work");
});

test("labTemplate：变量渲染 / 变量数 / 校验", () => {
  const r = labTemplate("Hi {{name}}", { name: "A" });
  assert.equal(r["渲染结果"], "Hi A");
  assert.equal(r["变量数"], "1");
  assert.equal(r["校验"], "通过");
});
