# AGENTS（src-utils）.md — src/utils/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/src/utils/`
> 适用文件：15 个工具模块（`array.js`、`clone.js`、`color.js`、`date.js`、`diff.js`、`dom.js`、`eventBus.js`、`format.js`、`id.js`、`number.js`、`object.js`、`storage.js`、`string.js`、`url.js`、`validation.js`；已由结构占位实体化为真实纯函数库，保留 `@placeholder` 标注以通过 check 第 4 项；行数以 `npm run check` 第 2 项为准）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- 本目录是通用工具层纯函数库，按数据类型与能力划分模块：数组、克隆、颜色、日期、差异比较、DOM 辅助、事件总线、格式化、ID、数字、对象、存储键、字符串、URL、校验。
- 每个模块提供一组真实可调用的纯函数（如 `chunk`、`addDays`、`hexToRgb`、`deepClone`、`parseQuery`），导出 `MODULE_NAME` / `MODULE_VERSION`，并保留文件头 `@placeholder` 标注——这是结构占位实体化的历史标记。
- 每个模块至少 10 个函数由 `src/tests/lib-utils-*.test.mjs` 覆盖；当前 15 模块共 125 个函数、232 条单测。
- `dom.js` 只提供字符串级 DOM 辅助（class / style / 属性转义），不访问真实节点；真实运行时的工具函数仍在 `js/app.js`（`esc()`、`cssVar()` 等），尚未迁移到本目录。

## 2. 约束
- 工具层保持纯函数与零依赖，不访问 DOM、不读写 `localStorage`、不发网络请求；`dom.js` 仅作占位，不得直接操作真实页面节点。
- **本目录是依赖图底部**：不许 `import` 任何 `js/` 下的文件（`lint` 的 `utils-upward` 会拦），否则 `js/lib → src/utils` 立刻成环。
- `storage-keys.js` 是全部 localStorage 键名的唯一出处（7 个键）；别处要用键一律 `import { KEYS }`，不许再写 `"nexusboard.*"` 字面量（`check` 第 14 项守）。
- 与 `js/app.js` 中同名工具（转义、取色、ID 生成）保持语义一致；若未来迁移，先保留旧函数别名兼容，再更新引用。
- 用户输入的转义规则（`esc()`）是根文件硬性约束，任何工具改动都不得削弱它。
- 新增函数必须先在 `src/tests/lib-utils-*.test.mjs` 补用例，保持纯函数与零依赖。

## 3. 命名与一致性
- 文件名使用 camelCase 且与 `MODULE_NAME` 一致（例：`date.js` ↔ `MODULE_NAME = "date"`）。
- 新增工具沿用同构导出与命名导出风格，避免混入默认导出或第三方依赖。

## 4. 验证方式
- 全量 `node --check src/utils/*.js` 必须通过。
- 抽查模块导出可正常导入，纯函数无副作用。
- 代码总行数不以文档为准，一律以 `npm run check` 第 2 项输出为准（各分级文件不重复抄数字）。

## 速查清单（改代码前扫一眼）

- [ ] 是否纯函数、零依赖、不碰 DOM
- [ ] 是否动过 `esc()` 规则（这条绝对不许削弱）
- [ ] 新函数是否补了 `lib-utils-*.test.mjs`
- [ ] 新增键名是否进了 `src/utils/storage-keys.js`
