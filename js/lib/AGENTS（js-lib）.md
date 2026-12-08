# AGENTS（js-lib）· `js/lib/` 规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 上级：`AGENTS.md`（总纲）、`AGENTS（js）.md`（`js/` 层）。冲突时以更近的这份为准，但不得违背总纲的零依赖、单存储键、XSS 转义三条硬约束。

## 1. 这个目录放什么

只放**不碰 DOM 的纯逻辑**。这里每个模块都必须能在 `node --test` 里直接 `import` 并单测，不能访问 `window`、`document`、`localStorage`。

这条不是口号，`lint` 里有两条规则守着：

- `lib-dom`：本目录出现 `document.` / `window.` / `localStorage.` / `fetch(` 即报错。判断要求「标识符后面跟点或左括号」，所以 `movingAverage(values, window)` 这种同名形参、`"word/document.xml"` 这种字符串不会误报。
- `lib-upward`：import 只能落在 `js/lib/` 或 `src/utils/`。往上摸到 `js/app.js` 等于纯层直接调界面；引 npm 包会打破零依赖。反方向 `src/utils → js/` 由 `utils-upward` 拦（那会成环）。

| 文件 | 职责 | 对外导出 |
|---|---|---|
| `query/lexer.js` | 查询表达式词法分析 | `tokenize`、`QueryError`、`DATE_WORDS` |
| `query/parser.js` | 递归下降语法分析 | `parseQuery`、`stringify`、`BUILTIN_FIELDS` |
| `query/evaluator.js` | 求值与「是否交给查询语法」判定 | `compileQuery`、`looksLikeQuery`、`testCondition`、`formatQueryError` |
| `query/index.js` | 三个查询模块的聚合出口 | 重导出上述符号 |
| `dag.js` | 依赖图：拓扑排序、找环、关键路径、最早开工 | `buildGraph`、`topoSort`、`findCycleNodes`、`descendants`、`criticalPath`、`earliestSchedule` |
| `automation.js` | 自动化规则引擎（纯函数） | `validateRule`、`matchTrigger`、`matchConditions`、`runRules`、`describeRule`、`MAX_CHAIN`、`TRIGGERS`、`ACTIONS` |
| `customfields.js` | 自定义字段定义、取值转换与展示 | `FIELD_TYPES`、`keyFromLabel`、`validateDef`、`normalizeDef`、`coerceValue`、`displayValue`、`missingRequired`、`cardChips` |
| `workflow.js` | 流转硬校验 | `normalizeWorkflow`、`checkTransition`、`fieldLabel`、`REQUIRE_FIELDS` |
| `worklog.js` | 工时统计与周报生成 | `activeSeconds`、`formatDuration`、`weekRange`、`summarize`、`formatWeekly` |
| `notifications.js` | 通知去重、@提及解析、到期提醒 | `pushNotification`、`visibleTo`、`unreadCount`、`markRead`、`markAllRead`、`mentionNames`、`mentionNotifications`、`dueReminders`、`mergeNotifications`、`fmtNotificationTime` |
| `health.js` | 项目体检与一键修复 | `auditProject`、`summarize`、`autoFix` |
| `markdown.js` | 安全 Markdown 渲染 | `renderMarkdown`、`stripMarkdown`、`safeUrl`、`escapeHtml` |
| `schema.js` | 快照迁移链 | `CURRENT_VERSION`、`MIGRATIONS`、`migrateSnapshot` |
| `seed-migrate.js` | 演示数据版本迁移与滚动排期：只在「原样旧演示数据」时允许整份重建 / 顺延，用户动过就交给「重置」；锚点是建立日 `demoBorn`，游标 `demoShifted` 只补差额 | `LEGACY_DEMO_TITLES`、`LEGACY_DEMO_PROJECTS`、`needsDemoReseed`、`isPristineDemo`、`inferDemoDay`、`dayLocal`、`demoShiftPlan`、`rebaseDemoDates` |
| `net-time.js` | 网络时间响应体的解析与合理性校验（纯逻辑，不发请求、不碰 DOM）；请求那一半在 `js/app.js`，服务端代取在 `scripts/lib/net-time-server.mjs` | `MAX_NET_SKEW_MS`、`parseEpochMs`、`parseIsoMs`、`parseWorldTimeApi`、`parseWorldClockApi`、`parseTimeApiIo`、`isPlausibleNetTime` |
| `approval.js` | 轻量审批状态机：四状态 / 四条边 / 动作表，驳回必填理由，已通过不能直接驳回 | `APPROVAL_STATES`、`APPROVAL_LABEL`、`APPROVAL_TONE`、`APPROVAL_ACTIONS`、`normalizeApproval`、`canTransition`、`availableActions`、`applyAction`、`approvalBadge`、`summarize` |
| `export-xlsx.js` | 零依赖 XLSX 生成：store 模式 zip + inlineStr 单元格，输出确定性字节 | `crc32`、`xmlEscape`、`columnLetter`、`safeSheetName`、`zipStore`、`sheetXml`、`buildWorkbook`、`xlsxFilename` |
| `dashboard-layout.js` | 仪表盘卡片顺序与显隐：顺序容器内生效、显隐全局，归一化幂等 | `DASHBOARD_CARDS`、`CARD_KEYS`、`defaultLayout`、`normalizeLayout`、`isVisible`、`orderFor`、`moveCard`、`toggleHidden`、`resetLayout`、`summarize` |
| `risk-register.js` | 从任务推导风险：六类规则、严重度排序、Top-N 截断 | `LEVELS`、`LEVEL_LABEL`、`LEVEL_TONE`、`KINDS`、`collectRisks`、`sortRisks`、`levelScore`、`summarize`、`topRisks` |
| `history.js` | 快照式撤销栈 | `createHistory` |
| `views.js` | 保存视图与筛选条件的清洗、等价判定、命名，以及写远端前的副本剥离 | `EMPTY_FILTERS`、`MAX_SAVED_VIEWS`、`SORT_KEYS`、`sanitizeFilters`、`sanitizeSort`、`sanitizeName`、`sanitizeView`、`normalizeViewList`、`sameFilters`、`sameView`、`isEmptyFilters`、`describeFilters`、`defaultViewName`、`captureView`、`uniqueName`、`toRemoteState` |
| `drilldown.js` | 仪表盘下钻：位图坐标换算、扇形/矩形/竖带命中、图例带生成、命中项 → 任务集合与分组占比 | `DAY`、`TAU`、`normalizeAngle`、`toCanvasPoint`、`hitSector`、`hitRect`、`legendHitRects`、`hitBand`、`hitChart`、`resolveDrill` |
| `db-sql.js` | MySQL 库表定义、DDL 与种子 INSERT 的 SQL 文本生成（只生成、不连库） | `SCHEMA_VERSION`、`DEFAULT_DATABASE`、`TABLE_PREFIX`、`isValidIdentifier`、`quoteIdent`、`sqlString`、`sqlValue`、`fmtDateTime`、`tableCatalog`、`buildSchemaStatements`、`buildSeedStatements`、`buildBootstrapStatements` |
| `db-wizard.js` | MySQL 接入向导：连接串解析、配置校验、掩码、错误人话解释、查询闸门与向导进度 | `DEFAULT_DB_CONFIG`、`DB_PRESETS`、`sanitizeDbConfig`、`validateDbConfig`、`parseConnectionText`、`maskDbConfig`、`connectionLabel`、`explainDbError`、`stripComments`、`guardQuery`、`withLimit`、`QUERY_PRESETS`、`WIZARD_STEPS`、`wizardProgress` |
| `db-sort.js` | 数据表自动排序与结果翻页：列名友好化、智能单元格比较、稳定排序（可注入比较器）、页码夹取 | `friendlyColumn`、`compareCell`、`sortRows`、`paginate` |
| `gantt-route.js` | 甘特依赖线路由：圆角折线生成、前向 / 逆序绕行、同出点边的垂直通道分配、脏坐标清洗 | `ROUTE`、`roundedPath`、`routeDependency`、`assignLanes` |
| `recurrence.js` | RRULE 子集：解析、下一次日期、区间展开、中文摘要（无后台定时器） | `parseDate`、`parseRule`、`nextOccurrence`、`expandOccurrences`、`describeRule` |
| `export-ics.js` | 任务导出 RFC 5545 全天事件文本，含 RRULE 与折行 | `escapeIcs`、`formatIcsRrule`、`foldLine`、`buildIcs`、`buildTaskIcs` |
| `diff-snapshot.js` | 覆盖前只读差异预览：新增 / 删除 / 修改、摘要与破坏性判定 | `diffSnapshots`、`countDiff`、`summarizeDiff`、`previewDiff`、`isDestructive` |
| `formula.js` | 公式字段引擎：表达式词法、逆波兰式、求值与依赖收集 | `tokenize`、`toRpn`、`evaluate`、`computeFormula`、`collectVars`、`topologicalOrder` |
| `report.js` | 报表模板：占位符替换、Markdown / HTML / CSV 表格与透视汇总 | `renderTemplate`、`markdownTable`、`csvReport`、`pivotCount`、`percentColumn` |
| `workflow-graph.js` | 工作流可视化：节点布局、贝塞尔连线、环检测与校验 | `makeNode`、`gridLayout`、`layerLayout`、`edgePath`、`validateWorkflow` |
| `roadmap.js` | 路线图视图：时间轴、分组、泳道与进度汇总 | `makeItem`、`groupByProject`、`progressAt`、`laneAssign`、`roadmapSummary` |
| `capacity.js` | 资源容量规划：人天估算、负载、利用率与任务分配 | `workDays`、`personDays`、`utilization`、`allocate`、`capacitySummary` |
| `charts-advanced.js` | 高级图表：桑基、雷达、箱线、热力几何计算 | `sankeyLink`、`radarPoints`、`quartiles`、`boxPlot`、`heatGrid` |
| `export-formats.js` | 格式扩展：Markdown / HTML / OPML 导入导出 | `toMarkdown`、`fromMarkdown`、`toHtmlList`、`toOpml`、`fromOpml` |
| `search-index.js` | 搜索索引：中文二元切分、倒排表与 BM25 风格评分 | `bigrams`、`buildIndex`、`idf`、`score`、`search` |
| `gantt-baseline.js` | 甘特基线：计划快照、偏差计算与资源直方图 | `makeBaseline`、`dateShift`、`deviations`、`histogram`、`compareBaselines` |
| `pomodoro.js` | 番茄钟：计时状态、阶段切换与活动追踪 | `makeSession`、`elapsed`、`nextPhase`、`logActivity`、`pomodoroSummary` |
| `templates.js` | 蓝图系统：项目 / 任务模板与实例化 | `makeTemplate`、`render`、`instantiate`、`validateTemplate`、`byKind` |
| `validators.js` | 校验规则引擎：可组合规则、必填、范围与自定义 | `required`、`compose`、`validate`、`validateObject`、`isValid` |
| `labs.js` | 工具实验室编排：把 12 个能力模块与 `src/utils` 高频工具组合成 10 个「输入文本 → 只读结果」工具，供扩展中心页签调用 | `LAB_TOOLS`、`isLabTool`、`sampleFor`、`runLab`、`runAllLabs`、`labClock`、`labTemplate` |

