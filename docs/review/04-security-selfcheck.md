# 审查分册 04 · 代码库安全自查（第 7 章对照）

> 本文件是 `nexusboard-review.md` 的分册，负责「按扫描器口径自查这个仓库」。
> 依据：斯坦福 CS146S 第 7 章《AI 代码库的安全》授课课件（19 页）。
> 口径：只写能复跑的事实与已知边界，不写「应该安全」这类判断。

## 一、三类传统扫描：现状对照

| 类别 | 本项目落点 | 证据 | 判定 |
|---|---|---|---|
| SAST | `node scripts/lint.mjs` 九类规则 + `node scripts/check.mjs` 十三项 | `scripts/lib/rules.mjs` | 能跑，但过去不是「必跑」——没有 CI，靠人记得 |
| SCA | 零第三方依赖 | `package.json` 的 `dependencies` / `devDependencies` 均为空 | 结构性免疫：没有依赖就没有供应链面，代价是没有生态 |
| 密钥扫描 | `SECRET_PATTERNS` 六类（OpenAI / AWS / Google / JWT / 私钥块 / service_role） | `scripts/lib/rules.mjs` | 只覆盖工作区。仓库**无 `.git`**，没有提交历史可扫 |

三条对应的短板：SAST 缺闸门、密钥扫描缺历史、SCA 无需动作。

## 二、致命三要素计分

课件口径：占两项要小心，占三项必须拆掉一项。

| 场景 | 读不可信内容 | 能外发 | 持有权限 / 凭据 | 命中 |
|---|---|---|---|---|
| NexusBoard 本体运行 | 会（文档导入、粘贴文本、Markdown） | 否（零 CDN；`/__nexusboard/db/*` 同源限定，服务端 `listen` 绑 `127.0.0.1`） | 会（本地数据源配置） | **2 项** |
| 开发时使用编码代理 | 会（读仓库、读 issue、读依赖 README） | 会（shell / 网络） | 会（文件写权限） | **3 项** |

本体已在设计上砍掉了「网络」这一项，这是它能只占两项的全部原因。开发链路的三项要靠人收窄：不给代理生产凭据、高风险操作人批。

## 三、课件 D1–D4 的执行状态

| 条目 | 状态 | 说明 |
|---|---|---|
| D1 跑 gitleaks 扫历史 + 提交前 hook | **部分完成** | 仓库已推到 GitHub，`secrets` job 扫全量历史；本机 gitleaks 8.30.1 复扫 21 个提交 0 命中。pre-commit hook 未装：钩子只在装了它的人身上生效，`--no-verify` 一步就能绕开，把历史扫描交给 CI 更确定 |
| D2 把 SAST 接进 CI | **已做** | `.github/workflows/verify.yml`，先只阻断严重级别 |
| D3 挑三条告警交代理分诊 | 可做 | 见本文第五节，规则本身是确定性的，不依赖代理判断 |
| D4 数代理占几项三要素 | **已做** | 见第二节表格 |

## 四、本次新增的两道闸门

### 4.1 `esc-html`：innerHTML 插值转义闸门

`scripts/lib/rules.mjs` 的 `scanInnerHtml()`，接入 `lintText`，因此 `npm run lint` 与 CI 都会跑。

规则只回答一个能静态判定的事：**赋给 `innerHTML` / `outerHTML` 的模板里，某个 `${...}` 直接引用了用户可写的文本字段，而该插值内部没有调用 `esc()`**。

| 写法 | 判定 |
|---|---|
| `` el.innerHTML = `<b>${t.title}</b>` `` | 报错 |
| `` el.innerHTML = `<b>${esc(t.title)}</b>` `` | 放行 |
| `` el.innerHTML = `<i class="${cls}">` `` | 放行（类名不是文本） |
| `` const s = `${t.title}`; el.innerHTML = `${esc(s)}` `` | 放行（转义责任在插值处） |
| `` el.innerHTML = `${CONF_MAP[k].label}` `` | 放行（常量表，值由代码写死） |

**边界（必须知道，否则会误以为它证明了安全）**：

- 它不认识 `el.innerHTML = someVar` 这种直接赋值，中间变量可能是拼好的 HTML 也可能是用户文本。
- 它按「字段名 + 有无 `esc(`」判断，不做数据流追踪。整段插值里出现一处 `esc(` 就整体放行，可能漏掉同段里的另一处。
- 因此它是「拦住最典型的回归」，不是「证明全部已转义」。真正的兜底仍是 E2E 里的 XSS 用例与人工审查。

