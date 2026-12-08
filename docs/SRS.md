# NexusBoard 软件需求规格说明书（SRS）

> 文档编号：SRS ｜ 版本：1.1 ｜ 日期：2026-12-08 ｜ 状态：已评审
> 适用项目：NexusBoard 看板式项目管理工作台（软件工程课程设计）
> 配套文档：`docs/specs/SPEC-*.md`（逐域验收标准）、`docs/traceability.md`（FR → AC → TC → 代码锚点）、`docs/DEVELOPMENT-PLAN.md`（开发计划）

## 1. 引言

### 1.1 编写目的

本文档把「用户要什么」固定成可核对的需求集合，作为规格、实现、测试与验收的共同起点。细到可判定的验收标准写在 `docs/specs/` 的 35 份规格里，本文档负责总览、边界与 FR 全量索引，不重复抄写 AC 表格。

### 1.2 产品定位

NexusBoard 是一个**纯前端、单用户、零依赖**的看板式项目工作台。它在一个浏览器页面内完成项目 / 列 / 任务的全生命周期管理，并附带仪表盘、甘特、日历、团队、归档、任务列表等视图，以及查询、规则、工时、通知、体检、撤销、文档转计划、MySQL 导出查询等效率模块。

### 1.3 读者与用法

- 开发者：先读本文档第 2～5 章确认边界，再按 `docs/PROCESS.md` 六步流程进入具体 SPEC。
- 测试 / 评审：按第 6 章的验收方式与 `docs/review/` 分册执行。
- 用户：按根目录 `AGENTS.md` 第 3 节启动与登录即可，不必读本文档。

### 1.4 术语

| 术语 | 含义 |
|---|---|
| FR | 功能需求编号，格式 `FR-<域><序号>` |
| AC | 验收标准，格式 `AC-<规格号>-<序号>`，使用「给定 / 当 / 则」句式 |
| TC | 端到端用例，格式 `TC-E<序号>` |
| 快照 | 存于 `nexusboard.v1` 的整份 JSON 状态，当前版本 6 |
| 数据源 | `local` / `indexeddb` / `rest` / `supabase` / `firebase` 五种驱动之一 |

## 2. 总体描述

### 2.1 用户与典型场景

主要用户是在一台电脑上管理多个课程 / 小项目的个人。典型场景：打开应用 → 登录演示账号 → 在看板新建任务或拖拽换列 → 切到仪表盘看完成率与燃尽 → 用筛选与保存视图回到常用视角 → 导出 JSON / CSV 留档，或把 Word / Excel / PPT 计划文档识别成任务草稿后落库。

### 2.2 运行环境

- 浏览器：支持 ES Module 与现代 Canvas 的 Chromium / Edge。
- 访问方式：必须经 HTTP（本地静态服务），不能用 `file://` 直接双击 `index.html`。
- 启动入口：`NexusBoard.vbs`（无控制台应用窗口）或 `启动NexusBoard.cmd`（带排障控制台）；工具链需 Node.js 18+。

### 2.3 约束

1. 零框架、零构建、零第三方运行时依赖、无 CDN、无外部字体。
2. 服务端脚本只用 Node 内置模块；浏览器端不直接开原始 TCP。
3. 持久化键 `nexusboard.v1` 的语义不得变更；旧快照必须经链式迁移可读。
4. 用户输入进入 `innerHTML` 前必须经 `esc()` 转义。
5. 纯逻辑必须下沉到 `js/lib/`，`js/app.js` 只负责取数、调用与渲染。
6. 数据源切换是手动单端同步，不是实时协作；不做自动合并。

### 2.4 假设与依赖

- 用户接受数据主要保存在本机浏览器；Token / Anon Key 也只存本机 `localStorage`。
- MySQL 接入只做「导出 + 查询」工作台，不注册为第四种数据源驱动，不改状态契约。
- 自动化规则只在页面内由用户操作触发，没有后台定时器。

### 2.5 明确不做（非目标）

云同步、多人实时协作、移动原生 App、消息推送、真实支付、服务端账号体系、i18n、附件上传（dataURL）、定时自动化规则、第三方框架与构建工具。

