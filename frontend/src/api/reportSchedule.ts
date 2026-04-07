import request from './request';

export interface ReportSchedule {
  id?: number;
  scheduleName: string;
  tableName: string;
  cronExpr: string;
  enabled: boolean;
  notificationChannel: string;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateScheduleRequest {
  scheduleName: string;
  tableName: string;
  cronExpr: string;
  enabled: boolean;
  notificationChannel: string;
}

export const reportScheduleApi = {
  list: () =>
    request.get<{ success: boolean; data: ReportSchedule[] }>('/api/report-schedule/list'),

  create: (data: CreateScheduleRequest) =>
    request.post<{ success: boolean; data: ReportSchedule }>('/api/report-schedule/create', data),

  update: (id: number, data: Partial<CreateScheduleRequest>) =>
    request.put<{ success: boolean; data: ReportSchedule }>(`/api/report-schedule/${id}`, data),

  remove: (id: number) =>
    request.delete<{ success: boolean }>(`/api/report-schedule/${id}`),

  toggle: (id: number) =>
    request.post<{ success: boolean; data: ReportSchedule }>(`/api/report-schedule/${id}/toggle`),

  trigger: (id: number) =>
    request.post<{ success: boolean; data: { report: string } }>(`/api/report-schedule/${id}/trigger`),
};
