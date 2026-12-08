# NexusBoard 架构与技术选型

> 文档编号：ARCH ｜ 版本：1.1 ｜ 日期：2026-12-08 ｜ 状态：已评审
> 配套：`docs/SRS.md`（需求与约束）、`AGENTS.md` 第 4 节（逐条状态契约）、`docs/decisions.md`（D-01 选型取舍）
> 本文只解释「为什么这样分层、为什么这样选」，不复述需求条目。数字以 `npm run check` 第 2 项为准。

## 1. 一句话架构

**一个页面、一份状态、两层代码**：浏览器里只有一条运行链路（`index.html → src/main.js → js/app.js`），所有可判定的逻辑下沉到 `js/lib/` 的纯函数，`js/app.js` 只做「取数据 → 调函数 → 写 state → 渲染」。服务端只有 Node 内置模块写的本地代理，用来补浏览器做不到的三件事：跨域读写、原始 TCP、静态服务。

## 2. 分层图

```
┌──────────────────────────────────────────────────────────────┐
│  表现层  index.html（945 行）+ css/style.css（2,667 行）      │
│  静态骨架 + 主题变量 + 23 个段落；不含内联脚本逻辑            │
└───────────────────────────┬──────────────────────────────────┘
                            │ 加载
┌───────────────────────────▼──────────────────────────────────┐
│  引导层  src/main.js（71 行）                                 │
│  装配 src/core/* → 动态 import js/app.js → 注册 Service Worker │
└───────────────────────────┬──────────────────────────────────┘
                            │ import()
┌───────────────────────────▼──────────────────────────────────┐
│  控制器  js/app.js（6,642 行）                                │
│  唯一界面控制器：state / 事件委托 / 渲染 / 持久化 / 数据源适配  │
│  禁止在这里写判定逻辑（校验、计算、排序、路由算法一律下沉）     │
└───────────┬───────────────────────────────┬──────────────────┘
            │ 调用纯函数                     │ fetch 同源代理
┌───────────▼───────────────────┐  ┌────────▼──────────────────┐
│ 纯逻辑层  js/lib/（10,337 行）│  │ 代理层  scripts/（5,380 行）│
│ 38 个模块：查询求值、依赖图、  │  │ serve.mjs  静态服务 + 启动器│
│ 规则引擎、流转校验、工时、通知、│  │ lib/db-api.mjs  /__nexusboard/db/*  │
│ 体检、Markdown、迁移、撤销栈、 │  │ lib/dav-api.mjs /__nexusboard/dav/* │
│ 排序分页、甘特路由、XLSX、导出 │  │ mysql.mjs  零依赖 MySQL 协议 │
│ 全部可在 node --test 直接单测  │  │ 只用 Node 内置模块          │
└───────────────────────────────┘  └────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│  结构层  src/（除 main.js 外 14,287 行）                      │
│  core 476 · features 6,300 · components 3,935 · data 1,138    │
│  · utils 2,398 · generated 4                                  │
│  当前只有 utils（8 个）被 js/lib 真实引用；其余为分层演示，     │
│  文件头以 @placeholder 自称，由 check 第 4 项强制标注          │
└──────────────────────────────────────────────────────────────┘
```

**为什么 `src/` 与 `js/` 并存**：`js/` 是运行时事实，`src/` 是按《软件工程》分层规范搭的结构层。两者不抢写权——`src/core/storage.js` 只导出读写能力、`bootstrap()` 不主动写快照，快照唯一写权在 `js/app.js`；`src/core/router.js` 只做启动时归一化非法 hash，用 `replaceState` 不触发 `hashchange`，不与 `app.js` 抢路由。这条边界是 D-75 记下的，破坏它会得到「两套代码写同一个 localStorage 键」。

## 3. 一次用户操作的完整数据流

以「把卡片从『进行中』拖到『已完成』」为例，全部经过 6 个环节，每个环节都可单独验证：

