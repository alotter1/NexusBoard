# AGENTS（js-lib-import）.md — js/lib/import/ 目录规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 适用目录：`D:/NexusBoard/js/lib/import/`
> 适用文件：`zip.js`、`detect.js`、`docx.js`、`xlsx.js`、`pptx.js`、`onenote.js`、`draft.js`、`index.js`
> 配套：先读根目录 `AGENTS.md` 与 `js/lib/AGENTS（js-lib）.md`；冲突时用户当面指令 > 本文件 > 上级文件。

## 1. 职责范围
- 本目录负责「把一份办公文档变成计划草稿」的全部纯逻辑：解压、类型识别、各类格式的结构提取、元数据启发式、多文件合并。
- **不碰 DOM、不读 `state`、不写 `localStorage`**。所有函数要么是纯函数，要么只依赖入参的 `Uint8Array`。
- 界面流程（四步向导）在 `js/app.js`；本目录只回答「这个文件是什么、里面有什么、能拆出哪些任务」。

## 2. 分层与依赖方向
```
zip.js ──┬─> detect.js
         ├─> docx.js ──> (xlsx/pptx 复用 decodeXml)
         ├─> xlsx.js
         └─> pptx.js
onenote.js（独立，不依赖 zip）
draft.js（独立，只吃归一化文档模型）
index.js（唯一出口：parseDocument / mergeDrafts / docSummary）
```
- 单向依赖，禁止反向 import；`draft.js` 不得 import 任何解析器，保证可以被单独测。
- 新增格式时：先加解析器，再在 `detect.js` 补识别，最后在 `index.js` 的 `parseDocument` 里挂一行分发。**不要**在 `draft.js` 里加格式分支，它只认 `kind`。

## 3. 硬性约束
- 零依赖：不引 unzip 库、不引 `xlsx` / `mammoth` / `jszip`。解压只用浏览器内置 `DecompressionStream("deflate-raw")`，不可用时给可读错误，不引 polyfill。
- 不使用 `DOMParser`：Node 单测环境没有它，且这里只需要按顺序取文本。用正则 + 深度计数，保证同一份代码在浏览器与 `node --test` 下行为一致。
- 所有文本在进入 HTML 前必须由调用方 `esc()`；本目录输出的是**纯文本**，不得返回带标签的片段。
- 不抛裸异常给界面：`parseDocument` 必须把异常收敛成 `{ ok:false, reason }`，批量导入时一个坏文件不能中断整批。
- 不假装成功：`.one` 只能低置信度提取，必须带 `confidence: "low"` 与 `warning`；旧版二进制格式返回 `parseable: false` 并给「另存为」指引。
- 单个文件上限 20MB（`MAX_IMPORT_BYTES` 在 `app.js`），解析层不负责限流，但要能承受这个量级的输入而不递归爆栈。

## 4. 各文件要点
- `zip.js`：找 EOCD → 读中央目录 → 按本地头取数据；method 0 直取、8 走解压；ZIP64/加密/多卷直接 `ZipError`。不写压缩。
- `detect.js`：魔数优先（`PK` / OLE / OneNote 段签名 / `%PDF`），ZIP 再用内部条目二次确认，扩展名只兜底。`confidence` 指识别可靠度，不是内容质量。
- `docx.js`：先把 `<w:tbl>` 整段抠成占位符再按段落切分，否则表格里的 `<w:p>` 会被重复计入；`w:pStyle`/`w:outlineLvl` 判层级，`w:numPr` 判列表。
- `xlsx.js`：`t="s"` 是共享字符串索引，必须查表；稀疏单元格按 `r="A1"` 的列号补空串；日期序列只在 1954~2119 区间转 ISO。
- `pptx.js`：标题靠 `p:ph type="title|ctrTitle"`；没有占位符时首段当标题，并**从正文里摘掉**，否则标题会变成一条任务。
- `onenote.js`：UTF-16LE 两个对齐各扫一遍，可打印区间 + 噪声词表；换行必须断开，否则整篇会并成一行。
- `draft.js`：所有猜测集中在导出的 `guess*` 函数里，便于单测逐条钉住。段落变任务的门槛是「编号 / 动作动词 / TODO 标记」，普通叙述只留一行阶段说明，避免生成一堆看不懂的任务。
- `index.js`：`parseDocument` 是唯一入口；`mergeDrafts` 只做阶段重名加序号，不做跨文件任务去重（同一件事在两个文件里都保留，交给用户删）。

## 5. 验证方式
- `npm run test:unit` 必须全过；新增或修改导出函数时，在 `src/tests/lib-import.test.mjs` 补用例（当前该文件 23 条）。
- 夹具在测试内用 `zlib.deflateRawSync` 动态生成，**禁止**把 `.docx` / `.xlsx` 二进制提交进仓库。
- 改了识别或启发式后，除单测外还要跑 `npm run test:e2e`（TC-E47～TC-E51 覆盖上传→草稿→落库与失败提示）。
- 新增格式时，同时更新 `docs/specs/SPEC-09-doc-to-plan.md` 的 AC 与 `docs/traceability.md` 对应行，否则 `npm run check` 的规格/矩阵两项会失败。

## 6. 已知边界（不要试图「顺手修好」）
- OneNote 的层级与顺序拿不到，只做明文扫描；不要为了「更像识别成功」而伪造阶段结构。
- Word 嵌套表格按最外层处理；Excel 自定义日期格式按字符串解析。
- 不解析图片里的文字（无 OCR），不做版式/批注/修订还原。

## 速查清单（改代码前扫一眼）

- [ ] 新格式是否同时更新 `detect.js` 与 `KIND_META`
- [ ] 是否限制文件大小与条目数上限
- [ ] 解析失败是否降级返回，而不是把异常抛到界面
- [ ] 是否补了导入层单测
