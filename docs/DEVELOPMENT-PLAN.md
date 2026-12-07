# NexusBoard 开发计划

> 文档编号：DEV-PLAN ｜ 版本：1.0 ｜ 日期：2026-12-05 ｜ 状态：已评审
> 适用范围：软件工程课程设计全过程；配套 `docs/PROCESS.md`（六阶段流程）、`docs/SRS.md`（需求）、`docs/traceability.md`（追溯矩阵）

## 1. 计划目标

把 SRS 中的需求按可交付的节奏拆成阶段，明确每个阶段的输入、产物与出口闸门。计划不替代 `docs/changes/` 的单次变更记录：前者管「什么时候做到什么」，后者管「这一次为什么改、改了什么、怎么验」。

## 2. 里程碑

| 阶段 | 日期 | 范围 | 主要产物 | 状态 |
|---|---|---|---|---|
| M0 立项与骨架 | 2026-11-30 | CHG-01～05：数据源接入方案、标准流程落地、登录兼容与启动兜底、双击启动本地服务、一键应用窗口 | `package.json`、`scripts/serve.mjs`、`NexusBoard.vbs`、`启动NexusBoard.cmd`、`docs/PROCESS.md` | 已完成 |
| M1 流程与规格化 | 2026-11-30 | 规格编号体系与追溯矩阵建立；SRS 需求编号落地 | `docs/specs/SPEC-01～06`、`docs/traceability.md`、`docs/changes/TEMPLATE.md` | 已完成 |
| M2 协作与效率 | 2026-12-02 | CHG-06：任务编号、子任务、批量操作、WIP、日历、团队、评论动态、依赖阻塞、命令面板、燃尽与 CSV | SPEC-07、CHG-06 | 已完成 |
| M3 纯逻辑下沉 | 2026-12-02 | CHG-07：查询表达式、依赖图、规则引擎、自定义字段、流转、工时、通知、体检、Markdown、迁移、撤销栈 | `js/lib/` 14 个模块、SPEC-08、两级 AGENTS | 已完成 |
| M4 文档转计划 | 2026-12-02 | CHG-08：Word / Excel / PPT / OneNote 浏览器内解析与四步向导 | `js/lib/import/`、SPEC-09、草稿持久化 | 已完成 |
| M5 列表与可访问性 | 2026-12-02 | CHG-09：任务列表、表头排序、就地编辑、弹窗语义、页签键盘可达 | SPEC-10、列表视图 | 已完成 |
| M6 视图与数据源 | 2026-12-02 | CHG-10～11：保存视图与筛选记忆、跨数据源一致性、点击反馈 | SPEC-11、SPEC-12 | 已完成 |
| M7 视觉与稳定性 | 2026-12-02 | CHG-12～16：入场动效、启动器闪退修复、完成率环同向、圆环按进度重画、侧栏溢出 | SPEC-13、SPEC-14、CHG-14～16 | 已完成 |
| M8 下钻与数据库 | 2026-12-02 | CHG-17：仪表盘命中判定下钻、MySQL 傻瓜式接入与查询闸门 | SPEC-15、SPEC-16、`scripts/mysql.mjs`、`scripts/lib/db-api.mjs` | 已完成 |
| M9 打磨与收口 | 2026-12-02 | CHG-18～20：图例放大与标题改名、自动排序与翻页、盒子等高收起、时间线与甘特依赖美化 | SPEC-17、SPEC-18、CHG-18～20 | 已完成 |
| M10 评审补齐 | 2026-12-05 | CHG-21：独立 SRS、开发计划、评审规范分册、项目级 CodeBuddy 规则 | `docs/SRS.md`、本文档、`docs/review/` 分册、`.codebuddy/rules/` | 已完成 |
| M11 一致性闸门与算法模块 | 2026-12-05 | CHG-22：修 A 类漂移、check 第 13 项、recurrence / ICS / diff、doctor 与单测发现器 | `scripts/lib/agents-consistency.mjs`、`js/lib/recurrence.js`、`js/lib/export-ics.js`、`js/lib/diff-snapshot.js`、`scripts/doctor.mjs`、SPEC-19 | 已完成 |
| M12 算法模块接入界面 | 2026-12-05 | CHG-23：任务弹窗重复规则、侧栏 ICS 导出、载入远端前差异预览 | `index.html`、`js/app.js`、`css/style.css`、SPEC-19 AC-19-13～15、TC-E73～E75 | 已完成 |

## 3. 工作分解（WBS）

| 序号 | 工作包 | 输入 | 产物 | 出口闸门 |
|---|---|---|---|---|
| 1 | 需求规格 | SRS 的 FR | `docs/specs/SPEC-*.md` 中的 AC | AC 可用「给定 / 当 / 则」判定；写非目标与错误路径 |
| 2 | 计划 | AC | `docs/changes/CHG-*.md` 的计划段 | 每条 AC 落到步骤；写「不做什么」与回滚方式 |
| 3 | 数据契约 | 快照版本规则 | `js/lib/schema.js` 迁移链 | v1～v6 旧快照可读；重复迁移幂等 |
| 4 | 纯逻辑 | 判定 / 汇总 / 解析需求 | `js/lib/**` 与对应单测 | 可在 `node --test` 直接验证；不碰 DOM |
| 5 | 界面与交互 | 逻辑层 API | `js/app.js`、`index.html`、`css/style.css` | 状态唯一、`esc()` 转义、完成状态语义一致 |
| 6 | 工具链 | 零依赖约束 | `scripts/check.mjs`、`lint.mjs`、`serve.mjs` | 13 项检查通过；启动器 detached + unref |
| 7 | 文档与审查 | 改动 diff | `docs/review/` 结论、变更记录结果段 | 按风险分级走完对应节；无越界 |
| 8 | 归档 | 验证与审查结果 | 追溯矩阵状态、CHG 结果段 | 数字来自命令输出，不留占位语 |