补规则时对存量做了逐条核对：`js/app.js` 180 处模板插值，误报清零后才接入，顺序是「先确认不误报，再开闸」——误报会让人整体忽略告警，比没有规则更糟。

### 4.2 CI 三道闸门

`.github/workflows/verify.yml`：

| job | 内容 | 为什么放 CI |
|---|---|---|
| `gate` | `lint` → `test:unit` → `check` | 确定性，同一提交谁跑都同样结果，适合做「不许合入」 |
| `secrets` | gitleaks 8.30.1（固定版本二进制 + sha256 校验），`fetch-depth: 0` 扫全量历史 | 密钥扫历史才有效，只扫工作区等于没扫。没用 gitleaks-action：它按 push 事件算 `首个提交^..HEAD` 的范围，而首次推送带着根提交（无父提交），`^` 解析失败后它以 exit 1 收场——日志里写着 no leaks found，流水线却判红 |
| `sast` | semgrep `p/javascript`，只 `--severity=ERROR --error`，范围限 `js` / `src` / `index.html` / `css` | 第一天就全量阻断会被人关掉。范围收窄是因为 `react-insecure-request` 会把任何 `http://` 判成高危，而工程脚本必须访问 `127.0.0.1` 起本地服务、读 CDP 调试端口——那不是代码问题，是规则不认识同机通信 |

E2E（`src/tests/e2e-run.mjs`）**不进 CI**：它需要本机 Edge 与 CDP，CI 上噪声大于收益，仍由提交前本地执行，`check` 继续用「报告时间晚于源码」这一条卡住它。

## 五、残余风险（未修，附理由）

| 风险 | 位置 | 为什么不修 |
|---|---|---|
| 演示账号口令硬编码 | `js/app.js` 的 `DEMO_PASSWORD` | 它是演示账号，必须在登录页能被照抄，属有意公开。真项目应改为首次启动随机生成并只打印到服务端控制台 |
| 数据源密码明文存 localStorage | `nexusboard.datasource.v1` | 本地单机工具，凭据不出本机；「记住密码」是用户显式勾选。接口除同源校验外无 token，`Host` / `Origin` 可被非浏览器客户端伪造，DNS rebinding 是残余面 |
| 无 pre-commit hook | 本机 `.git/hooks` | 钩子只对装了它的人生效，`--no-verify` 一步绕开；历史扫描由 CI 的 `secrets` job 兜底，比钩子更难绕过 |
| `esc-html` 的漏报面 | 见 4.1 边界 | 启发式规则的固有代价，换精确性就要上 AST 与数据流分析，超出零依赖前提 |
| WebDAV 代理是 SSRF 面 | `scripts/lib/dav-api.mjs` | 浏览器过不了别人的 CORS，只能让本机服务代跑；本机能访问的 http 地址，页面就能让它去访问。已限同源 + 只允许 http(s) + 密码不回显，但地址本身不做内网段拦截——用户的正当用法恰恰常常是内网 NAS（如 `192.168.x.x`），拦了就废掉一半场景。**边界已由 `npm run verify:dav` 回归**：跨站 Origin 403、`file:` 与内嵌账号被拒、响应体与服务端日志均不含密码 |
| Service Worker 扩大了持久化面 | `sw.js` | 离线缓存会把页面与脚本留在磁盘上，与「本地单机」的威胁模型一致，但确实比纯内存多一份拷贝。策略是网络优先、只缓存同源 GET，且不缓存 `/__nexusboard/*` |
| WebDAV 只验过「符合规范的一侧」 | `scripts/verify-dav.mjs` | 自建 DAV 服务端覆盖 RFC 4918 子集，证明不了坚果云的应用专用密码策略、Nextcloud 的路径前缀、群晖的 207 细节。没有真实账号，这条只能靠文档写清、等首次接真网盘时补验 |

## 六、复跑方式

```bash
node scripts/lint.mjs        # 含 esc-html，要求 0 个问题
npm run test:unit            # 含规则单测
npm run verify:dav           # WebDAV 代理 22 项（真 DAV 服务端 + 真 serve.mjs）
node scripts/check.mjs       # 15 项
```

CI 侧等价于 `gate` job；`secrets` / `sast` 两个 job 只在 GitHub 上跑。
