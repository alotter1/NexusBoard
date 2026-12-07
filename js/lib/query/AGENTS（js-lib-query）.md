# AGENTS（js-lib-query）· `js/lib/query/` 规则

> 规约版本：v1.0 ｜ 更新日期：2026-12-08 ｜ 关联变更：CHG-20261208-02
> 变更历史：v1.0（2026-12-08）建立版本号，补「速查清单」，见 CHG-20261208-02

> 上级：`AGENTS.md` → `AGENTS（js）.md` → `AGENTS（js-lib）.md`。本文件只补充查询语言这一层的细节。

## 1. 三层职责

```
输入字符串
  → lexer.js   切成 token（带 position / length）
  → parser.js  递归下降建 AST（or → and → not → primary）
  → evaluator.js  把 AST 编译成 test(task) 谓词
```

三层严格单向：`lexer` 不认识 AST，`parser` 不认识任务，`evaluator` 不做词法/语法判断。任何一层想「顺手」做下一层的活，都会让错误定位失准。

## 2. 语法契约

| 元素 | 写法 | 说明 |
|---|---|---|
| 比较 | `field = value`、`!=`、`~`、`!~`、`>`、`>=`、`<`、`<=` | `~` / `!~` 为包含 / 不包含（不区分大小写） |
| 逻辑 | `AND`、`OR`、`NOT`，大小写不敏感 | `AND` 结合优先于 `OR`；`NOT` 只作用于紧随的一个条件 |
| 分组 | `( ... )` | 括号可任意嵌套，用于改变优先级 |
| 列表 | `field IN (a, b)` | 中英文逗号均可，值可加引号 |
| 日期词 | `today` `tomorrow` `yesterday` `thisweek` `nextweek` `overdue` | 右值位置才解析，字段名不受影响 |
| 自定义字段 | `field.<键>` | 键来自 `customfields.keyFromLabel` |
| 裸关键字 | 不含上述符号的文本 | **不进入本层**，由 `looksLikeQuery()` 判定后交回模糊搜索 |

## 3. 错误契约

- 一律抛 `QueryError`，必须带 `position`（1 基，指向首个出错字符）与 `length`。
- 面向用户的文案由 `formatQueryError()` 生成，格式固定为「第 N 个字符附近：<原因>」。E2E 的 TC-E35 断言的就是这句话里的位置数字。
- 未知字段必须列出可用字段名，不能只说「字段不存在」。
- 空输入、纯空白不算错误，返回 `mode: "all"`。

## 4. 求值口径

- `compileQuery(text, ctx)` 返回 `{ mode, test, error, ast }`，`mode` 取 `all | plain | dsl | error` 之一。界面层只看 `mode` 和 `error`，不自己解析。
- 日期比较统一转时间戳；**空日期不参与大小比较**，直接判 `false`。这条曾经让「逾期」筛选多命中一批无截止日的任务。
- 数字字段按数值比，不用字符串比较（`9 > 10` 在字符串下为真，是本模块最容易犯的错）。
- 求值过程不得修改 `task`；需要派生值时算在局部变量里。

## 5. 测试要求

- 用例在 `src/tests/lib-query.test.mjs`（16 条），覆盖：词法边界、优先级、括号、`IN`、日期词、未知字段报错、错误位置、`!=` 与 `!~`、空日期、数字比较。
- 修改任何 token 或运算符，必须同时检查 `lexer.js` 的 `OPERATORS` 顺序——多字符运算符必须排在单字符前面，否则 `!=` 会被拆成 `!` 和 `=`。
- 新增运算符时同步三处：`lexer.OPERATORS`、`parser` 的 primary 分支、`evaluator.testCondition`。

## 6. 不要做的事

- 不要在 `parser` 里做类型推断或取值——那是 `evaluator` 的职责。
- 不要为了「容错」把语法错误吞掉返回空结果：界面需要明确告诉用户「第几个字符错了」。
- 不要把查询语言扩展成 SQL：不支持 `JOIN`、子查询、聚合、排序子句。需要排序请在界面层做。
- 不要让 `~` 支持正则：用户输入的正则一旦回溯爆炸会卡死页面，只做子串包含。

## 速查清单（改代码前扫一眼）

- [ ] 解析失败是否走 `formatQueryError` 的统一文案
- [ ] 新运算符是否补了求值单测
- [ ] 是否拒绝超长 / 超深表达式
- [ ] 是否只做解析与求值，不碰 DOM 与存储
