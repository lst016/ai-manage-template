import request from './request';

export interface Recommendation {
  type: 'TABLE' | 'QUERY' | 'WORKFLOW' | 'GUIDANCE';
  item: string;
  title: string;
  description: string;
  score: number;
}

export const recommendationApi = {
  list: (params?: { userId?: number; context?: string }) =>
    request.get<{ list: Recommendation[] }>('/api/recommendation/list', { params }),

  click: (data: {
    recommendType: string;
    recommendItem: string;
    context?: string;
  }) => request.post('/api/recommendation/click', data),
};
