# AGENTS（src-tests）.md — src/tests/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/src/tests/`
> 适用文件：`e2e-run.mjs`（真实端到端脚本）、`mock-mysql.mjs`（E2E 用的假 MySQL 服务端，真发握手包）、128 个 `lib-*.test.mjs` 纯逻辑单测（按族命名：`lib-features-*` 35、`lib-components-*` 22、`lib-utils-*` 15、`lib-ext-*` 12、`lib-data-*` 10、`lib-deep-*` 4，其余 30 个一模块一文件，含 `lib-approval` / `lib-export-xlsx` / `lib-dashboard-layout` / `lib-risk-register` / `lib-core-runtime`）、`db-api.test.mjs` 与 `mysql-protocol.test.mjs`（协议层）。历史上的 14 个 `*.test.js` 占位模块、`check-syntax.js`、`run-all.js` 已全部删除，不要按旧清单去找。
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- **真实回归**：`e2e-run.mjs` 是唯一承担端到端断言的脚本。它自启 Node 静态服务与无头 Edge，通过 Chrome DevTools Protocol 操作真实 DOM，断言 DOM 状态与 `localStorage` 落库结果。
- **纯逻辑单测**：各 `lib-*.test.mjs` 用 Node 内置 `node --test` 直接 `import` `js/lib/` 下的模块，不启浏览器、不碰 DOM，毫秒级完成。凡是「输入 → 输出」的判定都优先在这里证明，E2E 只负责证明「界面接上了」。
- **历史遗留已清理**：14 个 `*.test.js` 占位模块（其中 12 个只导出 `xxx_example` / `xxx_map` 空壳）、`check-syntax.js`、`run-all.js` 已全部删除。它们不参与任何闸门：那批 `.test.js` 被 `test-unit.mjs` 明确排除，`run-all.js` 的 `runAll()` 固定返回 `{ passed: 1, failed: 0 }`——那是假结果。排查时不要再去找这些文件。
- 新增用例前先在 `docs/specs/` 里找到它证明的那条 AC，编号回填到 AC 表格与 `docs/traceability.md`；用例编号连续递增，不复用。
- 当前真实覆盖：**138** 个端到端用例，全部通过，按主题分五段：
  - **基础交互与视图（TC-E01～TC-E62）**：登录校验、旧账号库兼容与演示账号自愈、任务 CRUD、项目与列管理、编辑与拖拽完成联动、筛选、十视图、图表、主题持久化、归档恢复、损坏导入、XSS、快捷键、取消确认不回滚、控制台异常、IndexedDB 与 REST 数据源切换、文件上传四步向导、任务列表与弹窗可访问性。
  - **动效与仪表盘（TC-E63～TC-E66）**：视觉入场错峰与自清、数字补间与图表揭开、`prefers-reduced-motion` 降级、圆环重画与侧栏溢出、仪表盘下钻。
  - **数据接入与整理（TC-E67～TC-E75）**：MySQL 傻瓜式接入与写操作闸门、数据自动排序与结果翻页、同级盒子收起、甘特依赖分通道与时间线美化、重复规则 / ICS 导出 / 覆盖前差异预览。
  - **工具实验室（TC-E76～TC-E130）**：第 7 个页签与 10 个工具芯片、填入示例 / 清空 / 全部自检、关闭重开状态保持、XSS 转义、结果有效性、幂等与芯片合法性、键盘可达与只读结果区、CSS 第 19～22 节生效、跨页签往返。
  - **收尾八条（TC-E131～TC-E138）**：审批流（提交 / 驳回需理由 / 重提 / 通过）、XLSX 导出、仪表盘布局（隐藏 / 快照 / 重置）、PWA 注册、WebDAV 代理（协议 / 错误提示 / 「测试连接」probe 链路）、大任务量分批与风险卡、交互层（按下缩放 / 卡片与项目键盘路径与焦点回填 / 提示条悬停暂停）、登录层交互（密码可见性切换 / 演示账号一键填入并登录）。
- 另有 **2242** 条单测（`node --test`）：工具链规则含 `esc-html` 转义闸门、一致性校验、重复任务、ICS 导出、快照差异、导入层、保存视图、下钻、SQL 与向导、排序与翻页、甘特依赖路由、MySQL 协议、HTTP 数据库接口，以及实体化的 `src/utils/` / `src/data/` / `src/features/` / `src/components/` 四层纯函数库；条数以 `npm run test:unit` 输出为准，不在文档里逐项登记。

## 2. 端到端脚本约定
- 执行命令：`node src/tests/e2e-run.mjs`（项目根目录）；可用 `E2E_PORT` / `E2E_CDP` 环境变量避开端口冲突。
- 产物固定：`docs/e2e-results.json`（逐项结果与异常记录）、`docs/e2e/` 下 24 张截图。重跑会覆盖，勿手工编辑。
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
- `npm run test:unit` 输出 `2242 通过 / 0 失败`；单测覆盖 `js/lib/` 纯逻辑（含新增的公式、报表、工作流图、路线图、容量、高级图表、格式扩展、搜索索引、甘特基线、番茄钟、模板、校验 12 个模块）、`scripts/mysql.mjs` 协议层、`scripts/lib/db-api.mjs` 的 HTTP 层，以及实体化的 `src/utils/` / `src/data/` / `src/features/` / `src/components/` 四层纯函数库，不替代 E2E。
- `npm run test:e2e`（等价 `node src/tests/e2e-run.mjs`）输出 `138/138 通过` 且退出码为 0；失败时先区分产品缺陷、断言错误与时序偶发，修复后重跑并同步报告文档。
- `npm run check` 会比对 `docs/e2e-results.json` 的 `ranAt` 与 `js/app.js`、`js/lib/`、`css/style.css`、`index.html` 的修改时间：源码比报告新即判失败，提示重跑。这是「改完必须重跑」从建议变成硬约束的地方。
- 代码总行数不以本文件为准，一律以 `npm run check` 第 2 项输出为准。
- **断言画布类元素时必须断言真实尺寸**（`getBoundingClientRect()` 的宽高），不能只断言「元素存在」——甘特 SVG 曾被全局样式压成 18×18 而用例仍然通过。

## 速查清单（改代码前扫一眼）

- [ ] 新用例是否对应一条 AC，编号是否回填
- [ ] 用例编号是否递增、没有复用
- [ ] 改过 `app.js` / `css` 是否重跑了 E2E
- [ ] 是否没有「假通过」（固定返回 passed 之类）
- [ ] `docs/e2e-results.json` 是否由脚本重新生成
