import request from './request';

export interface AiTask {
  id?: number;
  name: string;
  taskType: 'report.generate' | 'data.analyze' | 'natural.query';
  status?: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  inputData?: string;
  resultData?: string;
  errorMessage?: string;
  progress?: number;
  createdBy?: number;
  startTime?: string;
  endTime?: string;
}

export const aiTaskApi = {
  list: (page = 0, size = 20, createdBy?: number) =>
    request.get<{ content: AiTask[]; totalElements: number }>('/api/ai-task/list', { params: { page, size, createdBy } }),
  getById: (id: number) => request.get<AiTask>(`/api/ai-task/${id}`),
  create: (data: AiTask) => request.post<AiTask>('/api/ai-task/create', data),
  cancel: (id: number) => request.post(`/api/ai-task/${id}/cancel`),
};