## 3. 功能需求

### 3.1 总览

共 14 个功能域。下表按 FR 前缀分组，完整判定条件见对应规格的 AC 表格；「AC 数」是该 FR 在规格中被验收标准引用的次数。FR 编号以 `docs/specs/` 与 `docs/traceability.md` 中实际出现的编号为准。

### 3.2 账号与会话（AU）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-AU1 | 未登录时显示登录覆盖层，看板不可交互；注册、长度与格式校验、退出登录 | 7 | SPEC-01-auth |
| FR-AU2 | 密码错误提示与「重置演示账号密码」；旧摘要 / 损坏账号库自愈 | 4 | SPEC-01-auth |

### 3.3 看板、任务与归档（P / C / T / D / TL / A）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-P1 | 新建项目，名称去首尾空格，空名拒绝 | 2 | SPEC-02-board |
| FR-P2 | 切换项目后各视图与计数同步刷新 | 1 | SPEC-02-board |
| FR-C1 | 添加列，列名非空且 `order` 递增 | 1 | SPEC-02-board |
| FR-C2 | 重命名列，空名拒绝 | 1 | SPEC-02-board |
| FR-C3 | 删除列需确认并提示将删除的任务数 | 1 | SPEC-02-board |
| FR-T1 | 新建任务，标题 / 优先级 / 标签 / 子任务正确落库 | 2 | SPEC-02-board |
| FR-T2 | 点击卡片弹出详情并回填全部字段 | 2 | SPEC-02-board |
| FR-T3 | 标签按中英文逗号拆分、去空格、去空项 | 2 | SPEC-02-board |
| FR-T4 | 删除任务需确认，不进归档且不可恢复 | 1 | SPEC-02-board |
| FR-T5 | 归档任务从看板消失、不计统计、进入归档箱 | 1 | SPEC-02-board |
| FR-D1 | 跨列拖拽 drop 后更新 `columnId` 并整列回写 `order` | 3 | SPEC-02-board |
| FR-D2 | 首次拖入完成列写 `completedAt`，重复拖入不覆盖、不重复提示 | 2 | SPEC-02-board |
| FR-TL1 | 时间线 14 天窗口、周末底色、今日高亮与任务色条 | 6 | SPEC-03-views |
| FR-A1 | 归档箱按完成时间倒序列出任务 | 1 | SPEC-03-views |
| FR-A2 | 恢复归档任务回原列 | 1 | SPEC-03-views |
| FR-A3 | 彻底删除需二次确认并提示不可恢复 | 1 | SPEC-03-views |

### 3.4 筛选、视图与主题（F / M）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-F1 | 搜索标题 / 描述 / 负责人 / 标签，大小写不敏感 | 1 | SPEC-03-views |
| FR-F2 | 优先级与标签筛选按「与」叠加 | 2 | SPEC-03-views |
| FR-F3 | `N` 快捷键新建任务，输入框内不触发 | 3 | SPEC-03-views |
| FR-M1 | 明暗主题切换并跨刷新保持，Canvas 文字同步 | 1 | SPEC-03-views |
| FR-M2 | 视图切换写入 hash，非法 hash 回退看板 | 2 | SPEC-03-views |

### 3.5 仪表盘与分析（B / AN / DD）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-B1 | 四张统计卡数值与当前项目未归档任务一致 | 3 | SPEC-04-dashboard |
| FR-B2 | 状态环形图按列统计、中心总数、右侧图例 | 2 | SPEC-04-dashboard |
| FR-B3 | 优先级条形图按配色规则绘制 | 1 | SPEC-04-dashboard |
| FR-B4 | 7 天完成趋势折线带数值标注 | 1 | SPEC-04-dashboard |
| FR-B5 | 成员负载按预估工时降序 | 1 | SPEC-04-dashboard |
| FR-AN1 | 完成率扇形图含底环与中心百分比 | 1 | SPEC-04-dashboard |
| FR-AN2 | 14 天新建 / 完成双折线含网格与日期轴 | 1 | SPEC-04-dashboard |
| FR-AN3 | 优先级 × 阶段热力图按数量加深 | 1 | SPEC-04-dashboard |
| FR-AN4 | 图例独立预留区，不覆盖圆环 | 2 | SPEC-04-dashboard |
| FR-DD1 | 点击统计卡 / 扇区图例 / 键盘下钻到任务明细抽屉 | 8 | SPEC-15-dashboard-drilldown |

