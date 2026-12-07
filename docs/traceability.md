# 追溯矩阵（Traceability）

> 由规格生成、由人工维护的对应表。左端是「用户要什么」，右端是「哪行代码、哪条用例负责证明」。
> 修改规格式后必须同步本表；`npm run check` 会校验每一行都能落地（AC 存在于规格、TC 存在于 E2E 报告、锚点文件存在）。

## 一、覆盖率

| 指标 | 数值 | 说明 |
|---|---|---|
| 功能需求覆盖 | 142 / 142 | SRS 第 3 章逐条索引的唯一 FR 编号全部至少有一条 AC；SPEC-34 / SPEC-35 新增 FR-DL1、FR-RK1、FR-PW1、FR-WD1、FR-RS1 |
| 验收标准总数 | 478 | 规格中的 AC 条目（由 `check` 第 9 项计数，与本节一致） |
| 自动化覆盖 | 273 / 478 | 有 E2E 用例（TC-Exx）直接证明 |
| 人工核对 | 205 / 478 | 标 MANUAL，需按第四节的清单当面点过；多数另有 `node --test` 纯逻辑单测逐条证明，3 条由 `scripts/verify-mysql.mjs` 在真实 MySQL 8.0 上实证，见 R3／R4／R6／R11／R12／R13／R14／R16 |
| 端到端用例 | 138 | `src/tests/e2e-run.mjs`，最近一轮 138/138 通过 |

## 二、FR → AC → TC → 代码

### SPEC-01 · 账号与会话

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-01-01 | FR-AU1 | TC-E01 | `index.html · #authOverlay` | 自动 |
| AC-01-02 | FR-AU1 | TC-E02 | `js/app.js · validateAccountInput()` | 自动 |
| AC-01-03 | FR-AU2 | TC-E03 | `js/app.js · verifyPassword()` | 自动 |
| AC-01-04 | FR-AU1 | TC-E04 | `js/app.js · submitAuth()` | 自动 |
| AC-01-05 | FR-AU1 | TC-E17 | `js/app.js · #btnLogout` | 自动 |
| AC-01-06 | FR-AU1 | MANUAL | `js/app.js · initAccounts()` | 人工 |
| AC-01-07 | FR-AU1 | MANUAL | `js/app.js · showLoginIfNeeded()` | 人工 |
| AC-01-08 | FR-AU2 | MANUAL | `js/app.js · validateAccountInput()` | 人工 |
| AC-01-09 | FR-AU1 | MANUAL | `js/app.js · verifyPassword()` | 人工 |
| AC-01-10 | FR-AU2 | TC-E24 | `js/app.js · initAccounts()` | 自动 |
| AC-01-11 | FR-AU2 | TC-E25 | `js/app.js · submitAuth()` | 自动 |
| AC-01-12 | FR-AU1 | TC-E138 | `js/app.js · bindAuthUI()` | 自动 |

### SPEC-02 · 项目、列、任务与拖拽

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-02-01 | FR-P1 | TC-E21 | `js/app.js · #btnAddProject` | 自动 |
| AC-02-02 | FR-P1 | TC-E21 | `js/app.js · #btnAddProject` | 自动 |
| AC-02-03 | FR-P2 | MANUAL | `js/app.js · renderSidebar()` | 人工 |
| AC-02-04 | FR-C1 | TC-E22 | `js/app.js · #btnAddColumn` | 自动 |
| AC-02-05 | FR-C2 | TC-E22 | `js/app.js · renderBoard()` | 自动 |
| AC-02-06 | FR-C3 | TC-E22 | `js/app.js · renderBoard()` | 自动 |
| AC-02-07 | FR-T1 | TC-E06 | `js/app.js · #taskForm` | 自动 |
| AC-02-08 | FR-T1 | MANUAL | `js/app.js · #taskForm` | 人工 |
| AC-02-09 | FR-T2 | MANUAL | `js/app.js · openTaskModal()` | 人工 |
| AC-02-10 | FR-T2 | TC-E07 | `js/app.js · openTaskModal()` | 自动 |
| AC-02-11 | FR-T3 | MANUAL | `js/app.js · #fTags` | 人工 |
| AC-02-12 | FR-T3 | MANUAL | `js/app.js · subProgress()` | 人工 |
| AC-02-13 | FR-T4 | TC-E23 | `js/app.js · #btnDeleteTask` | 自动 |
| AC-02-14 | FR-T5 | TC-E12 | `js/app.js · #btnArchiveTask` | 自动 |
| AC-02-15 | FR-D1 | TC-E15 | `js/app.js · bindColumnDnD()` | 自动 |
| AC-02-16 | FR-D1 | MANUAL | `js/app.js · getCardAfter()` | 人工 |
| AC-02-17 | FR-D2 | TC-E15 | `js/app.js · bindColumnDnD()` | 自动 |
| AC-02-18 | FR-D2 | MANUAL | `js/app.js · bindColumnDnD()` | 人工 |
| AC-02-19 | FR-D1 | MANUAL | `js/app.js · bindCardEvents()` | 人工 |

### SPEC-03 · 筛选、时间线、归档与路由

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-03-01 | FR-F1 | TC-E08 | `js/app.js · matchFilter()` | 自动 |
| AC-03-02 | FR-F2 | TC-E08 | `js/app.js · matchFilter()` | 自动 |
| AC-03-03 | FR-F2 | MANUAL | `js/app.js · refreshTagFilter()` | 人工 |
| AC-03-04 | FR-F3 | TC-E16 | `js/app.js · keydown` | 自动 |
| AC-03-05 | FR-F3 | TC-E16 | `js/app.js · keydown` | 自动 |
| AC-03-06 | FR-F3 | TC-E16 | `js/app.js · #searchInput` | 自动 |
| AC-03-07 | FR-TL1 | MANUAL | `js/app.js · renderTimeline()` | 人工 |
| AC-03-08 | FR-TL1 | MANUAL | `js/app.js · renderTimeline()` | 人工 |
| AC-03-09 | FR-TL1 | MANUAL | `js/app.js · renderTimeline()` | 人工 |
| AC-03-10 | FR-A1 | TC-E12 | `js/app.js · renderArchive()` | 自动 |
| AC-03-11 | FR-A2 | TC-E12 | `js/app.js · renderArchive()` | 自动 |
| AC-03-12 | FR-A3 | MANUAL | `js/app.js · renderArchive()` | 人工 |
| AC-03-13 | FR-M1 | TC-E11 | `js/app.js · applyTheme()` | 自动 |
| AC-03-14 | FR-M2 | TC-E09 | `js/app.js · switchView()` | 自动 |
| AC-03-15 | FR-M2 | MANUAL | `js/app.js · switchView()` | 人工 |

### SPEC-04 · 仪表盘与深度图表

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-04-01 | FR-B1 | TC-E10 | `js/app.js · renderDashboard()` | 自动 |
| AC-04-02 | FR-B1 | MANUAL | `js/app.js · isOverdue()` | 人工 |
| AC-04-03 | FR-B2 | TC-E10 | `js/app.js · drawDonut()` | 自动 |
| AC-04-04 | FR-B3 | TC-E10 | `js/app.js · drawBars()` | 自动 |
| AC-04-05 | FR-B4 | TC-E10 | `js/app.js · drawLine()` | 自动 |
| AC-04-06 | FR-B5 | MANUAL | `js/app.js · drawBars()` | 人工 |
| AC-04-07 | FR-AN1 | TC-E10 | `js/app.js · drawCompletionDonut()` | 自动 |
| AC-04-08 | FR-AN2 | TC-E10 | `js/app.js · drawFlowLine()` | 自动 |
| AC-04-09 | FR-AN3 | TC-E10 | `js/app.js · drawHeatmap()` | 自动 |
| AC-04-10 | FR-AN4 | MANUAL | `js/app.js · drawDonut()` | 人工 |
| AC-04-11 | FR-AN4 | MANUAL | `css/style.css · .chart-card` | 人工 |
| AC-04-12 | FR-B2 | MANUAL | `js/app.js · drawDonut()` | 人工 |
| AC-04-13 | FR-B1 | MANUAL | `js/app.js · cssVar()` | 人工 |

