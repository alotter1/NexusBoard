# 错误、日志与资源上限（统一口径）

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 这三件事原来散在 `js/app.js`、`scripts/lib/*` 与各目录 AGENTS 里，写法靠模仿。
> 这里把已经成立的写法写下来：不是在定新规矩，是把「现在就是这么做的」说明白，
> 免得下一个改动随手发明第四种。

## 一、错误返回：分两类，别混

| 类型 | 谁 | 形式 | 为什么 |
|---|---|---|---|
| 解析 / 编码 / 编译类 | `js/lib/query/*`、`js/lib/import/*`、`js/lib/recurrence.js`、`js/lib/export-xlsx.js`、`js/lib/db-sql.js` | **抛错**（`QueryError` 或 `Error`） | 输入本身有问题，继续算下去只会得到错的答案，必须让调用方立刻知道 |
| 校验 / 判断类 | `js/lib/validator.js`、`js/lib/views.js`、`js/lib/customfields.js` 等 | **返回 `{ ok: false, reason }`** | 「不合法」是正常业务分支，不是异常；抛错会让调用方用 `try` 写业务 |

判据很简单：**能不能在错误上继续给用户一个有用的结果**。能（比如「缺必填字段」→ 高亮那一栏），用返回值；不能（比如「SQL 语法坏了」），抛错。

两条补充：

- 抛错时**错误信息要能直接展示**。`QueryError` 带 `position` / `length`，是为了界面能把光标停在出错的字符上；`new Error("bad")` 这种等于没写。
- 纯逻辑层**不许吞错**。`catch {}` 只在「这里失败无所谓、后面有兜底」时用，且必须写清兜底是什么（现有例子：`toast` 清理 `replaceChildren()` 失败可忽略）。

## 二、界面层怎么展示

- 用户能看见的失败一律 `toast(message, "error")`。不 `alert`、不 `console.log` 后假装没事。
- 提示语说「下一步做什么」，不说「发生错误」：`最多保存 12 个视图，先删一个再存` 好于 `保存失败`。
- 数据源失败先翻译再展示：WebDAV 走 `explainDavError()`（它会顺 `err.cause` 链，把 `fetch failed` 翻成 `ENOTFOUND` / 证书问题 / 连接被拒），MySQL 走 `explainDbError()`。**直接把 `err.message` 丢给用户是错的**——undici 的 message 只有一句 `fetch failed`。
- 出错后界面必须仍可用：`compileQuery` 出错时返回 `test` 函数（恒 false），筛选框不会因为一条坏查询而卡死。

## 三、服务端脚本

- `scripts/lib/db-api.mjs`、`scripts/lib/dav-api.mjs` 只回 JSON：成功给数据，失败给 `{ error: "可读原因" }` + 合适的 HTTP 码（400 参数、401 认证、404 不存在、409 父目录缺失、413 超限、502 上游失败）。
- **不回显敏感内容**：SQL 原文、连接串、密码、Authorization 头、上游响应体一律不进错误文案。
- 超限要先说再断：请求体超过 4MB（DAV）/ 8MB 边界时，先停读、回 413，等响应发完再断链——直接 `destroy()` 会让浏览器只看到 `fetch failed`。
- 响应体读取也要设上限，避免上游无限流把内存吃满。

## 四、日志

- 允许：`console.warn` / `console.error`，用于「出事了但程序继续跑」与「开发期定位」。`lint` 的 `no-console-log` 只拦 `console.log`。
- 禁止进日志：密码与口令摘要、token、Authorization、完整快照（含用户数据）、SQL 原文带参数值。
- 例外：`scripts/` 与 `src/tests/` 允许 `console.log`（工具与测试要打印进度），由 `lint` 白名单放行。
- 日志不替代提示：控制台安静、界面明确，比控制台刷一堆、界面没反应好。

## 五、资源上限（写死的数字都在这里）

