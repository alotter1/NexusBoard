# 高危边界清单（哪些已有断言，哪些只是「看着应该没事」）

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 用途：评审与自查时先看这张表——「这个场景有没有用例」不该靠回忆，也不该靠翻 130 多个测试文件。
> 判据只有一条：**能在 `npm run verify` 或 `npm run test:e2e` 里自动跑到的，才算「有覆盖」。**

## 一、清单

| # | 场景 | 现有覆盖 | 用例 / 位置 | 状态 |
|---|---|---|---|---|
| 1 | 快照损坏：不是 JSON、是数组、是字符串 | 单测 3 条 | `src/tests/lib-core-runtime.test.mjs` · `readSnapshot` 的 `corrupt` 分支 | 已覆盖 |
| 2 | 存储写满（`QuotaExceededError`） | 单测 2 条 | `lib-core-runtime`（写入抛配额错时保留内存副本）+ `lib-utils-storage`（`isQuotaError` 识别） | 已覆盖 |
| 3 | 存储键错配（写进去的键 ≠ 读出来的键） | 单测 + 闸门 | `lib-core-runtime` 全仓扫 `nexusboard.*` 字面量；`check` 第 14 项 | 已覆盖 |
| 4 | 深嵌套 / 超长查询表达式（栈溢出风险） | 单测 3 条 + 代码护栏 | `src/tests/lib-query.test.mjs`；护栏在 `js/lib/query/evaluator.js` 的 `guardShape()`（2,000 字符 / 32 层） | 本轮补齐 |
| 5 | XSS：正文插值 | E2E 2 条 + lint 规则 | `TC-E14`（任务标题注入）、`TC-E83`（实验室输入）；`lint` 的 `esc-html` 拦「未转义插值进 `innerHTML`」 | 已覆盖 |
| 6 | XSS：链接协议（`javascript:` / `data:`） | 单测 1 条 | `lib-core.test.mjs` · `safeUrl()` 只放行 http(s) 与站内相对路径 | 已覆盖 |
| 7 | XSS：属性上下文（`" onmouseover=` 之类） | 单测 1 条 | `lib-deep-utils.test.mjs` · `escapeAttr()` 五个字符全转义；`js/app.js` 的 `esc()` 用同一映射 | 已覆盖 |
| 8 | 导入超过 20 MB | 只有界面判断 | `js/app.js` · `MAX_IMPORT_BYTES`；E2E 未构造超大文件 | **用例缺** |
| 9 | 导入草稿超量（>200 条 / 每阶段 >60） | 单测若干 | `js/lib/import/draft.js` 的 `MAX_TASKS` / `MAX_PER_PHASE` 截断分支 | 已覆盖 |
| 10 | 网络失败：DNS / 连接被拒 / 证书 | 单测 3 条 | `lib-dav*.test.mjs` 走 `explainDavError()` 的 `err.cause` 链 | 已覆盖 |
| 11 | 数据源返回超大响应 | 单测 1 条 | `dav-api` 的 `MAX_RESPONSE`（8 MB）→ `ERESP` | 已覆盖 |
| 12 | 环形依赖：任务 DAG | 单测若干 | `lib-core.test.mjs` · `topoSort` 返回 `cycle`；`criticalPath` 忽略环 | 已覆盖 |
| 13 | 模块循环 import | 闸门 | `lint` 的 `lib-upward` / `utils-upward`（静态 import 扫） | 已覆盖 |
| 14 | 空数据首屏（无项目 / 无任务） | E2E 1 条 | `TC-E05` 种子渲染；空库路径由登录自愈覆盖 | 部分覆盖 |
| 15 | 超大看板（千级任务）渲染耗时 | 无闸门 | `scripts/bench-render.mjs` 手动跑 | **仅手工** |

### 时序敏感用例（读失败日志时先看这几条）

以下用例断言的是「过渡中间态」，机器忙时会偶发失败，重跑通常就过：

| 用例 | 敏感点 | 为什么会抖 |
|---|---|---|
| `TC-E63` / `TC-E65` | 盒子收起与图表重画的时序 | 等的是「重画完成」，慢机器上帧率不同 |
| `TC-E137` | 按下缩放采样 | 入场动画（900ms）期间 `transform` 由 keyframes 接管，采样早了读到的是动画中间的位移，不是 `:active` 的 scale。已改为「等动画结束再按、按下后轮询到 scale 出现」 |

失败时先看 `docs/e2e-results.json` 里该条的 `ms`：明显高于相邻用例，多半是机器负载，不是回归。

## 二、怎么读这张表

- 「已覆盖」= 有人在改坏时会被拦下。不是「测过就永远没问题」，是「再坏一次会立刻发现」。
- 「用例缺」= 代码里有护栏（`esc()`、`MAX_IMPORT_BYTES`），但没有断言守着它。删掉护栏也不会有人知道，这就是缺口。
- 「仅手工」= 需要浏览器与具体机器，不适合进闸门（阈值跨机器不稳）。要跑就 `node scripts/bench-render.mjs`。

## 三、下一步（按性价比排）

1. **第 8 项（唯一明确缺口）**：E2E 里造一个 21 MB 的假文件——不必真写盘，`new File([new Uint8Array(21*1024*1024)], "big.docx")` 塞进 `input.files` 即可——验证「拒绝而不是解析」。它要新增一条 TC-E，会牵动 `check` 第 10 项的用例存在性，所以留作独立变更。
2. **第 14 项**：补一条「空 localStorage 首次启动」用例，覆盖 `TC-E05` 之外的冷启动路径。
3. 第 15 项保持手工：把它当作「要不要做虚拟滚动」的判断依据，而不是提交门禁。
