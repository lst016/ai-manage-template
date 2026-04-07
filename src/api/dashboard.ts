import request from '@/request';

export interface DashboardCard {
  id?: number;
  dashboardId?: number;
  cardType: 'chart' | 'metric' | 'table';
  title?: string;
  chartConfig?: any;
  queryConfig?: any;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  sortOrder?: number;
}

export interface Dashboard {
  id?: number;
  name: string;
  description?: string;
  layoutConfig?: any;
  datasourceId?: number;
  cards?: DashboardCard[];
}

export const dashboardApi = {
  list: () => request.get<Dashboard[]>('/api/dashboard/list'),
  getById: (id: number) => request.get<Dashboard>(`/api/dashboard/${id}`),
  get: (id: number) => request.get<Dashboard>(`/api/dashboard/${id}`),
  create: (data: Dashboard) => request.post<{id: number}>('/api/dashboard/create', data),
  update: (id: number, data: Dashboard) => request.put(`/api/dashboard/${id}`, data),
  delete: (id: number) => request.delete(`/api/dashboard/${id}`),
  getCards: (dashboardId: number) => request.get<DashboardCard[]>(`/api/dashboard/${dashboardId}/cards`),
  createCard: (dashboardId: number, data: DashboardCard) => 
    request.post<{id: number}>(`/api/dashboard/${dashboardId}/card`, data),
  updateCard: (cardId: number, data: DashboardCard) => 
    request.put(`/api/dashboard/card/${cardId}`, data),
  deleteCard: (cardId: number) => 
    request.delete(`/api/dashboard/card/${cardId}`),
  query: (dashboardId: number, sql: string) => 
    request.post('/api/dashboard/query', { dashboardId, sql }),
};
