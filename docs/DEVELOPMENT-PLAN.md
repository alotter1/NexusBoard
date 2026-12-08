# NexusBoard 开发计划

> 文档编号：DEV-PLAN ｜ 版本：1.1 ｜ 日期：2026-12-08 ｜ 状态：已评审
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
| M13 能力模块与真实链路 | 2026-12-05 | CHG-2026-12-05-04～12：MySQL 与 TLS 真实实例实证、公式 / 报表 / 流程可视化 / 路线图 / 容量、高级图表、格式扩展、搜索索引、甘特基线、番茄钟、模板、校验器 | `js/lib/` 新增十一个模块、`scripts/mysql.mjs`、SPEC-20～SPEC-31 | 已完成 |
| M14 评审收口与安全 | 2026-12-07 | CHG-20261207-01～07：代码库安全闸门、审批流与 XLSX、仪表盘布局与风险登记、WebDAV 真实链路、动效统一、清占位与建立版本库 | `scripts/lib/rules.mjs`、`js/lib/approval.js`、`js/lib/risk-register.js`、`scripts/verify-dav.mjs`、`.github/workflows/verify.yml`、SPEC-32～SPEC-35 | 已完成 |
| M15 规约与界面收口 | 2026-12-08 | CHG-20261208-01～04：AGENTS 矛盾修正、速查与机器校验、登录层重构、全仓体检修正 | `docs/CONVENTIONS.md`、`docs/BOUNDARY-CASES.md`、`scripts/color-baseline.mjs`、`scripts/lib/agents-manifest.mjs`、`index.html`、`css/style.css` | 已完成 |
| M16 单文件交付 | 2026-12-08 | CHG-20261208-05：Node SEA 打包成 `NexusBoard.exe`，内嵌 Node 运行时与全部前端资源，双击自解压启动 | `scripts/build-exe.mjs`、`package.json`（`build:exe`）、`.gitignore`（`build/`） | 已完成 |
| M17 演示数据与交付同步 | 2026-12-08 | CHG-20261208-06～07：演示数据重做（到期铺开、阶段铺满）、甘特图左侧标签固定、演示数据版本迁移（旧数据自动重建）与 exe 重打 | `js/app.js`、`js/lib/seed-migrate.js`、`css/style.css`、`build/NexusBoard.exe` | 已完成 |
| M18 演示数据滚动排期 | 2026-12-08 | CHG-20261208-08：演示数据每天首次打开按天差整体顺延（逾期仍 2 条），`applySnapshot` 不再丢 `meta` 扩展字段 | `js/lib/seed-migrate.js`、`js/app.js`、`src/tests/lib-seed-migrate.test.mjs` | 已完成 |
| M19 顺延的时间基准 | 2026-12-08 | CHG-20261208-09：「今天」改由网络时间 + 本地时区判定（服务端代取、同源 `/__nexusboard/now`、取不到回退本机时钟），锚点改为固定的建立日 `demoBorn`，游标只补差额 | `js/lib/net-time.js`、`scripts/lib/net-time-server.mjs`、`scripts/serve.mjs`、`js/lib/seed-migrate.js`、`js/app.js` | 已完成 |

## 3. 工作分解（WBS）

| 序号 | 工作包 | 输入 | 产物 | 出口闸门 |
|---|---|---|---|---|
| 1 | 需求规格 | SRS 的 FR | `docs/specs/SPEC-*.md` 中的 AC | AC 可用「给定 / 当 / 则」判定；写非目标与错误路径 |
| 2 | 计划 | AC | `docs/changes/CHG-*.md` 的计划段 | 每条 AC 落到步骤；写「不做什么」与回滚方式 |
| 3 | 数据契约 | 快照版本规则 | `js/lib/schema.js` 迁移链 | v1～v6 旧快照可读；重复迁移幂等 |
| 4 | 纯逻辑 | 判定 / 汇总 / 解析需求 | `js/lib/**` 与对应单测 | 可在 `node --test` 直接验证；不碰 DOM |
| 5 | 界面与交互 | 逻辑层 API | `js/app.js`、`index.html`、`css/style.css` | 状态唯一、`esc()` 转义、完成状态语义一致 |
| 6 | 工具链 | 零依赖约束 | `scripts/check.mjs`、`lint.mjs`、`serve.mjs` | 15 项检查通过；启动器 detached + unref |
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
| 静态检查 | `npm run lint`、`npm run check`（15 项闸门） |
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
- 规格与需求：`docs/SRS.md`、`docs/specs/SPEC-01～35.md`、`docs/traceability.md`
- 计划与决策：`docs/DEVELOPMENT-PLAN.md`、`docs/PROCESS.md`、`docs/decisions.md`
- 变更与审查：`docs/changes/CHG-*.md`、`docs/review/nexusboard-review.md` 及五份分册
- 测试证据：`src/tests/**`、`docs/e2e-results.json`、`docs/e2e/*.png`
- 代理规约：根目录 AGENTS.md 与 16 份分级文件（合计 17 份）、`.codebuddy/rules/`

## 8. 验收与变更控制

- 验收命令：`npm run verify` + `npm run test:e2e`；要求 lint 0、单测全过、check 15 项全过、E2E 全过。
- 任何 FR 变更：先改 `docs/SRS.md` 与对应 SPEC 的 AC，再改 `docs/traceability.md`，最后改代码。
- 任何 normal / major 改动：先 `npm run change -- "标题" [--channel=...]` 生成记录，再动手。
- 计划调整：里程碑日期或范围变化时更新本文档第 2 节，并在对应 CHG 的「为什么」段说明原因。

## 9. 当前状态与后续计划

截至 2026-12-08，M0～M16 全部完成。最近一轮验证：lint 0（167 文件）、单测 2278 条全过、WebDAV 链路 22 项全过、check 15 项全过、E2E 138/138；打包产物 `build/NexusBoard.exe` 已完成登录 → 看板 → 视图切换的真实冒烟（控制台错误 0）。后续如继续开发，按优先级排列的候选工作：

1. 补「21MB 导入被拒」的端到端用例：`docs/BOUNDARY-CASES.md` 第 8 项目前只有人工口径，缺 AC 与 TC-E。
2. 触屏设备上的密码可见性按钮命中区只有 28×28，低于 44px 的通行建议；需真机复核后再决定是否放大。
3. Safari / Firefox 未做像素级比对：Canvas 圆环、入场动画与视图过渡只在 Chromium 内核下取证。
4. `npm run bench` 不进闸门：渲染耗时阈值跨机器不稳定，只作参考，不作阻断。
5. 行级覆盖率仍未引入（零依赖约束下不引 c8），覆盖率只能按模块级口径统计。
6. `NexusBoard.exe` 未签名、不支持增量更新，也没有做 XP / ARM64 之外的架构验证；只在本机 Windows 11 x64 上实测过。
