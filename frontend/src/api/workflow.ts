import request from './request';

export interface Workflow {
  id?: number;
  name: string;
  description?: string;
  workflowKey?: string;
  nodeConfig?: string;
  status?: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  triggerType?: string;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface WorkflowExecution {
  id?: number;
  workflowId: number;
  status?: string;
  triggerType?: string;
  triggerUser?: number;
  startTime?: string;
  endTime?: string;
  resultSummary?: string;
  errorMessage?: string;
  contextData?: string;
}

export interface WorkflowNodeLog {
  id?: number;
  executionId: number;
  nodeName: string;
  nodeType?: string;
  status?: string;
  inputData?: string;
  outputData?: string;
  errorMessage?: string;
  startTime?: string;
  endTime?: string;
  durationMs?: number;
}

export const workflowApi = {
  list: () => request.get<Workflow[]>('/api/workflow/list'),
  getById: (id: number) => request.get<Workflow>(`/api/workflow/${id}`),
  create: (data: Workflow) => request.post<Workflow>('/api/workflow/create', data),
  update: (id: number, data: Workflow) => request.put<Workflow>(`/api/workflow/${id}`, data),
  delete: (id: number) => request.delete(`/api/workflow/${id}`),
  execute: (id: number, triggerType?: string) => 
    request.post<WorkflowExecution>(`/api/workflow/${id}/execute`, {}, { params: { triggerType } }),
  getExecutions: (id: number, page = 0, size = 20) =>
    request.get<{ content: WorkflowExecution[]; totalElements: number }>(`/api/workflow/${id}/executions`, { params: { page, size } }),
  getExecution: (execId: number) => request.get<WorkflowExecution>(`/api/workflow/execution/${execId}`),
  getNodeLogs: (execId: number) => request.get<WorkflowNodeLog[]>(`/api/workflow/execution/${execId}/logs`),
};
