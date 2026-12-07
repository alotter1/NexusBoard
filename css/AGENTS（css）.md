# AGENTS（css）.md — css/ 目录规则

> 规约版本：v1.1 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-03
> 变更历史：v1.1（2026-12-08）登录层改双栏、补 9b 的新 class 与视图进场约定，见 CHG-20261208-03；v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/css/`
> 适用文件：`style.css`（本目录唯一有效样式文件）
> 配套：先读根目录 `AGENTS.md`；冲突时用户当面指令 > 本文件 > 根文件硬性约束。

## 1. 职责范围
- `style.css` 是项目唯一有效样式文件，禁止擅自拆分为未落地的新文件。
- 样式按「主题变量 → 基础 → 侧边栏 → 顶栏 → 看板 → 仪表盘 → 时间线 → 归档 → 弹窗与提示 → 响应式 → 扩展区（第 12 节）→ 文档导入（第 13 节）→ 任务列表（第 14 节）」分区组织。第 12 节集中放规模扩建新增的样式：查询提示、通知面板、甘特、自定义字段、计时与工时、扩展中心、规则 / 字段 / 体检 / 审计 / 周报、Markdown 正文；第 13 节放识图建计划的四步向导、拖拽区、扫描卡片、草稿表与完成页；第 14 节放任务列表的表头吸顶、单元格扁平控件、列宽与断点隐藏规则；第 15 节放质感与动效：环境光、扫光、入场错峰、拖拽落点光环、进度条高光、统计卡描边、Toast 倒计时与减少动效兜底。
- 第 16～26 节是后续扩展区，一律往后编号：第 16 节仪表盘下钻、第 17 节 MySQL 接入、第 18 节自动排序 / 结果翻页 / 同级盒子等高与收起、第 19～22 节工具实验室（布局与工具选择 / 输入与只读结果 / 主题与断点与动效克制 / 键盘可达与打印）、第 23 节审批徽标、第 24 节打印出纸、第 25 节仪表盘布局与风险卡、第 26 节看板分批展开。新增区块继续往后编号，不回头插队。
- 不引入外部字体、图标库、CSS 框架或 CDN；图标使用内联 SVG 或字符。

## 2. 主题与颜色
- 所有颜色必须走 CSS 变量；组件内只允许使用由变量派生的透明色，禁止硬编码主题色。
- 明暗两套主题由 `:root` 与 `[data-theme="dark"]` 定义，新增颜色变量必须同时提供两套值。
- Canvas 图表使用的颜色由 `js/app.js` 通过 `cssVar()` 读取本文件中的变量，不要在 Canvas 代码里硬编码主题色。
- 文本颜色必须在明暗主题下都可读；暗色背景配浅色文字，浅色背景配深色文字。

## 3. 与 DOM 的契约
- 必须保留 `index.html` 与 `js/app.js` 使用的全部 id 与 class，尤其是：
  - `#sidebar`、`#projectList`、`#btnTheme`、`#btnExport`、`#btnImport`、`#btnReset`、`#btnLogout`
  - `#viewTitle`、`#taskCount`、`#searchInput`、`#filterPriority`、`#filterTag`、`#filterMine`、`#btnNewTask`
  - `#board`、`#btnAddColumn`、`#timelineHead`、`#timelineBody`、`#archiveList`
  - `.nav-item`、`.column`、`.card`、`.tag`、`.due`、`.avatar`、`.subtask-progress`、`.gantt-bar`、`.archive-item`
  - `#authOverlay`、`#authForm`、`#authError`、`#authTitle`、`#authSubtitle`、`#authSubmit`、`#authSubmitLabel`、`#btnTogglePass`、`#btnFillDemo`、`#btnResetDemo`、`#taskModal`、`#taskForm`、`#toastBox`
  - 登录层双栏（9b）：`.auth-shell`（外层圆角与阴影）、`.auth-aside` / `.auth-aside-top` / `.auth-aside-copy` / `.auth-aside-foot`、`.auth-kicker` / `.auth-headline` / `.auth-points` / `.auth-point-ico` / `.auth-point-text` / `.auth-status-dot`；右栏 `.auth-card`（窄屏时它就是整张卡）、`.auth-heading`、`.auth-tabs` / `.auth-tab`、`.auth-field` / `.auth-label` / `.auth-input`、`.auth-eye` 与内部 `.eye-on` / `.eye-off`、`.auth-error`、`.auth-submit`、`.auth-demo` / `.auth-demo-fill` / `.auth-demo-sep`、`.auth-reset`
  - `#btnDataSource`、`#dsBadge`、`#dataSourceModal`、`#dsTypes`、`#dsFields`、`#dsStatus`、`.ds-type`、`.ds-status`
  - 任务列表新增：`#view-list`、`#listTable`、`.list-caption`、`#listHead`、`#listBody`、`.list-sort`、`.sort-mark`、`.list-row`、`.cell-input`、`.cell-select`、`.list-code`、`.list-sub`、`.row-open`、`#listEmpty`、`#listFoot`、`#listSummary`、`#btnListCsv`、`.col-check` / `.col-code` / `.col-title` / `.col-phase` / `.col-who` / `.col-pri` / `.col-due` / `.col-est` / `.col-status` / `.col-sub` / `.col-open`
  - 文档导入新增：`#view-import`、`#importSteps`、`.import-pane`、`#importDrop`、`.dropzone`、`#importPlanFile`、`#importPaste`、`#btnImportPaste`、`#importScan`、`#importScanNote`、`.scan-item`、`.kind-chip`、`.scan-badge`、`#importTitle`、`#importTarget`、`#importCount`、`#btnImportAddPhase`、`#importDraft`、`.draft-phase`、`.draft-phase-name`、`.draft-table`、`.draft-add`、`#importDone`、`#btnImportBack`、`#btnImportNext`、`#importStatus`
  - 规模扩建新增：`#queryHint`、`.search-wrap`；`#btnNotif`、`#notifBadge`、`#notifPanel`、`#notifList`、`#btnNotifRead`、`.notif-item`；`#view-gantt`、`#ganttWrap`、`#ganttCritical`、`#ganttZoom`、`#ganttHint`、`.gantt-svg`、`.gantt-bar`、`.gantt-dep`、`.gantt-row`；`#customFieldsWrap`、`#customFieldsBox`、`.cf-chip`；`#taskWorklog`、`#timerDisplay`、`#btnTimer`、`#fWorkMinutes`、`#fWorkNote`、`#btnAddWork`、`#worklogList`、`#worklogTotal`；`#btnHub`、`#hubModal`、`#hubTabs`、`#hubBody`、`#btnHubClose`、`.hub-*`、`.rule-*`、`.field-*`、`.workflow-*`、`.health-*`、`.audit-*`、`.report-preview`、`.thread-text`
  - 下钻、筛选与数据库新增：`#view-db`、`.db-grid`、`.db-panel`、`.db-result`、`.db-result-bar`、`.db-th-sort`、`#filterChip`、`#filterChipText`、`#drillPanel`、`#drillTitle`、`#drillClose`、`#drillList`、`#drillCsv`、`#drillDone`、`.drill-task`
  - 审批与工具实验室新增（第 19～23 节）：实验室 `.lab-section`、`.lab-chips`、`.lab-chip`（`.active`）、`.lab-hint`、`.lab-label`、`.lab-row`、`.lab-key`、`.lab-val`、`.lab-result`、`.lab-error`、`.lab-placeholder`、`#labChips`、`#labInput`；审批 `.task-approval`、`#taskApproval`、`#taskApprovalState`、`#fApprovalAction`、`#fApprovalNote`、`#taskApprovalHint`、`.ap-chip`（`muted` / `warn` / `ok` / `bad` 四态）、`.ap-row`、`.ap-hint`
  - 布局、风险与分批展开新增（第 25～26 节）：`.head-actions`、`#btnDashLayout`、`#btnDashReset`、`.chart-card.layout-editing`、`.card-tools`、`.hidden-cards`、`.hidden-list`、`.hidden-chip`、`#riskList`、`#riskCount`、`#riskNote`、`.risk-item`、`.risk-level`、`.risk-badge`、`.risk-kind`、`.risk-body`、`.risk-empty`、`.column-more`
  - XLSX 导出按钮 `#btnExportXlsx`（顶栏图标按钮，走 `.icon-btn` 与 `.topbar-tools` 的既有规则，不另加样式）
