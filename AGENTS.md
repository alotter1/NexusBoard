# AGENTS.md — NexusBoard 根目录规则（总纲）

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 课程：《软件工程》课程设计 · 最后核对：2026-12-07
> 作业要求：提交项目最终的各级 AGENTS.md（根文件 + 各分级文件）。本套共 17 份，文件名已标注所属目录，避免同批上传时混淆：
> 1. `AGENTS.md` —— 根目录（本文件，总纲）
> 2. `AGENTS（css）.md` —— `css/`
> 3. `AGENTS（js）.md` —— `js/`
> 4. `AGENTS（js-lib）.md` —— `js/lib/`
> 5. `AGENTS（js-lib-query）.md` —— `js/lib/query/`
> 6. `AGENTS（js-lib-import）.md` —— `js/lib/import/`
> 7. `AGENTS（docs）.md` —— `docs/`
> 8. `AGENTS（src）.md` —— `src/`
> 9. `AGENTS（src-core）.md` —— `src/core/`
> 10. `AGENTS（src-features）.md` —— `src/features/`
> 11. `AGENTS（src-components）.md` —— `src/components/`
> 12. `AGENTS（src-data）.md` —— `src/data/`
> 13. `AGENTS（src-utils）.md` —— `src/utils/`
> 14. `AGENTS（src-tests）.md` —— `src/tests/`
> 15. `AGENTS（src-generated）.md` —— `src/generated/`
> 16. `AGENTS（codebuddy）.md` —— `.codebuddy/`
> 17. `AGENTS（scripts）.md` —— `scripts/`（工具链与服务端红线）

## 0. 名词与指路（先看这一节，能少跳三次文件）

同一批词在 17 份文档里反复出现，先对上口径再读，比逐份猜要快：

| 说法 | 指什么 | 在哪 |
|---|---|---|
| 快照 | 存在 `localStorage` 里的整份看板状态（projects / columns / tasks / users / comments / activities） | `js/app.js` · `snapshot()` |
| 迁移 | 老快照按版本链补齐缺失字段：只补不改、重复执行幂等 | `js/lib/schema.js` · `migrateSnapshot()` |
| 纯逻辑层 | `js/lib/` 与 `src/utils/`：只收值返回结果，不碰 DOM、不读写存储 | `lint` 的 `lib-dom` / `lib-upward` 规则 |
| 敏感路径 | 认证、导入解析、SQL 协议、WebDAV 代理、导出边界五类；碰了按 full 级审查 | `docs/review/01-risk-and-gates.md` |
| trivial / normal / major | 变更通道：只改文档或注释 / 改代码 / 改架构或契约 | `docs/PROCESS.md`；`npm run change -- "…" --channel=normal` |
| AC / FR / TC-E | 验收标准 / 功能需求 / 端到端用例编号；AC 形如 `AC-07-03`，必须指向 `TC-E` 或 `MANUAL` | `docs/specs/`、`docs/traceability.md` |
| 台账 N | 跑偏台账第 N 条：现象 → 根因 → 落成的规则，共 80 条 | `docs/decisions.md` 末尾表；`grep '^\| 45 \|' docs/decisions.md` 可直接定位 |
| 决策 D-xx | 会影响多处代码的决定：背景 / 备选 / 结论 / 何时重看 | `docs/decisions.md` 正文 |
| 变更 CHG-… | 一次改动的记录：为什么、改了什么、怎么验的 | `docs/changes/` |
| 规约版本 | 每份 AGENTS 头部的「规约版本 / 更新日期 / 关联变更」 | 各 AGENTS 第 2 行，`check` 第 3 项校验 |
| 非目标 | 明确不做的十项（云同步、实时协作、原生 App、推送、支付、服务端账号、i18n、附件、定时自动化、第三方框架） | `docs/SRS.md` 第 2.5 节 |

要看「怎么做」翻 `docs/PROCESS.md`，要看「为什么这么定」翻 `docs/decisions.md`，
要看「改这类文件注意什么」翻对应目录的 AGENTS 末尾「速查清单」。