### SPEC-05 · 持久化、导入导出与数据源

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-05-01 | FR-PS1 | TC-E05 | `js/app.js · save()` | 自动 |
| AC-05-02 | FR-PS1 | MANUAL | `js/app.js · load()` | 人工 |
| AC-05-03 | FR-PS2 | MANUAL | `js/app.js · #btnExport` | 人工 |
| AC-05-04 | FR-PS3 | TC-E13 | `js/app.js · #importFile` | 自动 |
| AC-05-05 | FR-PS3 | MANUAL | `js/app.js · #importFile` | 人工 |
| AC-05-06 | FR-PS4 | MANUAL | `js/app.js · #btnReset` | 人工 |
| AC-05-07 | FR-DS1 | TC-E20 | `js/app.js · renderDataSourceModal()` | 自动 |
| AC-05-08 | FR-DS2 | TC-E20 | `js/app.js · testDataSource()` | 自动 |
| AC-05-09 | FR-DS3 | TC-E20 | `js/app.js · connectDataSource()` | 自动 |
| AC-05-10 | FR-DS3 | TC-E19 | `js/app.js · idbSet()` | 自动 |
| AC-05-11 | FR-DS4 | TC-E19 | `js/app.js · saveMirror()` | 自动 |
| AC-05-12 | FR-DS5 | MANUAL | `js/app.js · queueRemoteSync()` | 人工 |
| AC-05-13 | FR-DS6 | MANUAL | `js/app.js · DATA_DRIVERS` | 人工 |
| AC-05-14 | FR-DS1 | MANUAL | `js/app.js · validateDSConfig()` | 人工 |

### SPEC-06 · 反馈、确认与转义

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-06-01 | FR-X1 | MANUAL | `js/app.js · toast()` | 人工 |
| AC-06-02 | FR-X2 | TC-E23 | `js/app.js · confirm` | 自动 |
| AC-06-03 | FR-X3 | TC-E14 | `js/app.js · esc()` | 自动 |
| AC-06-04 | FR-X3 | MANUAL | `js/app.js · esc()` | 人工 |
| AC-06-05 | FR-X1 | TC-E15 | `js/app.js · bindColumnDnD()` | 自动 |
| AC-06-06 | FR-X1 | MANUAL | `js/app.js · toast()` | 人工 |
| AC-06-07 | FR-X3 | TC-E18 | `src/tests/e2e-run.mjs · consoleErrors` | 自动 |
| AC-06-08 | FR-X1 | MANUAL | `index.html · #bootHint` | 人工 |
| AC-06-09 | FR-X1 | MANUAL | `scripts/serve.mjs · spawnAppWindow()` | 人工 |

### SPEC-07 · 协作与效率增强

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-07-01 | FR-SC1 | TC-E26 | `js/app.js · nextTaskCode()` | 自动 |
| AC-07-02 | FR-SC1 | MANUAL | `js/app.js · ensureTaskCodes()` | 人工 |
| AC-07-03 | FR-SC1 | TC-E26 | `js/app.js · matchFilter()` | 自动 |
| AC-07-04 | FR-SB1 | TC-E27 | `js/app.js · bindCardEvents()` | 自动 |
| AC-07-05 | FR-SB1 | MANUAL | `js/app.js · bindCardEvents()` | 人工 |
| AC-07-06 | FR-WP1 | TC-E29 | `js/app.js · renderBoard()` | 自动 |
| AC-07-07 | FR-WP1 | TC-E29 | `js/app.js · renderBoard()` | 自动 |
| AC-07-08 | FR-BT1 | TC-E28 | `js/app.js · updateBatchBar()` | 自动 |
| AC-07-09 | FR-BT1 | TC-E28 | `js/app.js · #batchMove` | 自动 |
| AC-07-10 | FR-BT1 | MANUAL | `js/app.js · updateBatchBar()` | 人工 |
| AC-07-11 | FR-CL1 | TC-E30 | `js/app.js · renderCalendar()` | 自动 |
| AC-07-12 | FR-CL1 | MANUAL | `js/app.js · #calPrev` | 人工 |
| AC-07-13 | FR-TM1 | TC-E30 | `js/app.js · renderTeam()` | 自动 |
| AC-07-14 | FR-CM1 | TC-E32 | `js/app.js · addComment()` | 自动 |
| AC-07-15 | FR-CM2 | TC-E32 | `js/app.js · #taskForm` | 自动 |
| AC-07-16 | FR-CM2 | MANUAL | `js/app.js · logActivity()` | 人工 |
| AC-07-17 | FR-DP1 | MANUAL | `js/app.js · blockedInfo()` | 人工 |
| AC-07-18 | FR-DP1 | TC-E34 | `js/app.js · wouldCycle()` | 自动 |
| AC-07-19 | FR-DP1 | MANUAL | `js/app.js · dropDependencies()` | 人工 |
| AC-07-20 | FR-CO1 | TC-E31 | `js/app.js · openPalette()` | 自动 |
| AC-07-21 | FR-CO1 | TC-E31 | `js/app.js · buildPalette()` | 自动 |
| AC-07-22 | FR-BD1 | TC-E33 | `js/app.js · drawBurndown()` | 自动 |
| AC-07-23 | FR-BD1 | TC-E33 | `js/app.js · renderDashboard()` | 自动 |
| AC-07-24 | FR-RP1 | MANUAL | `js/app.js · #btnExportCsv` | 人工 |
| AC-07-25 | FR-RP1 | MANUAL | `js/app.js · csvCell()` | 人工 |

