# AGENTS（scripts）— `scripts/` 工具链与服务端规约

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 覆盖：`scripts/*.mjs`（15 个入口）与 `scripts/lib/*.mjs`（13 个文件 = 8 个库 `db-api` / `dav-api` / `net-time-server` / `rules` / `html-structure` / `agents-consistency` / `agents-manifest` / `css-colors` + 5 个单测）。下表按职责混排，文件名带 `lib/` 前缀的就是库或库的单测。
> 上级：根 `AGENTS.md`（总纲）。冲突时以根文件为准。
> 原则：**这里的代码只服务两条链路**——本地启动（给人用）与闸门校验（给代理用）。任何一段都不得成为「运行界面必需但没人测」的黑盒。

## 1. 职责边界

| 类别 | 文件 | 说明 |
|---|---|---|
| 本地服务 | `serve.mjs` | 静态服务 + 应用窗口启动器。**唯一**允许监听端口的脚本 |
| 同源代理 | `lib/db-api.mjs`、`lib/dav-api.mjs`、`lib/net-time-server.mjs` | 浏览器过不了 CORS / 开不了 TCP / 读不到响应头 `Date`，由本机代跑；只挂 `/__nexusboard/*`。时间接口只读、不落盘，取不到就返回 503 让页面回退本机时钟 |
| 协议客户端 | `mysql.mjs` | 零依赖 MySQL 协议（握手 v10、`mysql_native_password` / `caching_sha2_password`、单结果集） |
| 闸门 | `lint.mjs`、`check.mjs`、`test-unit.mjs` | 三道机器闸门，被 `npm run verify` 串起来 |
| 闸门规则库 | `lib/rules.mjs`、`lib/html-structure.mjs`、`lib/agents-consistency.mjs`、`lib/css-colors.mjs` | 纯函数，**必须可单测**，不得在规则里读环境变量或写文件 |
| 唯一清单 | `lib/agents-manifest.mjs` | 17 份 AGENTS 的路径清单与命名规则；`check` 与本目录外的汇总生成器都读它，**不许再写第二份** |
| 真机验证 | `verify-dav.mjs`、`verify-mysql.mjs` | 自带靶场跑真协议，不依赖外部账号 |
| 交付打包 | `build-exe.mjs` | Node SEA：把 `css` / `js` / `src` / `icons` / `index.html` / `serve.mjs` 压进单文件 exe，运行期自带 Node。**唯一**允许调 `npx` 的脚本，且只在构建期 |
| 制造与辅助 | `new-change.mjs`、`make-icons.mjs`、`bench-render.mjs`、`color-baseline.mjs`、`doctor.mjs`、`gen-deepen.mjs`、`gen-lib-ext.mjs` | 生成器与诊断；`gen-*` 是一次性溯源工具，**不再重跑**；`color-baseline.mjs` 只有带 `--update` 才写文件 |

## 2. 命令入口

| 命令 | 实际脚本 | 失败时非零退出 |
|---|---|---|
| `npm start` | `serve.mjs`（开浏览器） | 是 |
| `npm run serve` | `serve.mjs --no-open` | 是 |
| `npm run lint` | `lint.mjs` | 是（有任何问题即 1） |
| `npm run test:unit` | `test-unit.mjs`（转发 `node --test`） | 是 |
| `npm run check` | `check.mjs`（15 项） | 是 |
| `npm run verify:dav` | `verify-dav.mjs`（22 项） | 是 |
| `npm run verify:mysql` | `verify-mysql.mjs` | 是 |
| `npm run doctor` | `doctor.mjs` | 是 |
| `npm run build:exe` | `build-exe.mjs`（构建 + 起 exe 冒烟；`--no-smoke` 跳过冒烟） | 是 |
| `npm run change` | `new-change.mjs` | 是 |
| `npm run bench` | `bench-render.mjs`（需本机浏览器，不进闸门） | 是 |
| `npm run bench:colors` | `color-baseline.mjs`（只统计） | 是 |
| `npm run check:colors` | `color-baseline.mjs --update`（重写基线） | 是 |

## 3. 红线

