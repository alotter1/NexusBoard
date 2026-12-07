# AGENTS（src-tests）.md — src/tests/ 目录规则

> 适用目录：`D:/NexusBoard/src/tests/`
> 适用文件：`e2e-run.mjs`（真实端到端测试脚本）、`lib-query.test.mjs` / `lib-core.test.mjs` / `lib-features.test.mjs` / `lib-import.test.mjs` / `lib-views.test.mjs`（纯逻辑单测）、14 个 `*.test.js` 占位模块（`e2e.test.js`、`dragDrop.test.js`、`dashboard.test.js` 等）、`check-syntax.js`、`run-all.js`
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- **真实回归**：`e2e-run.mjs` 是唯一承担端到端断言的脚本。它自启 Node 静态服务与无头 Edge，通过 Chrome DevTools Protocol 操作真实 DOM，断言 DOM 状态与 `localStorage` 落库结果。
- **纯逻辑单测**：各 `lib-*.test.mjs` 用 Node 内置 `node --test` 直接 `import` `js/lib/` 下的模块，不启浏览器、不碰 DOM，毫秒级完成。凡是「输入 → 输出」的判定都优先在这里证明，E2E 只负责证明「界面接上了」。
- **历史遗留已清理**：`*.test.js`（12 个只导出 `xxx_example` / `xxx_map` 的空壳）、`check-syntax.js`、`run-all.js` 已全部删除。它们不参与任何闸门：那 12 个文件被 `test-unit.mjs` 明确排除，`run-all.js` 的 `runAll()` 固定返回 `{ passed: 1, failed: 0 }`——那是假结果。排查时不要再去找这些文件。
- 新增用例前先在 `docs/specs/` 里找到它证明的那条 AC，编号回填到 AC 表格与 `docs/traceability.md`；用例编号连续递增，不复用。
- 当前真实覆盖：**137** 个端到端用例（登录校验、旧账号库兼容与演示账号自愈、任务 CRUD、项目与列管理、编辑与拖拽完成联动、筛选、十视图、图表、主题持久化、归档恢复、损坏导入、XSS、快捷键、取消确认不回滚、控制台异常、IndexedDB 与 REST 数据源切换、查询表达式、甘特与关键路径、自动化规则、自定义字段、流转硬校验、工时与周报、@提及通知、项目体检、撤销重做、Markdown 安全渲染、审计、文档导入四步向导、任务列表与弹窗可访问性、保存视图与筛选记忆、保存视图的 REST / IndexedDB 往返与筛选隔离、侧栏按钮点击反馈、视觉入场动效的挂类与自清、仪表盘数字补间与图表揭开及减少动效降级、圆环重画与侧栏溢出、仪表盘下钻、MySQL 接入向导与写操作闸门、数据自动排序与结果翻页、同级盒子收起、甘特依赖分通道与时间线美化、交互层（按下缩放 / 卡片与项目键盘路径与焦点回填 / 提示条悬停暂停）），全部通过；另有 **2235** 条单测（工具链规则含 `esc-html` 转义闸门、一致性校验、重复任务、ICS 导出、快照差异、导入层、保存视图、下钻、SQL 与向导、排序与翻页、甘特依赖路由、MySQL 协议、HTTP 数据库接口，以及实体化的 `src/utils/` / `src/data/` / `src/features/` / `src/components/` 四层纯函数库；条数以 `npm run test:unit` 输出为准，不在文档里逐项登记）。

