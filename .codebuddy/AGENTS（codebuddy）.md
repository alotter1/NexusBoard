# AGENTS（codebuddy）.md — .codebuddy/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/.codebuddy/`
> 适用文件：`rules/*.mdc` 等项目级 CodeBuddy 规则
> 配套：先读根目录 `AGENTS.md`；本目录只放代理配置，不放运行时代码与业务文档。

## 1. 职责范围

本目录让 CodeBuddy 在与本项目协作时自动加载项目规约，避免每次对话重新解释零依赖、单存储键、规格驱动流程等硬约束。规则内容必须是根目录 `AGENTS.md` 与 `docs/PROCESS.md` 的摘要，不得另立一套与之冲突的口径。

## 2. 文件约定

- `rules/nexusboard.mdc`：全局规则，`alwaysApply: true`，覆盖所有文件。
- `rules/review.mdc`：审查规则，仅在改动 `js/`、`css/`、`index.html`、`docs/review/` 时加载。
- 规则文件使用 `.mdc` 扩展名，文件头必须含 `description`、`globs`、`alwaysApply` 三个 frontmatter 字段。
- 新增规则文件必须同步更新本文件第 2 节清单与根目录 `AGENTS.md` 的 AGENTS 文件清单（新增目录已纳入）。

## 3. 维护约束

- 根 `AGENTS.md` 变更硬约束后，同步修订 `rules/nexusboard.mdc`，不得滞后。
- `docs/review/` 分册增删或口径变化后，同步修订 `rules/review.mdc` 的引用路径。
- 规则只描述判定口径与执行顺序，不抄业务代码、不放凭据、不引入外部链接。

## 4. 验证方式

- 检查规则引用的路径是否真实存在：`docs/review/*.md`、`docs/PROCESS.md`、`docs/SRS.md`。
- `npm run check` 的第 3 项校验本目录 AGENTS 文件存在；规则文件内容由人工评审确认与根规约一致。

## 速查清单（改代码前扫一眼）

- [ ] 根 `AGENTS.md` 改了硬约束，是否同步 `rules/nexusboard.mdc`
- [ ] 新增 `.mdc` 是否带 `description` / `globs` / `alwaysApply` 三个字段
- [ ] 新规则是否已进本文件第 2 节清单
- [ ] 规则是否只是摘要，没有另立一套口径