### 3.6 存储、数据源与数据库（PS / DS / DB）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-PS1 | 任意数据变更写回 `nexusboard.v1`，刷新保持 | 2 | SPEC-05-storage |
| FR-PS2 | 导出 JSON 含 projects / columns / tasks | 1 | SPEC-05-storage |
| FR-PS3 | 损坏 JSON 导入给出失败提示且不改现有数据 | 2 | SPEC-05-storage |
| FR-PS4 | 重置需确认并恢复种子数据 | 1 | SPEC-05-storage |
| FR-DS1 | 数据源面板列出五种驱动，切换同步重绘 | 2 | SPEC-05-storage |
| FR-DS2 | 测试连接返回可用 / 空库 / 失败三类结果 | 1 | SPEC-05-storage |
| FR-DS3 | 上传本地覆盖远端，载入远端覆盖本地 | 2 | SPEC-05-storage |
| FR-DS4 | 远端模式下 `nexusboard.v1` 始终同步写入 | 1 | SPEC-05-storage |
| FR-DS5 | 非本地数据源 400ms 防抖推送，失败只更新徽标 | 1 | SPEC-05-storage |
| FR-DS6 | 新增驱动只需实现 `load` / `save` 并注册 | 1 | SPEC-05-storage |
| FR-DB1 | 连接串识别 → 试连 → 21 条 DDL 建库建表 → 只读查询闸门 | 12 | SPEC-16-mysql-bootstrap |

### 3.7 安全、反馈与交互（X / UX）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-X1 | 动作后 Toast 区分 info / success / error 并自动消失 | 5 | SPEC-06-safety |
| FR-X2 | 删除列 / 任务 / 彻底删除 / 重置均弹确认框，取消不改数据 | 1 | SPEC-06-safety |
| FR-X3 | 标题含 `<img onerror>` 按原文显示，不生成 DOM、不执行脚本 | 3 | SPEC-06-safety |
| FR-UX1 | 侧栏可点元素 100ms 内出现按压 / 涟漪反馈，620ms 自清且连点不叠加 | 7 | SPEC-12-click-feedback |
| FR-UX2 | 危险按钮反馈使用危险色而非主色 | 3 | SPEC-12-click-feedback |

### 3.8 协作与效率（SC / SB / WP / BT / CL / TM / CM / DP / CO / BD / RP）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-SC1 | 任务自动分配全局唯一 `NB-<n>` 编号 | 3 | SPEC-07-collab-insight |
| FR-SB1 | 卡片内勾选子任务即时落库并同步进度 | 2 | SPEC-07-collab-insight |
| FR-WP1 | 列 WIP 上限，0 表示不限，刷新后保留 | 2 | SPEC-07-collab-insight |
| FR-BT1 | 卡片复选框多选 + 底部批量条，取消勾选同步移出 | 3 | SPEC-07-collab-insight |
| FR-CL1 | 日历视图按月网格按截止日期落格 | 2 | SPEC-07-collab-insight |
| FR-TM1 | 团队视图按负责人聚合数量 / 工时 / 完成率 | 1 | SPEC-07-collab-insight |
| FR-CM1 | 评论写入 `comments` 并按时间正序显示，空内容不提交 | 1 | SPEC-07-collab-insight |
| FR-CM2 | 字段变更生成中文动态，只记变化字段 | 2 | SPEC-07-collab-insight |
| FR-DP1 | 前置依赖阻塞标记与环检测，完成后标记消失 | 3 | SPEC-07-collab-insight |
| FR-CO1 | `Ctrl/⌘+K` 命令面板切换视图与常用动作 | 2 | SPEC-07-collab-insight |
| FR-BD1 | 燃尽图按 14 天累计且非负 | 2 | SPEC-07-collab-insight |
| FR-RP1 | CSV 报表按 RFC 4180 + BOM 导出当前项目全部任务 | 2 | SPEC-07-collab-insight |