- 数据源面板：`.ds-types` 使用 `auto-fit` 自适应列宽；`.ds-type.active` 用主色描边与浅底；`.ds-status` 通过 `data-kind` 区分 ok / warn / error；`#dsBadge` 通过 `data-state` 区分已就绪 / 同步中 / 异常。
- `index.html` 引用本文件时带版本查询串（如 `style.css?v=20261202b`）；修改样式后必须递增该串，避免浏览器缓存旧样式。
- `[hidden] { display: none !important; }` 必须保留；登录覆盖层 `#authOverlay` 与弹窗依赖它控制显隐。
- 由 `js/app.js` 动态生成的 `.column`、`.card`、`.gantt-bar`、`.archive-item` 等节点，其样式类名不得擅自改名。

## 4. 组件约定
- 侧边栏：折叠宽度 68px，展开宽度 252px；导航激活态用 `.nav-item.active`；用户卡片用 `.user-chip`。
- 侧边栏空间预算（改侧栏前必须核）：`.sidebar` 不滚动，`overflow: hidden`；中间 `.side-scroll` 包住「导航 / 保存的视图 / 项目列表」三块并独占滚动；`.logo`、`.user-chip`、`.side-footer`、`.side-footnote` 一律 `flex-shrink: 0`。任何新加的侧栏区块都要么进 `.side-scroll`、要么自带 `flex: 0 0 auto` + 内部滚动，**不许用 `flex: 1` 抢高度**，也不许 `flex-shrink: 1` 配 `overflow: visible`（收缩后内容会画到框外压住相邻区块，见 `docs/decisions.md` 台账 27、28）。`.side-scroll` 必须同时写 `overflow-x: hidden`：只写 `overflow-y: auto` 时另一轴按规范会被算成 `auto`，里面任何 1px 横向溢出（悬停位移、长名字）都会让侧栏底部冒出一条横向滚动条，看着像账号卡片被压住（台账 44）。同理，**悬停位移只能作用在子元素上**（`.nav-item:hover > .nav-label`），不能让 100% 宽的整块元素 `translateX`。
- 侧边栏两级紧凑规则：`max-height: 1000px` 时导航项 36px、收藏列表 116px；`max-height: 700px` 时再压到 30px、隐藏 `.side-label` / `.side-footnote`、底部工具改单行 7 列。新增侧栏内容时同步核对这两档的可见性，并确认 `≤900px` 宽（图标模式）下的隐藏名单里有它。
- 保存的视图：条目用 `.saved-view-item > .saved-view-main`（两行：名称 + 视图与筛选摘要），高亮态 `.saved-view-item.active`；删除按钮默认 `opacity: 0`，靠 `:hover` / `:focus-within` 显示，保证纯键盘也能操作到。
- 筛选提示：`.filter-chip` 用胶囊形、`max-width` 限宽并省略号收尾，不许把顶栏撑成两行。
- 顶栏：搜索框聚焦时显示扩展宽度与焦点环；筛选控件统一高度 38px；主按钮使用渐变与柔和阴影。
- 看板：列宽 292px；卡片悬浮上移 3px；拖拽中使用 `.card.dragging`；列拖拽高亮用 `.column.drag-over`。
- 仪表盘：统计卡 `.stat-card` 使用主题强调色；`.insight-grid` 为深度分析区；`.highlight-card` 为完成率图专属卡片。
- 状态分布图图例绘制在 Canvas 右侧独立留白区，不得覆盖圆环；完成率图使用圆形底环 + 渐变扇形。
- 时间线：日期列宽 44px，任务名列宽 180px，必须与 `js/app.js` 中甘特条偏移量一致。
- 弹窗：`.modal[open]` 使用 flex 列布局并限制最大高度；表单内部滚动；`.modal-actions` 固定在底部，保证窄窗口下按钮可见。
- Toast 使用 `.toast`、`.toast.success`、`.toast.error`，不遮挡主操作区。
- 动效（第 15 节）：入场类名只有三个——`.board-anim`、`.list-anim`、`.dash-anim`，都由 `js/app.js · playIntro()` / `replayDashboardIntro()` 挂载并在 760～900ms 后摘除。**所有入场动画必须写成 `.board-anim .card` 这种带前缀的形式**，不许直接挂在 `.card` / `.list-row` 上：看板与列表每次保存都会整块重绘，无前缀的动画会让「拖一张卡」变成「整板闪一下」。
- **视图进场由 `.view-enter` 承担，不要给 `.view` 写常驻 `animation`**：类由 `switchView` 挂上、380ms 后摘掉，还带 `from-above` / `from-below` 两个方向。写成常驻动画的话，方向不可控，而且会和看板/列表自己的 `board-anim` / `list-anim` 抢同一个 `transform`（先抖一下再浮上来）。
- 动画的 `fill-mode` 一律用 `backwards`，**不要用 `both` / `forwards`**：`both` 会在动画结束后永久保留终态 `transform: none`，而动画优先级高于普通声明，会把 `.card.dragging` 的倾斜、`.column.drag-over` 的缩放全部压死（台账 36）。
- 错峰只给前 8 个元素（列表前 8 行、卡片前 8 张），步长 14～18ms，总延迟不超过 130ms；第 9 个之后统一给同一个延迟，避免第 30 张要等半秒才出现。
- 新增关键帧只允许动 `transform` / `opacity` / `clip-path` / `filter`，不许动 `width` / `height` / `top` / `left`；一次性动画不进 `will-change`，只有常驻漂移的环境光允许。
- 点击反馈（第 3c 节）：`.tap-once` 负责按下缩放与染色，`.tap-ripple` 是 620ms 的一次性涟漪，类名与节点都由 `js/app.js · nudge()` 挂载与清理。要能生效，容器必须同时具备 `position: relative`（定位原点）和 `overflow: hidden`（裁切光晕）；`.icon-btn` / `.nav-item` / `.saved-view-main` 已在基础样式里声明。新增可点元素若不在 `bindTapFeedback()` 的覆盖清单里，要么自己写这两条，要么先加进清单——否则涟漪会画到页面左上角或溢出压住相邻条目（台账 32）。危险操作用 `.icon-btn.danger .tap-ripple` 的红色，别给删除确认类操作一个蓝色光晕。
- 仪表盘图表按形状揭开（第 15f 节）：`canvas[data-chart-anim]` 的五个取值 `sweep` / `rise` / `grow` / `spin` / `grid` 依次对应折线、竖向柱状、横向条形、环形/扇形、热力矩阵。**新增图表必须同时在 HTML 上标注 `data-chart-anim`，否则它不参与入场**；类型与 `animation-name` 的映射由 TC-E64 遍历校验，漏标或标错会直接失败。**两个圆环是例外：它们在 `js/app.js · animateRing()` 里按进度重画，`spin` 只负责整体淡入，没有遮罩。** 曾经的 `conic-gradient` 遮罩已删除——遮罩的圆心与豁免半径是 CSS 像素，圆环却画在位图上再被 `width:100%` 缩放，两者只在某一个卡片宽度下贴合，窄了就整圈被豁免或啃掉底环（台账 43）。所以别再给 canvas 加角度遮罩，也别在 CSS 里引入新的 `@property` 补间变量。
- 仪表盘下钻（第 16 节）：`.stat-card[data-stat]` 与仪表盘 canvas 都要 `cursor: pointer`；`.drill` 是右侧固定抽屉，显隐一律用 `hidden` 属性 + `.open` 过渡，**不要**在 CSS 里写 `display` 覆盖全局 `[hidden] { display:none !important }`。抽屉里的 `.drill-task` 是可点行，保留 `:focus` 轮廓。抽屉宽度在 720px 以下收成全宽。
- MySQL 接入（第 17 节）：`.view-db` 用 `.db-grid` 两列面板，1180px / 720px 两档断点收成单列；`.db-status` 用 `data-kind` 而不是颜色类表达成功 / 失败（换主题不会丢语义）；`.db-result table` 外层必须能横向滚动，别让长 SQL 结果把面板撑破；`.db-sql` / `.db-catalog` 是等宽代码块，别换成比例字体。
- 自动排序与盒子收起（第 18 节）：`.list-sort-pick` / `.db-result-bar` 里的 `select` 要显式给高度与边框（全局表单样式会命中）；`.db-th-sort` 是透明按钮，靠 `.on` 与箭头标记表达当前排序列。**等高只作用于 `.db-panel` / `.chart-card` 容器**（`max-height` + `overflow-y:auto` + 标题 `sticky`），**绝不给 canvas 设固定 CSS 高度**：canvas 是位图，改显示尺寸会让 `toCanvasPoint()` 的比例换算错位，台账 43 / 45 的坑会换个形态复发。折叠用 `.collapsed > :not(h3)`，不要写 `display` 覆盖全局 `[hidden]`。

