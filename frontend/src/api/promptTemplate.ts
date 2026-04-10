import { request } from './request';

export interface PromptTemplate {
  id?: number;
  name: string;
  description?: string;
  templateContent: string; // 支持 {{variable}} 变量
  variables?: string; // JSON格式变量定义
  version?: number;
  isActive?: boolean;
  category?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PromptRenderRequest {
  variables: Record<string, string>;
}

export const promptTemplateApi = {
  list: () => request.get<PromptTemplate[]>('/prompt-template/list'),
  active: () => request.get<PromptTemplate[]>('/prompt-template/active'),
  get: (id: number) => request.get<PromptTemplate>(`/prompt-template/${id}`),
  create: (data: Partial<PromptTemplate>) => request.post<{ id: number }>('/prompt-template/create', data),
  update: (id: number, data: Partial<PromptTemplate>) => request.put(`/prompt-template/${id}`, data),
  delete: (id: number) => request.delete(`/prompt-template/${id}`),
  byCategory: (category: string) => request.get<PromptTemplate[]>(`/prompt-template/category/${category}`),
  search: (keyword: string) => request.get<PromptTemplate[]>(`/prompt-template/search?keyword=${encodeURIComponent(keyword)}`),
  toggle: (id: number) => request.put(`/prompt-template/${id}/toggle`),
  render: (id: number, variables: Record<string, string>) =>
    request.post<string>(`/prompt-template/${id}/render`, { variables }),
};
