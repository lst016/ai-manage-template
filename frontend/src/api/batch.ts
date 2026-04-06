import request from './request';

export const batchDelete = (tableName: string, ids: number[]) =>
  request.post('/api/batch/delete', { tableName, ids });

export const batchUpdate = (tableName: string, ids: number[], fields: Record<string, any>) =>
  request.post('/api/batch/update', { tableName, ids, fields });

export const getBatchHistory = (page: number, pageSize: number) =>
  request.get('/api/batch/history', { params: { page, pageSize } });