## 1. 项目概览
- 项目名称：NexusBoard，看板式项目管理工作台。
- 技术栈：原生 HTML / CSS / JavaScript（ES Module），零框架、零构建、零第三方运行时依赖、无 CDN。
- 入口：`index.html` 加载 `src/main.js`；`src/main.js` 在浏览器环境下动态导入 `js/app.js`，由 `js/app.js` 驱动全部界面交互。Node 侧导入入口不触发 DOM 逻辑。
- 目录职责：
  - `css/`：`style.css` 存放全部有效样式与主题变量。
  - `js/`：`app.js` 是唯一界面控制器，负责状态、渲染、事件、持久化与数据源适配层；`js/lib/` 是**不碰 DOM 的纯逻辑层**（查询表达式、依赖图、规则引擎、流转校验、工时、通知、体检、Markdown、迁移、撤销栈、文档解析与计划草稿、保存视图、仪表盘下钻命中判定、MySQL DDL 生成与接入向导、数据表排序与翻页、甘特依赖路由、重复任务、ICS 导出、快照差异预览），全部可在 `node --test` 里直接单测。
  - `scripts/`：`serve.mjs` 是本地静态服务与应用窗口启动器；`mysql.mjs` 是零依赖 MySQL 协议客户端；`lib/db-api.mjs` 提供同源 `/__nexusboard/db/*` 接口，`lib/dav-api.mjs` 提供同源 `/__nexusboard/dav/*` WebDAV 代理；`make-icons.mjs` 零依赖生成 PWA 图标，`bench-render.mjs` 是看板渲染压测。服务端代码一律用 Node 内置模块，不引第三方包。
  - `manifest.webmanifest` / `sw.js` / `icons/`：PWA 外壳——可安装、可离线。`sw.js` 一律网络优先、失败回缓存，不拦 `/__nexusboard/*`（实时读写不能缓存）。
  - `src/main.js`：模块入口，装配 core 模块并加载界面控制器，顺带注册 Service Worker。
  - `src/core/`：状态、存储、事件总线、路由、校验、常量。
  - `src/features/`：业务功能模块；`src/components/`：UI 组件模块；`src/data/`：数据、模式与样本；`src/utils/`：通用工具；`src/tests/`：占位测试模块、真实端到端脚本 `e2e-run.mjs` 与纯逻辑单测 `lib-*.test.mjs`；`src/generated/`：规模化占位模块。
  - `docs/`：流程与规格——`SRS.md`（需求规格）、`DEVELOPMENT-PLAN.md`（开发计划）、`PROCESS.md`（标准流程）、`specs/`（三十五份规格与 AC）、`traceability.md`（FR→AC→用例→代码）、`changes/`（变更记录）、`decisions.md`（决策）、`ARCHITECTURE.md`（分层与选型）、`CONVENTIONS.md`（错误 / 日志 / 资源上限统一口径）、`NEW-FEATURE-CHECKLIST.md`（新增功能九步单）、`BOUNDARY-CASES.md`（高危边界覆盖清单）、`review/`（审查规范总纲与五份分册，含 `04-security-selfcheck.md` 代码库安全自查与 `05-expansion-assessment.md` 扩充评估）、`e2e-results.json` 与 `e2e/`（测试报告与截图）。本目录只放文档与测试产物，不放静态样例页与草稿。
  - `.codebuddy/`：项目级 CodeBuddy 规则（`rules/*.mdc`），自动加载零依赖、状态唯一、XSS 转义、规格驱动流程等硬约束，口径与根文件一致。
  - `.github/workflows/`：CI 闸门。`verify.yml` 跑 `lint` → 单测 → `check`，另加 gitleaks 扫历史与 semgrep（只阻断 ERROR 级）。E2E 需要本机 Edge，不进 CI，仍由提交前本地执行。
- 代码规模：约 5.5 万行（`.js` / `.mjs` / `.css` / `.html`，不含 `docs/`），**以 `npm run check` 第 2 项输出为准，不在文档里手抄数字**。口径与 `check` 一致（每个文件按 `split("\n")` 计行，末尾换行也算一行；`wc -l` 会少算「文件数」那么多行）。其中测试脚本与单测 `src/tests/` 约 1.6 万行、纯逻辑层 `js/lib/`（含 `import/`、`query/` 子模块）约 1 万行、`src/features/` 约 6,300 行、界面控制器 `js/app.js` 约 6,270 行、`src/components/` 约 3,935 行、`scripts/` 约 4,100 行、样式约 2,560 行、`src/utils/` 约 2,400 行、`src/data/` 约 1,140 行、页面结构约 945 行，其余为结构占位模块（文件头必须含「占位」或 `@placeholder`，由 `check` 校验）。

