import { request } from './request';

// ==================== Types ====================
export interface AgentEvaluation {
  id?: number;
  name: string;
  agentId: number;
  agentName?: string;
  taskTemplate?: string;
  successCriteria?: string;
  status?: string;
  score?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EvaluationResult {
  id?: number;
  evaluationId?: number;
  score?: number;
  details?: Record<string, any>;
  createdAt?: string;
}

export interface EvaluationHistory {
  id?: number;
  evaluationId?: number;
  status?: string;
  score?: number;
  durationMs?: number;
  createdAt?: string;
}

export interface EvaluationCompare {
  agentId1: number;
  agentId2: number;
  results1?: EvaluationResult[];
  results2?: EvaluationResult[];
  summary?: {
    avgScore1: number;
    avgScore2: number;
  };
}

// ==================== AgentEvaluation API ====================
export const agentEvaluationApi = {
  // List
  list: () => request.get<AgentEvaluation[]>('/agent-evaluation/list'),
  getByAgent: (agentId: number) =>
    request.get<AgentEvaluation[]>(`/agent-evaluation/agent/${agentId}`),

  // CRUD
  create: (data: { name: string; agentId: number; taskTemplate: string; successCriteria: string }) =>
    request.post<{ id: number }>('/agent-evaluation/create', data),
  get: (id: number) => request.get<AgentEvaluation>(`/agent-evaluation/${id}`),

  // Run & Result
  run: (id: number) => request.post<EvaluationResult>(`/agent-evaluation/${id}/run`),
  getResult: (id: number) => request.get<EvaluationResult>(`/agent-evaluation/${id}/result`),
  getHistory: (id: number) => request.get<EvaluationHistory[]>(`/agent-evaluation/${id}/history`),

  // Compare
  compare: (agentId1: number, agentId2: number) =>
    request.get<EvaluationCompare>(`/agent-evaluation/compare/${agentId1}/${agentId2}`),
};
