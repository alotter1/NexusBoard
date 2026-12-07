# AGENTS（js）.md — js/ 目录规则

> 规约版本：v1.1 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-03
> 变更历史：v1.1（2026-12-08）登录层双栏与视图进场方向化，见 CHG-20261208-03；v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/js/`
> 适用文件：`app.js`（界面控制器）与 `lib/**`（纯逻辑层）
> 配套：先读根目录 `AGENTS.md`；`lib/` 下再读 `AGENTS（js-lib）.md` 与 `AGENTS（js-lib-query）.md`；冲突时用户当面指令 > 本文件 > 根文件硬性约束。

## 1. 职责范围
- `js/app.js` 是界面交互控制器，由 `src/main.js` 在浏览器环境下动态导入。
- 本文件负责：状态初始化、持久化、看板渲染、拖拽、筛选、十个视图渲染、Canvas 图表、本地账号、事件绑定与快捷键。
- 视图与数据的关系：`state.view` 决定 `renderAll()` 分发到哪个 `renderX()`；任务集合一律经 `matchFilter()` 过滤，列表视图的 `visibleTasks()` 只是「当前项目 + 未归档 + 筛选」的便捷封装，不要在别处另写一套过滤。
- 改列只有两条合法路径：拖拽 `drop` 与列表状态下拉，二者都必须调用 `commitColumnChange(task, col, fromId)`。该函数承担完成联动、活动日志、WIP 提示、自动化规则与审计；绕过它直接改 `task.columnId` 会导致两条入口语义分叉。
- `js/lib/` 是**不碰 DOM 的纯逻辑层**（查询表达式、依赖图、规则引擎、流转校验、工时、通知、体检、Markdown、迁移、撤销栈）。判定逻辑写这里，界面只调用。
- **分界线**：能写成「输入 → 输出」且不需要 `document` 的，一律进 `js/lib/`；需要读 DOM、写 DOM、弹 toast、动 localStorage 的，留在 `js/app.js`。把业务判定塞进 `app.js` 会让它继续膨胀且无法单测。
- 新增业务模块（`src/features/` 等）仍按原规则放置；文档解析与计划草稿的纯逻辑在 `js/lib/import/`，本文件只做四步向导的状态机、渲染与落库（`renderImport` / `createPlanFromDraft`），不在控制器里写解析规则。
- `src/` 下的大量模块是结构占位，真实逻辑在 `app.js` + `js/lib/`，不要误以为占位模块可用。

## 2. 状态与持久化
- `state` 是唯一数据源；任何修改必须走「改 state → `save()` → `renderAll()`」。
- `STORE_KEY = "nexusboard.v1"` 的语义不可变更；旧数据必须能正常载入。
- 账号存 `ACCOUNT_KEY = "nexusboard.accounts.v1"`，会话存 `SESSION_KEY = "nexusboard.session.v1"`。
- 新增账号字段必须兼容旧账号对象；缺失字段要有默认值。
- 快照 `version` 当前为 8：v4 补齐 `customFields` / `rules` / `audit` / `worklogs` / `notifications` / `workflow` 与任务级 `fields`，v5 补 `imports`，v6 补 `savedViews` 与 `filters`，v7 补 `tasks[].approval`，v8 补 `dashboard`（仪表盘卡片顺序与显隐）。序列化与反序列化都集中在 `snapshot()` / `applySnapshot()` 两处，**不要散落到业务函数里**；迁移只补缺失、不改已有值。
- `applySnapshot()` 必须先过 `migrateSnapshot()`（`js/lib/schema.js`），再走 `normalizeTask()`；迁移只补缺失字段，不改已有值。
- `save()` 会调用 `saveHistory()` 压栈，因此**批量操作要合并成一次 save**，否则撤销一次只退回半步。`historyLock` 用于避免撤销动作本身再次入栈。
- 计时状态存 `state.meta.timer`，不进入快照——刷新后按钮回到「开始」，已产生的工时记录已经在 `worklogs` 里。

## 3. 本地账号与校验
- 账号能力集中在 `getAccounts()`、`saveAccounts()`、`getSession()`、`currentHashAlgo()`、`digestWith()`、`hashPassword()`、`verifyPassword()`、`initAccounts()`、`validateAccountInput()`、`setAuthMode()`、`updateUserChip()`、`showLoginIfNeeded()`、`submitAuth()`、`resetDemoAccount()`、`bindAuthUI()`。
- 用户名规则：3–20 位字母、数字、下划线或中文；密码规则：至少 8 位且同时包含字母和数字。
- 口令使用 SHA-256 加盐摘要（账号字段 `algo: "sha256"`）；非安全上下文回退到本地摘要（`algo: "fallback"`）。**新增/修改口令时必须写入 `algo` 字段**。
- `verifyPassword()` 必须兼容旧账号：账号无 `algo` 字段时依次尝试 `sha256` 与 `fallback`，避免跨浏览器上下文升级后出现"密码正确但登不进去"。
- `initAccounts()` 必须防御非数组/`null` 的账号存储；`submitAuth()` 在登录时若查不到账号，必须先调用 `initAccounts()` 补建再校验，保证空账号库下演示账号仍可登录。
- 演示账号为 `admin / Nexus@2026`；首次启动自动写入，不覆盖已存在的同名账号。
- 登录页提供"重置演示账号密码"按钮（`btnResetDemo` → `resetDemoAccount()`）：删除旧 admin 记录后按当前算法重建，仅影响演示账号，不动其他账号与业务数据。
- 登录失败必须显示明确错误，且保持覆盖层打开；成功后写入会话、更新用户卡片并关闭覆盖层。
- 退出登录只清除 `nexusboard.session.v1`，不删除账号与业务数据。
- `src/main.js` 动态导入 `js/app.js` 时带版本查询串；改动 `app.js` 后必须同步递增该查询串（`index.html` 中 `src/main.js` 的查询串也要同步），避免浏览器缓存旧逻辑。
## 4. 渲染管线与 DOM 契约
- `renderAll()` 统一调用侧边栏、用户卡片、标签筛选和当前视图渲染，视图切换不得绕过它。
- 所有 DOM id/class 必须与 `index.html` 保持一致；修改前先同步 HTML 与 `css/style.css`。
- 用户输入渲染前必须经 `esc()` 转义；禁止直接拼接未转义 HTML。
- 完成列判定保持 `/完成|done/i`；拖入完成列时首次写入 `completedAt`，重复拖入不覆盖时间、不重复提示；移出完成列时清空 `completedAt`。编辑任务换列走同一规则，不能只清空而不写入。
- 快捷键 `/`、`N` 仅在非输入状态触发；`Esc` 对已打开的任务弹窗始终生效，即使焦点在表单输入框内。
- 拖拽预览只调整 DOM，`drop` 事件才写回 `state`；整列回写 `order`。
- 图表颜色必须通过 `cssVar()` 读取 CSS 变量，禁止硬编码明暗主题色。
- 状态分布环形图右侧预留独立图例区，图例不得压在圆环上；完成率图使用圆形底环 + 渐变扇形。
- 任务弹窗依赖 `<dialog>`；窄窗口下由 `css/style.css` 限制高度并固定操作栏，JS 不得移除相关 class。

## 5. 图表函数约定
- `drawSpark()`：统计卡迷你折线。
- `drawDonut()`：状态分布环形图，必须保留圆形底环与右侧独立图例区。
- `drawBars()`：优先级分布与成员负载条形图。
- `drawLine()`：最近 7 天完成趋势。
- `drawCompletionDonut()`：完成率圆形底环扇形图。
- `drawFlowLine()`：近 14 天新建 / 完成双折线。
- `drawHeatmap()`：优先级 × 阶段热力矩阵。
- 新增图表必须同时提供空数据分支、主题变量取色与窄窗口验证。

## 6. 数据源适配层
- 驱动注册表：`DS_TYPES`（界面元信息 + 字段定义）与 `DATA_DRIVERS`（`load(config)` / `save(config, snapshot)`）。两者必须成对新增，缺一不可。
- 内置 `local` / `indexeddb` / `rest` / `supabase` / `firebase` / `webdav` 六种驱动；新增驱动必须同时更新 `index.html` 的弹窗结构（如需新字段无需改结构，字段由 `DS_TYPES.fields` 动态渲染）、配置校验 `validateDSConfig()` 与 E2E 用例。
- `save()` 契约：先 `saveMirror()` 同步写 `nexusboard.v1`，再在非 `local` 数据源下 `queueRemoteSync()` 异步推送（400ms 防抖）；不得让远端写入阻塞界面操作。
- `loadFromDataSource()` 契约：远端成功则 `applySnapshot()` 并回写镜像；远端失败只记录 `dataSource.status = "error"` 并回退本地镜像，不得清空用户数据。
- 切换只允许两种模式：`pull`（载入远端覆盖本地）与 `push`（上传本地覆盖远端）；禁止隐式合并，避免产生不可预期的数据冲突。
- 配置存 `nexusboard.datasource.v1`；凭据只存本地，不得写入导出 JSON、日志或 DOM 明文（输入框用 `type="password"`）。
- 修改任何驱动后必须重跑 `node src/tests/e2e-run.mjs`，TC-E19 / TC-E20 覆盖 IndexedDB 与 REST 的上传、载入、切回本地。

## 7. 验证方式
- `npm run lint` 必须 0 问题（规则表 `scripts/lib/rules.mjs`：禁 `var`、禁 `console.log`、松等号、制表符、行尾空白、疑似密钥）；`app.js` 只允许 `console.warn` / `console.error` 用于降级路径。
- `node --check js/app.js` 必须通过；`npm run check` 会遍历全部 JS。
- 改了 `js/lib/` 先跑 `npm run test:unit`（2242 条），再跑 E2E。单测全绿不代表界面接好了——装配在 `app.js`，要 E2E 才算数。
- 修改交互逻辑后重跑 `npm run test:e2e`，要求 138/138 通过；`check` 会校验报告是否晚于源码改动。
- 改动了某条 AC 覆盖的行为时，同步更新 `docs/specs/` 中对应 AC 与 `docs/traceability.md` 的锚点；只改代码不同步规格会让 `check` 第 9～10 项失败。
- 影响多处代码的取舍（存储键、完成语义、数据源策略、撤销栈不持久化）同步写进 `docs/decisions.md`。
- 浏览器访问 `http://localhost:8017`，登录后依次验证看板、拖拽、筛选、十个视图（含识图建计划与任务列表）、导入导出、重置、快捷键。
- 验证登录成功、错误密码拒绝、注册账号、退出登录。
- 验证仪表盘七类图表均正常绘制，无文字重叠或空白画布。
- 打开侧栏数据库按钮，验证：六种驱动均可选择、REST 测试连接提示正确、IndexedDB 上传后刷新仍能载入、切回本地后徽标恢复。
- 打开扩展中心，验证六个页签都能渲染：规则可建可删、字段可增可删、流转可保存、体检可跑可修、审计可清空、周报可下载。
- 修改函数后不得改变外部可见的 id/class 与存储键；如必须变更，同步更新 `index.html`、`css/style.css` 与本文件。

## 8. 新增能力的位置速查

| 能力 | 纯逻辑 | 界面装配 |
|---|---|---|
| 查询表达式 | `js/lib/query/*.js` | `js/app.js · ensureQueryPlan / updateQueryHint / matchFilter` |
| 甘特与关键路径 | `js/lib/dag.js` | `js/app.js · renderGantt` |
| 自动化规则 | `js/lib/automation.js` | `js/app.js · runAutomations / rulesTabHTML / bindHubEvents` |
| 自定义字段 | `js/lib/customfields.js` | `js/app.js · renderCustomFields / readCustomFields / fieldsTabHTML` |
| 流转校验 | `js/lib/workflow.js` | `js/app.js · drop / #taskForm / 批量移动 / workflowTabHTML` |
| 工时与周报 | `js/lib/worklog.js` | `js/app.js · startTimer / stopTimer / renderWorklog / reportTabHTML` |
| 通知 | `js/lib/notifications.js` | `js/app.js · addNotification / renderNotifications / toggleNotif` |
| 项目体检 | `js/lib/health.js` | `js/app.js · healthTabHTML / bindHubEvents` |
| 撤销重做 | `js/lib/history.js` | `js/app.js · saveHistory / save / undo / redo / keydown` |
| 审计 | —— | `js/app.js · audit / auditTabHTML` |
| Markdown | `js/lib/markdown.js` | `js/app.js · 评论渲染` |
| 迁移 | `js/lib/schema.js` | `js/app.js · applySnapshot` |
| 保存视图 | `js/lib/views.js` | `js/app.js · renderSavedViews / applySavedView` |
| 仪表盘下钻 | `js/lib/drilldown.js` | `js/app.js · renderDrill / CHART_HITS` |
| MySQL 接入 | `js/lib/db-sql.js`、`js/lib/db-wizard.js` | `js/app.js · renderDbView / renderDbSteps` |
| 排序与翻页 | `js/lib/db-sort.js` | `js/app.js · sortListTasks`（任务列表）与 `renderDbView` 的结果表 |
| 重复任务与 ICS | `js/lib/recurrence.js`、`js/lib/export-ics.js` | `js/app.js · updateRecurHint`、顶栏 `#btnExportIcs` |
| 覆盖前差异预览 | `js/lib/diff-snapshot.js` | `js/app.js · previewRemotePull` |
| 工具实验室 | `js/lib/labs.js` | `js/app.js · runLabTool` |
| 审批状态机 | `js/lib/approval.js` | `js/app.js · renderApproval`、卡片徽标 `approvalBadge()` |
| XLSX 导出 | `js/lib/export-xlsx.js` | `js/app.js · 顶栏 #btnExportXlsx` |
| 仪表盘布局 | `js/lib/dashboard-layout.js` | `js/app.js · dashboardLayout / applyDashboardLayout`、`#btnDashLayout` |
| 风险登记 | `js/lib/risk-register.js` | `js/app.js · renderRiskCard`、`#riskList` |

## 速查清单（改代码前扫一眼）

- [ ] 是否只做装配，纯逻辑是否沉到 `js/lib`
- [ ] 用户输入进 `innerHTML` 是否过 `esc()`
- [ ] 改完是否递增 `app.js?v=` 版本串
- [ ] 新增 id / class 是否登记到 `css/AGENTS` 的 DOM 契约
- [ ] 新增可交互元素是否补了键盘路径（Enter / Esc）
- [ ] 改过 `app.js` 是否重跑 E2E