## 2. 硬性约束

- **必须是纯函数**：同样的输入必须给同样的输出，不读时间以外的外部状态。需要「当前时间」时通过参数传入，模块内部不调用 `Date.now()`（`worklog.js` 的 `weekRange` 例外，它允许接收 `now` 参数，不传才取当前时间）。
- **不抛未分类异常**：面向用户的失败返回 `{ ok: false, reason }` 或抛出带 `position` / `length` 的 `QueryError`；其余模块不得抛出裸 `Error` 让界面层接不住。
- **不 import `js/app.js`**：依赖方向只能单向——`app.js → js/lib/*`。反向引用会让模块带上 DOM 依赖，单测立刻不可用。
- **不改传入对象**：`runRules`、`autoFix`、`coerceValue` 一律返回新对象，调用方决定何时写回 `state`。就地修改会让撤销栈的快照对比失效。
- **不写 localStorage**：持久化只发生在 `js/app.js`，这里只处理内存数据。

## 3. 测试要求

- 每个模块都有对应用例（本目录顶层 36 个模块全部被至少一个测试文件 `import`，可用 `grep -l "lib/<模块>.js" src/tests/*.test.mjs` 自查；`query/` 与 `import/` 子模块见各自目录的 AGENTS）。测试文件在 `src/tests/`，共 128 个 `lib-*.test.mjs`，按族命名：`lib-features-*` 35、`lib-components-*` 22、`lib-utils-*` 15、`lib-ext-*` 12、`lib-data-*` 10、`lib-deep-*` 4，其余 30 个一模块一文件。
- 本目录模块的落点：与模块同名的单文件优先（`approval.js` → `lib-approval.test.mjs`，`export-xlsx.js` → `lib-export-xlsx.test.mjs`，`dashboard-layout.js` → `lib-dashboard-layout.test.mjs`，`risk-register.js` → `lib-risk-register.test.mjs`，`labs.js` → `lib-labs.test.mjs`）；早期模块按主题聚合在 `lib-query` / `lib-core` / `lib-import` / `lib-views` / `lib-drilldown` / `lib-db` / `lib-db-sort` / `lib-gantt-route` / `lib-recurrence` / `lib-export-ics` / `lib-diff-snapshot`；`schema.js` 的迁移链在 `lib-core.test.mjs`，启动链路与存储键单一来源在 `lib-core-runtime.test.mjs`。
- 新增或修改导出函数时，必须同时在上述文件补用例，并保证 `npm run test:unit` 全过（当前 **2242** 条，以命令输出为准，不在此处逐项抄数）。新测试文件按 `lib-*.test.mjs` 放在 `src/tests/` 或 `*.test.mjs` 放在 `scripts/lib/`，`scripts/test-unit.mjs` 会自动发现，无需改 `package.json`。
- `sortRows()` 的 `compare` 注入是刻意留的扩展点：任务列表沿用 JS 字典序（TC-E52 的契约），查询结果表才用 `compareCell()` 的拼音 / 数字感知规则；统一成一种会把老用例打挂，见 `docs/decisions.md` 台账 49。
- 边界用例优先于happy path：空数组、空字符串、循环依赖、日期为空、值类型不符、超长输入。
- 只测返回值与可观察副作用，不断言内部实现细节（例如不测 token 数组的具体长度，只测解析结果）。

