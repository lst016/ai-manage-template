import { request } from './request';

// ==================== Types ====================
export type OrchestrationMode = 'SEQUENTIAL' | 'PARALLEL' | 'HIERARCHICAL';
export type TeamStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type MemberRole = 'LEADER' | 'MEMBER';

export interface AgentTeam {
  id?: number;
  name: string;
  description?: string;
  orchestrationMode: OrchestrationMode;
  status: TeamStatus;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  members?: AgentTeamMember[];
}

export interface AgentTeamMember {
  id?: number;
  teamId?: number;
  agentId: number;
  role: MemberRole;
  executionOrder?: number;
  agentName?: string;
}

export interface ExecutionRecord {
  id?: number;
  teamId?: number;
  input?: Record<string, any>;
  output?: Record<string, any>;
  status?: string;
  errorMessage?: string;
  durationMs?: number;
  createdAt?: string;
}

// ==================== AgentTeam API ====================
export const agentTeamApi = {
  // Team CRUD
  list: () => request.get<AgentTeam[]>('/agent-team/list'),
  get: (id: number) => request.get<AgentTeam>(`/agent-team/${id}`),
  create: (data: Partial<AgentTeam>) => request.post<{ id: number }>('/agent-team/create', data),
  update: (id: number, data: Partial<AgentTeam>) => request.put(`/agent-team/${id}`, data),
  delete: (id: number) => request.delete(`/agent-team/${id}`),

  // Team execution
  execute: (id: number, input: Record<string, any>) =>
    request.post<ExecutionRecord>(`/agent-team/${id}/execute`, { input }),
  getExecutions: (id: number) => request.get<ExecutionRecord[]>(`/agent-team/${id}/executions`),

  // Team members
  addMember: (teamId: number, data: { agentId: number; role: MemberRole; executionOrder?: number }) =>
    request.post<{ id: number }>(`/agent-team/${teamId}/member`, data),
  removeMember: (teamId: number, memberId: number) =>
    request.delete(`/agent-team/${teamId}/member/${memberId}`),
};
