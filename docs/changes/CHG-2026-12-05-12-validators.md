# CHG-2026-12-05-12-validators · 数据校验规则引擎

> 变更编号：CHG-2026-12-05-12-validators ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-31 ｜ 日期：2026-12-05

## 一、为什么

表单校验散落在各处，规则无法复用与组合。本规格把必填、长度、范围、正则等做成可组合的纯函数规则。

## 二、改什么

- 新增 `js/lib/validators.js`：数据校验规则引擎的纯函数实现。
- 新增 `src/tests/lib-validators.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-31-validators.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：数据校验规则引擎模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
