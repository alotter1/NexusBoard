# CHG-2026-12-05-05-capacity · 资源容量规划

> 变更编号：CHG-2026-12-05-05-capacity ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-24 ｜ 日期：2026-12-05

## 一、为什么

团队排期需要估算人天、看每个人的负载与利用率，并在超载时把任务转给他人。此前工时只有汇总，没有容量视角。

## 二、改什么

- 新增 `js/lib/capacity.js`：资源容量规划的纯函数实现。
- 新增 `src/tests/lib-capacity.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-24-capacity.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：资源容量规划模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
