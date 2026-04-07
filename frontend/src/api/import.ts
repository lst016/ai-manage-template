import request from './request';

export interface CreateTaskRequest {
  taskName: string;
  tableName: string;
}

export interface ImportPreview {
  headers: string[];
  rows: string[][];
}

export interface ImportTask {
  id: number;
  taskName: string;
  tableName: string;
  fileName?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  totalRows: number;
  importedRows: number;
  errorMessage?: string;
}

export const importApi = {
  createTask: (data: CreateTaskRequest) =>
    request.post<{ success: boolean; data: ImportTask }>('/api/import/create', data),

  uploadFile: (taskId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<{ success: boolean; data: ImportTask }>(
      `/api/import/upload/${taskId}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  },

  preview: (taskId: number) =>
    request.get<{ success: boolean; data: ImportPreview }>(`/api/import/preview/${taskId}`),

  aiMapping: (taskId: number) =>
    request.post<{ success: boolean; data: Record<string, string> }>(`/api/import/ai-mapping/${taskId}`),

  execute: (taskId: number, mappingConfig: Record<string, string>) =>
    request.post<{ success: boolean }>(`/api/import/execute/${taskId}`, { mappingConfig: JSON.stringify(mappingConfig) }),

  progress: (taskId: number) =>
    request.get<{ success: boolean; data: { status: string; progress: number } }>(`/api/import/progress/${taskId}`),
};
