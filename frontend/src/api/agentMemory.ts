import request from '../request';

export interface AgentMemory {
  id?: number;
  agentId: number;
  memoryType: 'SHORT_TERM' | 'LONG_TERM';
  content: string;
  embedding?: number[];
  importance: number;
  createdAt?: string;
  lastAccessedAt?: string;
}

export interface MemorySearchRequest {
  agentId?: number;
  query?: string;
  memoryType?: string;
  limit?: number;
}

export const agentMemoryApi = {
  list: (params?: { agentId?: number; memoryType?: string }) =>
    request.get<AgentMemory[]>('/api/agent-memory/list', { params }),

  get: (id: number) =>
    request.get<{ success: boolean; memory: AgentMemory }>(`/api/agent-memory/${id}`),

  create: (data: AgentMemory) =>
    request.post<{ success: boolean; id: number; memory: AgentMemory }>('/api/agent-memory/create', data),

  update: (id: number, data: Partial<AgentMemory>) =>
    request.put<{ success: boolean; memory: AgentMemory }>(`/api/agent-memory/${id}`, data),

  delete: (id: number) =>
    request.delete<{ success: boolean }>(`/api/agent-memory/${id}`),

  search: (params: MemorySearchRequest) =>
    request.post<{ success: boolean; results: AgentMemory[] }>('/api/agent-memory/search', params),

  // Batch operations
  batchCreate: (memories: AgentMemory[]) =>
    request.post<{ success: boolean; created: number }>('/api/agent-memory/batch-create', { memories }),

  clear: (agentId: number, memoryType?: string) =>
    request.delete<{ success: boolean }>('/api/agent-memory/clear', {
      params: { agentId, memoryType }
    }),
};
