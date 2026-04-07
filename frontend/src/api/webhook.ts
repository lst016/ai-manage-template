import request from './request';

export interface Webhook {
  id?: number;
  name: string;
  targetUrl: string;
  eventType: string;
  tableName?: string;
  secretKey?: string;
  headers?: string;
  status?: 'ACTIVE' | 'PAUSED' | 'FAILED';
  retryCount?: number;
  maxRetries?: number;
  createdBy?: number;
  createdAt?: string;
}

export const webhookApi = {
  list: () => request.get<Webhook[]>('/api/webhook/list'),
  getById: (id: number) => request.get<Webhook>(`/api/webhook/${id}`),
  create: (data: Webhook) => request.post<Webhook>('/api/webhook/create', data),
  update: (id: number, data: Webhook) => request.put<Webhook>(`/api/webhook/${id}`, data),
  delete: (id: number) => request.delete(`/api/webhook/${id}`),
  toggle: (id: number) => request.post<Webhook>(`/api/webhook/${id}/toggle`),
  test: (id: number) => request.post<{ success: boolean; message?: string; error?: string }>(`/api/webhook/${id}/test`),
};
