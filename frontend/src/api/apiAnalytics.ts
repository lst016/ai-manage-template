import request from './request';

export const apiAnalyticsApi = {
  overview: () => request.get<any>('/api/analytics/overview'),
  endpoints: () => request.get<any[]>('/api/analytics/endpoints'),
  history: (days?: number) => request.get<any>('/api/analytics/history', { params: { days } }),
};
