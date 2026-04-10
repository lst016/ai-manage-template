import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export interface SnapshotDTO {
  id?: number;
  snapshotName: string;
  snapshotType: 'full' | 'incremental' | 'differential';
  status: 'pending' | 'running' | 'completed' | 'failed';
  sourceCluster?: string;
  targetCluster?: string;
  indexPatterns?: string[];
  fileSize?: number;
  docCount?: number;
  createdBy?: string;
  createdAt?: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface SnapshotListParams {
  page: number;
  size: number;
  status?: string;
  snapshotType?: string;
  keyword?: string;
}

export interface SnapshotListResult {
  list: SnapshotDTO[];
  total: number;
  page: number;
  size: number;
}

export interface SnapshotCreateParams {
  snapshotName: string;
  snapshotType: 'full' | 'incremental' | 'differential';
  sourceCluster?: string;
  indexPatterns?: string[];
  description?: string;
}

export interface ReplicateParams {
  snapshotId: number;
  targetCluster: string;
  indices?: string[];
}

// ============== API 方法 ==============
export const backupApi = {
  // 快照列表
  listSnapshots: (params: SnapshotListParams) =>
    request.get<Result<SnapshotListResult>>('/api/backup/snapshot/list', { params }),

  // 创建快照
  createSnapshot: (data: SnapshotCreateParams) =>
    request.post<Result<SnapshotDTO>>('/api/backup/snapshot/create', data),

  // 获取快照详情
  getSnapshot: (id: number) =>
    request.get<Result<SnapshotDTO>>(`/api/backup/snapshot/${id}`),

  // 删除快照
  deleteSnapshot: (id: number) =>
    request.delete<Result<void>>(`/api/backup/snapshot/${id}`),

  // 执行快照
  executeSnapshot: (id: number) =>
    request.post<Result<SnapshotDTO>>(`/api/backup/snapshot/${id}/execute`),

  // 跨集群复制
  replicate: (data: ReplicateParams) =>
    request.post<Result<void>>('/api/backup/replicate', data),

  // 获取快照状态
  getSnapshotStatus: (id: number) =>
    request.get<Result<{ status: string; progress?: number }>>(`/api/backup/snapshot/${id}/status`),
};