| 位置 | 上限 | 常量 / 出处 | 超了会怎样 |
|---|---|---|---|
| 撤销栈 | 50 步 | `createHistory({ limit: 50 })` | 丢弃最老一步，不报错 |
| 保存视图 | 12 个 | `MAX_SAVED_VIEWS`（`js/lib/views.js`） | 提示「先删一个再存」 |
| 视图名长度 | 24 字 | `MAX_NAME_LEN` | 截断 |
| 导入文件 | 20 MB | `MAX_IMPORT_BYTES`（`js/app.js`） | 提示放弃导入，不解析 |
| 导入草稿任务 | 200 条（每阶段 60） | `MAX_TASKS` / `MAX_PER_PHASE`（`js/lib/import/draft.js`） | 截断并标注「已截断」 |
| 看板每列首屏 | 120 张卡，点「更多」再加 120 | `COLUMN_BATCH`（`js/app.js`） | 分批渲染，避免一次插入上千节点 |
| 审计记录 | 300 条 | `state.audit.slice(0, 300)` | 丢最老记录 |
| 工时记录 | 2,000 条 | `state.worklogs.slice(0, 2000)` | 丢最老记录 |
| 查询表达式 | 2,000 字符 / 括号 32 层 | `MAX_QUERY_LENGTH` / `MAX_QUERY_DEPTH`（`js/lib/query/evaluator.js`） | 返回可读错误，不栈溢出 |
| DAV 请求体 | 4 MB | `MAX_BODY`（`scripts/lib/dav-api.mjs`） | 413，先回响应再断链 |
| DAV 响应体 | 8 MB | `MAX_RESPONSE`（同上） | 报 `ERESP`「远端数据太大」 |

加新上限时改这张表，并在注释里写「为什么是这个数」。没有理由的数字，下一个人不敢动。

## 六、非目标：开启它之前要先动哪里

`docs/SRS.md` 第 2.5 节列了十项「明确不做」。把它们当禁令、不当结论：
真要开，先按这张表改，再走 **major** 通道（`docs/decisions.md` 补决策、`review/01` 走 full 级审查）。

| 非目标 | 为什么会破 | 开启前必须改 |
|---|---|---|
| 云同步 / 多人实时协作 | 单端单写是「状态唯一」的前提；两处写同一个键会互相覆盖 | 快照换版本键、加冲突策略（按 `updatedAt` 逐条合并）、`save()` 加乐观锁；E2E 需两窗口对写 |
| 服务端账号体系 | 现在账号与会话都在 `localStorage`，口令只做本地摘要 | 新增认证接口、`accounts` 迁移到服务端、登录流程重写；`check` 第 7 项的导出边界要重新定义 |
| 消息推送 | 无后台进程，`sw.js` 只做缓存 | 新增推送订阅、密钥管理（会引入 VAPID 之类的凭证，触碰「仓库无密钥」闸门） |
| 真实支付 | 课程项目无商户资质 | 不进代码库；如需演示，只能伪造回调并显著标注「演示」 |
| 附件上传（dataURL） | 单份快照 4MB/8MB 上限，贴图会让快照爆掉 | 改存 IndexedDB 或对象存储、快照只存引用；导入导出边界要重写 |
| i18n | 全部文案硬编码在 `js/app.js` 与 `index.html` | 抽文案表、给 `renderAll()` 注入语言参数；`check` 第 14 项要加「无中文字面量」判据 |
| 定时自动化规则 | 规则只在用户操作时求值，没有定时器 | 需要 `setInterval` 或 Service Worker 定时，并解决「页面关了就停」的语义问题 |
| 移动原生 App | 交付物是浏览器应用 | 不是改代码，是换交付形态 |
| 第三方框架 / 构建工具 | 零依赖是根文件第 1 条硬约束 | 需推翻 D-01 决策，并重写 `check` 的「零外部依赖」判据 |
| 后台定时器 | 与「关页即停」的模型冲突 | 同「定时自动化规则」 |

判断顺序：先问「这条非目标是不是被别的约束挡住了」（比如附件被快照上限挡、定时被零后台进程挡），
再问「改哪几处」。只看「加个功能」就开始写，八成会在 `npm run verify` 上撞墙。
