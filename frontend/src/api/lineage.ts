import request, { Result } from './request';

export const lineageApi = {
  list: () => request.get<any[]>('/api/lineage/list'),
  byTable: (tableName: string) => request.get<any[]>(`/api/lineage/table/${tableName}`),
  graph: (tableName: string) => request.get<any>(`/api/lineage/graph/${tableName}`),
  create: (data: any) => request.post<any>('/api/lineage/create', data),
  update: (id: number, data: any) => request.put<any>(`/api/lineage/${id}`, data),
  delete: (id: number) => request.delete<Result<void>>(`/api/lineage/${id}`),
};