### 3.9 规模扩建工作台（QS / GT / AT / CF / WF / WL / NT / HC / UD / MD / MG / HB / GD）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-QS1 | 查询表达式按比较符与 AND / OR / NOT 过滤看板 | 3 | SPEC-08-scale-workbench |
| FR-QS2 | 右值支持 today / tomorrow / yesterday / thisweek / nextweek 等 | 2 | SPEC-08-scale-workbench |
| FR-QS3 | 语法错误给中文提示与首个出错位置，看板不清空 | 3 | SPEC-08-scale-workbench |
| FR-GT1 | 甘特视图按创建日 → 截止日铺条，关键路径高亮 | 4 | SPEC-08-scale-workbench |
| FR-GT2 | 关键路径按工时求最长链并显示摘要 | 2 | SPEC-08-scale-workbench |
| FR-AT1 | 自动化规则可保存、启用与停用 | 2 | SPEC-08-scale-workbench |
| FR-AT2 | 触发器覆盖 created / moved / updated / completed | 2 | SPEC-08-scale-workbench |
| FR-AT3 | 链式触发不超过 5 层，同一规则同一事件只执行一次 | 2 | SPEC-08-scale-workbench |
| FR-CF1 | 自定义字段五种类型，键全局唯一 | 2 | SPEC-08-scale-workbench |
| FR-CF2 | 任务弹窗出现字段控件，值写入 `task.fields[键]` 并回填 | 3 | SPEC-08-scale-workbench |
| FR-WF1 | 流转规则：必填字段 / 最大在制数 / 禁止来源列 | 2 | SPEC-08-scale-workbench |
| FR-WF2 | 校验不通过拒绝写入，任务留原列并提示缺失项 | 3 | SPEC-08-scale-workbench |
| FR-WL1 | 计时与工时记录，每秒刷新已用时长 | 2 | SPEC-08-scale-workbench |
| FR-WL2 | 周报按自然周汇总工时与创建 / 完成 / 逾期数 | 2 | SPEC-08-scale-workbench |
| FR-NT1 | `@某人` 生成通知，未读徽标加一 | 3 | SPEC-08-scale-workbench |
| FR-NT2 | 截止当日或逾期生成提醒，同一任务同一天只提醒一次 | 2 | SPEC-08-scale-workbench |
| FR-HC1 | 项目体检检出九类问题 | 3 | SPEC-08-scale-workbench |
| FR-HC2 | 一键修复只修孤儿 / 悬空依赖 / 依赖环三类并复检 | 1 | SPEC-08-scale-workbench |
| FR-UD1 | `Ctrl+Z` / `Ctrl+Shift+Z` 快照式撤销重做 | 3 | SPEC-08-scale-workbench |
| FR-UD2 | 关键操作写审计记录（时间 / 操作人 / 类型 / 详情） | 2 | SPEC-08-scale-workbench |
| FR-MD1 | 评论 Markdown 安全渲染，代码不执行 | 2 | SPEC-08-scale-workbench |
| FR-MD2 | 列表摘要用去标记后的纯文本 | 1 | SPEC-08-scale-workbench |
| FR-MG1 | v1 / v2 / v3 旧快照链式迁移到当前版本 | 3 | SPEC-08-scale-workbench |
| FR-HB1 | 扩展中心六个页签切换即渲染 | 3 | SPEC-08-scale-workbench |
| FR-GD1 | 甘特依赖改直角圆角折线，路径不含 NaN / Infinity 与贝塞尔 C 指令 | 7 | SPEC-18-gantt-timeline-polish |

