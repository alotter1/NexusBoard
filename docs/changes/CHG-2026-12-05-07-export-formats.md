# CHG-2026-12-05-07-export-formats · 导入导出格式扩展

> 变更编号：CHG-2026-12-05-07-export-formats ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-26 ｜ 日期：2026-12-05

## 一、为什么

任务清单需要与外部工具互通：Markdown 清单、HTML 列表、OPML 大纲。此前导出只有 JSON 与 ICS。

## 二、改什么

- 新增 `js/lib/export-formats.js`：导入导出格式扩展的纯函数实现。
- 新增 `src/tests/lib-export-formats.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-26-export-formats.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：导入导出格式扩展模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
