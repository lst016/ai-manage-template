import request from './request'

// ============ 命令审计 API ============
export interface CommandAudit {
  id?: number
  userId: number
  userName: string
  sessionId: string
  command: string
  commandType: 'sql' | 'shell' | 'api' | 'config'
  result?: 'success' | 'failure' | 'partial'
  outputLength?: number
  errorMessage?: string
  executionTime?: number
  ipAddress?: string
  userAgent?: string
  resource?: string
  createdAt: string
}

export interface CommandAuditStats {
  totalCommands: number
  successfulCommands: number
  failedCommands: number
  byCommandType: Record<string, number>
  topUsers: { userId: number; userName: string; commandCount: number }[]
  topResources: { resource: string; commandCount: number }[]
  averageExecutionTime: number
}

export interface RecordingSession {
  id?: string
  sessionId: string
  userId: number
  userName: string
  startTime: string
  endTime?: string
  duration?: number
  commandCount: number
  recordingUrl?: string
  status: 'recording' | 'completed' | 'failed'
}

// 获取命令审计列表
export async function getCommandAudits(params?: {
  userId?: number
  sessionId?: string
  commandType?: string
  startTime?: string
  endTime?: string
  result?: string
  page?: number
  pageSize?: number
}): Promise<{ items: CommandAudit[]; total: number }> {
  return request('/api/audit/command/list', { params })
}

// 获取命令审计详情
export async function getCommandAuditDetail(id: number): Promise<CommandAudit> {
  return request(`/api/audit/command/${id}`)
}

// 获取审计统计
export async function getCommandAuditStats(params?: {
  startTime?: string
  endTime?: string
}): Promise<CommandAuditStats> {
  return request('/api/audit/command/stats', { params })
}

// 获取录制会话列表
export async function getRecordingSessions(params?: {
  userId?: number
  status?: string
  startTime?: string
  endTime?: string
}): Promise<{ items: RecordingSession[]; total: number }> {
  return request('/api/audit/command/sessions', { params })
}

// 获取会话录制
export async function getSessionRecording(sessionId: string): Promise<RecordingSession> {
  return request(`/api/audit/command/sessions/${sessionId}`)
}

// 导出审计日志
export function exportCommandAudits(params?: {
  startTime?: string
  endTime?: string
  format?: 'csv' | 'json' | 'xlsx'
}): string {
  return `/api/audit/command/export?${new URLSearchParams(params as any).toString()}`
}
