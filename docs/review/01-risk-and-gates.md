# 审查分册 01 · 风险分级与机器闸门

> 本文件是 `nexusboard-review.md` 的分册，负责「先算风险，再决定花多少力气」和「机器能查的不要靠眼看」。
> 总纲见 `nexusboard-review.md`；人工检查见 `02-manual-checklist.md`；越界与输出见 `03-boundary-and-output.md`。

## 一、风险分级

| 等级 | 触发条件 | 派什么 |
|------|----------|--------|
| trivial | 改动 ≤ 10 行，且不碰敏感路径 | 一条命令自检 + 通用审查 |
| lite | 改动 ≤ 100 行，或只碰样式与文案 | 自检 + `02-manual-checklist.md` |
| full | 碰敏感路径，或改动 > 50 个文件 | 自检 + 五份分册全读 + 人工过一遍截图 |

**敏感路径（碰到就 full，不看规模）**：

- `js/app.js`：状态与持久化、账号与密码、数据源适配层。
- `js/lib/schema.js`：快照迁移链，改错会让旧数据读不出来。
- `index.html`：资源引用与版本串。
- `css/style.css`：断点、全局选择器与弹窗布局。

判断不了就往上一档选。选高一档的成本是多读几页规范，选低一档的成本是线上丢数据。

## 二、机器能查的五道闸门

按顺序跑，任何一条失败都先修再谈别的：

1. `npm run lint` — 零依赖静态规则（`var`、`console.log`、松等号、行尾空白、疑似密钥）。
2. `npm run check` — 14 项：语法、规模、AGENTS 齐全、占位标注、版本串一致、零外链、密钥与导出边界、E2E 新鲜度、规格完整性、追溯矩阵、变更记录、启动器契约、AGENTS 与实现一致性、文档结构（标签配平 / id 唯一 / 锚点可达）。
3. `npm run test:unit` — 工具链规则、`js/lib/` 纯逻辑、MySQL 协议与 HTTP 数据库接口、AGENTS 一致性、重复任务、ICS 导出与快照差异的单元测试（当前 2235 条）。
4. `npm run test:e2e` — 当前 137 条端到端；改动过 `js/app.js`、`js/lib/`、`index.html`、`css/style.css` 必须重跑。
5. `npm run change -- "标题"` — 本次改动是否已有变更记录；`normal` 以上没有记录即视为流程不完整。

闸门数字以命令输出为准，不在规范里手抄；抄了就会与真实值漂移。`check` 的第 8 项会比对 E2E 报告与运行时源码时间，报告过期即失败。

## 三、分级后的加载路径

| 等级 | 必读 | 选读 |
|---|---|---|
| trivial | 本文件第一节 | 无 |
| lite | 本文件 + `02-manual-checklist.md` | `03-boundary-and-output.md` 第一节 |
| full | 五份分册全部 | `docs/e2e/*.png` 截图、`docs/decisions.md` 台账 |
