import api from './index';

export interface SystemMetrics {
  memory: {
    heapUsed: number;
    heapMax: number;
    nonHeapUsed: number;
  };
  threads: {
    count: number;
    peak: number;
    daemon: number;
  };
  requestCount: number;
  uptime: number;
}

export interface ApiResponse<T = any> {
  code: number;
  data: T;
  message?: string;
}

export const systemApi = {
  // 获取系统指标
  getMetrics: () => api.get<ApiResponse<SystemMetrics>>('/api/system/metrics'),

  // 清除缓存
  clearCache: () => api.post<ApiResponse>('/api/system/cache/clear'),

  // 系统健康检查
  health: () => api.get<ApiResponse>('/api/system/health'),

  // 清除前端缓存
  clearLocalCache: () => {
    localStorage.removeItem('ai_query_cache');
    sessionStorage.clear();
  },
};
