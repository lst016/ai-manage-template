import request from '@/request'
import type { ResultBean } from '@/types/global'

// API Key 实体
export interface ApiKey {
  id?: number
  apiKey?: string
  name?: string
  tenantId?: number
  rateLimit?: number
  isEnabled?: boolean
  createdAt?: string
}

// 获取 API Key 列表
export async function getApiKeys(): Promise<ResultBean<ApiKey[]>> {
  return request.get('/api/apikey/list')
}

// 创建 API Key
export async function createApiKey(data: { name: string; rateLimit?: number }): Promise<ResultBean<ApiKey & { secret: string }>> {
  return request.post('/api/apikey/create', data)
}

// 更新 API Key
export async function updateApiKey(id: number, data: Partial<ApiKey>): Promise<ResultBean<void>> {
  return request.put(`/api/apikey/${id}`, data)
}

// 删除 API Key
export async function deleteApiKey(id: number): Promise<ResultBean<void>> {
  return request.delete(`/api/apikey/${id}`)
}

// 切换 API Key 启用/禁用状态
export async function toggleApiKey(id: number): Promise<ResultBean<void>> {
  return request.post(`/api/apikey/${id}/toggle`)
}