## 2. 端到端脚本约定
- 执行命令：`node src/tests/e2e-run.mjs`（项目根目录）；可用 `E2E_PORT` / `E2E_CDP` 环境变量避开端口冲突。
- 产物固定：`docs/e2e-results.json`（逐项结果与异常记录）、`docs/e2e/` 下 21 张截图。重跑会覆盖，勿手工编辑。
- 新增用例继续 `TC-E` 编号，写清「操作 → 断言」；断言应同时覆盖界面表现与持久化数据，避免只查 DOM。
- 依赖约束：只用 Node 内置模块与浏览器原生 API，不引入 Playwright、Jest 等第三方依赖；浏览器缺失时明确报错退出。
- 脚本必须自清理：结束关闭浏览器与静态服务，删除临时用户配置目录；截图前清空 Toast，避免遮挡。
- TC-E67／TC-E68／TC-E70 依赖 `startMockMysql()`（`src/tests/mock-mysql.mjs`）在随机端口起一个**真发握手包**的假服务端；`main()` 负责启动与 `finally` 关闭，端口经 `MOCK_DB_PORT` 传进页面。E2E 的静态服务把 `/__nexusboard/db/*` 挂到 `handleDbApi()`，与生产用的是同一份路由实现，不要为测试另写一套。TC-E70 需要一页放不下的结果集，用 `startMockMysql({ handleQuery })` 包一层 `defaultHandler`：只在 SQL 带 `nb_pager_test` 时返回 25 行，其余查询仍走默认分支，别为一条用例改掉公共 handler。
- TC-E71 会先用 UI 给 3 个任务挂上同一个前置，实测同出点依赖的 `data-lane-x` 两两不同、`path` 无 `C` 且含圆角 `Q`、SVG 层序正确、箭头 marker 取到主题色、表头日期间距 ≥40px、悬停 / 移出联动；选前置前先用 `stored()` 筛掉「已有前置或是别人前置」的任务，避开 TC-E34 建的边与循环校验，提交后记得 `taskModal.close()` 再点下一张卡。TC-E72 验证时间线表头 / 网格 / 状态点 / 图例与色条点击。两条各出一张截图（`17-gantt-deps.png` / `18-timeline.png`）。
- **时序敏感用例先重跑再判断**：TC-E63（动画收尾）与 TC-E65（悬停位移）都是 `sleep` + 状态采样，机器负载波动时可能偶发失败；同代码重跑通常全绿。不要为了消掉偶发红放宽旧断言，那会把真回归一起放过去（`docs/decisions.md` 台账 50）。
- **点击 canvas 必须走真实鼠标事件**：`Input.dispatchMouseEvent` 的 `mouseMoved` → `mousePressed` → `mouseReleased`（带 `buttons` / `clickCount`）。`element.click()` 不带 `clientX/clientY`，位图坐标换算会拿到 0。坐标按 `getBoundingClientRect()` 与 `canvas.width/height` 换算，别写死屏幕像素。
- 涉及文件上传的用例（TC-E47～TC-E51）在页面里用 `DataTransfer` 构造 `File` 并派发 `change`，走与用户完全相同的路径；**不要**为了省事直接调用内部函数，那样测不到「文件读取 → 解析」这一段。
- 上传夹具在测试脚本内用 `zlib` 现场拼 ZIP（`zipStore`），不把 `.docx` 二进制提交进仓库；每条用例开始前清草稿键并重载页面，避免上一轮的解析结果残留。
- 测试不得污染业务数据：使用独立浏览器配置与端口，不指向用户日常浏览器 profile；断言依赖的 DOM id 与 `index.html` 保持同步。

## 3. 占位模块约束
- 测试模块不得依赖网络或第三方框架；命名必须是 `lib-<主题>.test.mjs`（`scripts/lib/` 下为 `<模块>.test.mjs`）。`scripts/test-unit.mjs` 按这个约定扫描——叫 `.test.js` 的文件不会被收录，也就是**永远不会跑，且不会报错**。
- 新增用例必须能被 `scripts/test-unit.mjs` 或 `e2e-run.mjs` 收录；无法被收录的「测试」等于没写。
- 回归基线优先级：拖拽以 RePPIT `test.md` 的 TC-01~TC-20 为准，功能验收以 SRS 第 6 章为准，端到端以本目录 `e2e-run.mjs` 为准。

## 4. 验证方式
- `node --check src/tests/*.js` 与 `node --check src/tests/e2e-run.mjs` 必须通过。
- `npm run test:unit` 输出 `2235 通过 / 0 失败`；单测覆盖 `js/lib/` 纯逻辑（含新增的公式、报表、工作流图、路线图、容量、高级图表、格式扩展、搜索索引、甘特基线、番茄钟、模板、校验 12 个模块）、`scripts/mysql.mjs` 协议层、`scripts/lib/db-api.mjs` 的 HTTP 层，以及实体化的 `src/utils/` / `src/data/` / `src/features/` / `src/components/` 四层纯函数库，不替代 E2E。
- `npm run test:e2e`（等价 `node src/tests/e2e-run.mjs`）输出 `137/137 通过` 且退出码为 0；失败时先区分产品缺陷、断言错误与时序偶发，修复后重跑并同步报告文档。
- `npm run check` 会比对 `docs/e2e-results.json` 的 `ranAt` 与 `js/app.js`、`js/lib/`、`css/style.css`、`index.html` 的修改时间：源码比报告新即判失败，提示重跑。这是「改完必须重跑」从建议变成硬约束的地方。
- 代码总行数不以本文件为准，一律以 `npm run check` 第 2 项输出为准。
- **断言画布类元素时必须断言真实尺寸**（`getBoundingClientRect()` 的宽高），不能只断言「元素存在」——甘特 SVG 曾被全局样式压成 18×18 而用例仍然通过。
