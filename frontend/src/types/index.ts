// 表格列配置
export interface TableColumn {
  title: string
  dataIndex: string
  dataType: 'input' | 'number' | 'date' | 'dateTime' | 'select' | 'textarea'
  width?: number
  render?: (value: any, record: any, index: number) => React.ReactNode
}

// 表单配置
export namespace Form {
  export interface BaseFormItemConfig {
    title: string
    field: string
    type: 'input' | 'number' | 'date' | 'dateTime' | 'dateRange' | 'select' | 'textarea'
    attrs?: {
      placeholder?: string
      options?: Array<{ label: string; value: any }>
      [key: string]: any
    }
    rules?: Array<{
      required?: boolean
      message?: string
      [key: string]: any
    }>
  }
}
