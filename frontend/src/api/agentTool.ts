import request from '../request';

export interface AgentTool {
  id?: number;
  name: string;
  description: string;
  paramSchema: Record<string, any>;
  code: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdBy?: number;
  createdAt?: string;
}

export interface AgentToolBinding {
  id?: number;
  agentId: number;
  toolId: number;
  config?: Record<string, any>;
  createdAt?: string;
  tool?: AgentTool;
}

export interface AgentToolExecution {
  id?: number;
  agentId: number;
  toolId: number;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED';
  inputParams?: Record<string, any>;
  outputResult?: string;
  errorMessage?: string;
  executedAt?: string;
}

export const agentToolApi = {
  // Tool CRUD
  listTools: (params?: { status?: string; createdBy?: number }) =>
    request.get<{ success: boolean; tools: AgentTool[] }>('/api/agent-tool/list', { params }),

  getTool: (id: number) =>
    request.get<{ success: boolean; tool: AgentTool }>(`/api/agent-tool/${id}`),

  createTool: (data: AgentTool) =>
    request.post<{ success: boolean; id: number; tool: AgentTool }>('/api/agent-tool/create', data),

  updateTool: (id: number, data: Partial<AgentTool>) =>
    request.put<{ success: boolean; tool: AgentTool }>(`/api/agent-tool/${id}`, data),

  deleteTool: (id: number) =>
    request.delete<{ success: boolean }>(`/api/agent-tool/${id}`),

  // Tool Binding
  listBindings: (params?: { agentId?: number }) =>
    request.get<{ success: boolean; bindings: AgentToolBinding[] }>('/api/agent-tool/bindings', { params }),

  createBinding: (data: AgentToolBinding) =>
    request.post<{ success: boolean; id: number; binding: AgentToolBinding }>('/api/agent-tool/binding/create', data),

  deleteBinding: (id: number) =>
    request.delete<{ success: boolean }>(`/api/agent-tool/binding/${id}`),

  // Tool Execution
  executeTool: (agentId: number, toolId: number, params: Record<string, any>) =>
    request.post<{ success: boolean; execution: AgentToolExecution }>('/api/agent-tool/execute', {
      agentId,
      toolId,
      params
    }),

  getExecutionHistory: (params?: { agentId?: number; toolId?: number; limit?: number }) =>
    request.get<{ success: boolean; executions: AgentToolExecution[] }>('/api/agent-tool/executions', { params }),

  // Tool Registry
  getRegisteredTools: () =>
    request.get<{ success: boolean; tools: string[] }>('/api/agent-tool/registered'),

  registerTool: (name: string, handler: string) =>
    request.post<{ success: boolean }>('/api/agent-tool/register', { name, handler }),
};
