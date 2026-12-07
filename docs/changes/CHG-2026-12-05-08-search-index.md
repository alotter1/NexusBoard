# CHG-2026-12-05-08-search-index · 搜索索引

> 变更编号：CHG-2026-12-05-08-search-index ｜ 通道：normal ｜ 状态：已完成 ｜ 规格：SPEC-27 ｜ 日期：2026-12-05

## 一、为什么

现有搜索是逐条字符串 includes，数据量大时慢且无相关性排序。本规格引入倒排索引与 BM25 风格评分。

## 二、改什么

- 新增 `js/lib/search-index.js`：搜索索引的纯函数实现。
- 新增 `src/tests/lib-search-index.test.mjs`：覆盖全部导出函数的单测。
- 新增 `docs/specs/SPEC-27-search-index.md` 与追溯矩阵行；同步 js/lib 目录 AGENTS 表格。

## 三、怎么验证

- `npm run test:unit`：新增单测全过。
- `npm run lint`：0 问题。
- `npm run check`：13 项全过（含规格完整性、追溯完整性与 AGENTS 一致性）。

## 四、结果

- 已完成：搜索索引模块、单测、规格与追溯行均已落盘，闸门全绿。界面装配不在本次范围。