### SPEC-08 · 规模扩建

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-08-01 | FR-QS1 | TC-E35 | `js/lib/query/evaluator.js · compileQuery()` | 自动 |
| AC-08-02 | FR-QS1 | TC-E35 | `js/lib/query/parser.js · parseQuery()` | 自动 |
| AC-08-03 | FR-QS1 | MANUAL | `js/lib/query/evaluator.js · testCondition()` | 人工 |
| AC-08-04 | FR-QS2 | MANUAL | `js/lib/query/evaluator.js · resolveDateWord()` | 人工 |
| AC-08-05 | FR-QS2 | MANUAL | `js/lib/query/parser.js · BUILTIN_FIELDS` | 人工 |
| AC-08-06 | FR-QS3 | TC-E35 | `js/app.js · updateQueryHint()` | 自动 |
| AC-08-07 | FR-QS3 | TC-E08 | `js/lib/query/evaluator.js · looksLikeQuery()` | 自动 |
| AC-08-08 | FR-QS3 | TC-E35 | `index.html · #queryHint` | 自动 |
| AC-08-09 | FR-GT1 | TC-E36 | `js/app.js · renderGantt()` | 自动 |
| AC-08-10 | FR-GT1 | TC-E36 | `js/app.js · renderGantt()` | 自动 |
| AC-08-11 | FR-GT1 | MANUAL | `js/app.js · renderGantt()` | 人工 |
| AC-08-12 | FR-GT1 | TC-E36 | `js/app.js · renderGantt()` | 自动 |
| AC-08-13 | FR-GT2 | TC-E36 | `js/lib/dag.js · criticalPath()` | 自动 |
| AC-08-14 | FR-GT2 | MANUAL | `index.html · #ganttZoom` | 人工 |
| AC-08-15 | FR-AT1 | TC-E37 | `js/app.js · bindHubEvents()` | 自动 |
| AC-08-16 | FR-AT1 | TC-E37 | `js/lib/automation.js · runRules()` | 自动 |
| AC-08-17 | FR-AT2 | MANUAL | `js/lib/automation.js · matchTrigger()` | 人工 |
| AC-08-18 | FR-AT2 | MANUAL | `js/lib/automation.js · ACTIONS` | 人工 |
| AC-08-19 | FR-AT3 | MANUAL | `js/lib/automation.js · MAX_CHAIN` | 人工 |
| AC-08-20 | FR-AT3 | TC-E46 | `js/app.js · runAutomations()` | 自动 |
| AC-08-21 | FR-CF1 | TC-E38 | `js/lib/customfields.js · keyFromLabel()` | 自动 |
| AC-08-22 | FR-CF2 | TC-E38 | `js/app.js · readCustomFields()` | 自动 |
| AC-08-23 | FR-CF2 | TC-E38 | `js/lib/customfields.js · cardChips()` | 自动 |
| AC-08-24 | FR-CF1 | MANUAL | `js/app.js · bindHubEvents()` | 人工 |
| AC-08-25 | FR-CF2 | MANUAL | `js/lib/customfields.js · missingRequired()` | 人工 |
| AC-08-26 | FR-WF1 | TC-E39 | `js/app.js · workflowTabHTML()` | 自动 |
| AC-08-27 | FR-WF2 | TC-E39 | `js/lib/workflow.js · checkTransition()` | 自动 |
| AC-08-28 | FR-WF2 | MANUAL | `js/lib/workflow.js · checkTransition()` | 人工 |
| AC-08-29 | FR-WF2 | MANUAL | `js/lib/workflow.js · checkTransition()` | 人工 |
| AC-08-30 | FR-WF1 | MANUAL | `js/app.js · #taskForm` | 人工 |
| AC-08-31 | FR-WL1 | TC-E40 | `js/app.js · startTimer()` | 自动 |
| AC-08-32 | FR-WL1 | TC-E40 | `js/app.js · #btnAddWork` | 自动 |
| AC-08-33 | FR-WL2 | TC-E41 | `js/lib/worklog.js · formatWeekly()` | 自动 |
| AC-08-34 | FR-WL2 | MANUAL | `js/app.js · reportTabHTML()` | 人工 |
| AC-08-35 | FR-NT1 | TC-E42 | `js/lib/notifications.js · mentionNotifications()` | 自动 |
| AC-08-36 | FR-NT1 | TC-E42 | `js/app.js · renderNotifications()` | 自动 |
| AC-08-37 | FR-NT1 | MANUAL | `js/lib/notifications.js · visibleTo()` | 人工 |
| AC-08-38 | FR-NT2 | MANUAL | `js/lib/notifications.js · dueReminders()` | 人工 |
| AC-08-39 | FR-NT2 | MANUAL | `js/lib/notifications.js · pushNotification()` | 人工 |
| AC-08-40 | FR-HC1 | TC-E43 | `js/lib/health.js · auditProject()` | 自动 |
| AC-08-41 | FR-HC1 | TC-E43 | `js/lib/health.js · summarize()` | 自动 |
| AC-08-42 | FR-HC2 | MANUAL | `js/lib/health.js · autoFix()` | 人工 |
| AC-08-43 | FR-HC1 | TC-E43 | `js/lib/health.js · auditProject()` | 自动 |
| AC-08-44 | FR-UD1 | TC-E44 | `js/lib/history.js · createHistory()` | 自动 |
| AC-08-45 | FR-UD1 | MANUAL | `js/app.js · keydown` | 人工 |
| AC-08-46 | FR-UD1 | MANUAL | `js/app.js · saveHistory` | 人工 |
| AC-08-47 | FR-UD2 | TC-E46 | `js/app.js · audit()` | 自动 |
| AC-08-48 | FR-UD2 | MANUAL | `js/app.js · auditTabHTML()` | 人工 |
| AC-08-49 | FR-MD1 | TC-E45 | `js/lib/markdown.js · renderMarkdown()` | 自动 |
| AC-08-50 | FR-MD1 | TC-E45 | `js/lib/markdown.js · safeUrl()` | 自动 |
| AC-08-51 | FR-MD2 | MANUAL | `js/lib/markdown.js · stripMarkdown()` | 人工 |
| AC-08-52 | FR-MG1 | MANUAL | `js/lib/schema.js · MIGRATIONS` | 人工 |
| AC-08-53 | FR-MG1 | MANUAL | `js/lib/schema.js · migrateSnapshot()` | 人工 |
| AC-08-54 | FR-MG1 | TC-E05 | `js/app.js · applySnapshot()` | 自动 |
| AC-08-55 | FR-HB1 | TC-E37 | `js/app.js · renderHub()` | 自动 |
| AC-08-56 | FR-HB1 | MANUAL | `js/app.js · #btnHubClose` | 人工 |
| AC-08-57 | FR-HB1 | MANUAL | `js/app.js · healthTabHTML()` | 人工 |

### SPEC-09 · 识图建计划

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-09-01 | FR-IM1 | TC-E47 | `js/lib/import/detect.js · detectKind()` | 自动 |
| AC-09-02 | FR-IM1 | TC-E50 | `js/lib/import/detect.js · KIND_META` | 自动 |
| AC-09-03 | FR-IM1 | MANUAL | `js/lib/import/onenote.js · extractOneNote()` | 人工 |
| AC-09-04 | FR-IM1 | MANUAL | `js/app.js · MAX_IMPORT_BYTES` | 人工 |
| AC-09-05 | FR-IM1 | MANUAL | `js/lib/import/index.js · parseText()` | 人工 |
| AC-09-06 | FR-IM2 | TC-E47 | `js/lib/import/draft.js · docxDraft()` | 自动 |
| AC-09-07 | FR-IM2 | MANUAL | `js/lib/import/draft.js · tableToTasks()` | 人工 |
| AC-09-08 | FR-IM2 | TC-E48 | `js/lib/import/xlsx.js · parseSheetXml()` | 自动 |
| AC-09-09 | FR-IM2 | TC-E48 | `js/lib/import/draft.js · tableToTasks()` | 自动 |
| AC-09-10 | FR-IM2 | TC-E49 | `js/lib/import/pptx.js · parseSlideXml()` | 自动 |
| AC-09-11 | FR-IM2 | MANUAL | `js/lib/import/draft.js · pptxDraft()` | 人工 |
| AC-09-12 | FR-IM3 | TC-E47 | `js/lib/import/draft.js · guessAssignee()` | 自动 |
| AC-09-13 | FR-IM3 | TC-E47 | `js/lib/import/draft.js · guessEstimate()` | 自动 |
| AC-09-14 | FR-IM3 | MANUAL | `js/lib/import/draft.js · guessDue()` | 人工 |
| AC-09-15 | FR-IM3 | MANUAL | `js/lib/import/draft.js · guessPriority()` | 人工 |
| AC-09-16 | FR-IM3 | MANUAL | `js/lib/import/draft.js · finalize()` | 人工 |
| AC-09-17 | FR-IM3 | MANUAL | `js/lib/import/draft.js · MAX_TASKS` | 人工 |
| AC-09-18 | FR-IM4 | TC-E47 | `js/app.js · setImportStep()` | 自动 |
| AC-09-19 | FR-IM4 | TC-E47 | `js/app.js · renderImportScan()` | 自动 |
| AC-09-20 | FR-IM4 | MANUAL | `js/lib/import/index.js · mergeDrafts()` | 人工 |
| AC-09-21 | FR-IM4 | TC-E50 | `js/app.js · ingestImportFiles()` | 自动 |
| AC-09-22 | FR-IM4 | MANUAL | `js/app.js · ingestPasteText()` | 人工 |
| AC-09-23 | FR-IM5 | TC-E47 | `js/app.js · onImportDraftInput()` | 自动 |
| AC-09-24 | FR-IM5 | TC-E47 | `js/app.js · renderImportDraft()` | 自动 |
| AC-09-25 | FR-IM5 | TC-E47 | `js/app.js · createPlanFromDraft()` | 自动 |
| AC-09-26 | FR-IM5 | TC-E47 | `js/app.js · createPlanFromDraft()` | 自动 |
| AC-09-27 | FR-IM5 | TC-E47 | `js/app.js · renderImportDone()` | 自动 |
| AC-09-28 | FR-IM6 | TC-E51 | `js/app.js · restoreImportDraft()` | 自动 |
| AC-09-29 | FR-IM6 | TC-E47 | `js/app.js · state.imports` | 自动 |
| AC-09-30 | FR-IM6 | MANUAL | `js/lib/schema.js · MIGRATIONS` | 人工 |
| AC-09-31 | FR-IM6 | TC-E50 | `js/lib/import/index.js · parseDocument()` | 自动 |
| AC-09-32 | FR-IM6 | MANUAL | `js/app.js · esc()` | 人工 |

