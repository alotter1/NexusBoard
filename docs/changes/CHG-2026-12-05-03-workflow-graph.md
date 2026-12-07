# CHG-2026-12-05-03-workflow-graph · 工作流可视化编辑器

> 变更编号：CHG-2026-12-05-03-workflow-graph ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-22 ｜ 日期：2026-12-05

## 一、为什么

流程类项目需要把节点与流转关系画成图，并自动布局、检测悬空边与环。此前流转校验只有硬规则，缺可视化所需的几何数据。

## 二、改什么

- 新增 `js/lib/workflow-graph.js`：工作流可视化编辑器的纯函数实现。
- 新增 `src/tests/lib-workflow-graph.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-22-workflow-graph.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：工作流可视化编辑器模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
