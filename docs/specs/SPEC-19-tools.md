# SPEC-19 · 重复任务、ICS 导出与快照差异预览

> 规格编号：SPEC-19 ｜ 状态：已实现 ｜ 对应需求：FR-RC1、FR-EX1、FR-DF1（SRS 3.15）｜ 关联用例：MANUAL（由 `node --test` 逐条证明）

## 一、目标

补三个纯逻辑能力：回答「下一次是哪天」、把任务导出成日历、在覆盖前告诉用户会丢什么。三者都不引入后台定时器、不改 `nexusboard.v1` 的既有字段含义、不做自动合并。

## 二、非目标

- 不做后台定时触发；自动化规则仍只在页面内由用户操作触发。
- 不做完整 RRULE 语法；只支持 DAILY / WEEKLY / MONTHLY / YEARLY 与 INTERVAL / BYDAY / BYMONTHDAY / UNTIL / COUNT。
- 不做附件、虚拟滚动、角色权限与云同步。
- 差异预览只读，不提供「选择保留哪边」的合并界面。

## 三、验收标准

| AC 编号 | 需求 | 判定条件 | 用例 |
|---|---|---|---|
| AC-19-01 | FR-RC1 | 给定 RRULE 字符串或对象，当解析规则，则支持四种 FREQ 与五个可选字段；未知字段或非法值必须明确报错 | MANUAL |
| AC-19-02 | FR-RC1 | 给定锚点与 `FREQ=DAILY;INTERVAL=N`，当求下一次，则结果严格晚于参照日且间隔为 N 天 | MANUAL |
| AC-19-03 | FR-RC1 | 给定 `FREQ=WEEKLY` 与 BYDAY / INTERVAL，当求下一次，则只落在指定星期且隔周规则生效 | MANUAL |
| AC-19-04 | FR-RC1 | 给定 COUNT、UNTIL 或 limit，当展开日期序列，则三项限制均生效且不会无限展开 | MANUAL |
| AC-19-05 | FR-RC1 | 给定任一规则，当生成中文摘要，则包含频率、星期与次数或截止日 | MANUAL |
| AC-19-06 | FR-EX1 | 给定含反斜杠、分号、逗号与换行的文本，当转义为 ICS，则四个字符均按 RFC 5545 转义 | MANUAL |
| AC-19-07 | FR-EX1 | 给定任务事件，当生成 ICS，则含完整 VCALENDAR 骨架、全天 DTSTART/DTEND（结束日排他 +1）与 RRULE | MANUAL |
| AC-19-08 | FR-EX1 | 给定没有有效截止日的任务，当批量导出，则该任务被跳过且不会产生空 VEVENT | MANUAL |
| AC-19-09 | FR-DF1 | 给定本地与远端快照，当比较差异，则分别列出新增、删除、修改三类条目 | MANUAL |
| AC-19-10 | FR-DF1 | 给定嵌套对象键顺序不同的两份快照，当比较差异，则判定为一致且不修改传入对象 | MANUAL |
| AC-19-11 | FR-DF1 | 给定差异结果，当生成摘要与逐条预览，则输出中文计数与「新增/删除/修改」条目，受 limit 限制 | MANUAL |
| AC-19-12 | FR-DF1 | 给定只有新增与既有删除/修改的差异，当判断破坏性，则前者为否、后者为是 | MANUAL |
| AC-19-13 | FR-RC1 | 给定任务弹窗，当填写 RRULE 并保存，则规则落在任务的 `recurrence` 字段、显示中文摘要、非法规则不落库，重新打开能回填；看板与日历给重复任务显示标记 | TC-E73 |
| AC-19-14 | FR-EX1 | 给定当前项目任务，当点击侧栏「导出日历」，则生成含 VCALENDAR 骨架与 RRULE 的 `.ics` 文件并下载；无截止日任务被跳过 | TC-E74 |
| AC-19-15 | FR-DF1 | 给定远端快照与本地不同，当点击「载入远端数据」，则先显示新增/删除/修改摘要与逐条预览且本地未变；取消不覆盖，确认后才覆盖 | TC-E75 |

## 四、边界与错误

| 场景 | 期望行为 |
|---|---|
| UNTIL 写 `YYYYMMDD` 或 `YYYY-MM-DD` | 两种写法都接受 |
| 每月 30 号但当月无 30 号 | 跳过该月，落到下一个合法日期 |
| 字段值非法（FREQ=HOURLY、INTERVAL=0、BYDAY=XX） | 明确抛错，不静默生成错误日期 |
| ICS 单行超过 75 字节 | 折行且续行以空格开头 |
| 快照含无 id 条目或非约定分组 | 忽略，不产生差异 |
| 远端快照字段缺失 | 视为空数组参与比较 |

## 五、数据契约

- `js/lib/recurrence.js` 导出 `parseDate` / `formatDate` / `addDays` / `addMonths` / `parseRule` / `nextOccurrence` / `expandOccurrences` / `describeRule`。
- `js/lib/export-ics.js` 导出 `escapeIcs` / `formatIcsDate` / `formatIcsRrule` / `foldLine` / `buildIcs` / `buildTaskIcs` / `nextDue`。
- `js/lib/diff-snapshot.js` 导出 `diffSnapshots` / `countDiff` / `summarizeDiff` / `previewDiff` / `isDestructive`。
- 三个模块都只接收纯数据并返回纯数据，不写 localStorage、不触发下载、不修改入参。
- 任务可选字段 `recurrence` 为 RRULE 子集字符串，缺省 `""`；旧任务没有该字段时由 `normalizeTask` 补齐，快照版本仍为 6。
- 载入远端是两步操作：`dsPull` 只生成预览并暂存远端快照，`dsPullConfirm` 才调用原有覆盖流程；`dsPullCancel` 丢弃暂存。

## 六、验证方式

- `npm run test:unit`：26 条 `lib-recurrence.test.mjs`、11 条 `lib-export-ics.test.mjs`、15 条 `lib-diff-snapshot.test.mjs`。
- `npm run test:e2e`：TC-E73（重复规则字段）、TC-E74（ICS 下载）、TC-E75（覆盖前预览）。
- `npm run check` 第 13 项校验本规格涉及的 AGENTS 数字口径与实现一致。
- 下载弹窗与差异确认区的视觉观感仍需人工核对，登记在追溯矩阵 R14。
