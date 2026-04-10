import request from '@/request'
import {normalizeSpringPage, toBackendPage} from './opsCommon'
import type {NormalizedPage, SpringPage} from './opsCommon'

export interface CommandAudit {
  id?: number
  sessionId?: string
  userId?: number
  userName?: string
  commandType?: string
  commandText?: string
  commandHash?: string
  targetResource?: string
  executionTimeMs?: number | null
  resultStatus?: string
  resultSummary?: string
  clientIp?: string
  userAgent?: string
  metadata?: string
  createdAt?: string
}

export interface CommandAuditStats {
  total: number
  success: number
  failed: number
  timeout: number
  successRate: string
}

export interface CommandAuditQuery {
  userId?: number
  sessionId?: string
  commandType?: string
  resultStatus?: string
  page?: number
  pageSize?: number
}

export async function listCommandAudits(params?: CommandAuditQuery): Promise<NormalizedPage<CommandAudit>> {
  const response = await request.get<SpringPage<CommandAudit>>('/api/audit/command/list', {
    params: {
      page: toBackendPage(params?.page),
      size: params?.pageSize ?? 10,
      userId: params?.userId,
      sessionId: params?.sessionId,
      commandType: params?.commandType,
      resultStatus: params?.resultStatus,
    },
  })
  return normalizeSpringPage(response)
}

export function getCommandAuditStats() {
  return request.get<CommandAuditStats>('/api/audit/command/stats')
}
