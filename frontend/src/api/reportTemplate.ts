import { request } from './request';

export interface ReportTemplate {
  id?: number;
  name: string;
  type?: string;
  content?: string;
  config?: string;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReportPreview {
  success: boolean;
  template?: ReportTemplate;
  html?: string;
  message?: string;
}

export const reportTemplateApi = {
  list: () => request.get<ReportTemplate[]>('/report-template/list'),
  get: (id: number) => request.get<ReportTemplate>(`/report-template/${id}`),
  create: (data: Partial<ReportTemplate>) => request.post<{ id: number }>('/report-template/create', data),
  update: (id: number, data: Partial<ReportTemplate>) => request.put(`/report-template/${id}`, data),
  delete: (id: number) => request.delete(`/report-template/${id}`),
  preview: (id: number) => request.get<ReportPreview>(`/report-template/${id}/preview`),
};