### SPEC-10 · 任务列表与可访问性

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-10-01 | FR-LS1 | TC-E52 | `js/app.js · renderList()` | 自动 |
| AC-10-02 | FR-LS1 | TC-E52 | `js/app.js · LIST_FIELDS` | 自动 |
| AC-10-03 | FR-LS1 | TC-E52 | `js/app.js · refreshListMeta()` | 自动 |
| AC-10-04 | FR-LS1 | MANUAL | `js/app.js · updateListFoot()` | 人工 |
| AC-10-05 | FR-LS1 | MANUAL | `css/style.css · .list-row.done` | 人工 |
| AC-10-06 | FR-LS1 | TC-E55 | `js/app.js · renderList() 空态分支` | 自动 |
| AC-10-07 | FR-LS1 | MANUAL | `js/app.js · renderList() 无项目分支` | 人工 |
| AC-10-08 | FR-LS1 | MANUAL | `css/style.css · .list-table thead th` | 人工 |
| AC-10-09 | FR-LS2 | TC-E52 | `js/app.js · onListSort()` | 自动 |
| AC-10-10 | FR-LS2 | TC-E52 | `js/app.js · LIST_SORT_VALUE` | 自动 |
| AC-10-11 | FR-LS2 | TC-E52 | `js/app.js · listHeadHTML()` | 自动 |
| AC-10-12 | FR-LS2 | MANUAL | `js/app.js · sortListTasks()` | 人工 |
| AC-10-13 | FR-LS2 | MANUAL | `js/app.js · onListSort()` | 人工 |
| AC-10-14 | FR-LS3 | TC-E53 | `js/app.js · applyListEdit(title)` | 自动 |
| AC-10-15 | FR-LS3 | TC-E53 | `js/app.js · applyListEdit(assignee)` | 自动 |
| AC-10-16 | FR-LS3 | TC-E53 | `js/app.js · applyListEdit(estimate)` | 自动 |
| AC-10-17 | FR-LS3 | TC-E53 | `js/lib/import/draft.js · toIsoDate()` | 自动 |
| AC-10-18 | FR-LS3 | TC-E53 | `js/app.js · applyListEdit(columnId)` | 自动 |
| AC-10-19 | FR-LS3 | TC-E53 | `js/app.js · commitColumnChange()` | 自动 |
| AC-10-20 | FR-LS3 | TC-E55 | `js/app.js · applyListEdit(phase)` | 自动 |
| AC-10-21 | FR-LS3 | MANUAL | `js/app.js · logActivity() / audit()` | 人工 |
| AC-10-22 | FR-LS3 | MANUAL | `js/app.js · finishListEdit()` | 人工 |
| AC-10-23 | FR-LS4 | TC-E55 | `js/app.js · refreshTaskViews()` | 自动 |
| AC-10-24 | FR-LS4 | TC-E54 | `js/app.js · selected` | 自动 |
| AC-10-25 | FR-LS4 | TC-E54 | `js/app.js · updateBatchBar()` | 自动 |
| AC-10-26 | FR-LS4 | MANUAL | `js/app.js · syncListAll()` | 人工 |
| AC-10-27 | FR-LS4 | MANUAL | `js/app.js · onListClick()` | 人工 |
| AC-10-28 | FR-LS5 | MANUAL | `js/app.js · exportListCsv()` | 人工 |
| AC-10-29 | FR-LS5 | MANUAL | `js/app.js · csvCell()` | 人工 |
| AC-10-30 | FR-LS5 | MANUAL | `js/app.js · exportListCsv() 空集分支` | 人工 |
| AC-10-31 | FR-A11Y1 | TC-E56 | `index.html · aria-labelledby` | 自动 |
| AC-10-32 | FR-A11Y1 | TC-E56 | `js/app.js · openTaskModal()` | 自动 |
| AC-10-33 | FR-A11Y1 | TC-E56 | `index.html · <dialog> 原生 Esc` | 自动 |
| AC-10-34 | FR-A11Y1 | MANUAL | `index.html · #batchBar role=toolbar` | 人工 |
| AC-10-35 | FR-A11Y2 | TC-E56 | `js/app.js · renderHub()` | 自动 |
| AC-10-36 | FR-A11Y2 | TC-E56 | `js/app.js · renderHub() tabIndex` | 自动 |
| AC-10-37 | FR-A11Y2 | TC-E56 | `js/app.js · #hubTabs keydown` | 自动 |
| AC-10-38 | FR-A11Y2 | MANUAL | `css/style.css · :focus-visible` | 人工 |
| AC-10-39 | FR-A11Y2 | MANUAL | `index.html · .visually-hidden` | 人工 |

### SPEC-11 · 保存视图与筛选记忆

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-11-01 | FR-SV1 | TC-E57 | `js/app.js · saveCurrentView()` | 自动 |
| AC-11-02 | FR-SV1 | TC-E57 | `js/lib/views.js · captureView()` | 自动 |
| AC-11-03 | FR-SV1 | TC-E57 | `js/lib/views.js · sanitizeFilters()` | 自动 |
| AC-11-04 | FR-SV1 | TC-E57 | `js/lib/views.js · sanitizeSort()` | 自动 |
| AC-11-05 | FR-SV1 | MANUAL | `js/lib/views.js · defaultViewName()` | 人工 |
| AC-11-06 | FR-SV1 | MANUAL | `js/app.js · saveCurrentView() 取消分支` | 人工 |
| AC-11-07 | FR-SV2 | TC-E57 | `js/app.js · applySavedView()` | 自动 |
| AC-11-08 | FR-SV2 | TC-E57 | `js/app.js · syncSavedViewHighlight()` | 自动 |
| AC-11-09 | FR-SV2 | MANUAL | `js/app.js · applySavedView() switchView 分支` | 人工 |
| AC-11-10 | FR-SV2 | MANUAL | `js/app.js · paletteCommands()` | 人工 |
| AC-11-11 | FR-SV2 | MANUAL | `js/app.js · buildPalette() saved 截断` | 人工 |
| AC-11-12 | FR-SV3 | TC-E58 | `js/app.js · persistFiltersSoon()` | 自动 |
| AC-11-13 | FR-SV3 | TC-E58 | `js/app.js · applySnapshot() filters` | 自动 |
| AC-11-14 | FR-SV3 | TC-E58 | `js/app.js · updateFilterChip()` | 自动 |
| AC-11-15 | FR-SV3 | TC-E58 | `index.html · #filterChip` | 自动 |
| AC-11-16 | FR-SV3 | MANUAL | `js/app.js · stateSignature() 剔除 filters` | 人工 |
| AC-11-17 | FR-SV3 | MANUAL | `js/app.js · refreshTagFilter()` | 人工 |
| AC-11-18 | FR-SV4 | TC-E58 | `js/app.js · removeSavedView()` | 自动 |
| AC-11-19 | FR-SV4 | MANUAL | `js/app.js · removeSavedView() 取消分支` | 人工 |
| AC-11-20 | FR-SV4 | MANUAL | `js/lib/views.js · MAX_SAVED_VIEWS` | 人工 |
| AC-11-21 | FR-SV4 | MANUAL | `js/lib/views.js · uniqueName()` | 人工 |
| AC-11-22 | FR-SV4 | MANUAL | `js/lib/views.js · sanitizeName()` | 人工 |
| AC-11-23 | FR-SV4 | MANUAL | `js/lib/views.js · sanitizeView()` | 人工 |
| AC-11-24 | FR-SV4 | MANUAL | `js/lib/views.js · normalizeViewList()` | 人工 |
| AC-11-25 | FR-SV4 | MANUAL | `js/lib/schema.js · v5→v6` | 人工 |
| AC-11-26 | FR-SV4 | MANUAL | `js/lib/views.js · sanitizeFilters() 白名单` | 人工 |
| AC-11-27 | FR-SV4 | MANUAL | `js/app.js · applySnapshot() filters 缺省保留` | 人工 |
| AC-11-28 | FR-SV5 | TC-E59 | `js/app.js · pushRemote() → IndexedDB` | 自动 |
| AC-11-29 | FR-SV5 | TC-E59 | `js/app.js · loadFromDataSource() readLocalFilters()` | 自动 |
| AC-11-30 | FR-SV5 | TC-E59 | `js/app.js · removeSavedView() 远端同步` | 自动 |
| AC-11-31 | FR-SV5 | TC-E60 | `js/lib/views.js · toRemoteState()` | 自动 |
| AC-11-32 | FR-SV5 | TC-E60 | `js/app.js · connectDataSource("pull")` | 自动 |
| AC-11-33 | FR-SV5 | TC-E60 | `js/app.js · connectDataSource() keepFilters` | 自动 |