1. **零第三方依赖**。只用 `node:` 内置模块。要加 `express` / `mysql2` / `sharp` / `jszip` 一律拒绝——这是项目总纲第 1 条，不是偏好。**唯一例外是 `build-exe.mjs` 构建期用 `npx` 拉 `postject`（约 1 MB，只用于把 SEA blob 注入 exe）**：它不进 `package.json` 的 `dependencies`、不进任何运行路径、不打进产物；运行期红线不变。见 `docs/decisions.md` D-81。
2. **`check.mjs` 只准变严，不准变松**。为了让自己改的代码过关而放宽判据，等于删掉那条约束；确需调整必须在 `docs/decisions.md` 记「原来错在哪、新判据为什么能描述正确状态」。
3. **判据必须是正向的**。「文件头出现『占位』二字」这种反向可绕过的判据是历史教训（D-73）：桩函数只要写「已清除占位」就能过关。新增判据一律问一句：**它能不能被「声称做到了」骗过去？**
4. **`serve.mjs` 的启动器契约不可改**：应用窗口必须 `detached` + `unref`（启动器退出不能带走窗口）；单实例分支只活 900ms；端口冲突要报可读错误而不是静默换端口。`check` 第 12 项用正则守这三条。
5. **代理不持久化、不落盘、不外发**。`db-api` / `dav-api` 只做「收到请求 → 转发 → 回结果」，不写日志文件、不缓存响应、不记录密码。密码只能进握手，不得出现在错误信息、响应体或控制台。
6. **`db-api` 不采信客户端 SQL**：DDL 必须由 `buildBootstrapStatements()` 服务端重新生成；`guardQuery()` 默认只读、拦多语句、`SELECT` 补 `LIMIT`。
7. **`dav-api` 只允许 `http(s)` 且同源挂载**：拒绝 `file:` / `ftp:`；不跟随跨主机重定向；请求体上限 4 MB、响应上限 8 MB，超限返 `413` / `ERESP` 而不是掐 socket（D-66）。
8. **`verify-*.mjs` 不得写持久化文件、不得开公网端口**。靶场目录必须放系统临时目录并在结束时清理；端口取 0 让内核分配。
9. **规则库必须是纯函数**：`lib/rules.mjs` / `lib/html-structure.mjs` / `lib/agents-consistency.mjs` / `lib/css-colors.mjs` 不得读写文件系统（读文件由调用方传入文本），否则无法单测、也无法解释「为什么这一条没过」。
10. **颜色基线只准降不准升**。`color-baseline.json` 记的是「历史遗留的字面量次数」，改样式时不许为了过闸门把数字调高；确实新增了字面量就该被拦下，改成 `var(--token)` 再跑 `npm run check:colors`。
11. **`test-unit.mjs` 只收录 `*.test.mjs`**。`src/tests/*.test.js` 与 `run-all.js` 一类的轻量壳已删除——它们的 `runAll()` 固定返回 `passed:1`，是假成功。

## 4. 改动这个目录时必须做

- [ ] 跑 `npm run verify`（lint → 单测 → verify:dav → check），四项全绿再提交
- [ ] 改了 `check.mjs` 判据：先在仓库里造一个「应该被拦下」的临时文件实测，确认真的红，再删掉它
- [ ] 改了 `serve.mjs`：手工双击 `NexusBoard.vbs` 与 `启动NexusBoard.cmd` 各一次，确认窗口能开、关窗后进程退出
- [ ] 改了 `lib/*.mjs`：补或改对应的 `lib/*.test.mjs`，单测总数变化要同步根 `AGENTS.md` 的分解
- [ ] 新增脚本：同步本文件第 1、2 节、根 `AGENTS.md` 第 1 节的目录职责，以及 `D:/NexusBoard-AGENTS-汇总.md`（派生物）
- [ ] 新增脚本若监听端口或写文件：在 `docs/review/04-security-selfcheck.md` 的残余风险表补一行

## 5. 已知缺口（不要假装没有）

- `.github/workflows/verify.yml` 写好了，但**没有远端仓库，CI 从未实跑**；本地只能验语法与步骤。
- `build-exe.mjs` 的产物是**未签名**的：Node 官方可执行文件的签名在注入 blob 后失效，Windows SmartScreen 首次运行会拦一次（选「更多信息 → 仍要运行」）。要消掉这一下必须买代码签名证书，超出课程项目范围。
- exe 体积约 84 MB 且**不支持增量更新**：每次 `npm run build:exe` 都是全量重打、重新生成指纹目录，旧版本留在 `%LOCALAPPDATA%\NexusBoard\` 下需要手工清。
- `build/` 与 `dist/` 已被 `lint` / `check` 的 `SKIP_DIRS` 排除：打过包与没打过包，闸门的文件数与代码行数必须一致，否则「有没有构建」会改变判定结果。
- `make-icons.mjs` 生成的 PNG 未做像素级比对，只保证尺寸与 CRC 正确。
- `gen-deepen.mjs` / `gen-lib-ext.mjs` 是历史生成器，保留用于溯源；重跑会覆盖对应模块，**没有幂等保护**。
- `verify-mysql.mjs` 只在无 TLS 的本地 MySQL 上跑过，`caching_sha2_password` 的完整握手路径由单测覆盖、未对真库验证。

## 速查清单（改代码前扫一眼）

- [ ] 是否只用 Node 内置模块（零依赖；`build-exe.mjs` 的 `npx postject` 是唯一构建期例外）
- [ ] 输出是否压成几行、失败是否非零退出
- [ ] 是否只读（写文件必须是显式 `--update` 之类）
- [ ] 新脚本是否进了 `package.json` 与本文件表格
- [ ] 密码 / token 是否不进日志、不进报错文案
