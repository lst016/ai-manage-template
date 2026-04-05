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
  type: 'input' | 'select' | 'date' | 'dateRange' | 'number' | 'password' | 'image' | 'enum'
  visible: boolean
  position: ('search' | 'table' | 'form')[]
  order?: number          // 排序顺序
  width?: number           // 列宽
  fixed?: 'left' | 'right' | false  // 固定列
  // 枚举配置
  options?: { label: string; value: any; color?: string }[]  // select/enum 专用
  // 高级选项
  sortable?: boolean      // 是否可排序
  filterable?: boolean    // 是否可筛选
  ellipsis?: boolean      // 文字省略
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

// 表关联 DTO
export interface TableRelationDTO {
  id?: number
  datasourceId?: number
  tableName: string
  relationType: string
  foreignTable: string
  foreignKey: string
  primaryKey: string
  relationName: string
}

// 表列表+关联信息响应
export interface TablesWithRelationsResponse {
  tables: TableDTO[]
  relations: TableRelationDTO[]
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

// 删除数据源
export async function deleteDataSource(
  id: number
): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/datasource/${id}`, {
    method: 'DELETE'
  })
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

// 获取所有页面配置（列表）
export async function getPages(): Promise<ApiResult<any[]>> {
  return request<any[]>(`${API_BASE}/pages`)
}

// ============ 配置版本历史 + 导入导出 API ============

// 配置历史项
export interface PageConfigHistoryDTO {
  version: number
  config: string
  updateTime: string
  updateBy?: string
}

// 导出格式
export interface PageConfigExportDTO {
  pageKey: string
  pageName: string
  datasourceKey?: string
  config: any
  exportTime?: string
  exportBy?: string
}

// 获取配置版本历史
export async function getPageHistory(pageKey: string): Promise<ApiResult<PageConfigHistoryDTO[]>> {
  return request<PageConfigHistoryDTO[]>(`${API_BASE}/page/${pageKey}/history`)
}

// 回滚到指定版本
export async function rollbackPage(pageKey: string, version: number): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/page/${pageKey}/rollback/${version}`, {
    method: 'POST'
  })
}

// 导出配置
export async function getPageExport(pageKey: string): Promise<ApiResult<PageConfigExportDTO>> {
  return request<PageConfigExportDTO>(`${API_BASE}/page/${pageKey}/export`)
}

// 导入配置
export async function importPage(data: PageConfigExportDTO): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/page/import`, {
    method: 'POST',
    body: JSON.stringify(data)
  })
}

// ============ V3.8 新增：page_config_version 表 API ============

// 版本历史记录（基于 page_config_version 表）
export interface PageConfigVersion {
  id: number
  pageKey: string
  version: number
  configSnapshot: string
  changeType: string
  createdBy: string
  createdAt: string
}

// 获取版本历史列表
export async function getVersions(pageKey: string): Promise<ApiResult<PageConfigVersion[]>> {
  return request<PageConfigVersion[]>(`${API_BASE}/versions/${pageKey}`)
}

// 获取指定版本详情
export async function getVersionDetail(pageKey: string, version: number): Promise<ApiResult<PageConfigVersion>> {
  return request<PageConfigVersion>(`${API_BASE}/versions/${pageKey}/${version}`)
}

// 回滚到指定版本（基于 page_config_version 表）
export async function rollbackVersion(pageKey: string, version: number): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/versions/${pageKey}/${version}/rollback`, {
    method: 'POST'
  })
}

// AI 配置推荐 DTO
export interface ConfigRecommendDTO {
  pageKey: string
  acceptRate: number
  modifyRate: number
  rejectRate: number
  totalFeedback: number
  topRatedConfigs: TopRatedConfig[]
}

export interface TopRatedConfig {
  version: number
  rating: number
  configSnapshot: string
  feedbackType: string
}

// 获取 AI 配置推荐
export async function getConfigRecommend(pageKey: string): Promise<ApiResult<ConfigRecommendDTO>> {
  return request<ConfigRecommendDTO>(`${API_BASE}/recommend/${pageKey}`)
}

// ============ 表关联 API ============

// 获取指定表的关联关系
export async function getTableRelations(
  dsId: number,
  tableName: string
): Promise<ApiResult<TableRelationDTO[]>> {
  return request<TableRelationDTO[]>(`${API_BASE}/relations/${dsId}/${tableName}`)
}

// 获取数据源下所有表的关联关系
export async function getAllTableRelations(
  dsId: number
): Promise<ApiResult<TableRelationDTO[]>> {
  return request<TableRelationDTO[]>(`${API_BASE}/relations/${dsId}`)
}

// 创建表关联
export async function createRelation(
  dto: TableRelationDTO
): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/relation`, {
    method: 'POST',
    body: JSON.stringify(dto)
  })
}

// 更新表关联
export async function updateRelation(
  id: number,
  dto: TableRelationDTO
): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/relation/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dto)
  })
}

// 删除表关联
export async function deleteRelation(
  id: number
): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/relation/${id}`, {
    method: 'DELETE'
  })
}

// 获取表列表（包含关联信息）
export async function getTablesWithRelations(
  dsId: number
): Promise<ApiResult<TablesWithRelationsResponse>> {
  return request<TablesWithRelationsResponse>(`${API_BASE}/tables/${dsId}/withRelations`)
}