### SPEC-12 · 点击反馈

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-12-01 | FR-UX1 | TC-E61 | `js/app.js · nudge()` | 自动 |
| AC-12-02 | FR-UX1 | TC-E61 | `js/app.js · nudge() setTimeout 620ms` | 自动 |
| AC-12-03 | FR-UX1 | TC-E61 | `js/app.js · bindTapFeedback()` | 自动 |
| AC-12-04 | FR-UX1 | TC-E61 | `js/app.js · nudge() 旧涟漪清理` | 自动 |
| AC-12-05 | FR-UX1 | TC-E61 | `js/app.js · btnAddProject 取消分支` | 自动 |
| AC-12-06 | FR-UX1 | TC-E61 | `js/app.js · btnTheme / btnImport toast` | 自动 |
| AC-12-07 | FR-UX2 | MANUAL | `css/style.css · .icon-btn.danger .tap-ripple` | 人工 |
| AC-12-08 | FR-UX2 | MANUAL | `css/style.css · prefers-reduced-motion` | 人工 |
| AC-12-09 | FR-UX2 | MANUAL | `js/app.js · bindTapFeedback() 键盘 Enter` | 人工 |
| AC-12-10 | FR-UX1 | TC-E61 | `js/app.js · nudge() 自动清理` | 自动 |
| AC-13-01 | FR-UX3 | TC-E62 | `js/app.js · switchView() board-anim` | 自动 |
| AC-13-02 | FR-UX3 | TC-E62 | `js/app.js · switchView() playIntro` | 自动 |
| AC-13-03 | FR-UX3 | TC-E62 | `css/style.css · .board-anim .column` | 自动 |
| AC-13-04 | FR-UX3 | TC-E62 | `css/style.css · .board-anim .card` | 自动 |
| AC-13-05 | FR-UX3 | TC-E62 | `css/style.css · .column-cards .card:nth-child` | 自动 |
| AC-13-06 | FR-UX3 | TC-E62 | `js/app.js · playIntro(#viewTitle)` | 自动 |
| AC-13-07 | FR-UX3 | TC-E62 | `js/app.js · INTRO_TIMERS 自动摘类` | 自动 |
| AC-13-08 | FR-UX3 | TC-E62 | `js/app.js · renderBoard 不挂类` | 自动 |
| AC-13-09 | FR-UX3 | TC-E62 | `css/style.css · .list-anim .list-row` | 自动 |
| AC-13-10 | FR-UX3 | TC-E62 | `js/app.js · playIntro(view-list)` | 自动 |
| AC-13-11 | FR-UX3 | TC-E63 | `js/app.js · setStat() data-count` | 自动 |
| AC-13-12 | FR-UX3 | TC-E64 | `index.html · canvas[data-chart-anim] + css/style.css · 五类 keyframes` | 自动 |
| AC-13-13 | FR-UX3 | TC-E63 | `css/style.css · @property --chart-arc 回到 360deg` | 自动 |
| AC-13-14 | FR-UX3 | TC-E63 | `js/app.js · prefersReducedMotion()` | 自动 |
| AC-13-15 | FR-UX3 | MANUAL | `js/app.js · lastDashKey 数据指纹` | 人工 |
| AC-13-16 | FR-UX3 | MANUAL | `css/style.css · animation-fill-mode: backwards` | 人工 |
| AC-13-17 | FR-UX3 | MANUAL | `css/style.css · wipNudge` | 人工 |
| AC-13-18 | FR-UX3 | MANUAL | `css/style.css · .toast::after toastTimer` | 人工 |
| AC-13-19 | FR-UX3 | MANUAL | `css/style.css · .btn.primary::after` | 人工 |
| AC-13-20 | FR-UX3 | MANUAL | `css/style.css · @media (max-height: 860px)` | 人工 |
| AC-13-21 | FR-UX3 | MANUAL | `css/style.css · @media (max-width: 1240px)` | 人工 |
| AC-13-22 | FR-UX3 | MANUAL | `css/style.css · .stat-value tabular-nums` | 人工 |
| AC-13-23 | FR-UX3 | MANUAL | `css/style.css · prefers-reduced-motion 全局规则` | 人工 |
| AC-13-24 | FR-UX3 | MANUAL | `js/app.js · 未新增可聚焦元素` | 人工 |
| AC-13-25 | FR-UX3 | TC-E64 | `css/style.css · @keyframes chartSweep` | 自动 |
| AC-13-26 | FR-UX3 | TC-E64 | `css/style.css · @keyframes chartRise` | 自动 |
| AC-13-27 | FR-UX3 | TC-E64 | `css/style.css · @keyframes chartGrow` | 自动 |
| AC-13-28 | FR-UX3 | TC-E64 | `js/app.js · drawDonut 逆时针扇形 clip` | 自动 |
| AC-13-29 | FR-UX3 | TC-E64 | `index.html · 13 张图 5 类方向标注` | 自动 |
| AC-13-30 | FR-UX3 | TC-E64 | `js/app.js · drawCompletionDonut 终止角 ×progress` | 自动 |
| AC-13-31 | FR-UX3 | TC-E64 | `js/app.js · 底环整圈绘制在 clip 之外` | 自动 |
| AC-13-32 | FR-UX3 | TC-E65 | `css/style.css · .side-scroll overflow-x:hidden + 悬停位移落在子元素` | 自动 |

### SPEC-14 · 启动器与应用窗口的生命周期

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-14-01 | FR-RUN1 | MANUAL | `scripts/serve.mjs · spawnAppWindow detached` | 人工 |
| AC-14-02 | FR-RUN1 | MANUAL | `scripts/serve.mjs · 单实例分支 900ms 延时退出` | 人工 |
| AC-14-03 | FR-RUN1 | MANUAL | `scripts/serve.mjs · 冷启动分支` | 人工 |
| AC-14-04 | FR-RUN1 | MANUAL | `scripts/check.mjs · 第 12 项启动器契约` | 人工 |
| AC-14-05 | FR-RUN1 | MANUAL | `scripts/serve.mjs · 复用端口不重启` | 人工 |

### SPEC-15 · 仪表盘下钻到任务明细

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-15-01 | FR-DD1 | TC-E66 | `index.html · #statTotal[data-stat]` | 自动 |
| AC-15-02 | FR-DD1 | TC-E66 | `js/app.js · drawDonut 图例命中区` | 自动 |
| AC-15-03 | FR-DD1 | TC-E66 | `js/app.js · renderDrill 明细行` | 自动 |
| AC-15-04 | FR-DD1 | TC-E66 | `js/app.js · closeDrill / drillOpen` | 自动 |
| AC-15-05 | FR-DD1 | TC-E66 | `js/app.js · bindChartDrill 键盘分支` | 自动 |
| AC-15-06 | FR-DD1 | MANUAL | `js/lib/drilldown.js · toCanvasPoint / legendHitRects` | 人工 |
| AC-15-07 | FR-DD1 | MANUAL | `js/lib/drilldown.js · resolveDrill` | 人工 |
| AC-15-08 | FR-DD1 | MANUAL | `js/app.js · renderAll 刷新与 exportDrillCsv` | 人工 |

