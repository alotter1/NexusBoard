# AGENTS（src-core）.md — src/core/ 目录规则

> 适用目录：`D:/NexusBoard/src/core/`
> 适用文件：`constants.js`、`events.js`、`router.js`、`state.js`、`storage.js`、`validator.js`（6 个模块，结构占位；行数以 `npm run check` 第 2 项为准）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- 本目录是核心层，保留真实导出：`state`（state.js）、`save/load`（storage.js）、`createEventBus`（events.js）、`route`（router.js）、`validate`（validator.js）与常量；同构占位函数已清除。
- 每个函数接收可选 `input`，返回 `{ module, index, value }` 结构，不含副作用，不访问 DOM。
- 真实被入口使用的导出集中在少数文件，改动时必须保留：
  - `state.js`：`export const state`（唯一数据源字段：projects、activeProjectId、columns、tasks、filters、view、theme）。
  - `storage.js`：`save()`、`load()`。
  - `events.js`：`createEventBus()`。
  - `router.js`：`route()`。
  - `validator.js`：`validate()`。

## 2. 约束
- 核心层保持纯计算与数据承载，禁止引入 DOM API、持久化副作用或第三方依赖。
- `state` 的字段语义与根文件一致；持久化键 `nexusboard.v1` 的含义不得变更，字段增删改必须兼容旧数据。
- 修改真实导出时必须同步 `src/main.js` 的导入；本目录不再承担行数校准职责。
- 命名导出为主；新增导出保持与现有同构风格，避免默认导出混入。

## 3. 与入口的联动
- `src/main.js` 从本目录导入 `state` / `save` / `load` / `createEventBus` / `route` / `validate`，任何导出改名都必须同步修改入口导入。
- 真实界面逻辑在 `js/app.js`，其内部也维护一份 `state`；两份状态约定不得出现字段名冲突或语义分叉。

## 4. 验证方式
- 逐文件 `node --check src/core/*.js` 必须通过。
- 确认 `state`、`save`、`load`、`createEventBus`、`route`、`validate` 六个导出仍存在且可被导入。
- 全量行数以 `npm run check` 第 2 项输出为准（各分级文件不重复抄数字）。
