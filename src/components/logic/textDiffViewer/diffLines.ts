/**
 * 行级 diff：基于 diff 库，将「一对一」的删除+新增视为「同行修改」，其余为纯删除/纯新增
 * 并导出 changesToRows，供 diffJson 等复用。
 */
import { diffLines as diffLinesLib } from 'diff'

export type DiffRowType = 'equal' | 'deleted' | 'added' | 'modified'

export interface DiffRow {
  type: DiffRowType
  leftLine: string
  rightLine: string
}

/** diff 库返回的 change 项（value + added/removed） */
export type DiffChange = { value: string; added?: boolean; removed?: boolean }

/** 将 change.value 按行拆成单行数组（去掉末尾空行） */
function changeToLines(value: string): string[] {
  if (!value) return []
  const lines = value.split('\n')
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
  return lines
}

/**
 * 将 diff 库的 change 数组（diffLines / diffJson 等）转为 DiffRow[]，连续删除+新增 1:1 配对为 modified
 */
export function changesToRows(changes: DiffChange[]): DiffRow[] {
  const result: DiffRow[] = []
  const deletedBuf: string[] = []
  const addedBuf: string[] = []

  function flush() {
    const n = Math.min(deletedBuf.length, addedBuf.length)
    for (let i = 0; i < n; i++) {
      // 删除+新增 1:1 配对为 modified
      result.push({ type: 'modified', leftLine: deletedBuf[i]!, rightLine: addedBuf[i]! })
    }
    for (let i = n; i < deletedBuf.length; i++) {
      result.push({ type: 'deleted', leftLine: deletedBuf[i]!, rightLine: '' })
    }
    for (let i = n; i < addedBuf.length; i++) {
      result.push({ type: 'added', leftLine: '', rightLine: addedBuf[i]! })
    }
    deletedBuf.length = 0
    addedBuf.length = 0
  }

  for (const change of changes) {
    const lines = changeToLines(change.value)
    if (change.removed) {
      for (const line of lines) deletedBuf.push(line)
    } else if (change.added) {
      for (const line of lines) addedBuf.push(line)
    } else {
      flush()
      for (const line of lines) {
        result.push({ type: 'equal', leftLine: line, rightLine: line })
      }
    }
  }
  flush()
  return result
}

export function diffLines(original: string, changed: string): DiffRow[] {
  return changesToRows(diffLinesLib(original, changed))
}

export function getDiffStats(rows: DiffRow[]): { add: number; del: number; mod: number } {
  let add = 0
  let del = 0
  let mod = 0
  for (const row of rows) {
    if (row.type === 'added') add++
    else if (row.type === 'deleted') del++
    else if (row.type === 'modified') mod++
  }
  return { add, del, mod }
}
