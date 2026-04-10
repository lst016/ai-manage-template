import request from './request'

// ============ 告警规则 API ============
export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type AlertStatus = 'active' | 'inactive' | 'triggered'
export type ConditionOperator = 'gt' | 'lt' | 'eq' | 'gte' | 'lte' | 'neq' | 'between'

export interface AlertRule {
  id?: number
  name: string
  description?: string
  metricKey: string
  condition: ConditionOperator
  threshold: number
  thresholdEnd?: number
  severity: AlertSeverity
  status: AlertStatus
  evaluationInterval?: string
  repeatInterval?: number
  tags?: Record<string, string>
  channelIds?: number[]
  createdAt?: string
  updatedAt?: string
}

export interface AlertRuleWithChannels extends AlertRule {
  channels?: AlertChannel[]
}

// 获取告警规则列表
export async function getAlertRules(): Promise<AlertRule[]> {
  return request('/api/alert/rule/list')
}

// 创建告警规则
export async function createAlertRule(data: AlertRule): Promise<AlertRule> {
  return request('/api/alert/rule/create', { method: 'POST', data })
}

// 更新告警规则
export async function updateAlertRule(id: number, data: AlertRule): Promise<AlertRule> {
  return request(`/api/alert/rule/${id}`, { method: 'PUT', data })
}

// 删除告警规则
export async function deleteAlertRule(id: number): Promise<void> {
  return request(`/api/alert/rule/${id}`, { method: 'DELETE' })
}

// 切换告警规则状态
export async function toggleAlertRule(id: number): Promise<AlertRule> {
  return request(`/api/alert/rule/${id}/toggle`, { method: 'POST' })
}

// ============ 告警渠道 API ============
export type ChannelType = 'email' | 'sms' | 'webhook' | 'dingtalk' | 'wecom' | 'feishu'

export interface AlertChannel {
  id?: number
  name: string
  type: ChannelType
  config: Record<string, any>
  isDefault?: boolean
  status?: number
  description?: string
  createdAt?: string
  updatedAt?: string
}

// 获取告警渠道列表
export async function getAlertChannels(): Promise<AlertChannel[]> {
  return request('/api/alert/channel/list')
}

// 创建告警渠道
export async function createAlertChannel(data: AlertChannel): Promise<AlertChannel> {
  return request('/api/alert/channel/create', { method: 'POST', data })
}

// 更新告警渠道
export async function updateAlertChannel(id: number, data: AlertChannel): Promise<AlertChannel> {
  return request(`/api/alert/channel/${id}`, { method: 'PUT', data })
}

// 删除告警渠道
export async function deleteAlertChannel(id: number): Promise<void> {
  return request(`/api/alert/channel/${id}`, { method: 'DELETE' })
}

// 测试告警渠道
export async function testAlertChannel(id: number): Promise<{ success: boolean; message: string }> {
  return request(`/api/alert/channel/${id}/test`, { method: 'POST' })
}

// ============ 告警事件 API ============
export type AlertEventStatus = 'firing' | 'resolved' | 'acknowledged' | 'suppressed'

export interface AlertEvent {
  id?: number
  alertRuleId?: number
  ruleName?: string
  severity: AlertSeverity
  status: AlertEventStatus
  title: string
  description?: string
  metricKey?: string
  metricValue?: number
  threshold?: number
  currentValue?: number
  triggeredAt?: string
  resolvedAt?: string
  acknowledgedAt?: string
  acknowledgedBy?: string
  silencedUntil?: string
 silenceReason?: string
  createdAt?: string
  updatedAt?: string
}

// 获取告警事件列表
export async function getAlertEvents(params?: {
  status?: AlertEventStatus
  severity?: AlertSeverity
  startTime?: string
  endTime?: string
  page?: number
  pageSize?: number
}): Promise<{ items: AlertEvent[]; total: number }> {
  return request('/api/alert/event/list', { params })
}

// 获取告警事件详情
export async function getAlertEventDetail(id: number): Promise<AlertEvent> {
  return request(`/api/alert/event/${id}`)
}

// 确认告警事件
export async function acknowledgeAlertEvent(id: number): Promise<AlertEvent> {
  return request(`/api/alert/event/${id}/acknowledge`, { method: 'POST' })
}

// 解决告警事件
export async function resolveAlertEvent(id: number): Promise<AlertEvent> {
  return request(`/api/alert/event/${id}/resolve`, { method: 'POST' })
}

// 静默告警事件
export async function silenceAlertEvent(
  id: number,
  silenceUntil: string,
  reason?: string
): Promise<AlertEvent> {
  return request(`/api/alert/event/${id}/silence`, {
    method: 'POST',
    data: { silenceUntil, reason }
  })
}

// 获取告警统计
export interface AlertStats {
  total: number
  firing: number
  resolved: number
  acknowledged: number
  bySeverity: Record<AlertSeverity, number>
}

export async function getAlertStats(): Promise<AlertStats> {
  return request('/api/alert/event/stats')
}