## 2. 标准流程（改任何东西之前先看这一节）

全项目的统一做法写在 `docs/PROCESS.md`，这里只列必须记住的部分：

- **六步**：规格 → 计划 → 实现 → 验证 → 审查 → 归档。规格是 `docs/specs/SPEC-*.md` 里的 AC 条目；计划与结果写在 `docs/changes/` 的变更记录里；验证是 `npm run verify`；审查按 `docs/review/nexusboard-review.md` 总纲及其五份分册（01 风险与闸门、02 人工清单、03 越界与输出、04 安全自查、05 扩充评估）；归档是把实际结果补进变更记录、把 `docs/traceability.md` 的状态改成实际状态。
- **三条通道**：`trivial`（≤10 行、不改行为与契约）只跑验证；`normal`（改一个特性的内部实现）加计划、审查与一页记录；`major`（新增/修改 FR、改存储结构、碰敏感路径）六步全走。判断不了就往上一档选。
- **敏感路径**：`js/app.js` 的状态与持久化、账号与密码、数据源适配层；`index.html` 的资源引用与版本串；`css/style.css` 的断点与弹窗布局。碰到即至少 `normal`。
- **动手前**：`npm run change -- "变更标题" --channel=major` 生成变更记录骨架，先填「为什么」与「改什么」，再改代码。
- **加需求**：先在规格里加 AC（`AC-<规格号>-<序号>`，全局唯一），再在矩阵里加行（FR / 用例 / 代码锚点），最后才写代码。顺序反了就会长出「代码有、规格无」的孤儿功能。
- **不允许**：只改代码不改规格；为了让用例通过而放宽断言（等于删掉那条 AC，必须同时改规格并在记录里说明）；把 `MANUAL` 当作免检。
- 闸门由 `npm run check` 的第 9～12 项机器校验：规格完整性、追溯矩阵完整性、变更记录格式。缺一项即失败。

