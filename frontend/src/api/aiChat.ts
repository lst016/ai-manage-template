import request from '@/request'

/**
 * 动态表格 API
 */

// 获取所有表
export const getAllTables = () => request.get('/dynamic/tables')

/**
 * AI 生成页面配置
 */
export interface GenerateConfigRequest {
  description: string
  datasourceKey?: string
}

export interface GeneratedConfigResponse {
  pageKey: string
  pageName: string
  datasourceKey: string
  tableName: string
  tableColumns: Array<{
    field: string
    title: string
    type: string
    width?: number
    align?: string
    sortable?: boolean
    resizable?: boolean
    required?: boolean
    maxLength?: number
    enums?: Array<{ label: string; value: any; color: string }>
  }>
  searchColumns: Array<{
    field: string
    title: string
    type: string
    operator: string
  }>
  features: {
    create: boolean
    update: boolean
    delete: boolean
    export: boolean
  }
}

export const generateConfig = (data: GenerateConfigRequest) =>
  request.post<GeneratedConfigResponse>('/ai/generate', data)

// 获取表配置
export const getTableConfig = (tableName: string) => 
    request.get(`/dynamic/config/${tableName}`)

// 动态查询数据
export interface SearchCondition {
    field: string
    operator: string
    value: any
}

export interface OrderCondition {
    field: string
    direction: 'asc' | 'desc'
}

export interface QueryRequest {
    tableName: string
    conditions?: SearchCondition[]
    orders?: OrderCondition[]
    page?: number
    pageSize?: number
}

export const queryData = (data: QueryRequest) => 
    request.post('/dynamic/query', data)

/**
 * AI 聊天 API
 */

// 自然语言转查询
export interface NaturalQueryRequest {
    message: string
    tableName: string
    currentConditions?: Record<string, unknown>
    sessionId?: string
}

export interface NaturalQueryResponse {
    message: string
    type: 'text' | 'query_conditions' | 'analysis'
    conditions?: SearchCondition[]
    orders?: OrderCondition[]
    tableConfig?: {
        searchColumns: any[]
        tableColumns: any[]
    }
    data?: {
        dataList: any[]
        total: number
        current: number
        pageSize: number
    }
    analysis?: string
}

export const naturalQuery = (data: NaturalQueryRequest) => 
    request.post('/dynamic/natural-query', data)

// 分析数据
export const analyzeData = (data: {
    message: string
    tableName: string
    conditions?: SearchCondition[]
}) => request.post('/dynamic/analyze', data)

// 获取推荐问题
export const getSuggestions = (tableName: string) => 
    request.get(`/dynamic/suggestions/${tableName}`)

/**
 * 配置修改 API
 */
export interface ConfigModification {
  type: 'column_type' | 'add_column' | 'remove_column' | 'column_width' | 'feature'
  field?: string
  title?: string
  newValue?: any
  width?: number
  feature?: string
  enabled?: boolean
}

export interface ModifyConfigRequest {
  pageKey: string
  message: string
}

export interface ModifyConfigResponse {
  message: string
  modifications: ConfigModification[]
  newConfig: Record<string, any>
}

export const modifyConfig = (data: ModifyConfigRequest) =>
  request.post<ModifyConfigResponse>('/ai/modify', data)
