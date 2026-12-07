# CHG-2026-12-05-09-gantt-baseline · 甘特基线与资源直方图

> 变更编号：CHG-2026-12-05-09-gantt-baseline ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-28 ｜ 日期：2026-12-05

## 一、为什么

项目管理需要把某时刻的计划冻结成基线，之后对比实际日期看延期。此前只有当前甘特，没有基线对比。

## 二、改什么

- 新增 `js/lib/gantt-baseline.js`：甘特基线与资源直方图的纯函数实现。
- 新增 `src/tests/lib-gantt-baseline.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-28-gantt-baseline.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：甘特基线与资源直方图模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