## 5. 响应式与可访问性
- 必须保留 `@media (max-width: 900px)` 折叠规则，并在 960 / 1100 / 1440 宽度下检查无重叠遮挡。
- `prefers-reduced-motion` 下关闭动画与过渡：全局规则已把 `animation-duration` / `transition-duration` 压到 0.01ms，新增关键帧无需单独兜底；但**不要**在该规则里把 `animation-delay` 归零——Toast 的淡出靠 `delay: 2.35s`，归零会让提示刚出现就消失。仪表盘是唯一的例外：那里显式把动画延迟也归零（`#view-dashboard.dash-anim … { animation-delay: 0s !important }`），因为它的动画已被压到 0.01ms，若还按 40～270ms 排队，用户会先看到一串空白再瞬间齐现。
- 交互控件保留 `:focus` 可见样式；语义标签与 `aria-label` 不得移除。

## 6. 验证方式
- 浏览器打开 `http://localhost:8017`，依次检查看板、仪表盘、时间线、甘特、归档、团队、日历和任务弹窗。
- 重点检查：图例与圆环不重叠、弹窗底部按钮可见、卡片文字不溢出、明暗主题均可读、甘特画布与任务条有真实尺寸（不是 18×18 图标）。
- 修改样式后不得改变任何 DOM id/class；若必须变更，先同步修改 `index.html` 与 `js/app.js` 并更新本文件。

