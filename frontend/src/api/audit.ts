import request from './request';

export interface AuditLog {
  id: number;
  userId: number;
  userName?: string;
  operation: string;
  tableName?: string;
  recordId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  // Extended fields from V21.0
  executionTime?: number; // ms
  status?: string; // SUCCESS/FAIL
}

export interface AuditLogQuery {
  page?: number;
  size?: number;
  userId?: number;
  operation?: string;
  tableName?: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  keyword?: string;
}

export interface AuditPageResult {
  content: AuditLog[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export const auditApi = {
  list: (params: AuditLogQuery) =>
    request.get<AuditPageResult>('/audit/log/list', { params }),
  getDetail: (id: number) =>
    request.get<AuditLog>(`/audit/log/${id}`),
  export: (params: AuditLogQuery) =>
    request.get('/audit/export', { params, responseType: 'blob' }),
};
