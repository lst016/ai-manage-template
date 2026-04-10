import { request } from './request';

// ==================== AI Agent ====================
export interface AiAgent {
  id?: number;
  name: string;
  description?: string;
  modelKey?: string;
  systemPrompt?: string;
  tools?: string; // JSON
  knowledgeBaseIds?: string; // JSON array
  isActive?: boolean;
  executionCount?: number;
  successRate?: number;
  avgDurationMs?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiAgentExecution {
  id?: number;
  agentId: number;
  inputMessage: string;
  outputMessage?: string;
  status?: string;
  errorMessage?: string;
  durationMs?: number;
  tokensUsed?: number;
  createdAt?: string;
}

export interface AgentExecuteRequest {
  message: string;
}

// ==================== Agent Studio API ====================
export const agentStudioApi = {
  // Agent
  listAgents: () => request.get<AiAgent[]>('/agent-studio/agents/list'),
  activeAgents: () => request.get<AiAgent[]>('/agent-studio/agents/active'),
  getAgent: (id: number) => request.get<AiAgent>(`/agent-studio/agents/${id}`),
  createAgent: (data: Partial<AiAgent>) => request.post<{ id: number }>('/agent-studio/agents/create', data),
  updateAgent: (id: number, data: Partial<AiAgent>) => request.put(`/agent-studio/agents/${id}`, data),
  deleteAgent: (id: number) => request.delete(`/agent-studio/agents/${id}`),
  toggleAgent: (id: number) => request.put(`/agent-studio/agents/${id}/toggle`),
  executeAgent: (id: number, message: string) =>
    request.post<AiAgentExecution>(`/agent-studio/agents/${id}/execute`, { message }),

  // Execution
  getHistory: (agentId: number, limit: number = 20) =>
    request.get<AiAgentExecution[]>(`/agent-studio/executions/history/${agentId}?limit=${limit}`),
  getExecution: (id: number) => request.get<AiAgentExecution>(`/agent-studio/executions/${id}`),
};
