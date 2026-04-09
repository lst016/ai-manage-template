import request from './request';

export interface AuditArchive {
  id?: number;
  originalId?: number;
  tenantId?: number;
  tableName?: string;
  operation?: string;
  recordId?: string;
  oldValue?: string;
  newValue?: string;
  userId?: number;
  username?: string;
  ipAddress?: string;
  details?: string;
  createdAt?: string;
  archivedAt?: string;
  archiveBatch?: string;
}

export const auditArchiveApi = {
  list: (tenantId?: number, page = 0, size = 20) =>
    request.get<{ content: AuditArchive[]; totalElements: number }>(
      '/audit-archive/list',
      { params: { tenantId, page, size } }
    ),

  stats: () =>
    request.get<{ archived30days: number; totalArchived: number }>('/audit-archive/stats'),

  triggerArchive: (retentionDays: number, batchSize: number) =>
    request.post<{ archivedCount: number }>('/audit-archive/trigger', null, {
      params: { retentionDays, batchSize },
    }),
};
