import request from './request'
import type { PluginRegistry, PageTemplate } from '../types/plugin'

export const pluginApi = {
  list: () => request.get<{ code: number; message: string; data: PluginRegistry[] }>('/api/plugin/list'),
  get: (id: number) => request.get<{ code: number; message: string; data: PluginRegistry }>(`/api/plugin/${id}`),
  register: (data: PluginRegistry) => request.post<{ code: number; message: string; data: PluginRegistry }>('/api/plugin/register', data),
  update: (id: number, data: PluginRegistry) => request.put<{ code: number; message: string; data: PluginRegistry }>(`/api/plugin/${id}`, data),
  delete: (id: number) => request.delete<{ code: number; message: string; data: boolean }>(`/api/plugin/${id}`),
  getByType: (type: string) => request.get<{ code: number; message: string; data: PluginRegistry[] }>(`/api/plugin/type/${type}`),
}

export const templateApi = {
  list: () => request.get<{ code: number; message: string; data: PageTemplate[] }>('/api/template/list'),
  get: (id: number) => request.get<{ code: number; message: string; data: PageTemplate }>(`/api/template/${id}`),
  create: (data: PageTemplate) => request.post<{ code: number; message: string; data: PageTemplate }>('/api/template/create', data),
  update: (id: number, data: PageTemplate) => request.put<{ code: number; message: string; data: PageTemplate }>(`/api/template/${id}`, data),
  delete: (id: number) => request.delete<{ code: number; message: string; data: boolean }>(`/api/template/${id}`),
  getByCategory: (category: string) => request.get<{ code: number; message: string; data: PageTemplate[] }>(`/api/template/category/${category}`),
  import: (jsonConfig: string) => request.post<{ code: number; message: string; data: PageTemplate }>('/api/template/import', { jsonConfig }),
  export: (id: number) => request.get<{ code: number; message: string; data: string }>(`/api/template/export/${id}`),
}
