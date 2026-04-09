import request from './request'

export type TriggerOperator = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains'

export interface WorkflowTriggerCondition {
  column: string
  operator: TriggerOperator
  value: string | number | boolean | null
}

export interface WorkflowTrigger {
  id?: number
  name: string
  description?: string
  workflowId: number
  triggerCondition?: string
  isEnabled?: boolean
  lastTriggeredAt?: string
  createdAt?: string
  updatedAt?: string
  // Frontend convenience fields (mapped from backend entity)
  sourceTable?: string
  targetWorkflowId?: number
  enabled?: boolean
}

export interface WorkflowTriggerLog {
  id?: number
  triggerId: number
  executionId?: number
  triggeredAt?: string
  result: string
  error?: string
}

function getBody<T>(response: T | { data: T; status?: number; headers?: unknown }): T {
  if (response && typeof response === 'object' && 'status' in response && 'headers' in response && 'data' in response) {
    return (response as { data: T }).data
  }
  return response as T
}

export function parseTriggerCondition(raw?: string | null): WorkflowTriggerCondition | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as WorkflowTriggerCondition
    if (!parsed.column || !parsed.operator) return null
    return parsed
  } catch {
    return null
  }
}

export function formatTriggerCondition(raw?: string | null): string {
  const parsed = parseTriggerCondition(raw)
  if (!parsed) return '无条件，满足即触发'
  return `${parsed.column} ${parsed.operator} ${String(parsed.value ?? '')}`
}

export const workflowTriggerApi = {
  async list(params?: { page?: number; size?: number }) {
    const body = getBody<WorkflowTrigger[]>(await request.get('/api/workflow-trigger/list'))
    return {
      items: Array.isArray(body) ? body : [],
      total: Array.isArray(body) ? body.length : 0,
      currentPage: (params?.page ?? 0) + 1,
      pageSize: params?.size ?? 20
    }
  },

  async getById(id: number) {
    return getBody<WorkflowTrigger>(await request.get(`/api/workflow-trigger/${id}`))
  },

  async create(payload: Partial<WorkflowTrigger>) {
    return getBody<WorkflowTrigger>(await request.post('/api/workflow-trigger/create', payload))
  },

  async update(id: number, payload: Partial<WorkflowTrigger>) {
    return getBody<WorkflowTrigger>(await request.put(`/api/workflow-trigger/${id}`, payload))
  },

  async delete(id: number) {
    return getBody<unknown>(await request.delete(`/api/workflow-trigger/${id}`))
  },

  async test(id: number, _rowData?: Record<string, unknown>) {
    return getBody<{ success: boolean; log: WorkflowTriggerLog }>(await request.post(`/api/workflow-trigger/${id}/test`, {}))
  },

  async getLogs(id: number) {
    return getBody<WorkflowTriggerLog[]>(await request.get(`/api/workflow-trigger/${id}/logs`))
  }
}
