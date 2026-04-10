import request from '@/request'
import {normalizeSpringPage, toBackendPage, unwrapNested} from './opsCommon'
import type {NormalizedPage, SpringPage} from './opsCommon'

export interface UserSession {
  id?: number
  sessionKey: string
  userId: number
  userName?: string
  deviceType?: string
  browser?: string
  os?: string
  clientIp?: string
  location?: string
  loginAt?: string
  lastActiveAt?: string
  expiresAt?: string
  maxDurationHours?: number | null
  isActive?: boolean
  forceLogout?: boolean
  forceLogoutReason?: string
  createdAt?: string
}

export interface SessionStats {
  activeSessions: number
}

export interface SessionQuery {
  userId?: number
  page?: number
  pageSize?: number
}

export interface ApiChangeLog {
  id?: number
  apiPath: string
  apiMethod?: string
  apiVersion?: string
  changeType: string
  changeSummary?: string
  oldSchema?: string
  newSchema?: string
  fieldChanges?: string
  breakingChange?: boolean
  deprecationDate?: string
  sunsetDate?: string
  changeReason?: string
  changedBy?: string
  changelogUrl?: string
  affectedClients?: string
  createdAt?: string
  updatedAt?: string
}

export interface ApiChangeLogStats {
  total: number
}

export interface ApiChangeLogQuery {
  apiPath?: string
  changeType?: string
  page?: number
  pageSize?: number
}

export async function listSessions(params?: SessionQuery): Promise<NormalizedPage<UserSession>> {
  const response = await request.get<SpringPage<UserSession>>('/api/session/list', {
    params: {
      page: toBackendPage(params?.page),
      size: params?.pageSize ?? 10,
      userId: params?.userId,
    },
  })
  return normalizeSpringPage(response)
}

export function getActiveUserSessions(userId: number) {
  return request.get<UserSession[]>(`/api/session/user/${userId}/active`)
}

export async function forceLogoutSession(sessionKey: string, reason?: string) {
  const response = await request.post(`/api/session/${sessionKey}/logout`, {
    reason,
    actorId: 0,
  })
  return unwrapNested<UserSession>(response, 'session')
}

export function forceLogoutAllSessions(userId: number) {
  return request.post(`/api/session/user/${userId}/logout-all`)
}

export function getSessionStats() {
  return request.get<SessionStats>('/api/session/stats')
}

export async function listApiChangeLogs(params?: ApiChangeLogQuery): Promise<NormalizedPage<ApiChangeLog>> {
  const response = await request.get<SpringPage<ApiChangeLog>>('/api/change-log/list', {
    params: {
      page: toBackendPage(params?.page),
      size: params?.pageSize ?? 10,
      apiPath: params?.apiPath,
      changeType: params?.changeType,
    },
  })
  return normalizeSpringPage(response)
}

export async function listBreakingApiChangeLogs(page = 1, pageSize = 10): Promise<NormalizedPage<ApiChangeLog>> {
  const response = await request.get<SpringPage<ApiChangeLog>>('/api/change-log/breaking', {
    params: {
      page: toBackendPage(page),
      size: pageSize,
    },
  })
  return normalizeSpringPage(response)
}

export async function createApiChangeLog(payload: ApiChangeLog) {
  const response = await request.post('/api/change-log/create', payload)
  return unwrapNested<ApiChangeLog>(response, 'changeLog')
}

export async function updateApiChangeLog(id: number, payload: ApiChangeLog) {
  const response = await request.put(`/api/change-log/${id}`, payload)
  return unwrapNested<ApiChangeLog>(response, 'changeLog')
}

export function deleteApiChangeLog(id: number) {
  return request.delete(`/api/change-log/${id}`)
}

export function getApiChangeHistory(apiPath: string) {
  return request.get<ApiChangeLog[]>(`/api/change-log/history/${encodeURIComponent(apiPath)}`)
}

export function getLatestApiChange(apiPath: string) {
  return request.get<ApiChangeLog>(`/api/change-log/latest/${encodeURIComponent(apiPath)}`)
}

export function getApiChangeLogStats() {
  return request.get<ApiChangeLogStats>('/api/change-log/stats')
}
