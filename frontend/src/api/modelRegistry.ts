import { request } from './request';

export interface ModelRegistry {
  id?: number;
  modelKey: string;
  modelName: string;
  provider: string;
  endpoint?: string;
  apiKeyEncrypted?: string;
  description?: string;
  contextWindow?: number;
  capabilities?: string; // JSON
  costPer1kInput?: number;
  costPer1kOutput?: number;
  avgLatencyMs?: number;
  accuracyScore?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ModelStats {
  avgLatencyMs: number;
  accuracyScore: number;
  executionCount?: number;
}

export const modelRegistryApi = {
  list: () => request.get<ModelRegistry[]>('/model-registry/list'),
  active: () => request.get<ModelRegistry[]>('/model-registry/active'),
  get: (id: number) => request.get<ModelRegistry>(`/model-registry/${id}`),
  getByKey: (modelKey: string) => request.get<ModelRegistry>(`/model-registry/key/${encodeURIComponent(modelKey)}`),
  create: (data: Partial<ModelRegistry>) => request.post<{ id: number }>('/model-registry/create', data),
  update: (id: number, data: Partial<ModelRegistry>) => request.put(`/model-registry/${id}`, data),
  delete: (id: number) => request.delete(`/model-registry/${id}`),
  byProvider: (provider: string) => request.get<ModelRegistry[]>(`/model-registry/provider/${encodeURIComponent(provider)}`),
  toggle: (id: number) => request.put(`/model-registry/${id}/toggle`),
  updateStats: (id: number, stats: Partial<ModelStats>) => request.put(`/model-registry/${id}/stats`, stats),
  compare: (ids: number[]) => request.post<ModelRegistry[]>('/model-registry/compare', { ids }),
};
