# 新增功能九步（照单打钩，别凭记忆）

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 适用：任何「用户能看见行为变化」的改动。只改注释、只改文档不算功能，走 trivial 通道即可。

这份单子是把 `AGENTS.md` 第 2 节的六步流程展开成可打钩的九步。顺序不能换：
先有 AC 再写代码，是为了避免「实现完再补一条刚好能通过的验收标准」——那不叫验收，叫事后追认。

## 一、九步清单

| # | 做什么 | 命令 / 落点 | 做完的判据 |
|---|---|---|---|
| 1 | 写 AC | `docs/specs/SPEC-xx-*.md` 加一行 `\| AC-xx-yy \| FR-xx \| 条件 \| TC-E1xx \|` | AC 编号唯一，且已想好它由哪条 TC-E（或 MANUAL）证明 |
| 2 | 回填追溯 | `docs/traceability.md` 加一行：AC / FR / 用例 / 代码锚点 `` `js/app.js · 函数名` `` | `npm run check` 第 10 项通过（锚点文件必须存在） |
| 3 | 开变更记录 | `npm run change -- "一句话说清改什么" --channel=normal` | 生成 `docs/changes/CHG-*.md`，四节齐全 |
| 4 | 纯逻辑先落地 | 计算、解析、校验放 `js/lib/`，更底层的放 `src/utils/` | `npm run lint` 不报 `lib-dom` / `lib-upward` |
| 5 | 补单测 | `src/tests/lib-*.test.mjs` 或 `scripts/lib/*.test.mjs` | 新用例在 `npm run test:unit` 里跑过；失败信息能直接指出哪条 AC 被破坏 |
| 6 | 界面装配 | `js/app.js` 调纯函数、渲染、`toast` 报错；用户输入一律 `esc()` | 手工走一遍真实路径，不只看单测绿 |
| 7 | 写 E2E | `src/tests/e2e-run.mjs` 加 `await step("TC-E1xx", "标题", …)` | `node src/tests/e2e-run.mjs --only "TC-E1xx"` 单跑通过，再全量跑一次 |
| 8 | 更新规约 | 改到哪层就改哪层的 AGENTS：末尾「速查清单」如需要也补一条；根文件数字只写「以 check 为准」 | `npm run check` 第 3 项（17 份齐全、命名、版本头）通过 |
| 9 | 全量闸门 | `npm run verify` + `npm run test:e2e` | lint 0、单测全过、DAV 22 项、check 15 项；E2E 报告比源码新 |

## 二、几个容易漏的点

- **第 2 步的锚点不是注释**：`js/app.js · renderRiskCard` 这种写法会被 `check` 拿去验证文件存在；写错文件名，第 10 项直接红。
- **第 5 步的用例名要能读懂失败**：`crash` / `works` 这种名字在 CI 里等于没有信息。写「拒绝 X 而不是 Y」。
- **第 6 步不许把逻辑塞回 `app.js`**：一旦发现「顺手在界面里算一下」，第 4 步就白做了。改回纯函数，再装配。
- **第 7 步的用例编号必须递增、不复用**：删掉一条用例后编号留空，不要拿旧号顶替，否则 `docs/e2e-results.json` 与前缀引用会打架。
- **第 8 步不要抄数字**：单测条数、代码行数一律「以 `npm run check` / `test:unit` 输出为准」，手抄的数字过两周就是错的。

## 三、按通道区分

| 通道 | 什么时候用 | 九步里哪几步可省 |
|---|---|---|
| trivial | 只改注释、文档、错别字 | 1–7 可省；仍要跑 `npm run check` |
| normal | 改代码但不改架构与契约 | 全九步 |
| major | 改架构、改存储格式、改对外契约、开启 SRS 非目标 | 全九步 + `docs/decisions.md` 新增决策 + `docs/review/01-risk-and-gates.md` 的 full 级审查 |
