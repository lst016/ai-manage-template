import request from './request'

// ============ 定时任务 API ============
export interface ScheduledJob {
  id?: number
  jobName: string
  jobGroup?: string
  cronExpression?: string
  targetClass?: string
  targetMethod?: string
  status?: number
  description?: string
  createdAt?: string
  updatedAt?: string
}

export async function getJobList() {
  return request<ScheduledJob[]>('/api/job/list')
}

export async function createJob(data: ScheduledJob) {
  return request<ScheduledJob>('/api/job/create', { method: 'POST', data })
}

export async function updateJob(id: number, data: ScheduledJob) {
  return request<ScheduledJob>(`/api/job/${id}`, { method: 'PUT', data })
}

export async function deleteJob(id: number) {
  return request<void>(`/api/job/${id}`, { method: 'DELETE' })
}

export async function toggleJob(id: number) {
  return request<ScheduledJob>(`/api/job/${id}/toggle`, { method: 'POST' })
}

// ============ 通知 API ============
export interface SysNotification {
  id?: number
  userId?: number
  title: string
  content?: string
  type?: 'info' | 'warning' | 'error'
  isRead?: number
  createdAt?: string
}

export async function getNotificationList(userId?: number) {
  return request<SysNotification[]>('/api/notification/list', { params: { userId } })
}

export async function markNotificationRead(id: number) {
  return request<SysNotification>(`/api/notification/${id}/read`, { method: 'PUT' })
}

export async function sendNotification(data: { userId?: number; title: string; content?: string; type?: string }) {
  return request<SysNotification>('/api/notification/send', { method: 'POST', data })
}

// ============ 导出任务 API ============
export interface ExportTask {
  id?: number
  taskName: string
  fileType?: string
  tableName?: string
  filterConditions?: string
  filePath?: string
  status?: 'pending' | 'processing' | 'completed' | 'failed'
  totalRows?: number
  exportedRows?: number
  errorMessage?: string
  createdAt?: string
  completedAt?: string
  expireAt?: string
}

export async function getExportList() {
  return request<ExportTask[]>('/api/export/list')
}

export async function createExportTask(data: ExportTask) {
  return request<ExportTask>('/api/export/create', { method: 'POST', data })
}

export function downloadExport(id: number) {
  return `/api/export/download/${id}`
}

export async function deleteExport(id: number) {
  return request<void>(`/api/export/${id}`, { method: 'DELETE' })
}

// ============ 系统健康 API ============
export interface HealthStatus {
  status: string
  services: {
    mysql: { status: string; latencyMs?: number; error?: string }
    backend: { status: string; version?: string; uptime?: string }
    frontend: { status: string; responseCode?: number; error?: string }
    ai?: { status: string }
  }
  timestamp: string
}

export async function getHealth() {
  return request<HealthStatus>('/api/health')
}
