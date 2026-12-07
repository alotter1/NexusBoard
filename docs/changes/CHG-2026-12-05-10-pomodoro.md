# CHG-2026-12-05-10-pomodoro · 番茄钟与活动追踪

> 变更编号：CHG-2026-12-05-10-pomodoro ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-29 ｜ 日期：2026-12-05

## 一、为什么

专注工作需要有番茄钟记录每个任务的投入时段。此前工时才手工补录，缺自动追踪。

## 二、改什么

- 新增 `js/lib/pomodoro.js`：番茄钟与活动追踪的纯函数实现。
- 新增 `src/tests/lib-pomodoro.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-29-pomodoro.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：番茄钟与活动追踪模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
