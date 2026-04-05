export interface Tenant {
  id?: number
  tenantCode: string
  tenantName: string
  tenantType: number // 1-自建，2-SaaS
  status: number
  logo?: string
  contactUser?: string
  contactPhone?: string
  contactEmail?: string
  expireTime?: string
  maxUsers?: number
  dataQuota?: number
  settings?: string
}

export interface Role {
  id?: number
  roleCode: string
  roleName: string
  tenantId?: number
  roleType: number // 1-系统角色，2-租户角色
  status: number
  roleSort?: number
  dataScope?: number // 1-全部，2-本部门，3-仅本人
  menuIds?: string
  description?: string
  permissionCodes?: string[]
}

export interface AuditLog {
  id: number
  tenantId?: number
  userId?: number
  username?: string
  operationType?: string
  operationModule?: string
  operationDesc?: string
  requestMethod?: string
  requestUrl?: string
  requestParams?: string
  requestBody?: string
  responseCode?: string
  responseBody?: string
  ipAddress?: string
  ipLocation?: string
  userAgent?: string
  executionTime?: number
  errorMessage?: string
  status?: number
  createTime?: string
}
