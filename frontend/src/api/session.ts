import request from './request'

// ============ 会话管理 API ============
export type SessionStatus = 'active' | 'expired' | 'forced_logout' | 'normal_logout'

export interface UserSession {
  id?: number
  sessionId: string
  userId: number
  userName: string
  email?: string
  ipAddress?: string
  userAgent?: string
  loginTime: string
  lastActiveTime: string
  expireTime?: string
  maxDuration?: number
  status: SessionStatus
  isCurrent?: boolean
}

export interface SessionMetrics {
  totalSessions: number
  activeSessions: number
  averageDuration: number
  peakConcurrentSessions: number
  topUsers: { userId: number; userName: string; sessionCount: number }[]
}

export interface SessionPolicy {
  maxSessionDuration: number
  maxConcurrentSessions: number
  idleTimeout: number
  requireReAuthForSensitive: boolean
  allowRememberDevice: boolean
}

// 获取会话列表
export async function getSessions(params?: {
  userId?: number
  status?: SessionStatus
  startTime?: string
  endTime?: string
  page?: number
  pageSize?: number
}): Promise<{ items: UserSession[]; total: number }> {
  return request('/api/session/list', { params })
}

// 获取用户会话
export async function getUserSessions(userId: number): Promise<UserSession[]> {
  return request(`/api/session/user/${userId}`)
}

// 获取当前用户会话
export async function getCurrentSessions(): Promise<UserSession[]> {
  return request('/api/session/current')
}

// 强制登出会话
export async function forceLogoutSession(id: number, reason?: string): Promise<void> {
  return request(`/api/session/${id}/logout`, { method: 'POST', data: { reason } })
}

// 强制登出用户所有会话
export async function forceLogoutUser(userId: number, reason?: string): Promise<{ logoutCount: number }> {
  return request(`/api/session/user/${userId}/logout`, { method: 'POST', data: { reason } })
}

// 批量强制登出
export async function batchForceLogout(sessionIds: number[], reason?: string): Promise<{ logoutCount: number }> {
  return request('/api/session/batch-logout', { method: 'POST', data: { sessionIds, reason } })
}

// 获取会话统计
export async function getSessionMetrics(): Promise<SessionMetrics> {
  return request('/api/session/metrics')
}

// 获取会话策略
export async function getSessionPolicy(): Promise<SessionPolicy> {
  return request('/api/session/policy')
}

// 更新会话策略
export async function updateSessionPolicy(data: SessionPolicy): Promise<SessionPolicy> {
  return request('/api/session/policy', { method: 'PUT', data })
}

// ============ API 变更日志 ============
export type ChangeType = 'created' | 'updated' | 'deleted' | 'deprecated'
export type ChangeImpact = 'breaking' | 'major' | 'minor'

export interface ApiChangeLog {
  id?: number
  apiPath: string
  method: string
  changeType: ChangeType
  impact: ChangeImpact
  version: string
  previousVersion?: string
  description: string
  migrationGuide?: string
  deprecationDate?: string
  createdBy?: string
  createdAt: string
}

export interface ApiSchemaVersion {
  version: string
  createdAt: string
  changelog: ApiChangeLog[]
  breakingChanges: number
  totalChanges: number
}

// 获取 API 变更日志列表
export async function getApiChangeLogs(params?: {
  apiPath?: string
  method?: string
  changeType?: ChangeType
  impact?: ChangeImpact
  version?: string
  startTime?: string
  endTime?: string
  page?: number
  pageSize?: number
}): Promise<{ items: ApiChangeLog[]; total: number }> {
  return request('/api/change-log/list', { params })
}

// 获取 API 变更日志详情
export async function getApiChangeLogDetail(id: number): Promise<ApiChangeLog> {
  return request(`/api/change-log/${id}`)
}

// 获取所有版本
export async function getApiVersions(): Promise<ApiSchemaVersion[]> {
  return request('/api/change-log/versions')
}

// 获取指定版本的变更
export async function getApiVersionChangelog(version: string): Promise<ApiSchemaVersion> {
  return request(`/api/change-log/version/${version}`)
}

// 创建 API 变更日志
export async function createApiChangeLog(data: ApiChangeLog): Promise<ApiChangeLog> {
  return request('/api/change-log/create', { method: 'POST', data })
}

// 更新 API 变更日志
export async function updateApiChangeLog(id: number, data: Partial<ApiChangeLog>): Promise<ApiChangeLog> {
  return request(`/api/change-log/${id}`, { method: 'PUT', data })
}

// 删除 API 变更日志
export async function deleteApiChangeLog(id: number): Promise<void> {
  return request(`/api/change-log/${id}`, { method: 'DELETE' })
}
