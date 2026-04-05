// CRUD API 调用模块
// 与后端 CrudController 对应

const API_BASE = '/api/crud'

// 通用响应类型
interface ApiResult<T> {
  code: number
  message: string
  data: T
}

// 查询条件
export interface Condition {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'in' | 'between'
  value: any
}

// 分页结果
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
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

// ============ CRUD API ============

// 查询数据
export async function queryData(params: {
  tableName: string
  conditions?: Condition[]
  page?: number
  pageSize?: number
}): Promise<ApiResult<PageResult<Record<string, any>>>> {
  return request<PageResult<Record<string, any>>>(`${API_BASE}/query`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

// 新增数据
export async function createData(params: {
  table: string
  data: Record<string, any>
}): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/create`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

// 更新数据
export async function updateData(params: {
  table: string
  id: number
  data: Record<string, any>
}): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/update`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

// 删除数据
export async function deleteData(params: {
  table: string
  id: number
}): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/delete`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

// 批量删除
export async function batchDeleteData(params: {
  table: string
  ids: number[]
}): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/batch-delete`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

// 软删除
export async function softDeleteData(params: {
  table: string
  id: number
  softDeleteField?: string
}): Promise<ApiResult<number>> {
  return request<number>(`${API_BASE}/soft-delete`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}

// 乐观锁更新
export async function updateWithVersion(params: {
  table: string
  id: number
  data: Record<string, any>
  version: number
}): Promise<ApiResult<boolean>> {
  return request<boolean>(`${API_BASE}/update-with-version`, {
    method: 'POST',
    body: JSON.stringify(params)
  })
}
