import request from './request';

export const fieldHistoryApi = {
  list: (params?: { tableName?: string; recordId?: number; page?: number; size?: number }) =>
    request.get<any>('/api/field-history/list', { params }),
  create: (data: any) => request.post<any>('/api/field-history/create', data),
};
