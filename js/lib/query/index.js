/**
 * query — 查询 DSL 的统一入口
 *
 * 一条查询串的旅程：lexer 切词 → parser 建 AST → evaluator 求值。
 * 界面只依赖 compileQuery / formatQueryError，不需要知道内部结构。
 */
export { QueryError } from "./lexer.js";
export { parseQuery, stringify, BUILTIN_FIELDS } from "./parser.js";
export {
  compileQuery,
  formatQueryError,
  testCondition,
  readField,
  resolveDateWord,
  taskStatus,
  looksLikeQuery,
} from "./evaluator.js";
