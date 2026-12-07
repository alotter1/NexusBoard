# SPEC-26 · 导入导出格式扩展

> 规格编号：SPEC-26 ｜ 状态：已实现 ｜ 对应需求：FR-EX2 ｜ 关联用例：MANUAL（纯逻辑模块，由 node --test 单测逐条证明）

## 一、背景与目标

任务清单需要与外部工具互通：Markdown 清单、HTML 列表、OPML 大纲。此前导出只有 JSON 与 ICS。

## 二、设计取舍

导入导出共用一份转义函数；OPML 用正则提取 outline 属性，够用且不引 XML 解析依赖；识别格式按特征串判断，保持零依赖。

## 三、验收标准

| AC | FR | 验收标准 | 用例 |
|---|---|---|---|
| AC-26-01 | FR-EX2 | 可双向转换 Markdown 清单与任务 | MANUAL |
| AC-26-02 | FR-EX2 | 可导出转义后的 HTML 列表与 OPML 大纲 | MANUAL |
| AC-26-03 | FR-EX2 | 可识别导入格式并生成安全文件名 | MANUAL |

## 四、回归边界

- 本模块是纯函数库，不访问 DOM、不发网络、不写 localStorage；所有验收标准由 `src/tests/lib-export-formats.test.mjs` 的 `node --test` 用例证明，界面装配属于另一条 AC。
- 修改任一导出函数签名或语义时，必须同步本规格 AC、追溯矩阵行与对应单测，再跑 `npm run verify`。
