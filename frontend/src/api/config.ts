// API 配置文件
// 与后端 ConfigController 对应

const API_BASE = '/api/config'

// 通用响应类型
interface ApiResult<T> {
  code: number
  message: string
  data: T
}

// 数据源 DTO
export interface DataSourceDTO {
  id?: number
  dsKey?: string
  dsName: string
  dsType: string
  host: string
  port: number
  databaseName: string
  username: string
  password?: string
  connectionInfo?: string
}

// 表 DTO
export interface TableDTO {
  tableName: string
  tableComment: string
  engine?: string
  dataLength?: number
  createTime?: string
}

// 列 DTO
export interface ColumnDTO {
  columnName: string
  columnType: string
  columnComment: string
  isNullable?: string
  columnKey?: string
  extra?: string
}

// 列配置类型
export interface ColumnConfig {
  field: string
  title: string
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password' | 'textarea'
  visible: boolean
  position: ('search' | 'table' | 'form')[]
  options?: { label: string; value: any }[]
}

// 页面配置 DTO
export interface PageConfigDTO {
  id?: number
  pageKey: string
  pageName: string
  datasourceId: number
  config: {
    tableName: string
    searchColumns: ColumnConfig[]
    tableColumns: ColumnConfig[]
    formColumns: ColumnConfig[]
    features: {
      create: boolean
      update: boolean
      delete: boolean
    }
    searchLayout: 'inline' | 'horizontal' | 'grid'
  }
}

// 通用 fetch 封装
async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  })
  return response.json()
}

// ============ 数据源 API ============

// 获取所有数据源
export async function getDataSources(): Promise<ApiResult<DataSourceDTO[]>> {
  return request<DataSourceDTO[]>(`${API_BASE}/datasources`)
}

// 创建数据源
export async function createDataSource(
  dto: DataSourceDTO
): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/datasource`, {
    method: 'POST',
    body: JSON.stringify(dto)
  })
}

// 获取单个数据源
export async function getDataSource(
  id: number
): Promise<ApiResult<DataSourceDTO>> {
  return request<DataSourceDTO>(`${API_BASE}/datasource/${id}`)
}

// 测试数据源连接
export async function testDataSourceConnection(
  dto: DataSourceDTO
): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/datasource/test`, {
    method: 'POST',
    body: JSON.stringify(dto)
  })
}

// ============ 表和列 API ============

// 获取表列表
export async function getTables(dsId: number): Promise<ApiResult<TableDTO[]>> {
  return request<TableDTO[]>(`${API_BASE}/tables/${dsId}`)
}

// 获取列信息
export async function getColumns(
  dsId: number,
  tableName: string
): Promise<ApiResult<ColumnDTO[]>> {
  return request<ColumnDTO[]>(`${API_BASE}/columns/${dsId}/${tableName}`)
}

// ============ 页面配置 API ============

// 创建页面配置
export async function createPage(
  dto: PageConfigDTO
): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/page`, {
    method: 'POST',
    body: JSON.stringify(dto)
  })
}

// 获取页面配置
export async function getPage(
  pageKey: string
): Promise<ApiResult<PageConfigDTO>> {
  return request<PageConfigDTO>(`${API_BASE}/page/${pageKey}`)
}