## 3. 运行与检查
在 `D:/NexusBoard` 目录执行：
- **一条命令自检（首选）**：`npm run verify`，等于 `lint → test:unit → verify:dav → check`，约 40 秒，任何一项失败即非零退出。改完代码先跑它，再谈别的。
- `npm run verify:dav`：WebDAV 真实链路自检（`node scripts/verify-dav.mjs`，约 2 秒）。脚本自带一个按 RFC 4918 子集实现的 DAV 服务端（真 HTTP、真 Basic 认证、父目录缺失真的 409），前面挂真实 `serve.mjs` 代理，跑 22 项：探测 / 读写 / 409→MKCOL→PUT 重试 / 204 覆盖 / 401 / 跨站 403 / 302 跳转 / 非 JSON / 4MB 请求上限 / 8MB 响应上限 / 连不通的中文提示 / 密码不外泄。**不开公网端口，不写任何持久化文件。**
- `npm run check`：15 项——语法（全部 JS/MJS）、代码规模、AGENTS 齐全度 / 命名 / 根文件行数、占位模块标注、入口与版本串（三处一致，且同一模块不得有两种加载写法）、零外链、仓库无密钥与导出边界、E2E 报告是否晚于源码（CI 下只校验全绿与条数）、规格完整性、追溯矩阵完整性、变更记录格式、启动器契约（应用窗口必须 detached + unref、单实例分支延时退出）、AGENTS 与实现一致性（第 13 项）、代码规约（键名只准出自 storage-keys、CSS 颜色不越基线，第 14 项）、文档结构（标签配平 / id 唯一 / 站内锚点可达，第 15 项）。输出一行一项，便于快速定位。
- `npm run lint`：零依赖静态规则（`var`、`console.log`、松等号、制表符、行尾空白、疑似密钥），规则表在 `scripts/lib/rules.mjs`。
- `npm run test:unit`：纯逻辑与协议层单元测试（`node --test`，2278 条）——工具链规则 16、查询表达式 19、依赖图 / Markdown / 迁移 / 撤销栈 16、规则引擎 / 流转 / 体检 / 工时 / 自定义字段 / 通知 19、文档导入 23、保存视图 30、仪表盘下钻 29、MySQL SQL 与向导 42、数据表排序与翻页 20、甘特依赖路由 18、MySQL 协议 18（含 TLS 拒绝路径）、HTTP 数据库接口 18、AGENTS 一致性 21、重复任务 26、ICS 导出 11、快照差异 15、实体化工具模块 233、实体化数据模块 91、实体化业务模块 390、实体化界面组件 244、新增逻辑模块 174、确定性回归 404、能力扩展 240、工具实验室 23、审批与 XLSX 导出 21、仪表盘布局 16、风险登记 17、文档结构校验 10、WebDAV 地址校验与错误翻译 11、演示数据迁移 20、网络时间解析 7、服务端代取时间 9、core 启动链路 27。
- `npm run test:e2e`：真实端到端测试（`node src/tests/e2e-run.mjs`），自启静态服务与无头浏览器，**138 项**用例覆盖登录（含旧账号库与演示账号自愈）、CRUD、列管理、拖拽、筛选、十视图、图表、主题、归档、导入导出、XSS、快捷键、确认取消、数据源切换、任务编号、子任务勾选、批量操作、WIP 上限、日历与团队视图、命令面板、评论与动态、燃尽与周期、循环依赖拦截，以及陆续补上的查询表达式、甘特与关键路径、自动化规则、自定义字段、流转硬校验、工时与周报、@提及通知、项目体检、撤销重做、Markdown 安全渲染、审计日志、文档识别与计划草稿（Word / Excel / PPT / OneNote 上传、四步向导、草稿改写、落库与失败提示），以及任务列表（表格内联编辑、排序、批量共用选择集、CSV 导出）、弹窗语义 / 页签键盘可达，与保存视图（命名保存、一键应用、筛选跨刷新保持、顶栏提示与删除同步）、跨数据源一致性（IndexedDB / REST 下收藏上传、拉取远端新增、删除同步、筛选不随业务数据上行）、侧栏按钮点击反馈（按压态、涟漪、620ms 自清、连点去重），以及视觉入场（列 / 卡片 / 列表行错峰、临时类名自清、重绘不复播）与仪表盘动态（数字补间、图表 `clip-path` 揭开、`prefers-reduced-motion` 直接落位）、圆环按进度重画与侧栏横向溢出（TC-E63～E65），以及仪表盘下钻（统计卡 / 扇区图例 / 键盘 / 明细行，TC-E66）与 MySQL 傻瓜式接入（连接串识别 → 试连 → 21 条 DDL → 查询、写操作闸门，TC-E67／E68），以及数据自动排序、结果上下翻页与同级盒子收起（列表可选元素、已完成 / 逾期排序、中文列名、12 行分页、一键收起，TC-E69／E70），以及时间线与甘特依赖美化（同出点依赖分通道、直角折线与今日线、悬停联动；网格 / 周末 / 状态点 / 图例，TC-E71／E72），以及重复规则 / ICS 导出 / 覆盖前差异预览（TC-E73～E75），以及工具实验室：第 7 个页签与 10 个工具芯片、页脚与动作按钮、填入示例 / 清空 / 全部自检、关闭重开状态保持、XSS 转义、结果有效性、幂等与芯片合法性，以及公式 / 报表 / 工作流图 / 路线图 / 容量 / 高级图表 / 搜索索引 / 导出格式 / 数据校验 / 通用工具十组真实计算，与键盘可达、只读结果区、CSS 第 19～22 节生效、跨页签往返（TC-E76～E130），以及审批流（提交 / 驳回需理由 / 重提 / 通过，TC-E131）与 XLSX 导出（TC-E132），以及仪表盘布局（隐藏 / 快照 / 重置，TC-E133）、PWA 注册（TC-E134）、WebDAV 代理的协议、错误提示与「测试连接」的 probe 链路（TC-E135）、大任务量分批与风险卡（TC-E136）、交互层（按下缩放 / 卡片与项目的键盘路径与焦点回填 / 提示条悬停暂停，TC-E137）、登录层交互（密码可见性切换 / 演示账号一键填入并登录，TC-E138）；结果写 `docs/e2e-results.json`，截图写 `docs/e2e/`。修改 `js/app.js`、`js/lib/`、`index.html`、`css/style.css` 后必须重跑，否则 `check` 的「E2E 新鲜度」一项会失败。
- `npm run change -- "标题" [--channel=major|normal]`：生成 `docs/changes/CHG-<日期>-<序号>-<标题>.md`，按模板补齐四节。
- **打开主界面（默认方式，给非开发者）**：双击项目根目录的 **`NexusBoard.vbs`**。无控制台黑窗，直接弹出一个无地址栏、无标签页的应用窗口；关闭窗口后服务自动退出（页面心跳停止约 3 分钟）。窗口使用独立浏览器配置 `%LOCALAPPDATA%\NexusBoard\app-profile`，首次是干净环境，演示账号会自动补建。窗口以 `detached` 方式创建，与启动器进程脱钩——启动器退出（单实例分支只活 900ms）不会带走窗口；这也是 `check` 第 12 项守的东西。
- **启动器如何找运行时**：两个入口都按同一顺序探测——PATH 中的 `node` → `%ProgramFiles%\nodejs`、`%LOCALAPPDATA%\Programs\nodejs`、`%APPDATA%\npm` → 随工具分发的 `%USERPROFILE%\.workbuddy\binaries\node\versions\*`；都没有时退回 Python（`py -m http.server`，关闭控制台即停）。**本项目未要求预装 Node.js，但装了之后工具链（check / lint / E2E）才能自己跑。**
- **排障入口**：`启动NexusBoard.cmd` 保留可见控制台，会打印实际端口、所用运行时与报错，同样打开应用窗口，适合「vbs 双击没反应」时定位。两者都调用 `scripts/serve.mjs`（`--app` 为应用窗口，不带则开普通标签页）；等价命令 `npm start` / `npm run serve`（不开浏览器）。
- 手动预览（等价，便于脚本化）：`python -m http.server 8017`，浏览器打开 `http://127.0.0.1:8017`。**不能**双击 `index.html`——ES Module 在 `file://` 下被浏览器阻止，页面会显示「页面脚本没有启动」。
- **登录 / 启动排障（按顺序查，别猜）**：
  1. 页面能否打开——打不开先双击 `NexusBoard.vbs`；仍无反应改用 `启动NexusBoard.cmd` 看控制台报错。已内置兜底，`file://` 或模块加载失败时页面底部会出现「页面脚本没有启动」并写明该双击哪个文件。
  2. 能否点动——点「登录」无反应说明模块没跑起来，看控制台第一条报错；改过 `js/` 后仍加载旧文件，多半是版本串没升。
  3. 提示「密码错误」——先试默认密码；仍失败点「重置演示账号密码」。演示账号在启动时会自检哈希，无法用默认密码复现即自动重建。
  4. 账号库异常（非数组、JSON 损坏）会自动视为空库并补建，不需要手动清 localStorage。
