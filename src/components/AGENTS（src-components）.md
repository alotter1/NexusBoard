# AGENTS（src-components）.md — src/components/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/src/components/`
> 适用文件：22 个 UI 组件模块（`avatar.js` 至 `tree.js`；已由结构占位实体化为真实纯函数库，保留 `@placeholder` 标注以通过 check 第 4 项；行数以 `npm run check` 第 2 项为准）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- 本目录按 UI 单元划分 22 个模块，覆盖头像、按钮、日历、卡片、图表、看板列视图、仪表盘视图、日期选择、表格、标签页、Toast、树等，每个模块提供一组真实可调用的纯函数（如 `initials`、`monthGrid`、`sortBy`、`flatten`），只做状态计算 / 属性拼接 / 数据归一，不访问真实 DOM。
- 每个模块仍导出 `MODULE_NAME` / `MODULE_VERSION`，并保留文件头 `@placeholder` 标注——这是结构占位实体化的历史标记。
- 每个模块至少 10 个函数由 `src/tests/lib-components-*.test.mjs` 覆盖；当前 22 模块共 220 个函数、244 条单测。
- 真实 UI 仍由 `index.html` + `css/style.css` + `js/app.js` 三者协作生成；本目录是独立可测的组件纯函数库，尚未接入渲染。

## 2. 约束
- 组件层保持纯结构占位，不引入框架、虚拟 DOM 或第三方 UI 库。
- 真正的 DOM id/class 契约以 `css/AGENTS（css）.md` 与 `js/AGENTS（js）.md` 为准；本目录不得擅自新增会污染全局的 class。
- 若要把占位组件接入真实渲染，必须在 `js/app.js` 指定挂载点，并保证所有用户输入经 `esc()` 转义。
- 新增函数必须先在 `src/tests/lib-components-*.test.mjs` 补用例，保持不碰 DOM 与零依赖。

## 3. 命名与一致性
- 文件名使用 camelCase 且与 `MODULE_NAME` 一致（例：`card.js` ↔ `MODULE_NAME = "card"`）。
- 组件名须与真实 UI 概念对应，避免与 `src/features/` 的业务模块语义重复。
- 新增组件沿用同构导出，保持零依赖与命名导出风格。

## 4. 验证方式
- 全量 `node --check src/components/*.js` 必须通过。
- 抽查模块导出可正常导入，`MODULE_NAME` 与文件名匹配。
- 代码总行数不以文档为准，一律以 `npm run check` 第 2 项输出为准（各分级文件不重复抄数字）。

## 速查清单（改代码前扫一眼）

- [ ] 是否不碰 DOM、不新增会污染全局的 class
- [ ] 接入真实渲染是否在 `app.js` 指定挂载点并 `esc()`
- [ ] 新函数是否补了 `lib-components-*.test.mjs`
- [ ] DOM 契约是否以 `css/` 与 `js/` 的 AGENTS 为准