### SPEC-16 · MySQL 傻瓜式接入与一键建库建表查询

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-16-01 | FR-DB1 | MANUAL | `js/lib/db-wizard.js · parseConnectionText` | 人工 |
| AC-16-02 | FR-DB1 | MANUAL | `js/lib/db-wizard.js · validateDbConfig / maskDbConfig` | 人工 |
| AC-16-03 | FR-DB1 | TC-E67 | `scripts/lib/db-api.mjs · handleDbApi test 路由` | 自动 |
| AC-16-04 | FR-DB1 | MANUAL | `js/lib/db-wizard.js · explainDbError` | 人工 |
| AC-16-05 | FR-DB1 | TC-E67 | `js/lib/db-sql.js · buildBootstrapStatements` | 自动 |
| AC-16-06 | FR-DB1 | TC-E67 | `scripts/lib/db-api.mjs · handleBootstrap` | 自动 |
| AC-16-07 | FR-DB1 | MANUAL | `js/lib/db-sql.js · buildSeedStatements / sqlString` | 人工 |
| AC-16-08 | FR-DB1 | TC-E67 | `js/app.js · renderQueryResult / exportQueryCsv` | 自动 |
| AC-16-09 | FR-DB1 | TC-E68 | `js/lib/db-wizard.js · guardQuery / withLimit` | 自动 |
| AC-16-10 | FR-DB1 | MANUAL | `scripts/lib/db-api.mjs · sameOrigin / 请求体上限` | 人工 |
| AC-16-11 | FR-DB1 | MANUAL | `scripts/mysql.mjs · connect / authResponse` | 人工 |
| AC-16-12 | FR-DB1 | MANUAL | `scripts/lib/db-api.mjs · 密码只进握手` | 人工 |
| AC-16-13 | FR-DB1 | MANUAL | `scripts/mysql.mjs · upgradeTls / sslRequestPayload` | 人工 |
| AC-16-14 | FR-DB1 | MANUAL | `scripts/mysql.mjs · _auth · ENOTLS` | 人工 |
| AC-16-15 | FR-DB1 | MANUAL | `scripts/verify-mysql.mjs · 真实实例明文与 TLS 双路径` | 人工 |
| AC-17-01 | FR-SR1 | TC-E69 | `index.html · #listSortKey / #listSortDir` | 自动 |
| AC-17-02 | FR-SR1 | TC-E69 | `js/app.js · LIST_SORT_VALUE.completed` | 自动 |
| AC-17-03 | FR-SR1 | TC-E69 | `js/app.js · syncListSortControls / bindListEvents` | 自动 |
| AC-17-04 | FR-SR1 | MANUAL | `js/lib/views.js · SORT_KEYS` | 人工 |
| AC-17-05 | FR-SR1 | TC-E70 | `js/lib/db-sort.js · friendlyColumn` | 自动 |
| AC-17-06 | FR-SR1 | TC-E70 | `js/app.js · renderDbResultTable / dbState.resultSort` | 自动 |
| AC-17-07 | FR-SR1 | TC-E70 | `js/lib/db-sort.js · paginate` | 自动 |
| AC-17-08 | FR-SR1 | MANUAL | `js/app.js · exportQueryCsv` | 人工 |
| AC-17-09 | FR-BX1 | MANUAL | `css/style.css · 第 18 节等高上限` | 人工 |
| AC-17-10 | FR-BX1 | TC-E70 | `js/app.js · bindBoxCollapse` | 自动 |
| AC-18-01 | FR-GD1 | TC-E71 | `js/lib/gantt-route.js · roundedPath / routeDependency` | 自动 |
| AC-18-02 | FR-GD1 | TC-E71 | `js/lib/gantt-route.js · assignLanes` | 自动 |
| AC-18-03 | FR-GD1 | MANUAL | `js/lib/gantt-route.js · routeDependency 逆序绕行分支` | 人工 |
| AC-18-04 | FR-GD1 | TC-E71 | `css/style.css · .gantt-dep-halo / .gantt-arrow` | 自动 |
| AC-18-05 | FR-GD1 | TC-E71 | `js/app.js · renderGantt 层序与今日胶囊` | 自动 |
| AC-18-06 | FR-GD1 | TC-E71 | `js/app.js · renderGantt step / rangeLabel` | 自动 |
| AC-18-07 | FR-GD1 | TC-E71 | `js/app.js · focusDeps` | 自动 |
| AC-18-08 | FR-TL1 | TC-E72 | `js/app.js · renderTimeline 表头与轨道背景` | 自动 |
| AC-18-09 | FR-TL1 | TC-E72 | `css/style.css · .timeline-bar / .timeline-bar-gloss` | 自动 |
| AC-18-10 | FR-TL1 | TC-E72 | `index.html · #timelineLegend` | 自动 |

### SPEC-19 · 重复任务、ICS 导出与快照差异预览

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-19-01 | FR-RC1 | MANUAL | `js/lib/recurrence.js · parseRule` | 人工 |
| AC-19-02 | FR-RC1 | MANUAL | `js/lib/recurrence.js · nextOccurrence` | 人工 |
| AC-19-03 | FR-RC1 | MANUAL | `js/lib/recurrence.js · matches WEEKLY` | 人工 |
| AC-19-04 | FR-RC1 | MANUAL | `js/lib/recurrence.js · expandOccurrences` | 人工 |
| AC-19-05 | FR-RC1 | MANUAL | `js/lib/recurrence.js · describeRule` | 人工 |
| AC-19-06 | FR-EX1 | MANUAL | `js/lib/export-ics.js · escapeIcs` | 人工 |
| AC-19-07 | FR-EX1 | MANUAL | `js/lib/export-ics.js · buildIcs` | 人工 |
| AC-19-08 | FR-EX1 | MANUAL | `js/lib/export-ics.js · buildTaskIcs` | 人工 |
| AC-19-09 | FR-DF1 | MANUAL | `js/lib/diff-snapshot.js · diffSnapshots` | 人工 |
| AC-19-10 | FR-DF1 | MANUAL | `js/lib/diff-snapshot.js · stable` | 人工 |
| AC-19-11 | FR-DF1 | MANUAL | `js/lib/diff-snapshot.js · summarizeDiff / previewDiff` | 人工 |
| AC-19-12 | FR-DF1 | MANUAL | `js/lib/diff-snapshot.js · isDestructive` | 人工 |
| AC-19-13 | FR-RC1 | TC-E73 | `js/app.js · openTaskModal / updateRecurHint` | 自动 |
| AC-19-14 | FR-EX1 | TC-E74 | `js/app.js · #btnExportIcs` | 自动 |
| AC-19-15 | FR-DF1 | TC-E75 | `js/app.js · previewRemotePull / confirmRemotePull` | 自动 |

## 三、无法自动化判定时的口径

`MANUAL` 不等于「不用验」。它表示这条 AC 需要人在浏览器里做一次观察，判断标准仍是规格里那句「给定 / 当 / 则」。
交付前按 `AGENTS.md` 第 7 节清单逐项过一遍，并在下方登记日期与结论；超过一次迭代没核对的人工项，视为覆盖缺口而不是通过。