- 单文件语法检查：`node --check <file.js>`。
- 真实入口只有两个：`npm run test:unit`（`node --test`，纯逻辑）与 `node src/tests/e2e-run.mjs`（无头 Edge，界面）。没有「在浏览器控制台跑一遍就算测过」的捷径——`src/tests/run-all.js` 一类的轻量壳已删除，它的 `runAll()` 只是固定返回 `passed:1`。
- 行数统计口径：全部 `.js` / `.mjs` / `.css` / `.html`，不含 `docs/`；**以 `npm run check` 第 2 项输出为准**，本文档不重复抄具体数字（抄了就会与真实值漂移）。

## 4. 架构与状态约定
- `state` 是唯一数据源；任何修改必须走「改 state → `save()` → `renderAll()`」。
- 持久化键 `nexusboard.v1` 不可更改含义，变更必须兼容旧数据。
- 账号数据存 `nexusboard.accounts.v1`（SHA-256 加盐摘要），会话存 `nexusboard.session.v1`；演示账号 `admin / Nexus@2026`。
- 数据源配置存 `nexusboard.datasource.v1`；`nexusboard.v1` 始终作为**本地镜像**同步写入，即使切换到远端数据源也不得跳过，保证离线与刷新可用。
- 数据源适配层统一契约：每个驱动实现 `load(config)` / `save(config, snapshot)`；新增驱动必须注册到 `DATA_DRIVERS` 与 `DS_TYPES`，并在界面卡片、配置校验、E2E 用例三处同步。
- 内置驱动：`local`（localStorage）、`indexeddb`（浏览器内置库）、`rest`（GET/PUT 整份 JSON）、`supabase`（PostgREST upsert）、`firebase`（RTDB REST）。切换策略只有两种：载入远端覆盖本地、上传本地覆盖远端，不做自动合并。
- 本地账号按用户当面指令补充，仅存本机，不接后端、不上传。
- 用户输入渲染前必须经 `esc()` 转义，禁止直接拼接未转义 HTML。
- 完成列语义 `/完成|done/i`、拖拽预览只动 DOM / `drop` 才落库、整列回写 `order`、首次完成后重复拖入不覆盖时间且不重复提示，以上 RePPIT 决策保持不变。
- 编辑任务换列与拖拽遵循同一完成状态规则：首次进入完成列写入 `completedAt`，移出即清空；`Esc` 对已打开的任务弹窗始终生效（即使焦点在输入框内）。
- 快照 `version` 当前为 **8**：v4 补齐 `fields / rules / audit / customFields / worklogs / notifications / workflow`，v5 补 `imports`（导入摘要），v6 补 `savedViews`（保存的视图）与 `filters`（筛选记忆），v7 补 `tasks[].approval`（审批状态 `{ state, by, at, note }`），v8 补 `dashboard`（仪表盘卡片顺序与显隐 `{ order[], hidden[] }`），缺省为空数组或四键空对象。载入统一走 `migrateSnapshot`（`js/lib/schema.js`），迁移只补缺失字段、不改已有值、重复执行幂等。
- **纯逻辑必须下沉到 `js/lib/`**：凡是可以写成「输入 → 输出」的判定（查询求值、拓扑、规则匹配、流转校验、工时汇总、通知去重、体检、Markdown、迁移），都不许写在 `js/app.js` 里。`app.js` 只负责取数据、调函数、把结果写回 `state` 并渲染。
- **时间基准**：判「今天几号」只准经由 `dayLocal(now)`，`now` 来自启动时那一次 `fetchNetworkNow()`——先打同源 `/__nexusboard/now`（本地服务用 Node 代取，浏览器直连时间接口拿不到 CORS 头），取不到才回退 `Date.now()`。`toISOString().slice(0,10)` 是 UTC，东八区凌晨 0～8 点会差一天；`meta.demoBorn` 是顺延的绝对锚点，`meta.demoShifted` 只是游标，每次只补差额。
- 撤销栈是**快照式**（整份 JSON）而非命令式，只保留最近 50 步且不持久化；`save()` 内部用 `historyLock` / `automationLock` / `bootDone` 三个开关防止「撤销自身把撤销记录又压进去」。
- 自动化规则与流转校验都必须**先校验、后落库**：校验不通过时 `state` 不被修改，界面回弹到原状；不允许「先写再回滚」。
- 新增功能必须同时提供：模块文件、测试文件，以及对应目录 AGENTS 文件的同步更新。
- **仪表盘命中区**：canvas 是位图，绘制时用 `recordHits()` 把命中区登记成位图坐标存进 `CHART_HITS`；点击先 `toCanvasPoint()` 换算，再交给 `js/lib/drilldown.js` 的纯函数判定。图例带必须走 `legendHitRects()` 生成（相邻行留 1px 重叠），不得手写「行距 18 / 高 17」那种带缝的矩形——台账 45 就是这条缝让用户点图例正中间没反应。**放大图例排版时 `LEGEND_ROW` 与命中区的 `rowHeight` / `pad` / `top` 必须一起改**，TC-E66 会用真实鼠标点图例中线守住这一点。
- **MySQL 接入只是「导出 + 查询」工作台**，不注册成第四种 `DATA_DRIVERS` 驱动，不改 `state` 的持久化契约。所有数据库请求走同源 `POST /__nexusboard/db/*`；服务端用 `buildBootstrapStatements()` 重新生成 DDL，不采信客户端传来的 SQL；`guardQuery()` 默认只读、拦多语句、SELECT 自动补 LIMIT，写操作必须显式勾选；密码只进握手，不进日志 / 快照 / 导出。
- **SQL 拼接只准经 `quoteIdent()` / `sqlString()` / `sqlValue()`**；浏览器预览与服务端执行共用 `js/lib/db-sql.js` 同一份生成函数，避免「预览一套、执行另一套」。
- **服务端代码同样零第三方依赖**：`scripts/mysql.mjs` 用 Node 内置 `net` / `crypto` 实现协议，只覆盖握手 v10、`mysql_native_password` / `caching_sha2_password` 与单结果集，别为了省事引 `mysql2`。
- **自动排序与结果翻页**：比较 / 稳定排序 / 分页 / 列名友好化只在 `js/lib/db-sort.js`。任务列表表头排序沿用 JS 字典序（TC-E52 钉着），`sortRows()` 注入 `compare` 保留这个契约，**别统一换成拼音序**（台账 49）；查询结果表用智能比较，排序 / 翻页只动本地渲染、不重发 SQL，导出 CSV 必须是当前排序后的全量行而不是当前页。
- **同级盒子等高与收起**：只给 `.db-panel` / `.chart-card` 容器设高度上限与内部滚动，**绝不改 canvas 位图或 CSS 显示尺寸**（会破坏 `toCanvasPoint()` 的命中换算，台账 43/45）；收起按钮由 `bindBoxCollapse()` 注入，折叠靠 `.collapsed > :not(h3)`，不动静态 DOM 结构，也不为消掉偶发红放宽 TC-E63 / TC-E65（台账 50）。
- **甘特依赖与时间线**：依赖路由只在 `js/lib/gantt-route.js`（`roundedPath` / `routeDependency` / `assignLanes`），**不许再写回三次贝塞尔**（`mid = max(18, gap/2)` 把所有控制点夹进同一条走廊，台账 51）；SVG 层序固定「行底 → 网格 → 今日 → 条子 → 依赖」，行底整宽矩形画在最后会盖掉所有参考线（D-41）；`renderGantt` 的 `.gantt-bar` / `.gantt-dep` / `[data-gantt-tid]` 是 TC-E36 的契约，不能改名。时间线保持 14 天 / 44px / 180px 几何，色条用独立的 `.timeline-bar`（别再用 `.gantt-bar`，那会连甘特 rect 一起绑事件）；表头日期按 `dayW` 分档跳画，逐日画会挤成一排（台账 52）。今日线要 `z-index:2` 浮在色条之上。

