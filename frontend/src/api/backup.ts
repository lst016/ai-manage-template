import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export interface BackupDTO {
  id?: number;
  backupName: string;
  backupType: 'full' | 'incremental' | 'config' | 'data';
  status?: 'pending' | 'running' | 'completed' | 'failed';
  filePath?: string;
  fileSize?: number;
  createdBy?: string;
  createdAt?: string;
  completedAt?: string;
  description?: string;
  errorMessage?: string;
}

export interface BackupListParams {
  page: number;
  size: number;
  status?: string;
  backupType?: string;
  keyword?: string;
}

export interface BackupListResult {
  list: BackupDTO[];
  total: number;
  page: number;
  size: number;
}

export interface MigrationExportResult {
  fileName: string;
  filePath: string;
  recordCount: number;
  exportedAt: string;
}

export interface MigrationImportParams {
  data: any;
  strategy: 'upsert' | 'replace' | 'skip';
}

// ============== API 方法 ==============
export const backupApi = {
  // 分页列表
  list: (params: BackupListParams) =>
    request.get<Result<BackupListResult>>('/api/backup/list', { params }),

  // 获取详情
  get: (id: number) =>
    request.get<Result<BackupDTO>>(`/api/backup/${id}`),

  // 创建备份
  create: (data: { backupType: string; createdBy?: string; backupName?: string; description?: string }) =>
    request.post<Result<BackupDTO>>('/api/backup/create', data),

  // 删除备份
  delete: (id: number) =>
    request.delete<Result<void>>(`/api/backup/${id}`),

  // 执行备份
  execute: (id: number) =>
    request.post<Result<BackupDTO>>(`/api/backup/${id}/execute`),

  // 最近备份
  recent: () =>
    request.get<Result<BackupDTO[]>>('/api/backup/recent'),
};

// ============== 数据迁移 API ==============
export const migrationApi = {
  // 导出全量数据
  export: () =>
    request.get<Result<MigrationExportResult>>('/api/migration/export', {
      responseType: 'blob',
    }),

  // 导入数据
  import: (data: MigrationImportParams) =>
    request.post<Result<{ imported: number; skipped: number; errors: number }>>('/api/migration/import', data),
};
