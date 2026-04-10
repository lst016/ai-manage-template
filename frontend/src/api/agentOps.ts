import { request } from './request';

// ==================== Types ====================
export interface AgentStats {
  totalCalls?: number;
  successCount?: number;
  errorCount?: number;
  avgResponseTimeMs?: number;
  totalTokens?: number;
}

export interface TokenUsage {
  date?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export interface ResponseTimePercentile {
  p50?: number;
  p95?: number;
  p99?: number;
}

export interface MetricRecord {
  agentId: number;
  metricType: string;
  value: number;
  timestamp?: string;
}

// ==================== AgentOps API ====================
export const agentOpsApi = {
  // Stats
  getStats: (agentId: number) => request.get<AgentStats>(`/agent-ops/stats/${agentId}`),

  // Token usage
  getTokenUsage: (agentId: number) =>
    request.get<TokenUsage[]>(`/agent-ops/token-usage/${agentId}`),
  getTokenUsageDays: (agentId: number, days: number) =>
    request.get<TokenUsage[]>(`/agent-ops/token-usage/${agentId}/${days}`),

  // Response time
  getResponseTime: (agentId: number) =>
    request.get<ResponseTimePercentile>(`/agent-ops/response-time/${agentId}`),

  // Record metric
  record: (data: { agentId: number; metricType: string; value: number }) =>
    request.post('/agent-ops/record', data),

  // Get metrics by type
  getMetrics: (agentId: number, metricType: string) =>
    request.get<MetricRecord[]>(`/agent-ops/metrics/${agentId}/${metricType}`),
};
