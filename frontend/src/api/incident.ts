import request from './request'

// ============ 事件管理 API ============
export type IncidentSeverity = 'P1' | 'P2' | 'P3' | 'P4'
export type IncidentStatus = 'triggered' | 'investigating' | 'identified' | 'monitoring' | 'resolved' | 'closed'

export interface Incident {
  id?: number
  title: string
  description?: string
  severity: IncidentSeverity
  status: IncidentStatus
  assigneeId?: number
  assigneeName?: string
  team?: string
  startTime: string
  endTime?: string
  resolvedAt?: string
  impact?: string
  affectedServices?: string[]
  relatedAlerts?: number[]
  tags?: Record<string, string>
  createdBy?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface IncidentTimeline {
  id?: number
  incidentId: number
  eventType: 'status_change' | 'assignment' | 'comment' | 'alert_linked' | 'custom'
  content: string
  userId?: number
  userName?: string
  metadata?: Record<string, any>
  createdAt?: string
}

export interface IncidentPostmortem {
  id?: number
  incidentId: number
  summary: string
  impact: string
  rootCause: string
  timeline: string
  actionItems: ActionItem[]
  lessonsLearned?: string
  createdBy?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface ActionItem {
  id?: string
  description: string
  assigneeId?: number
  assigneeName?: string
  dueDate?: string
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  priority?: 'high' | 'medium' | 'low'
}

// 获取事件列表
export async function getIncidents(params?: {
  status?: IncidentStatus
  severity?: IncidentSeverity
  assigneeId?: number
  startTime?: string
  endTime?: string
  page?: number
  pageSize?: number
}): Promise<{ items: Incident[]; total: number }> {
  return request('/api/incident/list', { params })
}

// 获取事件详情
export async function getIncidentDetail(id: number): Promise<Incident> {
  return request(`/api/incident/${id}`)
}

// 创建事件
export async function createIncident(data: Incident): Promise<Incident> {
  return request('/api/incident/create', { method: 'POST', data })
}

// 更新事件
export async function updateIncident(id: number, data: Partial<Incident>): Promise<Incident> {
  return request(`/api/incident/${id}`, { method: 'PUT', data })
}

// 删除事件
export async function deleteIncident(id: number): Promise<void> {
  return request(`/api/incident/${id}`, { method: 'DELETE' })
}

// 更新事件状态
export async function updateIncidentStatus(id: number, status: IncidentStatus): Promise<Incident> {
  return request(`/api/incident/${id}/status`, { method: 'PUT', data: { status } })
}

// 分配事件
export async function assignIncident(id: number, assigneeId: number): Promise<Incident> {
  return request(`/api/incident/${id}/assign`, { method: 'POST', data: { assigneeId } })
}

// 获取事件时间线
export async function getIncidentTimeline(id: number): Promise<IncidentTimeline[]> {
  return request(`/api/incident/${id}/timeline`)
}

// 添加时间线事件
export async function addIncidentTimeline(
  id: number,
  data: Partial<IncidentTimeline>
): Promise<IncidentTimeline> {
  return request(`/api/incident/${id}/timeline`, { method: 'POST', data })
}

// 获取事件复盘报告
export async function getIncidentPostmortem(id: number): Promise<IncidentPostmortem | null> {
  return request(`/api/incident/${id}/postmortem`)
}

// 创建/更新复盘报告
export async function saveIncidentPostmortem(
  id: number,
  data: IncidentPostmortem
): Promise<IncidentPostmortem> {
  return request(`/api/incident/${id}/postmortem`, { method: 'POST', data })
}

// 获取事件统计
export interface IncidentStats {
  total: number
  byStatus: Record<IncidentStatus, number>
  bySeverity: Record<IncidentSeverity, number>
  meanTimeToResolve?: number
  meanTimeToAcknowledge?: number
}

export async function getIncidentStats(): Promise<IncidentStats> {
  return request('/api/incident/stats')
}
