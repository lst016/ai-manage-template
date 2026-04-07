import request from './request';

export interface ReportRequest {
  tableName: string;
  filters?: Record<string, any>;
  timeRange?: string; // format: begin,end
}

export interface ReportResult {
  markdown: string;
  statistics: Record<string, any>;
  trends: Record<string, any>;
  suggestions: string[];
}

export interface PredictionResult {
  historicalData: number[];
  predictedData: number[];
  confidence: number;
}

export const reportApi = {
  generate: (data: ReportRequest) =>
    request.post<{ success: boolean; data: ReportResult }>('/api/ai/report/generate', data),

  forecast: (data: { data: number[]; periods?: number }) =>
    request.post<{ success: boolean; data: PredictionResult }>('/api/ai/prediction/forecast', data),

  // 导出 Markdown 报告（浏览器新窗口打开，直接下载 .md 文件）
  exportMarkdown: (tableName: string, filters?: Record<string, any>) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => params.append(k, String(v)));
    }
    const queryString = params.toString() ? '?' + params.toString() : '';
    window.open(`/api/ai/report/export/${tableName}${queryString}`, '_blank');
  },
};
