import request from './request'

export type NotificationSource = 'system' | 'email' | 'wechat' | 'dingtalk'
export type NotificationPriority = 'HIGH' | 'NORMAL' | 'LOW' | string

export interface NotificationItem {
  id: number
  userId: number
  title: string
  content?: string
  source: NotificationSource
  priority?: NotificationPriority
  isRead?: boolean
  readAt?: string
  createdAt?: string
}

export interface NotificationPreference {
  id?: number
  userId?: number
  channel: NotificationSource
  enabled?: boolean
  quietHoursStart?: string
  quietHoursEnd?: string
  createdAt?: string
  updatedAt?: string
}

function getBody<T>(response: T | { data: T; status?: number; headers?: unknown }): T {
  if (response && typeof response === 'object' && 'status' in response && 'headers' in response && 'data' in response) {
    return (response as { data: T }).data
  }
  return response as T
}

export function isNotificationRead(item: Pick<NotificationItem, 'isRead'>): boolean {
  return item.isRead === true
}

export const notificationHubApi = {
  async list(params?: { page?: number; size?: number; userId?: number }) {
    const userId = params?.userId ?? 0
    const body = getBody<NotificationItem[]>(await request.get('/api/notification-hub/list', { params: { userId, unreadOnly: false } }))
    return {
      items: Array.isArray(body) ? body : [],
      total: Array.isArray(body) ? body.length : 0
    }
  },

  async markRead(id: number) {
    return getBody<NotificationItem>(await request.put(`/api/notification-hub/${id}/read`, {}))
  },

  async markAllRead(params?: { userId?: number }) {
    return getBody<unknown>(await request.put('/api/notification-hub/read-all', {}, { params: { userId: params?.userId ?? 0 } }))
  },

  async getUnreadCount(params?: { userId?: number }) {
    const body = getBody<{ count: number }>(await request.get('/api/notification-hub/unread-count', { params: { userId: params?.userId ?? 0 } }))
    return body.count ?? 0
  },

  async sendNotification(payload: { userId: number; title: string; content?: string; source?: string; priority?: string }) {
    return getBody<NotificationItem>(await request.post('/api/notification-hub/send', payload))
  },

  async getPreference(channel?: string) {
    // Get all preferences for user 0 (backend returns per-user, we filter client-side)
    const all = getBody<NotificationPreference[]>(await request.get('/api/notification-hub/preference', { params: { userId: 0 } }))
    if (channel) {
      return all.find(p => p.channel === channel)
    }
    return all
  },

  async savePreference(payload: NotificationPreference & { userId?: number }) {
    return getBody<NotificationPreference>(await request.put('/api/notification-hub/preference', { ...payload, userId: payload.userId ?? 0 }))
  }
}