## 4. 依赖关系与关键路径

```text
SRS/FR  →  SPEC/AC  →  变更计划  →  数据契约  →  纯逻辑  →  界面  →  文档/矩阵  →  验证  →  审查  →  归档
                              ↑                                      │
                              └──────────── 验证失败回实现 ────────────┘
```

关键路径上的硬依赖：

1. **数据契约先于逻辑**：`nexusboard.v1` 的字段语义未定就写界面，会导致旧快照读不出来。
2. **纯逻辑先于界面**：判定类需求不进 `js/lib/`，后续无法用单测锁住行为。
3. **规格与矩阵先于代码**：先有 AC 与追溯行，避免「代码有、规格无」的孤儿功能。
4. **E2E 报告晚于运行时源码**：改动 `js/app.js`、`index.html`、`css/style.css` 后必须重跑，否则 `check` 第 8 项失败。

## 5. 资源与工具

| 项 | 选择 |
|---|---|
| 运行时 | 浏览器原生 ES Module + Canvas；无框架、无构建、无 CDN |
| 服务端脚本 | Node.js 内置模块（`http` / `net` / `crypto` / `fs`），零第三方包 |
| 测试 | `node --test` 单测、CDP 驱动的 `src/tests/e2e-run.mjs`、`node --experimental-test-coverage` |
| 静态检查 | `npm run lint`、`npm run check`（13 项闸门） |
| 启动 | `NexusBoard.vbs`（应用窗口）/ `启动NexusBoard.cmd`（排障） |

## 6. 风险与应对

| 风险 | 影响 | 应对 |
|---|---|---|
| 浏览器缓存旧资源 | 改了 CSS / JS 用户看不到 | 每次改运行时资源升 `index.html` 版本串，`check` 第 5 项校验三处一致 |
| 全局 CSS 选择器误伤 | `.icon-btn` 曾被拉成长条、全局 `svg` 压成 18px | 新容器复用前查 `css/AGENTS（css）.md` 的命中表；容器内回收尺寸 |
| canvas 位图与 CSS 尺寸不一致 | 点击命中换算错位、图例点击落空 | 不改 canvas 显示尺寸；绘制与命中区常量一起改；TC-E66 用真实鼠标守 |
| 旧快照字段缺失 | 刷新后数据丢失 | 统一走 `migrateSnapshot`，只补缺失不改已有值 |
| 数据源凭据泄露 | 敏感信息进代码或导出 | 凭据只进本机 localStorage；导出仅含 projects / columns / tasks |
| 时序敏感用例偶发红 | 误判为回归 | 先重跑确认，不放宽既有断言；原因记入 `docs/decisions.md` 台账 |
| 范围蔓延 | 改动越界比写错更难发现 | 按 `docs/review/03-boundary-and-output.md` 判越界，严重级阻断 |

## 7. 交付物清单

- 运行入口：`index.html`、`src/main.js`、`NexusBoard.vbs`、`启动NexusBoard.cmd`
- 源码：`js/app.js`、`js/lib/**`、`css/style.css`、`scripts/**`、`src/**`
- 规格与需求：`docs/SRS.md`、`docs/specs/SPEC-01～18.md`、`docs/traceability.md`
- 计划与决策：`docs/DEVELOPMENT-PLAN.md`、`docs/PROCESS.md`、`docs/decisions.md`
- 变更与审查：`docs/changes/CHG-*.md`、`docs/review/nexusboard-review.md` 及五份分册
- 测试证据：`src/tests/**`、`docs/e2e-results.json`、`docs/e2e/*.png`
- 代理规约：根目录 `AGENTS.md` 与 15 份分级文件、`.codebuddy/rules/`

## 8. 验收与变更控制

- 验收命令：`npm run verify` + `npm run test:e2e`；要求 lint 0、单测全过、check 13 项全过、E2E 全过。
- 任何 FR 变更：先改 `docs/SRS.md` 与对应 SPEC 的 AC，再改 `docs/traceability.md`，最后改代码。
- 任何 normal / major 改动：先 `npm run change -- "标题" [--channel=...]` 生成记录，再动手。
- 计划调整：里程碑日期或范围变化时更新本文档第 2 节，并在对应 CHG 的「为什么」段说明原因。

## 9. 当前状态与后续计划

截至 2026-12-05，M0～M10 全部完成，最近一轮验证为 lint 0（141 文件）、单测 323/323、E2E 75/75、check 13 项全过。后续如继续开发，按优先级排列的候选工作：

1. 用真实 MySQL 实例与 TLS 完成接入验证（当前只覆盖 mock 与 HTTP 接口）。
2. 扩大查询结果集上限，消除 200 行截断带来的本地排序 / 翻页边界。
3. 在 1100 / 960 宽度下人工复核盒子高度与图例可读性。
4. 为新增数据源或视图补规格、AC、用例与对应目录 AGENTS，保持六步闭环。