| 环节 | 位置 | 做什么 | 可验证方式 |
|---|---|---|---|
| 1 事件 | `js/app.js` 看板委托 | `dragstart` 只记 tid，`dragover` 只加 `.drag-over` | E2E 拖拽用例 |
| 2 判定 | `js/lib/workflow.js` | 流转是否合法、是否触发 WIP 上限 | 单测（纯函数） |
| 3 落库 | `js/app.js` | 改 `state.tasks[].columnId`，首次进完成列写 `completedAt` | 单测 + E2E |
| 4 持久化 | `js/app.js` `save()` → `src/core/storage.js` | 写 `nexusboard.v1`（本地镜像恒写） | 单测（键名一致性守护） |
| 5 同步 | `js/app.js` 数据源适配 | 非 local 时按驱动 `save(cfg, snapshot)` 上传 | E2E 跨数据源用例 |
| 6 渲染 | `js/app.js` `renderAll()` | 分批重建（`COLUMN_BATCH = 120`），错峰入场 | E2E 视觉 + 压测脚本 |

关键约定：**3 与 4 之间没有别的写入点**。撤销栈是快照式整份 JSON，只保留 50 步且不持久化。

## 4. 状态与持久化契约

- `state` 是唯一数据源，`save()` 是唯一写入口，`renderAll()` 是唯一重建入口。
- 四个键，语义不可改：`nexusboard.v1`（快照）、`nexusboard.accounts.v1`（账号，SHA-256 加盐）、`nexusboard.session.v1`（会话）、`nexusboard.datasource.v1`（数据源配置）。
- 快照 `version` 当前 **8**，载入统一走 `js/lib/schema.js` 的 `migrateSnapshot()`：**只补缺失字段、不改已有值、重复执行幂等**，且迁移链每一步顺序全跑（D-57 的教训：只跑最后一步会让中间版本的兜底失效）。
- 数据源驱动契约：`load(config)` / `save(config, snapshot)`，六种驱动（local / indexeddb / rest / supabase / firebase / webdav）。切换只有两种策略：载入远端覆盖本地、上传本地覆盖远端，**不做自动合并**。

## 5. 技术选型：选了什么，否掉了什么

| 决策点 | 采用 | 否掉的方案 | 理由（代价写在后半句） |
|---|---|---|---|
| 前端框架 | 原生 HTML / CSS / ES Module | Vue 3 + Vite、React + 构建链 | 交付物是「双击就能跑」的课程设计，构建期依赖会让评审环境多一道门槛。代价：没有组件化与类型检查，状态管理契约要手写并被 15 项闸门守着 |
| 服务端 | Node 内置 `http` / `net` / `crypto` / `zlib` | Express、Koa、mysql2 | 代理只做三件事（静态服务、同源转发、MySQL 握手），引框架等于为 300 行代码背一个供应链。代价：协议细节要自己写（MySQL v10 握手、DAV 的 409/MKCOL） |
| XLSX 导出 | 自写 ZIP store + `inlineStr` | SheetJS | 引库即破零依赖；本项目只需要「一张表、纯文本、无样式」。代价：不支持公式、样式与 1,048,576 行以上 |
| PNG 图标 | `node:zlib` + 4 倍超采样抗锯齿 | sharp / canvas | 同上。代价：只够生成 192/512/maskable 三张固定图形 |
| 数据存储 | localStorage 为主 + IndexedDB / REST / Supabase / Firebase / WebDAV | 直接上后端数据库 | 单机可用、断网可用、评审可复现。代价：多端同步是手动单端覆盖，不是实时协作 |
| 测试 | `node --test` + Edge CDP 真实浏览器 | Jest / Playwright / Vitest | 零依赖约束下，`node --test` 是唯一不需要安装的测试器；CDP 直连能验证「按下真的有缩放」这类行为。代价：断言与等待要自己写，没有快照测试与并行调度 |
| 样式 | 单文件 `css/style.css`，23 个编号段落 + 设计令牌 | Tailwind / CSS-in-JS | 无构建。代价：单文件 2,667 行，段落编号必须手工维护（撞号过一次，已重编） |
| 文档 | Markdown + 机器校验（规格完整性 / 追溯矩阵 / 变更记录格式） | 只在 Word 里写 | 文档要能被闸门读。代价：写文档的成本高于随手记，但换来「文档数字不会漂移」 |

