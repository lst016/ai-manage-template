import request from '@/request'

// 获取所有表名
export const getAllTables = () =>
  request.get<any, any>('/dynamic/tables')

// 获取表配置
export const getTableConfig = (tableName: string) =>
  request.get<any, any>(`/dynamic/config/${tableName}`)

// 获取表关联关系
export const getTableRelations = (tableName: string) =>
  request.get<any, any>(`/dynamic/relations/${tableName}`)

// 动态查询数据
export const queryData = (params: QueryRequest) =>
  request.post<any, any>('/dynamic/query', params)

// 自然语言查询
export const naturalQuery = (params: { message: string; tableName: string }) =>
  request.post<any, any>('/dynamic/natural-query', params)

// AI 数据分析
export const analyzeData = (params: { data: string; question: string }) =>
  request.post<any, any>('/dynamic/analyze', params)

// JOIN 查询
export const queryWithJoin = (data: {
  mainTable: string
  joins: { type: string; table: string; on: string }[]
  conditions: SearchCondition[]
  orders: OrderCondition[]
  page?: number
  pageSize?: number
}) => request.post<any, any>('/dynamic/query/join', data)

// 查询请求类型
export interface QueryRequest {
  tableName: string
  conditions: SearchCondition[]
  orders: OrderCondition[]
}

// 搜索条件
export interface SearchCondition {
  field: string
  operator: 'like' | 'eq' | 'gt' | 'lt' | 'between'
  value: any
}

// 排序条件
export interface OrderCondition {
  field: string
  sort: 'ASC' | 'DESC'
}
