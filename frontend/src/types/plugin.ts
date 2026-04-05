// 插件类型定义

export type PluginType = 'RICH_TEXT' | 'IMAGE_UPLOADER' | 'CUSTOM'

export interface PluginRegistry {
  id?: number
  name: string
  code: string
  version: string
  description: string
  pluginType: PluginType
  configSchema: string
  enabled: boolean
  builtin?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface PageTemplate {
  id?: number
  name: string
  code: string
  category: string
  description: string
  thumbnail: string
  configSnapshot: string
  datasourceSnapshot: string
  tags: string
  builtin?: boolean
  createdAt?: string
  updatedAt?: string
}

// API 通用响应类型
export interface ApiResult<T> {
  code: number
  message: string
  data: T
}