## 7. 全局规则与局部覆盖（踩过的坑）

本项目在基础区有几条**全局选择器**，它们会无差别命中后加进来的新组件，曾导致两次布局塌陷。新增组件时先确认这四条是否命中自己：

| 全局规则 | 影响 | 正确做法 |
|---|---|---|
| `svg { width: 18px; height: 18px; }` | 把甘特画布压成图标大小（实测 18×18，任务条 6×1） | 画布类显式覆盖：`.gantt-svg { display:block; width:auto; height:auto; max-width:none; }`，并给 `rect` / `text` 补 `stroke:none` 防止继承描边 |
| `.icon-btn { width: 100%; }`（侧边栏用） | 顶栏图标按钮被拉满整行，顶栏高度从 95px 涨到 204px | 顶栏内回收：`.topbar-tools > .icon-btn { width:34px; height:34px; }`，图标同步 16px |
| `svg { flex: none; }` 等 | 画布在 flex 容器里不参与滚动 | 甘特外层给固定高度 + `overflow:auto`，画布本身不设 `max-width:100%` |
| `animation-fill-mode: both`（局部写法） | 动画结束后永久保留 `transform: none`，压死拖拽的 `rotate` / `scale` | 入场动画统一 `backwards`，只在开始前应用起始帧 |
| `[hidden] { display:none !important; }` | 正常，但新增显隐必须用 `hidden` 属性而不是 `style.display` | 保持用 `el.hidden = true/false` |

