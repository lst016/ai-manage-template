import request from './request';

export interface NotificationTemplate {
  id?: number;
  name: string;
  type?: string; // EMAIL, SMS, WEBHOOK, IN_SITE
  subject?: string;
  content: string;
  variables?: string; // JSON array of variable names
  isActive?: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const notificationTemplateApi = {
  list: () => request.get<NotificationTemplate[]>('/notification-template/list'),
  active: () => request.get<NotificationTemplate[]>('/notification-template/active'),
  get: (id: number) => request.get<NotificationTemplate>(`/notification-template/${id}`),
  create: (data: Partial<NotificationTemplate>) => request.post<NotificationTemplate>('/notification-template/create', data),
  update: (id: number, data: Partial<NotificationTemplate>) => request.put<NotificationTemplate>(`/notification-template/${id}`, data),
  delete: (id: number) => request.delete(`/notification-template/${id}`),
};