**总约束**：零框架、零构建、零第三方运行时依赖、无 CDN、无外部字体。所有「省事」的方案都因为这一条被否掉，代价统一记在 `docs/decisions.md`。

## 6. 五个关键接口契约

1. **XSS 边界**：任何用户输入进 `innerHTML` 前必须经 `esc()`；`scripts/lib/rules.mjs` 的 `scanInnerHtml()` 在 lint 阶段拦截未转义插值（现有 180 处插值零误报）。
2. **纯逻辑下沉**：能写成「输入 → 输出」的判定不许留在 `js/app.js`。判据：这条逻辑能不能在 `node --test` 里不启动浏览器就跑？不能就说明放错了层。
3. **canvas 命中区**：位图坐标与 CSS 坐标分离，绘制时 `recordHits()` 登记，点击时 `toCanvasPoint()` 换算；图例带必须由 `legendHitRects()` 生成（相邻行留 1px 重叠）。任何「改 canvas 显示尺寸」的样式都会破坏命中换算。
4. **SQL 生成单一来源**：`quoteIdent()` / `sqlString()` / `sqlValue()` 只在 `js/lib/db-sql.js`，浏览器预览与服务端执行共用同一份函数，避免「预览一套、执行另一套」；服务端重新生成 DDL，不采信客户端传来的 SQL。
5. **时间基准**：凡是判「今天几号」的地方（演示数据顺延、到期提醒），一律走 `dayLocal(now)`，`now` 由启动时那一次 `fetchNetworkNow()` 给——它先打同源 `/__nexusboard/now`（本地服务用 Node 代取，浏览器直连时间接口拿不到 CORS 头），拿不到才回退 `Date.now()`。**不许**用 `new Date().toISOString().slice(0,10)` 判日期：那是 UTC，东八区凌晨 0～8 点会差一天。顺延的锚点固定在 `meta.demoBorn`（建立日），`meta.demoShifted` 只是「已平移过几天」的游标，每次只补差额。

## 7. 新增东西时改哪里

| 要加的东西 | 必改的文件（缺一即被闸门拦下） |
|---|---|
| 新视图 | `index.html`（导航 + 容器）→ `js/app.js`（`VIEW_TITLES` / `switchView`）→ `css/style.css` → E2E 用例 → `docs/traceability.md` → AGENTS 一致性（第 13 项核对视图数） |
| 新数据源驱动 | `js/app.js` 的 `DATA_DRIVERS` + `DS_TYPES` → 界面卡片 → 配置校验 → E2E 用例 → `.workbuddy/skills/nexusboard-datasource/SKILL.md`（五处同步） |
| 新纯逻辑 | `js/lib/<主题>.js` → `src/tests/lib-<主题>.test.mjs`（**必须 `.test.mjs`**，`.test.js` 不被 `test-unit` 收录）→ 目录 AGENTS 表格 |
| 新快照字段 | `js/lib/schema.js` 的 `CURRENT_VERSION` + 新迁移步 → `docs/decisions.md` → 迁移单测 |

## 8. 已知取舍（实话）

- **`js/app.js` 6,642 行是单文件**：没有组件化，改动集中在同一文件，冲突面大。缓解手段是「纯逻辑一律下沉」，让 app.js 主要剩下渲染与事件绑定。
- **`src/` 大部分不参与运行**：`features` / `components` / `data` 共 11,306 行是分层演示，文件头以 `@placeholder` 自称。它们不是「没写完」，是「有意不接入」——代价是 逾 1,400 条单测（含 `core` / `utils`）在测不跑在界面上的代码。
- **无类型检查**：靠 `node --check` 语法校验 + 2,278 条单测 + 15 项 `check` 兜。类型错误只能在运行时暴露。
- **无行级覆盖率**：零依赖约束下未引入 c8，覆盖度只能按「模块级 136/140」计，不能给出语句级数字。
- **CI 未远端实跑**：`.github/workflows/verify.yml` 已写好（gate / secrets 两个 job），但仓库没有远端，只在本地验证了步骤与语法；`check` 在 CI 下不判 E2E 报告新鲜度（checkout 后 mtime 全是当前时间，判了必红）。
