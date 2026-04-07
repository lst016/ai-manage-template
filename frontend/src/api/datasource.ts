import { request } from './request';

export interface DataSource {
  id?: number;
  name: string;
  type: 'mysql' | 'postgresql' | 'api';
  config: string;
  createdAt?: string;
  updatedAt?: string;
}

export const dataSourceApi = {
  list: () => request.get<DataSource[]>('/datasource/list'),
  get: (id: number) => request.get<DataSource>(`/datasource/${id}`),
  create: (data: Partial<DataSource>) => request.post<{ id: number }>('/datasource/create', data),
  update: (id: number, data: Partial<DataSource>) => request.put(`/datasource/${id}`, data),
  delete: (id: number) => request.delete(`/datasource/${id}`),
  test: (data: Partial<DataSource>) => request.post<{ success: boolean }>('/datasource/test', data),
};