## 4. 改动流程

- 纯逻辑模块的新增或行为变更属于 `normal` 通道起步；若改变了对外导出签名或语义，升级为 `major`，并同步对应规格（下钻见 `SPEC-15`、数据库见 `SPEC-16`，其余见 `SPEC-08`）的 AC 与 `docs/traceability.md`。
- 改完先跑 `npm run test:unit`，再跑 `npm run verify`。单测通过不代表界面接好了——界面装配在 `js/app.js`，需要 E2E 才算数。
- 不在此目录放聚合用的「大文件」：`query/index.js` 只做重导出，不写逻辑。

## 5. 常见错误

| 症状 | 原因 | 处理 |
|---|---|---|
| `node --test` 报 `document is not defined` | 模块里混入了 DOM 访问 | 把 DOM 相关部分上移到 `js/app.js` |
| 循环依赖单测互相影响 | 模块级可变状态 | 改为函数内局部变量或由调用方传入 |
| 查询求值对空日期误命中 | `"" < "1764..."` 字符串比较为真 | 日期字段先判空再比较（已在 `evaluator.js` 处理） |
| 自动化规则死循环 | 规则触发自己 | 依赖 `MAX_CHAIN` 与「同规则同任务只执行一次」，不要自行加 `while` |
| 迁移把旧数据改坏 | 迁移里做了「猜测性」补值 | 迁移只补缺失字段，不改已有值；写完立即再跑一次验证幂等 |

## 速查清单（改代码前扫一眼）

- [ ] 是否纯逻辑：没有 `document` / `window` / `localStorage`（lint 会拦）
- [ ] 依赖是否只 lib → lib 或 lib → `src/utils`，没有反向
- [ ] 新导出是否补了单测
- [ ] 是否登记到本文件模块表与 `js/AGENTS` 速查表
- [ ] 空数组 / `null` 输入是否安全（返回空结果而不是抛错）
