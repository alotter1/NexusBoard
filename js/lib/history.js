/**
 * history — 撤销 / 重做栈
 *
 * 采用「整份快照」而不是逐字段命令：数据量在几千任务以内，快照更简单可靠，
 * 也不会因为漏包某个写路径而出现「撤销后数据半新半旧」。栈不持久化，刷新即清空。
 */
export function createHistory(options = {}) {
  const limit = Math.max(1, Number(options.limit) || 50);
  let undoStack = [];
  let redoStack = [];

  return {
    /** 变更发生前调用：记录变更前的快照 */
    record(label, beforeJson) {
      if (typeof beforeJson !== "string" || !beforeJson) return;
      undoStack.push({ label: label || "修改", json: beforeJson });
      if (undoStack.length > limit) undoStack = undoStack.slice(undoStack.length - limit);
      redoStack = [];
    },

    /** 撤销：传入当前快照，返回要恢复的快照 */
    undo(currentJson) {
      const entry = undoStack.pop();
      if (!entry) return null;
      redoStack.push({ label: entry.label, json: currentJson });
      return entry;
    },

    /** 重做：传入当前快照，返回要恢复的快照 */
    redo(currentJson) {
      const entry = redoStack.pop();
      if (!entry) return null;
      undoStack.push({ label: entry.label, json: currentJson });
      return entry;
    },

    canUndo() { return undoStack.length > 0; },
    canRedo() { return redoStack.length > 0; },
    undoLabel() { return undoStack.length ? undoStack[undoStack.length - 1].label : ""; },
    redoLabel() { return redoStack.length ? redoStack[redoStack.length - 1].label : ""; },
    depth() { return { undo: undoStack.length, redo: redoStack.length }; },
    clear() { undoStack = []; redoStack = []; },
  };
}
