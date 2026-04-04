declare namespace Table {
  interface Column<T = unknown> {
    title: string
    dataIndex?: string
    field?: string
    isKey?: boolean
    dataType?: string | 'chinese' | 'number' | 'dateTime' | 'dict' | 'timeRange' | 'date' | 'text' 
    width?: number | string
    render?: (value: unknown, record: T, index: number) => import('react').ReactNode
    attrs?: Record<string, unknown>
    hide?: boolean
    copyable?: boolean
    /** 内容溢出时是否用 Tooltip 悬浮显示完整内容，默认 false */
    showTooltip?: boolean
    [x: string]: unknown
  }

  interface Pagination {
    current?: number
    currentPage?: number
    total: number
    pageSize: number
    pageSizes?: number[]
    sortConditions?: unknown[]
  }
}
