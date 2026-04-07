import { request } from './request';

export interface DashboardCard {
  id?: number;
  dashboardId?: number;
  cardType: 'chart' | 'metric' | 'table';
  title: string;
  chartConfig?: string;
  queryConfig?: string;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
}

export interface Dashboard {
  id?: number;
  name: string;
  description?: string;
  layoutConfig?: string;
  datasourceId?: number;
  cards?: DashboardCard[];
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const dashboardApi = {
  list: () => request.get<Dashboard[]>('/dashboard/list'),
  get: (id: number) => request.get<Dashboard>(`/dashboard/${id}`),
  create: (data: Partial<Dashboard>) => request.post<{ id: number }>('/dashboard/create', data),
  update: (id: number, data: Partial<Dashboard>) => request.put(`/dashboard/${id}`, data),
  delete: (id: number) => request.delete(`/dashboard/${id}`),
};
