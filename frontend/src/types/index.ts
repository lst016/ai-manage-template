import React from 'react'

// 表格列配置
export interface TableColumn {
  title: string
  dataIndex: string
  dataType: 'input' | 'number' | 'date' | 'dateTime' | 'select' | 'textarea'
  width?: number
  render?: (value: any, record: any, index: number) => React.ReactNode
}

// 增强列配置（用于配置面板）
export interface ColumnConfig {
  field: string
  title: string
  type: 'text' | 'number' | 'date' | 'enum'
  width?: number
  sortable?: boolean
  resizable?: boolean
}

// 搜索栏列配置
export interface SearchColumn {
  field: string
  title: string
  type: 'text' | 'number' | 'date' | 'enum'
  operator?: 'LIKE' | '=' | '>' | '<' | '>=' | '<='
}

// 功能配置
export interface FeatureConfig {
  create?: boolean
  update?: boolean
  delete?: boolean
  export?: boolean
}

// 页面配置
export interface PageConfig {
  pageKey?: string
  tableName?: string
  pageName?: string
  tableColumns?: Array<{ field: string; title: string; dataType: string }>
  searchColumns?: string[]
  searchLayout?: 'inline' | 'horizontal' | 'grid'
  features?: {
    create?: boolean
    update?: boolean
    delete?: boolean
  }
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

// AI 提示词模板
export interface AiPromptTemplate {
  id: string
  name: string
  category: string
  description: string
  systemPrompt?: string
  userTemplates?: Record<string, string>
  examples?: Array<{
    input: string
    expectedOutput: string
  }>
}