### 3.10 文档识别与计划草稿（IM）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-IM1 | docx / xlsx / pptx 按 ZIP 容器内 XML 解析 | 5 | SPEC-09-doc-to-plan |
| FR-IM2 | Word 标题样式 / 大纲级别映射阶段与任务 | 6 | SPEC-09-doc-to-plan |
| FR-IM3 | `@姓名` / 「负责人：」识别负责人并从标题剥离 | 6 | SPEC-09-doc-to-plan |
| FR-IM4 | 四步向导：选择文件 → 识别核对 → 调整草稿 → 建立计划 | 5 | SPEC-09-doc-to-plan |
| FR-IM5 | 草稿逐格修改标题 / 负责人 / 工时 / 优先级 / 截止并即时计数 | 5 | SPEC-09-doc-to-plan |
| FR-IM6 | 草稿写入独立键，刷新后恢复草稿页 | 5 | SPEC-09-doc-to-plan |

### 3.11 任务列表与可访问性（LS / A11Y）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-LS1 | 任务列表视图渲染当前项目未归档任务 | 8 | SPEC-10-list-a11y |
| FR-LS2 | 表头排序，升序 / 降序可切换 | 5 | SPEC-10-list-a11y |
| FR-LS3 | 单元格就地编辑并落库，空标题拒绝并恢复 | 9 | SPEC-10-list-a11y |
| FR-LS4 | 列表与看板共用搜索 / 筛选条件 | 5 | SPEC-10-list-a11y |
| FR-LS5 | CSV 导出遵循当前筛选与排序 | 3 | SPEC-10-list-a11y |
| FR-A11Y1 | 四个弹窗有 `aria-labelledby` 或 `aria-label` | 4 | SPEC-10-list-a11y |
| FR-A11Y2 | 页签组同时只有一个 `aria-selected="true"`，支持方向键 | 5 | SPEC-10-list-a11y |

### 3.12 保存视图与筛选记忆（SV）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-SV1 | 命名保存视图写入 `state.savedViews` 并落盘 | 6 | SPEC-11-saved-views |
| FR-SV2 | 一键恢复视图 + 筛选 + 排序 | 5 | SPEC-11-saved-views |
| FR-SV3 | 筛选 400ms 内写入快照 `filters` 字段 | 6 | SPEC-11-saved-views |
| FR-SV4 | 删除视图确认后界面与快照同步消失 | 10 | SPEC-11-saved-views |
| FR-SV5 | IndexedDB / REST 下保存视图上传、拉取与删除同步，筛选不上行 | 6 | SPEC-11-saved-views |

### 3.13 自动排序、分页与盒子（SR / BX）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-SR1 | 任务列表与查询结果提供不少于 10 个排序元素，含已完成 / 逾期 / 序号 / 优先级 | 8 | SPEC-17-auto-sort-and-box-collapse |
| FR-BX1 | 同级盒子统一高度上限、内部滚动、标题吸顶，不改 canvas 尺寸 | 2 | SPEC-17-auto-sort-and-box-collapse |

### 3.14 运行与启动器（RUN）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-RUN1 | 应用窗口 `detached` + `unref`，单实例分支延时退出，窗口不闪退 | 5 | SPEC-14-launcher |

### 3.15 算法与工具增强（RC / EX / DF）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-RC1 | RRULE 子集解析、下一次日期与区间展开；不引入后台定时器 | 5 | SPEC-19-tools |
| FR-EX1 | 任务导出为 RFC 5545 日历文本，全天事件与重复规则正确写出 | 3 | SPEC-19-tools |
| FR-DF1 | 快照覆盖前给出新增 / 删除 / 修改的只读差异预览，不做自动合并 | 4 | SPEC-19-tools |

### 3.16 审批、XLSX 导出与打印（AP / AX）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-AP1 | 任务审批压成四状态状态机，驳回必须写理由，已通过不能直接驳回 | 2 | SPEC-33-approval-export |
| FR-AX1 | 零依赖生成 XLSX 工作簿（store 模式 zip + inlineStr），导出当前项目任务 | 1 | SPEC-33-approval-export |
| FR-AX2 | 打印出纸样式：隐藏侧栏与控件、放开滚动容器、卡片不跨页 | 1 | SPEC-33-approval-export |