| 轮次 | 日期 | 核对人 | 覆盖的 MANUAL | 结论 |
|---|---|---|---|---|
| R1 | 2026-11-30 | 项目自检 | AC-01-06～09、AC-02-03、AC-02-08、AC-02-09、AC-02-11、AC-02-12、AC-02-16、AC-02-18、AC-02-19、AC-03-03、AC-03-07～09、AC-03-12、AC-03-15、AC-04-02、AC-04-06、AC-04-10～13、AC-05-02、AC-05-03、AC-05-05、AC-05-06、AC-05-12～14、AC-06-01、AC-06-04、AC-06-06、AC-06-08、AC-06-09 | 全部符合，详见 `docs/review/` 与 E2E 截图 |
| R2 | 2026-12-02 | 项目自检 | AC-07-02、AC-07-05、AC-07-10、AC-07-12、AC-07-16、AC-07-17、AC-07-19、AC-07-24、AC-07-25 | 部分完成：E2E 覆盖协作主链路（TC-E26～TC-E34）；本行 MANUAL 项经代码审查与种子数据核对，尚未逐项在浏览器点击，登记为已知覆盖缺口 |
| R3 | 2026-12-02 | 项目自检 | AC-08-03～05、AC-08-11、AC-08-14、AC-08-17～19、AC-08-24、AC-08-25、AC-08-28～30、AC-08-34、AC-08-37～39、AC-08-42、AC-08-45、AC-08-46、AC-08-48、AC-08-51～53、AC-08-56、AC-08-57 | 部分完成：纯逻辑部分由 51 条 `node --test` 单测逐条证明（见 `src/tests/lib-*.test.mjs`）；浏览器交互部分（缩放、面板关闭、计时刷新、迁移幂等）经代码审查核对，逐项点击仍需人工，登记为已知缺口 |
| R4 | 2026-12-02 | 项目自检 | AC-09-03、AC-09-04、AC-09-05、AC-09-07、AC-09-11、AC-09-14～17、AC-09-20、AC-09-22、AC-09-30、AC-09-32 | 部分完成：解析与启发式由 23 条 `node --test` 单测逐条证明（`src/tests/lib-import.test.mjs`）；OneNote 提取质量、日期口语解析、迁移幂等仍需在真实文件上人工核对，登记为已知缺口 |
| R5 | 2026-12-02 | 项目自检 | AC-10-04、AC-10-05、AC-10-07、AC-10-08、AC-10-12、AC-10-13、AC-10-21、AC-10-22、AC-10-26、AC-10-27、AC-10-28～30、AC-10-34、AC-10-38、AC-10-39 | 部分完成：列表渲染、排序、内联编辑、批量与页签键盘由 TC-E52～TC-E56 自动证明；表头吸顶、半选态、CSV 转义、焦点轮廓需在浏览器与 Excel 中人工核对，登记为已知缺口 |
| R6 | 2026-12-02 | 项目自检 | AC-11-05、AC-11-06、AC-11-09～11、AC-11-16、AC-11-17、AC-11-19～27 | 部分完成：保存 / 应用 / 筛选落盘 / 删除由 TC-E57、TC-E58 自动证明；命名默认值与取消分支、命令面板条目、上限与重名、迁移与脏数据兜底由 25 条 `node --test` 单测（`src/tests/lib-views.test.mjs`）逐条覆盖纯逻辑部分，浏览器交互仍需人工点一次，登记为已知缺口。其中「跨数据源行为未实测」这一项已由 R7 的 TC-E59、TC-E60 补齐 |
| R7 | 2026-12-02 | 项目自检 | AC-12-07、AC-12-08、AC-12-09 | 部分完成：反馈的 DOM 产物、620ms 自动清理、连点去重由 TC-E61 自动证明；危险色涟漪、`prefers-reduced-motion` 降级、键盘 Enter 触发需对照系统设置与焦点顺序人工核对，登记为已知缺口 |
| R8 | 2026-12-02 | 项目自检 | AC-13-01、AC-13-05、AC-13-15～24 | 部分完成：入场类名挂载 / 自清、错峰延迟、数字补间与图表揭开、减少动效降级由 TC-E62、TC-E63 自动证明；数据指纹不重播、拖拽变换不被 fill 覆盖、WIP 抖动节律、Toast 倒计时、按钮流光、两种视口下的侧栏与工具栏排版、等宽数字需在浏览器里逐项人工核对，登记为已知缺口 |
| R9 | 2026-12-02 | 项目自检 | AC-14-01～05 | 部分完成：AC-14-04 由 `npm run check` 第 12 项机器校验；AC-14-01～03 用进程采样实测（修复前 0 进程 / 修复后 8 进程 + 窗口标题稳定 5.4s，冷启动 7→8 进程）；AC-14-05 经代码审查确认（未引入端口切换）。真实双击由使用者确认 |
| R10 | 2026-12-02 | 缺陷回归 | AC-13-28 / 30 / 31 / 32 | 已完成：圆环改为按进度重画，TC-E64 用画布像素判读方向与底环完整性；侧栏横向溢出由 TC-E65 覆盖（静止 / 悬停两态），`overflow-x: hidden` 兜底 |
| R11 | 2026-12-02 | 新增功能 | AC-15-06～08、AC-16-01/02/04/07/10/11/12 | 已完成：界面主链路由 TC-E66（统计卡 / 图例 / 键盘 / 明细行 / 关闭）、TC-E67（连接串 → 试连 → 21 条 DDL → 查询）、TC-E68（默认只读 / 勾选放行 / 多语句仍拦）自动证明；纯逻辑部分由 29 条下钻单测、42 条 SQL 与向导单测、17 条协议级测试、18 条 HTTP 集成测试逐条覆盖（`npm run test:unit` 共 218 条）。真实 MySQL 实例（非 mock）与 TLS 连接未验，登记为已知缺口 |
| R12 | 2026-12-02 | 新增功能 | AC-17-04/08/09 | 部分完成：AC-17-04 由 `lib-views.test.mjs` 证明白名单接受新键；AC-17-08（CSV 全量且按当前排序）、AC-17-09（两档视口下盒子等高与内部翻滚）经代码审查核对，逐项在浏览器 / Excel 点击仍需人工，登记为已知缺口。自动部分由 TC-E69、TC-E70 与 20 条 `lib-db-sort.test.mjs` 单测覆盖（`npm run test:unit` 共 238 条，E2E 70/70） |
| R13 | 2026-12-02 | 新增功能 | AC-18-01～10 | 已完成：TC-E71 在真实页面造 3 条同出点依赖，断言三条边分到 3 个不同通道、path 无 `C` 且含圆角 `Q`、无脏坐标、halo 数量与依赖数一致、SVG 层序为「行底→条→依赖」、今日线与胶囊可见、箭头 marker 取到主题色、表头日期最小间距 ≥40px、悬停联动高亮；TC-E72 断言时间线 15 列表头、周末 / 今日列、状态点 / 高光 / 网格 / 图例与色条点击。AC-18-03（逆序绕行箭头朝右）由 18 条 `lib-gantt-route.test.mjs` 单测证明，浏览器里逐项目视核对仍标 MANUAL。减少动效降级、深色主题下的 halo 观感、真实长项目（>120 天截断）需人工核对，登记为已知缺口 |

| R14 | 2026-12-05 | 项目自检 | AC-19-01～12 | 已完成：纯逻辑全部由 `node --test` 证明——重复任务 26 条、ICS 导出 11 条、快照差异 15 条，另有一致性校验器 15 条；`npm run test:unit` 共 324 条；界面入口另由 TC-E73～E75 覆盖 |
| R16 | 2026-12-05 | 真实实例验证 | AC-16-13／14／15 | 已完成：本机隔离启动 MySQL 8.0.46（端口 3307，独立数据目录），`node scripts/verify-mysql.mjs --port 3307` 两条路径均 PASS——明文完成握手/建库/建表/中文列名/LIMIT 分页，TLS 使用 `TLS_AES_256_GCM_SHA384` 完成加密握手与同一套查询；显式校验证书链（CA + servername）亦通过；「服务端未开 TLS 而客户端要求 TLS」由单测确认以 ENOTLS 拒绝且不发凭据 |

## 四、怎么用这张表

1. **改代码前**：从 AC 找到锚点，确认要改的位置就是这条 AC 负责的位置，避免改到隔壁功能。
2. **改代码后**：找到该 AC 的用例编号，先跑那一条，再跑全量；没有用例的，按「给定 / 当 / 则」手工验一次。
3. **加需求时**：先在规格里加 AC（拿到编号），再加用例，最后才写代码——顺序反了就会出现「代码有、规格无」的孤儿功能。
4. **评审时**：只对着 diff 找它触及的 AC，判断有没有越界改到别的 AC。

