import request from '@/request';

export type DataSourceType = 'MYSQL' | 'POSTGRESQL' | 'API';

export interface DataSource {
  id?: number;
  name: string;
  type: DataSourceType;
  config?: any;
}

export const datasourceApi = {
  list: () => request.get<DataSource[]>('/api/datasource/list'),
  getById: (id: number) => request.get<DataSource>(`/api/datasource/${id}`),
  get: (id: number) => request.get<DataSource>(`/api/datasource/${id}`),
  create: (data: DataSource) => request.post<{id: number}>('/api/datasource/create', data),
  update: (id: number, data: DataSource) => request.put(`/api/datasource/${id}`, data),
  delete: (id: number) => request.delete(`/api/datasource/${id}`),
  test: (data: DataSource) => request.post<{success: boolean}>('/api/datasource/test', data),
};