- 新增 SVG 画布（如以后加路线图、网络图）时，**必须**在 E2E 里断言 `getBoundingClientRect()` 的真实宽高，而不是只断言元素存在——只断言存在的话，18×18 也能通过。
- 覆盖全局规则时写在组件自己的选择器里（`.gantt-svg`），不要去改全局 `svg`，否则会连带影响所有图标。
- 新增区块的样式一律追加到对应分区末尾（当前是第 26 节），不要插回前面几节，避免分区语义混乱与合并冲突。
- 第 23～26 节的分区定位见第 1 节（23 审批徽标、24 打印出纸、25 仪表盘布局与风险卡、26 看板分批展开）。追加一律往后编号，不与扩展区的第 11～22 节撞号。
- 第 13 节的 `.import-pane[hidden]` 是显式兜底：基础区已有 `[hidden] { display:none !important }`，但自定义了 `display:grid` 的容器仍建议自证一次，避免以后有人移除全局规则时集体显形。
- **局部控件要压过全局表单样式时，必须靠特异性而不是靠书写顺序**：全局有 `select, input[type="text"], input[type="number"] …`（特异性 0,1,1），表格里的扁平控件 `.cell-input`（0,1,0）压不住，结果部分列凭空多出边框与底色。正确写法是 `.list-table .cell-input`（0,2,0），并在注释里写明冲突来源。判断方法：`onList` 之类的「无边框控件」出现在表单页面里时，先 grep 全局 `input[type=` 规则。

## 速查清单（改代码前扫一眼）

- [ ] 改完样式是否递增 `index.html` 的 `?v=` 版本串
- [ ] 颜色是否全用变量，没有新增字面量
- [ ] `animation-fill-mode` 是否写 `backwards`（不用 `both`）
- [ ] 新增可点元素是否进了 `bindTapFeedback()` 的覆盖清单
- [ ] 新样式是否追加到分区末尾（当前第 26 节）
- [ ] 是否补了 `(hover: none)` 与 `prefers-reduced-motion` 两套分支
