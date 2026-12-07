# AGENTS（src-core）.md — src/core/ 目录规则

> 适用目录：`D:/NexusBoard/src/core/`
> 适用文件：`constants.js`、`events.js`、`router.js`、`state.js`、`storage.js`、`validator.js`（6 个模块，均为真实实现；行数以 `npm run check` 第 2 项为准）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围

本目录是启动期的核心层：读一次本地快照、解析一次 hash、提供校验与事件总线。**六个模块全部有真实逻辑**，由 `src/tests/lib-core-runtime.test.mjs`（27 条）覆盖。

- `state.js`：`state`（启动镜像）、`hydrate(raw)`（先清空再灌入）、`reset()`、`summarize()`
- `storage.js`：`STORAGE_KEY`、`readSnapshot()`、`writeSnapshot()`、`clearSnapshot()`；存储工具复用 `src/utils/storage.js`，不另写一套
- `events.js`：`createEventBus()`，含 `on / once / off / emit / has / count / clear`，单个监听器抛错不中断派发
- `router.js`：`VIEWS`、`DEFAULT_VIEW`、`parseHash()`、`normalizeHash()`、`linkFor()`；**只做纯解析，不注册监听器、不改 location**
- `validator.js`：`LIMITS`、`validateField()`、`validateTask()`、`validate()`（旧入口，仅判空）
- `constants.js`：`PRIORITIES`；`STORE_KEY` 从 `storage.js` 转出，不重复写字符串

## 2. 约束

- **写权唯一**：快照的唯一写入方是 `js/app.js`。本目录的 `writeSnapshot` 只是导出能力，禁止在模块加载期或 `bootstrap()` 里被动调用，否则会出现两套代码抢同一个键。
- **不抢路由**：视图切换与 `hashchange` 监听都在 `js/app.js`（`switchView` 已有未知视图回落 board 的兜底）。`router.js` 只在启动时把非法 hash 归一化，用 `replaceState` 而不是 `location.hash =`，避免触发一次多余的切换。
- `STORAGE_KEY` 必须以 `storage.js` 为唯一来源。`js/app.js` 的 `STORE_KEY`、`scripts/bench-render.mjs`、`src/tests/e2e-run.mjs` 里的字面量由单测守护一致性——全仓出现第二个 `nexusboard.vN` 就会红。
- 本目录禁止引入 DOM API 与第三方依赖（`storage.js` 仅通过注入的 `store` 访问 localStorage，默认值取不到时安全降级）。
- 新增导出保持具名导出，不引入默认导出。
- 文件头必须保留 `@placeholder` 标注：`check` 第 4 项要求 `src/` 下每个模块自报家门，且**不能同时写「已清除占位」这类反向声明**（会被判为自相矛盾）。

## 3. 与入口的联动

- `src/main.js` 导入：`state` / `hydrate` / `readSnapshot` / `STORAGE_KEY` / `createEventBus` / `parseHash` / `normalizeHash` / `validate` / `validateTask` / `validateField`。任何导出改名都必须同步修改入口导入，否则界面启动即报错。
- `bootstrap()` 只做三件事：读快照、纠正 hash、发 `app:ready`。它**不打印「启动完成」**这类无法验证的话——日志只说读到了什么，读不到就说首次运行及原因（`empty` / `corrupt` / `no-store`）。
- `js/app.js` 内部维护自己的一套 `state` 与持久化。两份状态的字段名与语义不得分叉：本目录的 `state` 是只读镜像，不参与渲染。

## 4. 验证方式

- 逐文件 `node --check src/core/*.js` 必须通过。
- `node --test src/tests/lib-core-runtime.test.mjs`：27 条，覆盖键名一致（读源码比对）、视图白名单一致、损坏快照不抛错、配额错误单独归类、hash 四种写法、字段边界、事件解绑与错误隔离。
- 全量行数以 `npm run check` 第 2 项输出为准（各分级文件不重复抄数字）。
