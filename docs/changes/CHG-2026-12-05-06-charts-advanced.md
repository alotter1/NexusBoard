# CHG-2026-12-05-06-charts-advanced · 高级图表

> 变更编号：CHG-2026-12-05-06-charts-advanced ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-25 ｜ 日期：2026-12-05

## 一、为什么

仪表盘已有折线、柱状、饼图与圆环，缺桑基、雷达、箱线与日历热力等更丰富的表达。本规格只覆盖几何计算，绘制仍由界面层负责。

## 二、改什么

- 新增 `js/lib/charts-advanced.js`：高级图表的纯函数实现。
- 新增 `src/tests/lib-charts-advanced.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-25-charts-advanced.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：高级图表模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
