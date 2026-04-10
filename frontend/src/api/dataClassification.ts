import request from './request';
import type { Result } from './request';

// ============== 类型定义 ==============
export type SensitivityLevel = 'public' | 'internal' | 'confidential' | 'secret';

export interface DataClassificationDTO {
  id?: number;
  tableName: string;
  databaseName?: string;
  sensitivityLevel: SensitivityLevel;
  containsPii?: boolean;
  containsFinancial?: boolean;
  containsHealth?: boolean;
  lastScannedAt?: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DataClassificationListParams {
  page: number;
  size: number;
  sensitivityLevel?: SensitivityLevel;
  containsPii?: boolean;
  keyword?: string;
}

export interface DataClassificationListResult {
  list: DataClassificationDTO[];
  total: number;
  page: number;
  size: number;
}

export interface ScanResult {
  tableName: string;
  sensitivityLevel: SensitivityLevel;
  containsPii: boolean;
  containsFinancial: boolean;
  containsHealth: boolean;
  columns: string[];
}

// ============== API 方法 ==============
export const dataClassificationApi = {
  // 分页列表
  list: (params: DataClassificationListParams) =>
    request.get<Result<DataClassificationListResult>>('/api/data-classification/list', { params }),

  // 获取详情
  get: (id: number) =>
    request.get<Result<DataClassificationDTO>>(`/api/data-classification/${id}`),

  // 创建
  create: (data: Partial<DataClassificationDTO>) =>
    request.post<Result<DataClassificationDTO>>('/api/data-classification/create', data),

  // 更新
  update: (id: number, data: Partial<DataClassificationDTO>) =>
    request.put<Result<DataClassificationDTO>>(`/api/data-classification/${id}`, data),

  // 删除
  delete: (id: number) =>
    request.delete<Result<void>>(`/api/data-classification/${id}`),

  // 扫描表
  scan: (tableName: string) =>
    request.post<Result<ScanResult>>(`/api/data-classification/scan/${tableName}`),

  // 批量更新敏感度
  batchUpdate: (data: { ids: number[]; sensitivityLevel: SensitivityLevel }) =>
    request.post<Result<void>>('/api/data-classification/batch-update', data),
};
