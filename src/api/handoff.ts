import request from '@/request'
import type { ApiResult } from '@/types'

export interface HandoffRequest {
  tableName: string
  originalQuery: string
  complexity: 'low' | 'medium' | 'high'
  reason: string
  userId?: number
}

export interface HandoffTicket {
  ticketId: string
  status: 'pending' | 'processing' | 'resolved' | 'closed'
  assignee?: string
  createdAt: string
  updatedAt: string
  result?: string
}

export const createHandoff = (data: HandoffRequest) =>
  request.post<HandoffRequest, ApiResult<HandoffTicket>>('/handoff', data)

export const getHandoffTicket = (ticketId: string) =>
  request.get<any, ApiResult<HandoffTicket>>(`/handoff/${ticketId}`)
