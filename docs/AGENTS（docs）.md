# AGENTS（docs）.md — docs/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/docs/`
> 适用文件：需求与计划文档（`SRS.md`、`DEVELOPMENT-PLAN.md`）、流程文档（`PROCESS.md`、`traceability.md`、`decisions.md`、`CONVENTIONS.md`（错误 / 日志 / 资源上限）、`NEW-FEATURE-CHECKLIST.md`（新增功能九步单）、`BOUNDARY-CASES.md`（高危边界清单））、规格（`specs/`）、变更记录（`changes/`）、审查规范（`review/` 总纲与五份分册 `01`～`05`），以及测试产物（`e2e-results.json`、`e2e/` 截图）
> 配套：先读根目录 `AGENTS.md`；冲突时用户当面指令 > 本文件 > 根文件硬性约束。

## 1. 职责范围

本目录有两类内容，规则不同，不要混着改：

| 类别 | 文件 | 作用 | 谁能改 |
|---|---|---|---|
| 流程文档 | `SRS.md`、`DEVELOPMENT-PLAN.md`、`PROCESS.md`、`traceability.md`、`decisions.md`、`CONVENTIONS.md`、`NEW-FEATURE-CHECKLIST.md`、`BOUNDARY-CASES.md`、`specs/`、`changes/`、`review/` | 定义「要什么、怎么做、怎么验」，是代理与人的共同契约 | 按流程改：先规格后代码，改完同步矩阵 |
| 测试产物 | `e2e-results.json`、`e2e/*.png` | 机器生成的运行记录与截图，是「真的跑过」的证据 | 只能由 `src/tests/e2e-run.mjs` 覆盖写，禁止手工编辑 |

- 运行时入口只有根目录 `index.html`；本目录任何文件都不得被 `index.html` 或 `src/main.js` 直接引用。
- 本目录只放文档与测试产物。不放静态样例页、设计稿、临时笔记与草稿——需要预览的界面改到运行时里做，不要在这里另建一份。
- 规格与变更记录是**流程产物**，不是随笔：格式受 `scripts/check.mjs` 第 9～12 项校验，破坏格式会直接让自检失败。

## 2. 内容约定

- 文档使用简体中文，UTF-8 编码；HTML 产物（如有）需声明 `<meta charset="UTF-8">` 与 `lang="zh-CN"`。
- 不引入外部字体、图标库、CSS 框架或 CDN，符合根文件零依赖约束。
- 文档中引用的路径必须真实存在；删改文件时同步清理引用，避免文档指向已不存在的产物。
- Markdown 只按上述类别归档，不新建其他主题目录；确需新增类别时，同时更新本文件与根 `AGENTS.md` 第 1 节。

## 3. 与代码的同步

- 文档与代码冲突时：以代码实际行为为准，在本文件中说明差异，不猜测、不擅自改代码去迁就文档。
- 新增课程设计文档时同步更新根目录 `AGENTS.md` 第 1 节的目录职责说明。
- **规格与代码的同步是硬要求**：改了行为就改对应 AC；改了 AC 就改 `traceability.md` 的用例与锚点。只改一处的提交会被 `check` 拦下（用例不一致、矩阵缺行）。

## 4. 验证方式

- 统计代码行数时本目录不计入运行时规模（`check` 已按 `docs/` 前缀排除）。
- 流程文档的格式校验：`npm run check` 的第 9～12 项；人工可读性由审查时的「能不能照着做」判断。
- 本目录不放置 `AGENTS.md`（17 份统一命名见根文件清单），也不放临时笔记与草稿。

## 5. 端到端测试产物

- `e2e-results.json` 与 `e2e/*.png` 由 `src/tests/e2e-run.mjs` 自动生成，每轮覆盖，禁止手工编辑。
- `e2e-results.json` 是机器读的：`check` 第 8 项用它比对源码 mtime，判断「改完代码有没有重跑」；第 10 项用它确认矩阵里引用的 TC 编号真实存在。
- `e2e/*.png` 是人看的，三个用途：① 用例失败时的现场证据（断言挂了能直接看到当时界面长什么样，不用复现）；② 视觉问题的判据（元素重叠、被裁切这类问题断言写不出来，只能看图）；③ 交付与答辩的运行凭据。
- 截图在拍摄前会清空 Toast 提示，避免遮挡被截区域；文件名固定为 `01-login.png` 等，重跑即覆盖，不做版本归档。
- 修改 `js/app.js`、`index.html` 或 `css/style.css` 后必须重跑端到端测试，并确认截图中的界面与当前实现一致。

## 6. 维护职责表

| 文件 | 什么时候必须改 | 谁检查 |
|---|---|---|
| `specs/SPEC-*.md` | 新增/修改需求、发现规格与实现不一致 | `check` 第 9 项；评审 |
| `traceability.md` | AC 增删、用例增删、代码锚点搬家 | `check` 第 10 项 |
| `changes/CHG-*.md` | 每次 `normal` / `major` 改动 | `check` 第 11 项 |
| `decisions.md` | 推翻或新增影响多处代码的决定 | 评审 |
| `SRS.md` | FR 增删、非目标或数据契约变化 | 评审 + `check` 第 9～10 项 |
| `DEVELOPMENT-PLAN.md` | 里程碑、WBS、风险或交付物调整 | 评审 |
| `review/nexusboard-review.md` 及 `review/0*.md` 分册 | 审查口径变化（分级、必看项、越界判定） | 评审；同步 `.workbuddy/skills/nexusboard-review/SKILL.md` |
| `PROCESS.md` | 闸门或通道调整 | 全组确认 |

## 速查清单（改代码前扫一眼）

- [ ] 新规格是否带「规格编号 / 状态」元信息行
- [ ] 每条 AC 是否写成表格行并指定 `TC-E` 或 `MANUAL`
- [ ] 是否同步了 `traceability.md` 与变更记录
- [ ] 数字是否只写「以 check 为准」，不手抄
- [ ] 历史记录是否只追加、不改写
- [ ] 术语与决策是否指向 `SRS.md` 1.4 / `decisions.md`，不另起一份
