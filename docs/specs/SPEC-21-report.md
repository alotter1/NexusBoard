# SPEC-21 · 报表模板引擎

> 规格编号：SPEC-21 ｜ 状态：已实现 ｜ 对应需求：FR-RP1 ｜ 关联用例：MANUAL（纯逻辑模块，由 node --test 单测逐条证明）

## 一、背景与目标

周报、项目汇总需要把结构化数据套进模板并导出为 Markdown / HTML / CSV。此前只有单一 Markdown 生成，缺可复用模板与透视汇总。

## 二、设计取舍

占位符用 {{var}} 双花括号，缺失变量渲染为空串而不是报错；所有 HTML 输出先转义再拼接，守住根文件 XSS 硬约束。

## 三、验收标准

| AC | FR | 验收标准 | 用例 |
|---|---|---|---|
| AC-21-01 | FR-RP1 | 可渲染 {{var}} 占位符并列出缺失变量 | MANUAL |
| AC-21-02 | FR-RP1 | 可导出 Markdown / HTML / CSV 三种格式，HTML 输出经过转义 | MANUAL |
| AC-21-03 | FR-RP1 | 支持列求和、分组、交叉表与占比计算 | MANUAL |

## 四、回归边界

- 本模块是纯函数库，不访问 DOM、不发网络、不写 localStorage；所有验收标准由 `src/tests/lib-report.test.mjs` 的 `node --test` 用例证明，界面装配属于另一条 AC。
- 修改任一导出函数签名或语义时，必须同步本规格 AC、追溯矩阵行与对应单测，再跑 `npm run verify`。
