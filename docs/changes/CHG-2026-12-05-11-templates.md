# CHG-2026-12-05-11-templates · 模板与蓝图系统

> 变更编号：CHG-2026-12-05-11-templates ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-30 ｜ 日期：2026-12-05

## 一、为什么

重复的周会、迭代流程适合做成模板一键实例化。此前只有一次性创建，没有模板复用。

## 二、改什么

- 新增 `js/lib/templates.js`：模板与蓝图系统的纯函数实现。
- 新增 `src/tests/lib-templates.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-30-templates.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：模板与蓝图系统模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
