import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 表格列完整信息的可序列化快照。
 * 通过 JSON 序列化落盘，包含所有非函数字段，便于后续排序、拖拽顺序等扩展。
 * 常见字段：key, title, dataIndex, width, align, fixed, ellipsis, sortOrder, defaultSortOrder, sorter, filters 等。
 */
export type StoredTableColumn = Record<string, unknown>

/**
 * 搜索表单项完整信息的可序列化快照。
 * 通过 JSON 序列化落盘，包含所有非函数字段。
 * 常见字段：field, title, type, attrs, defaultValue 等。
 */
export type StoredSearchColumn = Record<string, unknown>

/** 每个 requestPath 下的表格列与搜索项：显隐 key 列表 + 完整可见项快照 + 展示顺序（用于 SettingIcon 内拖拽排序） */
export interface VisibilityEntry {
  tableKeys?: string[]
  searchKeys?: string[]
  tableColumns?: StoredTableColumn[]
  searchColumns?: StoredSearchColumn[]
  /** 搜索项 key 的展示顺序（SettingIcon 内拖拽后的顺序） */
  searchOrder?: string[]
  /** 表格列 key 的展示顺序（SettingIcon 内拖拽后的顺序） */
  tableOrder?: string[]
}

type ByRequestPath = Record<string, VisibilityEntry>

interface TableColumnState {
  byRequestPath: ByRequestPath
  setVisibleTableKeys: (requestPath: string, keys: string[], columnsSnapshot?: StoredTableColumn[]) => void
  setVisibleSearchKeys: (requestPath: string, keys: string[], columnsSnapshot?: StoredSearchColumn[]) => void
  setSearchOrder: (requestPath: string, orderedKeys: string[]) => void
  setTableOrder: (requestPath: string, orderedKeys: string[]) => void
}

/** 深拷贝并仅保留可 JSON 序列化的字段（去掉 function、undefined 等），用于保存列完整信息 */
function toSerializable<T extends Record<string, unknown>>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T
}

/** 将表格列转为可持久化的完整快照（含排序、宽度、fixed 等所有可序列化字段） */
export function toStoredTableColumn(col: Record<string, unknown>): StoredTableColumn {
  return toSerializable(col)
}

/** 将搜索项转为可持久化的完整快照 */
export function toStoredSearchColumn(col: Record<string, unknown>): StoredSearchColumn {
  return toSerializable(col)
}

export const useTableColumnStore = create<TableColumnState>()(
  persist(
    (set) => ({
      byRequestPath: {},
      setVisibleTableKeys: (requestPath: string, keys: string[], columnsSnapshot?: StoredTableColumn[]) => {
        set((state) => {
          const prev = state.byRequestPath[requestPath] ?? {}
          return {
            byRequestPath: {
              ...state.byRequestPath,
              [requestPath]: { ...prev, tableKeys: keys, tableColumns: columnsSnapshot ?? prev.tableColumns }
            }
          }
        })
      },
      setVisibleSearchKeys: (requestPath: string, keys: string[], columnsSnapshot?: StoredSearchColumn[]) => {
        set((state) => {
          const prev = state.byRequestPath[requestPath] ?? {}
          return {
            byRequestPath: {
              ...state.byRequestPath,
              [requestPath]: { ...prev, searchKeys: keys, searchColumns: columnsSnapshot ?? prev.searchColumns }
            }
          }
        })
      },
      setSearchOrder: (requestPath: string, orderedKeys: string[]) => {
        set((state) => {
          const prev = state.byRequestPath[requestPath] ?? {}
          return {
            byRequestPath: {
              ...state.byRequestPath,
              [requestPath]: { ...prev, searchOrder: orderedKeys }
            }
          }
        })
      },
      setTableOrder: (requestPath: string, orderedKeys: string[]) => {
        set((state) => {
          const prev = state.byRequestPath[requestPath] ?? {}
          return {
            byRequestPath: {
              ...state.byRequestPath,
              [requestPath]: { ...prev, tableOrder: orderedKeys }
            }
          }
        })
      }
    }),
    { name: 'table-column-visibility' }
  )
)

/** undefined = 未设置（显示全部），[] = 全部隐藏，string[] = 仅显示这些 */
export function useVisibleTableKeys(requestPath: string): string[] | undefined {
  return useTableColumnStore((s) => s.byRequestPath[requestPath]?.tableKeys)
}

/** undefined = 未设置（显示全部），[] = 全部隐藏，string[] = 仅显示这些 */
export function useVisibleSearchKeys(requestPath: string): string[] | undefined {
  return useTableColumnStore((s) => s.byRequestPath[requestPath]?.searchKeys)
}