## 5. 分级规则与优先级
- 本文件是总纲，规定全局硬性约束；其余 16 份分级文件只补充各自目录的本层细节。
- 冲突处理顺序：① 用户当面指令 > ② 离被修改文件最近的 AGENTS 文件 > ③ 根目录 `AGENTS.md`。
- 任何分级文件都不得违背本总纲的硬性约束：零依赖、单存储键、XSS 转义、不破坏旧数据结构、代码规模精简。
- 进入任一子目录工作前，先读本文件，再读该目录的 AGENTS 文件。
- 新增目录或新模块时，必须在该目录放置一份带标注的 AGENTS 文件，并同步更新本文件的清单。

## 6. 编码规范
- UTF-8 编码，2 空格缩进，双引号，语句以分号结尾。
- 函数与变量使用 camelCase，常量使用 UPPER_SNAKE_CASE，模块导出使用命名导出。
- 复杂逻辑写意图注释，不写复述代码的注释。
- 提交信息格式：`type(scope): 简短描述`，`type` 取 `feat` / `fix` / `docs` / `test` / `refactor` / `chore`。
- 提交前 `npm run lint` 必须 0 问题。规则不满足时改代码，不放宽规则；确需放宽要在本文件登记理由。
- 影响多处代码的决定记进 `docs/decisions.md`（背景 / 备选 / 结论 / 何时重看），只写结论不写取舍视为未记录。

