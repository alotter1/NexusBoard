# NexusBoard

看板式项目管理工作台。零框架、零构建、零第三方运行时依赖——双击一个文件就能用。

**免安装版**：`build/NexusBoard.exe` 是打包好的单文件（内嵌 Node 运行时与全部前端资源，约 84 MB），双击即用，目标机器不需要装 Node 或 Python。由 `npm run build:exe` 生成，产物不入库。

《软件工程》课程设计项目。原生 HTML / CSS / JavaScript（ES Module）实现，含十个视图、数据源适配、文档导入、MySQL 工作台、WebDAV 同步与 PWA 外壳。

## 快速开始（30 秒）

1. 打开项目根目录。
2. 双击 **`NexusBoard.vbs`**。
3. 浏览器弹出一个无地址栏的应用窗口，用演示账号登录：

```
账号：admin
密码：Nexus@2026
```

首次启动会自动补建演示账号；忘记密码时点登录页的「重置演示账号密码」。

**机器上什么都没有**：先用 `npm run build:exe` 打一个 `build/NexusBoard.exe` 拷过去双击。它会把资源自解压到 `%LOCALAPPDATA%\NexusBoard\` 再起同一份服务，之后行为与两个启动器完全一致。

**双击没反应怎么办**：改用 **`启动NexusBoard.cmd`**，它会保留控制台并打印实际端口、所用运行时与报错。

**不要双击 `index.html`**。ES Module 在 `file://` 协议下会被浏览器阻止，页面底部会显示「页面脚本没有启动」，并提示该双击哪个文件。本项目必须经 HTTP 访问。

## 运行环境

| 项 | 要求 |
|---|---|
| 浏览器 | 支持 ES Module 与现代 Canvas 的 Chromium / Edge |
| Node.js | 18+（**仅工具链需要**；只使用界面时两个启动器会自己找运行时） |
| 操作系统 | Windows（启动器为 `.vbs` / `.cmd`） |
| 网络 | 不需要。全部数据默认存在浏览器本地 |

无 Node.js 时启动器会退回 Python（`py -m http.server`），但 `check` / `lint` / 单测 / E2E 需要 Node.js 才能自己跑。

## 四道闸门

改完代码先跑这一条，任何一项失败即非零退出：

```bash
npm run verify      # lint → 2,278 条单测 → 22 项 WebDAV 链路 → check 15 项，约 40 秒
```

| 命令 | 查什么 |
|---|---|
| `npm run lint` | 零依赖静态规则：`var`、`console.log`、松等号、制表符、行尾空白、疑似密钥、未转义 `innerHTML` |
| `npm run test:unit` | 纯逻辑与协议层单测（`node --test`），2,278 条 |
| `npm run verify:dav` | 自带 RFC 4918 子集 DAV 服务端 + 真实 `serve.mjs` 代理，22 项读写全链路 |
| `npm run test:e2e` | 真实端到端（无头 Edge + CDP），138 条，报告写 `docs/e2e-results.json` |
| `npm run check` | 15 项一致性：语法、代码规模、AGENTS 齐全 / 命名、占位标注、版本串与模块写法唯一、零外链、无密钥、E2E 新鲜度、规格完整、矩阵完整、变更格式、启动器契约、AGENTS 与实现一致、代码规约（键名 / 颜色基线）、HTML 结构 |
| `npm run doctor` | 环境自检：运行时、端口占用、浏览器可用性 |
| `npm run build:exe` | 用 Node SEA 打包成单文件 `build/NexusBoard.exe`（构建期需一次网络拉取注入器 `postject`；产物运行时零依赖，内置冒烟自检） |

## 目录结构

```
index.html              唯一页面骨架
css/style.css           全部样式与主题变量（23 段编号）
js/app.js               唯一界面控制器（状态 / 事件 / 渲染 / 持久化 / 数据源）
js/lib/                 不碰 DOM 的纯逻辑层（38 个模块，全部可 node --test 单测）
src/main.js             模块入口：装配 core → 加载 app.js → 注册 Service Worker
src/core/               状态、存储、事件总线、路由、校验、常量
src/features|components|data|utils|generated
                        分层结构模块（utils 被运行时引用，其余为分层演示，文件头标 @placeholder）
scripts/                本地服务、MySQL 协议客户端、同源代理（db / dav）、lint / check / 制造工具
docs/                   需求、计划、架构、规格、追溯、决策、变更、评审
.codebuddy/rules/       项目级代理规则（技术红线 + 审查流程）
sw.js / manifest.webmanifest / icons/
                        PWA 外壳：可安装、可离线（网络优先，失败回缓存）
```

## 文档索引

| 想知道什么 | 看哪份 |
|---|---|
| 需求与非目标 | `docs/SRS.md`（305 行，142 条 FR） |
| 怎么分层、为什么这么选 | `docs/ARCHITECTURE.md` |
| 开发计划与里程碑 | `docs/DEVELOPMENT-PLAN.md` |
| 逐条验收标准 | `docs/specs/SPEC-*.md`（35 份，478 条 AC） |
| 需求→用例→代码的对应 | `docs/traceability.md` |
| 每个判断当时否掉了什么 | `docs/decisions.md`（77 条） |
| 每次改动的为什么与结果 | `docs/changes/`（43 条） |
| 审查规范与安全自查 | `docs/review/`（总纲 + 5 份分册） |
| 改动必须遵守的规则 | `AGENTS.md` 及各级子目录 AGENTS（共 17 份） |

## 项目约束（硬红线）

1. 不引入框架、构建工具、CDN、外部字体，不引第三方运行时依赖。
2. 快照唯一键 `nexusboard.v1`，语义不可改；旧数据必须能经链式迁移读出来。
3. 用户输入进 `innerHTML` 前必须经 `esc()` 转义。
4. 能写成「输入 → 输出」的逻辑必须放 `js/lib/`，不许留在 `js/app.js`。
5. 服务端代码同样零依赖，只用 Node 内置模块。

新增功能必须同时给出：模块文件、测试文件、对应目录 AGENTS 的同步更新——缺一项 `check` 会拦下。
