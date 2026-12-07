# AGENTS（src-features）.md — src/features/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/src/features/`
> 适用文件：35 个业务模块（`activity.js` 至 `workload.js`；已由结构占位实体化为真实纯函数库，保留 `@placeholder` 标注以通过 check 第 4 项；行数以 `npm run check` 第 2 项为准）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- 本目录按业务主题划分模块，覆盖活动、分析、归档、附件、审计、自动化、待办、备份等 35 个业务域，每个模块提供一组真实可调用的纯函数（如 `recordActivity`、`movingAverage`、`hasCycle`、`makeTask`），供测试夹具与未来界面装配复用。
- 每个模块仍导出 `MODULE_NAME` / `MODULE_VERSION`，并保留文件头 `@placeholder` 标注——这是结构占位实体化的历史标记，不代表模块无实现。
- 每个模块至少 10 个函数由 `src/tests/lib-features-*.test.mjs` 覆盖；当前 35 模块共 352 个函数、390 条单测。
- 真实业务能力仍由 `js/app.js` 与 `js/lib/` 提供；本目录是独立可测的业务纯函数库，尚未接入界面。

## 2. 约束
- 不引入框架、构建工具、后端或网络请求；保持零依赖。
- 模块之间不得互相硬编码依赖；如需组合能力，通过参数传入，保持纯函数风格。
- 若要把某个占位模块接入真实运行流程，必须：① 在 `js/app.js` 明确调用点；② 在 `src/tests/` 增加对应测试；③ 同步更新根目录与本目录 AGENTS 文件。
- 新增函数必须先在 `src/tests/lib-features-*.test.mjs` 补用例，保持纯函数与零依赖。

## 3. 命名与一致性
- 文件名使用 camelCase 且与 `MODULE_NAME` 一致（例：`analytics.js` ↔ `MODULE_NAME = "analytics"`）。
- 新增模块沿用同构导出结构，避免混入默认导出或外部依赖。
- 业务语义须与 SRS 保持一致；SRS 1.5 排除项（云同步、多人协作、原生 App、推送）不得借占位模块名义实现。

## 4. 验证方式
- 全量 `node --check src/features/*.js` 必须通过。
- 抽查模块导出：`import('file:///D:/NexusBoard/src/features/analytics.js').then(m=>console.log(m.MODULE_NAME))` 应输出 `analytics`。
- 代码总行数不以文档为准，一律以 `npm run check` 第 2 项输出为准（各分级文件不重复抄数字）。

## 速查清单（改代码前扫一眼）

- [ ] 是否纯函数，模块之间没硬编码依赖
- [ ] 新函数是否补了 `lib-features-*.test.mjs`
- [ ] 是否没借占位之名实现 SRS 排除项
- [ ] `node --check src/features/*.js` 是否通过