### 3.17 仪表盘布局与风险登记（DL / RK）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-DL1 | 仪表盘卡片可调顺序与显隐，顺序在容器内生效、显隐全局，布局随快照持久化并可一键重置 | 2 | SPEC-34-dashboard-layout-risk |
| FR-RK1 | 从任务现状推导风险清单（逾期 / 无人认领 / 停滞 / WIP 超限 / 临近截止 / 孤儿），按严重度排序且可点开对应任务 | 2 | SPEC-34-dashboard-layout-risk |

### 3.18 外壳与数据源扩展（PW / WD / RS）

| FR | 需求摘要 | AC 数 | 来源规格 |
|---|---|---:|---|
| FR-PW1 | 可安装的 PWA 外壳：manifest 声明与 Service Worker 注册，网络优先、离线回缓存，不拦截本地接口 | 2 | SPEC-35-pwa-webdav-batch |
| FR-WD1 | WebDAV 数据源：经本机同源代理读写，只允许 http(s)，父目录缺失时先 MKCOL | 3 | SPEC-35-pwa-webdav-batch |
| FR-RS1 | 大任务量分批渲染：单列超过阈值只画首批，数据变更即回到首批 | 1 | SPEC-35-pwa-webdav-batch |

## 4. 非功能需求

| 类别 | 要求 |
|---|---|
| 性能 | 页面首屏可直接交互；数据源推送 400ms 防抖；E2E 138 条可在数分钟内跑完 |
| 安全 | 用户输入统一 `esc()`；口令 SHA-256 加盐且不落明文；仓库无密钥；查询默认只读并拦多语句 |
| 兼容性 | Chromium / Edge 现代版本；明暗主题在 1440 / 1100 / 960 宽度下无重叠遮挡 |
| 可靠性 | 损坏 JSON / 非数组账号库 / 旧快照均自愈或迁移，不阻塞启动 |
| 可维护性 | 纯逻辑下沉 `js/lib/`；16 份分级 AGENTS（含根文件共 17 份）；规格、矩阵、变更记录由 `check` 机器校验 |
| 可访问性 | 弹窗语义、页签选中态与键盘可达、焦点可见、`prefers-reduced-motion` 降级 |

## 5. 接口与数据契约

| 契约 | 说明 |
|---|---|
| `nexusboard.v1` | 主快照，当前 version 6，含 projects / columns / tasks / fields / rules / audit / customFields / worklogs / notifications / workflow / imports / savedViews / filters / meta |
| `nexusboard.accounts.v1` | 账号数组，含 username / salt / hash / algo / demo / createdAt / repairedAt? |
| `nexusboard.session.v1` | `{ user, at }`，只认账号库中存在的用户 |
| `nexusboard.datasource.v1` | 数据源类型与配置；凭据仅存在本机 |
| `nexusboard.importdraft.v1` | 文档识别草稿，刷新后可恢复 |
| `/__nexusboard/db/*` | 同源 POST 接口：连接测试、DDL 生成、查询、写操作闸门；服务端不采信客户端 SQL |

## 6. 验收方式

1. 每条 AC 必须能用「给定 / 当 / 则」判定，并落在 `docs/traceability.md` 的 FR → AC → TC → 代码锚点行中。
2. 自动证据：`npm run verify`（lint + 2278 条单测 + 22 项 WebDAV 链路 + 15 项 check）与 `npm run test:e2e`（138 条，报告写入 `docs/e2e-results.json`）。
3. 人工证据：`MANUAL` 条目按 `docs/review/02-manual-checklist.md` 当面核对并在矩阵记录日期。
4. 变更控制：新增或修改 FR 必须先在 SPEC 增 AC，再改矩阵，最后改代码，并生成 `docs/changes/CHG-*.md` 记录。

## 7. 需求追溯

完整映射见 `docs/traceability.md`：当前 35 份规格、478 条 AC，其中 273 条有 E2E 直接证明，205 条标 MANUAL（多数另有纯逻辑单测证明，3 条由真实 MySQL 脚本实证）。FR 编号与 AC 一一对应，废弃编号不复用。
