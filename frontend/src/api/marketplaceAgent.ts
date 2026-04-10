import { request } from './request';

// ==================== Types ====================
export interface MarketplaceAgent {
  id?: number;
  agentId?: number;
  name: string;
  description?: string;
  category: string;
  price?: number;
  rating?: number;
  installCount?: number;
  isFeatured?: boolean;
  isInstalled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MarketplaceCategory {
  id?: number;
  name: string;
  count?: number;
}

// ==================== Marketplace API ====================
export const marketplaceAgentApi = {
  // List agents
  listAgents: () => request.get<MarketplaceAgent[]>('/marketplace/agents'),
  listFeatured: () => request.get<MarketplaceAgent[]>('/marketplace/featured'),
  listByCategory: (category: string) =>
    request.get<MarketplaceAgent[]>(`/marketplace/agents/category/${category}`),

  // Categories
  listCategories: () => request.get<MarketplaceCategory[]>('/marketplace/categories'),

  // Publish / Update
  publish: (data: { agentId: number; name: string; category: string; price?: number }) =>
    request.post<{ id: number }>('/marketplace/publish', data),
  updateAgent: (id: number, data: Partial<MarketplaceAgent>) =>
    request.put(`/marketplace/agent/${id}`, data),

  // Interactions
  rate: (id: number, rating: number) =>
    request.post(`/marketplace/agent/${id}/rate`, { rating }),
  install: (id: number) =>
    request.post(`/marketplace/agent/${id}/install`),
};
