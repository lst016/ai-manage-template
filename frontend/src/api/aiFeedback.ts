import request from './request';

export interface AiFeedback {
  id: number;
  queryText: string;
  generatedSql: string;
  rating: number;
  feedbackReason: string;
  tableName: string;
  executionTimeMs: number;
  resultCount: number;
  userId: number;
  createdAt: string;
}

export interface FeedbackStats {
  totalFeedback: number;
  positiveCount: number;
  negativeCount: number;
  avgExecutionTimeMs: number;
  accuracy: number;
  tableUsage: { tableName: string; count: number }[];
}

export const aiFeedbackApi = {
  submit: (data: {
    queryText?: string;
    generatedSql?: string;
    rating: number;
    feedbackReason?: string;
    tableName?: string;
    executionTimeMs?: number;
    resultCount?: number;
  }) => request.post('/api/ai-feedback/submit', data),

  list: (params?: { userId?: number; tableName?: string; page?: number; size?: number }) =>
    request.get('/api/ai-feedback/list', { params }),

  stats: () => request.get<FeedbackStats>('/api/ai-feedback/stats'),
};
