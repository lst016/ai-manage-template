import request from '@/request'
import type { Tenant, Role, AuditLog } from '@/types/models'
import type { ResultBean } from '@/types/global'

// ===================== 租户 Tenant =====================
export async function listTenant(): Promise<ResultBean<Tenant[]>> {

  return request.get('/api/tenant/list')
}

export async function createTenant(data: Tenant): Promise<ResultBean<Tenant>> {
  return request.post('/api/tenant/create', data)
}

export async function updateTenant(data: Tenant): Promise<ResultBean<Tenant>> {
  return request.put('/api/tenant/update', data)
}

export async function deleteTenant(id: number): Promise<ResultBean<void>> {
  return request.delete(`/api/tenant/${id}`)
}

export async function updateTenantStatus(id: number, status: number): Promise<ResultBean<void>> {
  return request.put(`/api/tenant/${id}/status`, { status })
}

// ===================== 角色 Role =====================
export async function listRole(): Promise<ResultBean<Role[]>> {
  return request.get('/api/role/list')
}

export async function createRole(data: Role): Promise<ResultBean<Role>> {
  return request.post('/api/role/create', data)
}

export async function updateRole(data: Role): Promise<ResultBean<Role>> {
  return request.put('/api/role/update', data)
}

export async function deleteRole(id: number): Promise<ResultBean<void>> {
  return request.delete(`/api/role/${id}`)
}

export async function getRolePermissions(id: number): Promise<ResultBean<string[]>> {
  return request.get(`/api/role/${id}/permissions`)
}

export async function updateRolePermissions(
  id: number,
  permissionCodes: string[]
): Promise<ResultBean<void>> {
  return request.put(`/api/role/${id}/permissions`, { permissionCodes })
}

// ===================== 审计日志 AuditLog =====================
export async function listAuditLog(params: {
  page?: number
  pageSize?: number
  startTime?: string
  endTime?: string
  operationType?: string
  keyword?: string
}): Promise<ResultBean<{ list: AuditLog[]; total: number }>> {
  return request.post('/api/audit/log/list', params)
}

// ===================== 导出 Export =====================
export async function exportAuditLogs(params?: {
  startDate?: string
  endDate?: string
  operationType?: string
  format?: string
}): Promise<void> {
  const query = new URLSearchParams()
  if (params?.startDate) query.set('startDate', params.startDate)
  if (params?.endDate) query.set('endDate', params.endDate)
  if (params?.operationType) query.set('operationType', params.operationType)
  if (params?.format) query.set('format', params.format)
  const url = `/api/audit/log/export?${query.toString()}`
  window.open(url, '_blank')
}