## 7. 验收清单
- [ ] `npm run verify` 一次通过：lint 0 问题、单测 2278 条全过、`verify:dav` 22 项全过、`check` 15 项全过
- [ ] 代码规模以 `check` 第 2 项输出为准（当前 55,180 行），无冗余填充行；占位模块均在文件头标注
- [ ] 所有 JS 文件通过 `node --check`（已含在 `check` 内）
- [ ] 浏览器控制台无报错，入口模块加载正常
- [ ] `node src/tests/e2e-run.mjs` 138/138 通过，`docs/e2e-results.json` 中 failed 为 0
- [ ] 规格与矩阵同步：改动涉及的 AC 已更新，`docs/traceability.md` 中对应行的用例与锚点正确
- [ ] 变更记录已归档：`docs/changes/` 对应条目状态为「已完成」，结果段无「待补」
- [ ] 看板、拖拽、筛选、十个视图、导入导出、重置、快捷键回归通过
- [ ] 完成列联动与重复拖入规则回归通过（含编辑换列路径）
- [ ] 登录、注册、账号规则校验、错误提示、退出登录均可用
- [ ] 仪表盘含状态环形底环图、完成率扇形图、14 天双折线、优先级 × 阶段热力图
- [ ] 数据源面板可打开，六种驱动均可选择（含 WebDAV）；IndexedDB 上传→刷新→载入一致；REST 可测试连接、上传、载入
- [ ] 切回本地后 `nexusboard.datasource.v1` 为 `local`，徽标显示“浏览器本地”
- [ ] 查询表达式、甘特关键路径、自动化规则、自定义字段、流转硬校验、工时报、通知、体检、撤销重做、Markdown、审计回归通过
- [ ] 保存视图：`存视图` 命名后可一键回到同一视角（视图 + 筛选 + 排序），侧栏与命令面板均可见；筛选条件刷新后不丢，顶栏提示可一键清除；删除视图需确认
- [ ] 跨数据源：IndexedDB / REST 下收藏能上传、拉取、删除同步；远端快照不含 `filters`，拉取后本机视角不被覆盖
- [ ] 侧栏按钮点击有按压态与涟漪，620ms 内自动清理；连点不叠加；危险按钮用红色反馈
- [ ] 动效克制：进入视图有错峰入场、900ms 内自清，重绘不复播；开启「减少动态效果」后动画时长归零、涟漪隐藏
- [ ] 明暗主题均可读，1440 / 1100 / 960 宽度下无元素重叠遮挡，1100×820 下侧栏最后一节不被裁切
- [ ] 17 份带目录标注的 AGENTS 文件齐全且内容同步

