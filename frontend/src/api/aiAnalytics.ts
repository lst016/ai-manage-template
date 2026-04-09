import request from './request'

export interface AiInsight {
  id: number
  tableName: string
  insightType: string
  content: string
  dataSnapshot?: string
  generatedAt?: string
  isRead?: boolean
  userId?: number
}

function getBody<T>(response: T | { data: T; status?: number; headers?: unknown }): T {
  if (response && typeof response === 'object' && 'status' in response && 'headers' in response && 'data' in response) {
    return (response as { data: T }).data
  }
  return response as T
}

export function parseInsightMetrics(metrics?: string | Record<string, unknown> | null): Record<string, string | number> {
  if (!metrics) return {}
  if (typeof metrics === 'object') return metrics as Record<string, string | number>
  try {
    const parsed = JSON.parse(metrics)
    return typeof parsed === 'object' && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

export const aiAnalyticsApi = {
  async list(params?: { tableName?: string; userId?: number }) {
    const body = getBody<AiInsight[]>(await request.get('/api/ai-analytics/insights', { params }))
    return {
      items: Array.isArray(body) ? body : []
    }
  },

  async generateInsight(tableName: string, userId: number = 0) {
    return getBody<Record<string, unknown>>(await request.get(`/api/ai-analytics/analyze/${encodeURIComponent(tableName)}`, { params: { userId } }))
  },

  async analyzeTable(tableName: string, userId: number = 0) {
    return getBody<Record<string, unknown>>(await request.get(`/api/ai-analytics/analyze/${encodeURIComponent(tableName)}`, { params: { userId } }))
  },

  async generateReport(tableName: string, filters?: Record<string, unknown>, userId: number = 0) {
    return getBody<string>(await request.get(`/api/ai-analytics/report/${encodeURIComponent(tableName)}`, { params: { ...filters, userId } }))
  },

  async getUnreadInsights(userId: number = 0) {
    return getBody<AiInsight[]>(await request.get('/api/ai-analytics/insights/unread', { params: { userId } }))
  },

  async markAsRead(id: number) {
    return getBody<Record<string, unknown>>(await request.put(`/api/ai-analytics/insight/${id}/read`, {}))
  },

  async getJobs() {
    return getBody<Record<string, unknown>[]>(await request.get('/api/ai-analytics/jobs'))
  }
}
