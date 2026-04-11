import request from '@/request'

// ==================== Types ====================

export interface WorkflowNode {
  id: string
  type: 'AGENT' | 'ANALYSIS' | 'REVIEW' | 'MERGE' | 'END' | 'START'
  name: string
  description?: string
  config?: Record<string, unknown>
  position?: { x: number; y: number }
}

export interface WorkflowEdge {
  from: string
  to: string
  label?: string
}

export interface WorkflowConfig {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

export interface AgentWorkflow {
  id?: number
  name: string
  description?: string
  teamId?: number
  workflowConfig?: string | WorkflowConfig
  status?: 'DRAFT' | 'ACTIVE' | 'PAUSED'
  createdBy?: number
  createdAt?: string
  updatedAt?: string
}

export interface AgentWorkflowExecution {
  id?: number
  workflowId: number
  status?: 'RUNNING' | 'COMPLETED' | 'FAILED'
  progress?: number
  result?: string
  startedAt?: string
  completedAt?: string
}

export interface WorkflowStats {
  totalExecutions: number
  completedExecutions: number
  failedExecutions: number
  runningExecutions: number
  avgDuration?: number
  successRate?: string
}

// ==================== Workflow CRUD ====================

/** 获取工作流列表 */
export function listWorkflows(params?: { status?: string; teamId?: number }) {
  return request.get<AgentWorkflow[]>('/api/agent-workflow/list', { params })
}

/** 获取单个工作流 */
export function getWorkflow(id: number) {
  return request.get<{ workflow: AgentWorkflow }>(`/api/agent-workflow/${id}`)
}

/** 创建工作流 */
export function createWorkflow(workflow: AgentWorkflow) {
  return request.post<{ id: number; workflow: AgentWorkflow }>('/api/agent-workflow/create', workflow)
}

/** 更新工作流 */
export function updateWorkflow(id: number, workflow: AgentWorkflow) {
  return request.put<{ workflow: AgentWorkflow }>(`/api/agent-workflow/${id}`, workflow)
}

/** 删除工作流 */
export function deleteWorkflow(id: number) {
  return request.delete(`/api/agent-workflow/${id}`)
}

/** 激活工作流 */
export function activateWorkflow(id: number) {
  return request.post<{ workflow: AgentWorkflow }>(`/api/agent-workflow/${id}/activate`)
}

/** 暂停工作流 */
export function pauseWorkflow(id: number) {
  return request.post<{ workflow: AgentWorkflow }>(`/api/agent-workflow/${id}/pause`)
}

/** 验证工作流 */
export function validateWorkflow(workflow: AgentWorkflow) {
  return request.post<{ valid: boolean; errors: string[] }>('/api/agent-workflow/validate', workflow)
}

// ==================== Workflow Execution ====================

/** 执行工作流 */
export function executeWorkflow(id: number) {
  return request.post<{ execution: AgentWorkflowExecution }>(`/api/agent-workflow/${id}/execute`)
}

/** 获取工作流的所有执行记录 */
export function getWorkflowExecutions(id: number) {
  return request.get<{ executions: AgentWorkflowExecution[] }>(`/api/agent-workflow/${id}/executions`)
}

/** 获取单个执行记录 */
export function getExecution(executionId: number) {
  return request.get<{ execution: AgentWorkflowExecution }>(`/api/agent-workflow/execution/${executionId}`)
}

/** 获取工作流的当前活动执行 */
export function getActiveExecution(id: number) {
  return request.get<{ hasActive: boolean; execution: AgentWorkflowExecution | null }>(
    `/api/agent-workflow/${id}/active-execution`
  )
}

/** 获取工作流统计 */
export function getWorkflowStats(id: number) {
  return request.get<{ stats: WorkflowStats }>(`/api/agent-workflow/${id}/stats`)
}
