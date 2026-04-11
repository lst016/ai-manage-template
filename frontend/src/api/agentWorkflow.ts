import request from '../request';

export interface AgentWorkflow {
  id?: number;
  name: string;
  teamId?: number;
  workflowConfig: WorkflowConfig;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'STOPPED';
  createdAt?: string;
  updatedAt?: string;
}

export interface WorkflowConfig {
  agents: WorkflowAgent[];
  steps: WorkflowStep[];
  retryPolicy?: RetryPolicy;
}

export interface WorkflowAgent {
  agentId: number;
  role: string;
  instructions?: string;
}

export interface WorkflowStep {
  stepId: string;
  type: 'AGENT' | 'CONDITION' | 'LOOP' | 'PARALLEL' | 'MERGE';
  config: Record<string, any>;
  nextStep?: string;
}

export interface RetryPolicy {
  maxRetries: number;
  backoffMs: number;
}

export interface AgentWorkflowExecution {
  id?: number;
  workflowId: number;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'PAUSED';
  progress?: number;
  currentStep?: string;
  result?: any;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  steps?: ExecutionStep[];
}

export interface ExecutionStep {
  stepId: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  startedAt?: string;
  completedAt?: string;
  result?: any;
}

export const agentWorkflowApi = {
  // Workflow CRUD
  list: (params?: { status?: string; teamId?: number }) =>
    request.get<{ success: boolean; workflows: AgentWorkflow[] }>('/api/agent-workflow/list', { params }),

  listWorkflows: (params?: { status?: string; teamId?: number }) =>
    request.get<{ success: boolean; workflows: AgentWorkflow[] }>('/api/agent-workflow/list', { params }),

  get: (id: number) =>
    request.get<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}`),

  getWorkflow: (id: number) =>
    request.get<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}`),

  create: (data: AgentWorkflow) =>
    request.post<{ success: boolean; id: number; workflow: AgentWorkflow }>('/api/agent-workflow/create', data),

  createWorkflow: (data: AgentWorkflow) =>
    request.post<{ success: boolean; id: number; workflow: AgentWorkflow }>('/api/agent-workflow/create', data),

  update: (id: number, data: Partial<AgentWorkflow>) =>
    request.put<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}`, data),

  updateWorkflow: (id: number, data: Partial<AgentWorkflow>) =>
    request.put<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}`, data),

  delete: (id: number) =>
    request.delete<{ success: boolean }>(`/api/agent-workflow/${id}`),

  deleteWorkflow: (id: number) =>
    request.delete<{ success: boolean }>(`/api/agent-workflow/${id}`),

  // Workflow Status
  activate: (id: number) =>
    request.post<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}/activate`),

  activateWorkflow: (id: number) =>
    request.post<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}/activate`),

  pause: (id: number) =>
    request.post<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}/pause`),

  pauseWorkflow: (id: number) =>
    request.post<{ success: boolean; workflow: AgentWorkflow }>(`/api/agent-workflow/${id}/pause`),

  validate: (workflow: AgentWorkflow) =>
    request.post<{ success: boolean; validation: { valid: boolean; errors: string[] } }>('/api/agent-workflow/validate', workflow),

  validateWorkflow: (workflow: AgentWorkflow) =>
    request.post<{ success: boolean; validation: { valid: boolean; errors: string[] } }>('/api/agent-workflow/validate', workflow),

  // Execution
  execute: (id: number) =>
    request.post<{ success: boolean; execution: AgentWorkflowExecution }>(`/api/agent-workflow/${id}/execute`),

  executeWorkflow: (id: number) =>
    request.post<{ success: boolean; execution: AgentWorkflowExecution }>(`/api/agent-workflow/${id}/execute`),

  getExecutions: (id: number) =>
    request.get<{ success: boolean; executions: AgentWorkflowExecution[] }>(`/api/agent-workflow/${id}/executions`),

  getExecution: (executionId: number) =>
    request.get<{ success: boolean; execution: AgentWorkflowExecution }>(`/api/agent-workflow/execution/${executionId}`),

  getActiveExecution: (id: number) =>
    request.get<{ success: boolean; hasActive: boolean; execution: AgentWorkflowExecution | null }>(
      `/api/agent-workflow/${id}/active-execution`
    ),

  getStats: (id: number) =>
    request.get<{ success: boolean; stats: WorkflowStats }>(`/api/agent-workflow/${id}/stats`),
};

export interface WorkflowStats {
  totalExecutions: number;
  completedExecutions: number;
  failedExecutions: number;
  averageDuration: number;
  successRate: number;
}