## 8. 边界
- 流程口径见 `docs/PROCESS.md`：六步六闸门，`trivial` / `normal` / `major` 三条通道，中间任何一步不得跳过；跳过的判定由 `npm run check` 的第 9～12 项机器执行。
- 审查口径见 `docs/review/nexusboard-review.md` 总纲及其五份分册：`01-risk-and-gates.md`（风险分级与机器闸门）、`02-manual-checklist.md`（人工检查清单）、`03-boundary-and-output.md`（越界判定与输出格式）、`04-security-selfcheck.md`（碰安全边界时读的安全自查）、`05-expansion-assessment.md`（评估「要不要扩」时读的扩充评估）。先按改动规模与敏感路径定级，机器能查的不靠眼看，只报可复现或明确违规的问题；改动越界比写错更严重。
- 新增数据源走项目级技能 `.workbuddy/skills/nexusboard-datasource/SKILL.md`，五处同步缺一不可。
- 不引入框架、构建工具、CDN，不内置服务端实现；数据库接入只通过浏览器 `fetch` 调用外部 REST / Supabase / Firebase 接口。
- 数据源凭据（Token、Anon Key）仅保存在本机 `localStorage`，不得写入代码、日志或导出文件；界面需明示这一点。
- SRS 1.5 排除范围中的云同步、多人实时协作、移动原生 App、推送仍不实现；数据源切换是手动单端同步，不是实时协作。
- 不实现真实支付、消息推送或服务端账号体系。
- 自动化规则**只在页面内、由用户操作触发**：没有后台定时器，因此不支持「每天 9 点自动执行」这类定时规则。要定时能力必须引入服务端，属于红线之外。
- 通知与审计是本机记录，不跨设备同步；撤销栈只在内存，刷新即清空——这三条是设计选择，不是缺陷，改动前先看 `docs/decisions.md` 的 D-12～D-15。
- 附件上传（dataURL 存 `localStorage`）暂不实现：容量与快照膨胀风险大于收益，重启该需求需先设计配额与降级策略。
- 不做 i18n：界面语言固定中文，不引入语言包。
- 不修改 `nexusboard.v1` 的数据结构含义；破坏性变更必须先提供迁移逻辑。

## 速查清单（改代码前扫一眼）

- [ ] 改过运行时文件，是否重跑了 `npm run test:e2e`（138 条）
- [ ] 新能力是否先落 AC，再回填 `docs/traceability.md`
- [ ] 用户输入进 `innerHTML` 前是否过 `esc()`
- [ ] 存储键是否只用 `KEYS`，没写 `nexusboard.*` 字面量
- [ ] 新增颜色是否用 `var(--token)`（基线记一笔就红）
- [ ] 是否只动了该动的层：纯逻辑进 `js/lib`，装配进 `js/app.js`
