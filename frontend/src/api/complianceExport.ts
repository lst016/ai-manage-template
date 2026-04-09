import request from './request';

export interface ComplianceExport {
  id?: number;
  tenantId?: number;
  exportType: string;
  format: string;
  title?: string;
  parameters?: string;
  status: string;
  filePath?: string;
  fileSize?: number;
  downloadCount?: number;
  errorMessage?: string;
  createdBy?: number;
  createdAt?: string;
  completedAt?: string;
}

export const complianceExportApi = {
  list: (tenantId?: number, page = 0, size = 20) =>
    request.get<{ content: ComplianceExport[]; totalElements: number }>(
      '/compliance-export/list',
      { params: { tenantId, page, size } }
    ),

  create: (data: {
    tenantId?: number;
    exportType: string;
    format: string;
    title?: string;
    parameters?: Record<string, unknown>;
    createdBy?: number;
  }) => request.post<ComplianceExport>('/compliance-export/create', data),

  download: (id: number) =>
    `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/compliance-export/download/${id}`,

  remove: (id: number) =>
    request.delete<{ success: boolean }>(`/compliance-export/${id}`),
};