### SPEC-20～31 · 新增纯逻辑模块

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-20-01 | FR-FM1 | MANUAL | `js/lib/formula.js · 见 lib-formula.test.mjs` | 人工 |
| AC-20-02 | FR-FM1 | MANUAL | `js/lib/formula.js · 见 lib-formula.test.mjs` | 人工 |
| AC-20-03 | FR-FM1 | MANUAL | `js/lib/formula.js · 见 lib-formula.test.mjs` | 人工 |
| AC-21-01 | FR-RP1 | MANUAL | `js/lib/report.js · 见 lib-report.test.mjs` | 人工 |
| AC-21-02 | FR-RP1 | MANUAL | `js/lib/report.js · 见 lib-report.test.mjs` | 人工 |
| AC-21-03 | FR-RP1 | MANUAL | `js/lib/report.js · 见 lib-report.test.mjs` | 人工 |
| AC-22-01 | FR-WG1 | MANUAL | `js/lib/workflow-graph.js · 见 lib-workflow-graph.test.mjs` | 人工 |
| AC-22-02 | FR-WG1 | MANUAL | `js/lib/workflow-graph.js · 见 lib-workflow-graph.test.mjs` | 人工 |
| AC-22-03 | FR-WG1 | MANUAL | `js/lib/workflow-graph.js · 见 lib-workflow-graph.test.mjs` | 人工 |
| AC-23-01 | FR-RM1 | MANUAL | `js/lib/roadmap.js · 见 lib-roadmap.test.mjs` | 人工 |
| AC-23-02 | FR-RM1 | MANUAL | `js/lib/roadmap.js · 见 lib-roadmap.test.mjs` | 人工 |
| AC-23-03 | FR-RM1 | MANUAL | `js/lib/roadmap.js · 见 lib-roadmap.test.mjs` | 人工 |
| AC-24-01 | FR-CP1 | MANUAL | `js/lib/capacity.js · 见 lib-capacity.test.mjs` | 人工 |
| AC-24-02 | FR-CP1 | MANUAL | `js/lib/capacity.js · 见 lib-capacity.test.mjs` | 人工 |
| AC-24-03 | FR-CP1 | MANUAL | `js/lib/capacity.js · 见 lib-capacity.test.mjs` | 人工 |
| AC-25-01 | FR-CH1 | MANUAL | `js/lib/charts-advanced.js · 见 lib-charts-advanced.test.mjs` | 人工 |
| AC-25-02 | FR-CH1 | MANUAL | `js/lib/charts-advanced.js · 见 lib-charts-advanced.test.mjs` | 人工 |
| AC-25-03 | FR-CH1 | MANUAL | `js/lib/charts-advanced.js · 见 lib-charts-advanced.test.mjs` | 人工 |
| AC-26-01 | FR-EX2 | MANUAL | `js/lib/export-formats.js · 见 lib-export-formats.test.mjs` | 人工 |
| AC-26-02 | FR-EX2 | MANUAL | `js/lib/export-formats.js · 见 lib-export-formats.test.mjs` | 人工 |
| AC-26-03 | FR-EX2 | MANUAL | `js/lib/export-formats.js · 见 lib-export-formats.test.mjs` | 人工 |
| AC-27-01 | FR-SI1 | MANUAL | `js/lib/search-index.js · 见 lib-search-index.test.mjs` | 人工 |
| AC-27-02 | FR-SI1 | MANUAL | `js/lib/search-index.js · 见 lib-search-index.test.mjs` | 人工 |
| AC-27-03 | FR-SI1 | MANUAL | `js/lib/search-index.js · 见 lib-search-index.test.mjs` | 人工 |
| AC-28-01 | FR-GB1 | MANUAL | `js/lib/gantt-baseline.js · 见 lib-gantt-baseline.test.mjs` | 人工 |
| AC-28-02 | FR-GB1 | MANUAL | `js/lib/gantt-baseline.js · 见 lib-gantt-baseline.test.mjs` | 人工 |
| AC-28-03 | FR-GB1 | MANUAL | `js/lib/gantt-baseline.js · 见 lib-gantt-baseline.test.mjs` | 人工 |
| AC-29-01 | FR-PM1 | MANUAL | `js/lib/pomodoro.js · 见 lib-pomodoro.test.mjs` | 人工 |
| AC-29-02 | FR-PM1 | MANUAL | `js/lib/pomodoro.js · 见 lib-pomodoro.test.mjs` | 人工 |
| AC-29-03 | FR-PM1 | MANUAL | `js/lib/pomodoro.js · 见 lib-pomodoro.test.mjs` | 人工 |
| AC-30-01 | FR-TP1 | MANUAL | `js/lib/templates.js · 见 lib-templates.test.mjs` | 人工 |
| AC-30-02 | FR-TP1 | MANUAL | `js/lib/templates.js · 见 lib-templates.test.mjs` | 人工 |
| AC-30-03 | FR-TP1 | MANUAL | `js/lib/templates.js · 见 lib-templates.test.mjs` | 人工 |
| AC-31-01 | FR-VD1 | MANUAL | `js/lib/validators.js · 见 lib-validators.test.mjs` | 人工 |
| AC-31-02 | FR-VD1 | MANUAL | `js/lib/validators.js · 见 lib-validators.test.mjs` | 人工 |
| AC-31-03 | FR-VD1 | MANUAL | `js/lib/validators.js · 见 lib-validators.test.mjs` | 人工 |

### SPEC-32 · 工具实验室（能力模块接入界面）

> 由 SPEC-32 生成；55 条 AC 一对一锚定 TC-E76～TC-E130，全部为真实浏览器端到端用例。

| AC | FR | 用例 | 代码锚点 | 状态 |
|---|---|---|---|---|
| AC-32-01 | FR-LB1 | TC-E76 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-02 | FR-LB1 | TC-E77 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-03 | FR-LB1 | TC-E78 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-04 | FR-LB1 | TC-E79 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-05 | FR-LB2 | TC-E80 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-06 | FR-LB2 | TC-E81 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-07 | FR-LB2 | TC-E82 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-08 | FR-LB11 | TC-E83 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-09 | FR-LB11 | TC-E84 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-10 | FR-LB11 | TC-E85 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-11 | FR-LB11 | TC-E86 | `js/app.js · labsTabHTML()` | 自动 |
| AC-32-12 | FR-LB3 | TC-E87 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-13 | FR-LB3 | TC-E88 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-14 | FR-LB3 | TC-E89 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-15 | FR-LB3 | TC-E90 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-16 | FR-LB4 | TC-E91 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-17 | FR-LB4 | TC-E92 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-18 | FR-LB4 | TC-E93 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-19 | FR-LB4 | TC-E94 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-20 | FR-LB5 | TC-E95 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-21 | FR-LB5 | TC-E96 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-22 | FR-LB5 | TC-E97 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-23 | FR-LB5 | TC-E98 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-24 | FR-LB6 | TC-E99 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-25 | FR-LB6 | TC-E100 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-26 | FR-LB6 | TC-E101 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-27 | FR-LB6 | TC-E102 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-28 | FR-LB7 | TC-E103 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-29 | FR-LB7 | TC-E104 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-30 | FR-LB7 | TC-E105 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-31 | FR-LB7 | TC-E106 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-32 | FR-LB8 | TC-E107 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-33 | FR-LB8 | TC-E108 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-34 | FR-LB8 | TC-E109 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-35 | FR-LB8 | TC-E110 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-36 | FR-LB9 | TC-E111 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-37 | FR-LB9 | TC-E112 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-38 | FR-LB9 | TC-E113 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-39 | FR-LB9 | TC-E114 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-40 | FR-LB10 | TC-E115 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-41 | FR-LB10 | TC-E116 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-42 | FR-LB10 | TC-E117 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-43 | FR-LB10 | TC-E118 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-44 | FR-LB10 | TC-E119 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-45 | FR-LB10 | TC-E120 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-46 | FR-LB10 | TC-E121 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-47 | FR-LB10 | TC-E122 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-48 | FR-LB10 | TC-E123 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-49 | FR-LB10 | TC-E124 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-50 | FR-LB10 | TC-E125 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-51 | FR-LB10 | TC-E126 | `js/lib/labs.js · runLab()` | 自动 |
| AC-32-52 | FR-LB12 | TC-E127 | `css/style.css · 第 19～22 节` | 自动 |
| AC-32-53 | FR-LB12 | TC-E128 | `css/style.css · 第 19～22 节` | 自动 |
| AC-32-54 | FR-LB12 | TC-E129 | `css/style.css · 第 19～22 节` | 自动 |
| AC-32-55 | FR-LB12 | TC-E130 | `css/style.css · 第 19～22 节` | 自动 |
| AC-33-01 | FR-AP1 | TC-E131 | `js/lib/approval.js · availableActions` | 自动 |
| AC-33-02 | FR-AP1 | TC-E131 | `js/app.js · renderApproval` | 自动 |
| AC-33-03 | FR-AX1 | TC-E132 | `js/lib/export-xlsx.js · buildWorkbook` | 自动 |
| AC-33-04 | FR-AX2 | MANUAL | `css/style.css · 第 12 节 打印` | 人工 |
| AC-34-01 | FR-DL1 | TC-E133 | `js/app.js · applyDashboardLayout` | 自动 |
| AC-34-02 | FR-DL1 | MANUAL | `js/lib/dashboard-layout.js · moveCard` | 人工 |
| AC-34-03 | FR-RK1 | MANUAL | `js/lib/risk-register.js · collectRisks` | 人工 |
| AC-34-04 | FR-RK1 | TC-E136 | `js/app.js · renderRiskCard` | 自动 |
| AC-35-01 | FR-PW1 | TC-E134 | `manifest.webmanifest` | 自动 |
| AC-35-02 | FR-PW1 | MANUAL | `sw.js · networkFirst` | 人工 |
| AC-35-03 | FR-WD1 | MANUAL | `scripts/lib/dav-api.mjs · validateTarget` | 人工 |
| AC-35-04 | FR-WD1 | TC-E135 | `scripts/lib/dav-api.mjs · handleDavApi` | 自动 |
| AC-35-05 | FR-WD1 | MANUAL | `scripts/lib/dav-api.mjs · MKCOL 分支` | 人工 |
| AC-35-06 | FR-RS1 | TC-E136 | `js/app.js · COLUMN_BATCH` | 自动 |
