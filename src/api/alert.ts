import request from '@/request'
import {normalizeSpringPage, toBackendPage, unwrapNested} from './opsCommon'
import type {NormalizedPage, SpringPage} from './opsCommon'

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
export type AlertStatus = 'FIRING' | 'ACKNOWLEDGED' | 'RESOLVED'

export interface AlertRule {
  id?: number
  ruleName: string
  ruleKey: string
  description?: string
  metricKey: string
  conditionType?: string
  operator: string
  thresholdValue?: number | null
  thresholdMin?: number | null
  thresholdMax?: number | null
  severity: AlertSeverity
  evaluationInterval?: number | null
  consecutiveCount?: number | null
  checkWindow?: number | null
  enabled?: boolean
  channels?: string
  labels?: string
  createdAt?: string
  updatedAt?: string
}

export interface AlertChannel {
  id?: number
  channelName: string
  channelType: string
  config?: string
  enabled?: boolean
  isDefault?: boolean
  description?: string
  createdAt?: string
  updatedAt?: string
}

export interface AlertEvent {
  id?: number
  eventKey?: string
  ruleId?: number
  ruleName?: string
  metricKey?: string
  alertName?: string
  severity: AlertSeverity
  status: AlertStatus
  currentValue?: number | string | null
  thresholdValue?: number | string | null
  message?: string
  labels?: string
  acknowledgedAt?: string
  acknowledgedBy?: number | null
  resolvedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface AlertStats {
  total: number
  firing: number
  acknowledged: number
  resolved: number
  critical: number
  high: number
}

export interface AlertEventQuery {
  status?: AlertStatus
  page?: number
  pageSize?: number
}

export function listAlertRules() {
  return request.get<AlertRule[]>('/api/alert/rule/list')
}

export async function createAlertRule(payload: AlertRule) {
  const response = await request.post('/api/alert/rule/create', payload)
  return unwrapNested<AlertRule>(response, 'rule')
}

export async function updateAlertRule(id: number, payload: AlertRule) {
  const response = await request.put(`/api/alert/rule/${id}`, payload)
  return unwrapNested<AlertRule>(response, 'rule')
}

export function deleteAlertRule(id: number) {
  return request.delete(`/api/alert/rule/${id}`)
}

export function toggleAlertRule(id: number, enabled: boolean) {
  return request.post(`/api/alert/rule/${id}/toggle`, {enabled})
}

export function listAlertChannels() {
  return request.get<AlertChannel[]>('/api/alert/channel/list')
}

export async function createAlertChannel(payload: AlertChannel) {
  const response = await request.post('/api/alert/channel/create', payload)
  return unwrapNested<AlertChannel>(response, 'channel')
}

export async function updateAlertChannel(id: number, payload: AlertChannel) {
  const response = await request.put(`/api/alert/channel/${id}`, payload)
  return unwrapNested<AlertChannel>(response, 'channel')
}

export function deleteAlertChannel(id: number) {
  return request.delete(`/api/alert/channel/${id}`)
}

export function testAlertChannel(id: number) {
  return request.post<{success: boolean; message: string}>(`/api/alert/channel/${id}/test`)
}

export function toggleAlertChannel(id: number, enabled: boolean) {
  return request.post(`/api/alert/channel/${id}/toggle`, {enabled})
}

export async function listAlertEvents(params?: AlertEventQuery): Promise<NormalizedPage<AlertEvent>> {
  const response = await request.get<SpringPage<AlertEvent>>('/api/observability/events', {
    params: {
      page: toBackendPage(params?.page),
      size: params?.pageSize ?? 20,
      status: params?.status,
    },
  })
  return normalizeSpringPage(response)
}

export function acknowledgeAlertEvent(id: number, userId = 0) {
  return request.put(`/api/observability/events/${id}/acknowledge`, undefined, {
    params: {userId},
  })
}

export function resolveAlertEvent(id: number, userId = 0) {
  return request.put(`/api/observability/events/${id}/resolve`, undefined, {
    params: {userId},
  })
}

export function getAlertStats() {
  return request.get<AlertStats>('/api/observability/stats')
}

export function runAlertEvaluation() {
  return request.post('/api/observability/evaluate')
}
