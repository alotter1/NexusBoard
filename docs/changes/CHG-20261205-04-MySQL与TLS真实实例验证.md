# CHG-20261205-04 · MySQL 与 TLS 真实实例验证

> 变更编号：CHG-20261205-04 ｜ 通道：major ｜ 状态：已完成 ｜ 日期：2026-12-05 ｜ 关联规格：SPEC-16（AC-16-13～15）｜ 关联用例：R16 真实实例实证

<!--
用法：`npm run change -- "变更标题" [--channel=major|normal]` 会按本文件生成骨架。
四节标题不要改名、不要删节——`npm run check` 按标题校验，缺一节即失败。
trivial 通道不必生成文件，在 commit message 里写清「为什么」即可（见 docs/PROCESS.md 第二节）。
-->

## 一、为什么

评审缺口清单里长期写着「真实 MySQL 实例与 TLS 未验」。核对发现两点：本机装有 MySQL 8.0 服务（当时 Stopped，启动需管理员权限），驱动 `scripts/mysql.mjs` 文件头明确写「不做 TLS」——后者不是"没验"，而是根本不具备能力。用户要求「把 MySQL 和 TLS 也验证一下」，于是先补能力、再实证，不再让这一项挂在缺口里。

## 二、改什么

| 步骤 | 文件 | 对应 AC | 验证方式 |
|---|---|---|---|
| 1 | `scripts/mysql.mjs`：加 CLIENT_SSL、SSL Request 包、`tls.connect` 升级、`encrypted` 标记、ENOTLS 拒绝 | AC-16-13／14 | 真实实例 TLS 握手 + 单测拒绝路径 |
| 2 | `scripts/lib/db-api.mjs`：试连回报 `encrypted` | AC-16-13 | HTTP 集成单测 |
| 3 | `js/lib/db-wizard.js`：`sanitizeDbConfig` 透传 `tls`，连接标签带「· TLS」 | AC-16-13 | `lib-db.test.mjs` |
| 4 | `index.html` / `js/app.js` / `src/main.js`：连接表单加「启用 TLS」勾选，版本串 `20261203r` | AC-16-13 | E2E 全量 + 一致性闸门 |
| 5 | `scripts/verify-mysql.mjs`：可重复的真实实例双路径验证脚本；`package.json` 加 `verify:mysql` | AC-16-15 | 本机 MySQL 8.0.46 实跑 |
| 6 | SPEC-16 / SRS / 追溯矩阵 / 各级 AGENTS / D-54：同步范围、AC、计数与决策 | 全部 | `npm run check` 规格与追溯项 |

**不做什么**：不启用连接池、预处理语句、多结果集；不做双向证书认证与证书吊销检查；不启停用户的 MySQL80 服务、不碰其数据目录（验证实例用独立目录与 3307 端口，验证后已清理）。

**回滚方式**：去掉 `mysql.mjs` 的 TLS 分支与配置字段、还原 SPEC-16 的「不支持 TLS」限制项；明文路径独立可用，回滚不影响既有数据源。

## 三、怎么验证

```bash
# 前置：本机任一可达的 MySQL（脚本默认 127.0.0.1:3306）
npm run verify:mysql -- --port 3307
npm run verify
npm run test:e2e
```

## 四、结果

- 改动：`scripts/mysql.mjs`（TLS 能力位 / SSL Request / tls.connect 升级 / ENOTLS）、`scripts/lib/db-api.mjs`（回报加密状态）、`js/lib/db-wizard.js`（tls 配置透传与标签）、`index.html`（启用 TLS 勾选 + 版本串 `20261203r`）、`js/app.js`（读写勾选）、`src/main.js`（版本串）、`scripts/verify-mysql.mjs`（新脚本）、`package.json`（`verify:mysql`）、`src/tests/mysql-protocol.test.mjs`（2 条 TLS 单测）、`src/tests/lib-db.test.mjs`（TLS 字段断言）、SPEC-16 AC-16-13～15、追溯矩阵 R16、SRS / 开发计划 / 评审 / AGENTS 数字同步、D-54。
- 真实验证：本机隔离启动 MySQL **8.0.46**（端口 3307、独立数据目录、验证后已清理进程与 196MB 临时数据）。`node scripts/verify-mysql.mjs --port 3307` 输出两条 PASS——明文完成握手 / 建库 / 建表 / 中文列名 / LIMIT 分页；TLS 以 `TLS_AES_256_GCM_SHA384` 完成加密握手与同一套查询。另单独验证显式校验证书链（CA + 正确 servername）也通过；服务端未开 TLS 而客户端要求 TLS 时，单测确认以 ENOTLS 拒绝且 `authAttempts` 为 0（未发凭据）。
- 闸门：`npm run lint` 0 个问题（165 文件）；`npm run test:unit` **324/324**；`npm run test:e2e` **75/75**；`npm run check` **13 项全过**（19 份规格 / 372 条 AC、代码规模 24,913 行、报告晚于源码）。
- 未验证：真实云数据库（公网延迟、证书链、白名单）未测；界面未给 CA 证书上传入口，需校链的场景仍须从服务端配置传 `tlsOptions`；ICS 在真实日历客户端的导入回环仍未做。
