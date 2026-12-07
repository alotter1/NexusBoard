# AGENTS（src）.md — src/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/src/`（仅指本层，不含子目录）
> 适用文件：`main.js`（约 1006 行，模块入口）
> 配套：先读根目录 `AGENTS.md`；子目录各有独立 AGENTS 文件，冲突时用户当面指令 > 最近子目录文件 > 本文件 > 根文件硬性约束。

## 1. 职责范围
- `src/main.js` 是 ES Module 入口，由根目录 `index.html` 以 `<script type="module">` 加载，取代旧版直接加载 `js/app.js` 的方式。
- 本层只做两件事：① 装配 `src/core/` 的模块导出；② 在浏览器环境下动态导入 `../js/app.js` 启动界面。
- 本层不实现业务逻辑；业务模块在 `src/features/`，UI 组件在 `src/components/`，工具在 `src/utils/`。

## 2. 入口装配约定
- 保留对 core 模块的命名导入：`state` / `hydrate`（core/state.js）、`readSnapshot` / `STORAGE_KEY`（core/storage.js）、`createEventBus`（core/events.js）、`parseHash` / `normalizeHash`（core/router.js）、`validate` / `validateTask` / `validateField`（core/validator.js）。
- 对外导出保持 `eventBus` 与 `bootstrap()`，不得随意改名——`bootstrap()` 是启动钩子，`eventBus` 供事件通信。
- 加载界面控制器的语句必须带浏览器环境判断（如 `typeof document !== "undefined"`），保证 Node 侧 `import` 入口不会因缺少 DOM 而报错。
- 动态导入路径固定为 `../js/app.js`；界面控制器仍是唯一操作 DOM 的文件，本层不得直接操作 DOM。

## 3. 与子目录的关系
- `src/core/`：状态、存储、事件、路由、校验、常量；`main.js` 直接依赖其导出。
- `src/features/`、`src/components/`：精简后的业务/组件结构占位模块，未被入口直接加载，仅保留命名导出与最小示例。
- `src/data/`、`src/utils/`、`src/tests/`、`src/generated/`：数据、工具、测试与历史规模校准模块（现已停用）。
- 修改任一子目录的对外导出时，必须回到本层检查 `main.js` 的导入是否需要同步调整。

## 4. 验证方式
- `node --check src/main.js` 必须通过。
- Node 侧导入验证：`node --input-type=module -e "import('file:///D:/NexusBoard/src/main.js').then(m=>console.log(Object.keys(m)))"`，应输出 `bootstrap`、`eventBus`。
- 浏览器通过 `http://localhost:8017` 访问，确认看板界面正常渲染、控制台无报错。
- 修改入口后必须同时检查 `index.html` 的 script 引用与 `js/app.js` 的动态导入是否仍匹配。

## 速查清单（改代码前扫一眼）

- [ ] `main.js` 的导出是否仍是 `bootstrap` / `eventBus`
- [ ] 动态导入是否带 DOM 环境判断（Node 侧 import 不能炸）
- [ ] 改子目录导出是否回头改了 `main.js` 的导入
- [ ] `node --check src/main.js` 是否通过
