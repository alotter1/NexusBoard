# AGENTS（src-data）.md — src/data/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/src/data/`
> 适用文件：10 个数据模块（`fixtures.js`、`migrations.js`、`mockGenerator.js`、`schema.js`、`sampleActivities.js`、`sampleComments.js`、`sampleProjects.js`、`sampleTasks.js`、`sampleUsers.js`、`seed.js`；已由结构占位实体化为真实纯函数库，保留 `@placeholder` 标注以通过 check 第 4 项；行数以 `npm run check` 第 2 项为准）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- 本目录存放数据层纯函数库：模式定义、样本工厂、模拟生成器、夹具、迁移与种子数据。每模块提供一组真实可调用的纯函数（如 `makeTask`、`seedSnapshot`、`migrateTo6`、`seededRandom`），供测试夹具与未来界面装配复用。
- 每个模块仍导出 `MODULE_NAME` / `MODULE_VERSION`，并保留文件头 `@placeholder` 标注——这是结构占位实体化的历史标记，不代表模块无实现。
- 每个模块至少 10 个函数由 `src/tests/lib-data-*.test.mjs` 覆盖；当前 10 模块共 61 个函数、91 条单测。
- 真实运行时的种子与持久化仍在 `js/app.js` 的 `seed()` 与 `nexusboard.v1`；本目录是独立可测的数据构造层，尚未接入界面。

## 2. 约束
- 数据字段语义必须与 `js/app.js` 的 `state` 保持一致：projects、columns、tasks（含 order、completedAt）、users、comments、activities。
- 不得在模块顶层执行 `localStorage` 读写或网络请求；数据生成保持纯函数，由调用方决定何时落库。
- `migrations.js` 中的迁移思路若被采用，必须先保证旧 `nexusboard.v1` 数据结构可无损升级，再改真实代码。
- 新增函数必须先在 `src/tests/lib-data-*.test.mjs` 补用例，保持纯函数与零依赖。

## 3. 命名与一致性
- 文件名使用 camelCase 且与 `MODULE_NAME` 一致。
- 样本数据中的完成列语义保持 `/完成|done/i`，与根文件和 `js/AGENTS（js）.md` 一致。
- 新增数据模块沿用同构导出，保持零依赖与命名导出风格。

## 4. 验证方式
- 全量 `node --check src/data/*.js` 必须通过。
- 抽查模块导出可正常导入，样本数据字段与 `state` 无冲突。
- 代码总行数不以文档为准，一律以 `npm run check` 第 2 项输出为准（各分级文件不重复抄数字）。

## 速查清单（改代码前扫一眼）

- [ ] 字段语义是否与 `js/app.js` 的 `state` 一致
- [ ] 是否没在模块顶层读写存储或发请求
- [ ] 新函数是否补了 `lib-data-*.test.mjs`
- [ ] 迁移是否保证旧 `nexusboard.v1` 快照无损升级
