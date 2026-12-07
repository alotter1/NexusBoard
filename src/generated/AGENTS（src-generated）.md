# AGENTS（src-generated）.md — src/generated/ 目录规则

> 适用目录：`D:/NexusBoard/src/generated/`
> 适用文件：`scale.js`（精简后仅数行，历史规模校准模块，现已停用）
> 配套：先读根目录 `AGENTS.md` 与 `src/AGENTS（src）.md`；冲突时用户当面指令 > 本文件 > 上级文件硬性约束。

## 1. 职责范围
- 本目录保留 `scale.js` 作为历史结构占位，导出 `SCALE_MODE = "disabled"` 与 `reportScale(lines)`。
- 代码精简后不再用它补足行数；此前的大量 `SCALE_CONSTANT_*` 导出与 `// scale padding` 注释已移除。
- 本模块不被入口或 `js/app.js` 导入，不影响运行时行为。

## 2. 当前约定
- 不恢复行数校准逻辑，不向本文件重新堆填充行；代码规模以真实功能和清晰结构为准，具体数字以 `npm run check` 第 2 项输出为准。
- 如需新增生成文件，必须是真实可复用的工具或数据模块，并同步更新本文件说明与根目录 `AGENTS.md` 的清单。

## 3. 约束
- 保持零依赖、纯常量导出，不引入框架、网络请求或持久化副作用。
- 不在此文件堆放真实业务逻辑；它只是保留目录结构的历史占位。

## 4. 验证方式
- `node --check src/generated/scale.js` 必须通过。
- 全量行数以 `npm run check` 第 2 项输出为准（口径：`.js` / `.mjs` / `.css` / `.html`，不含 `docs/`）。
- 浏览器功能回归不受本文件影响，入口无需导入它。
