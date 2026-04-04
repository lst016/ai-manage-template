import type { ReactNode } from 'react'

export interface NestedRoute {
  path: string
  title: string
  icon?: ReactNode
  index?: number
  children?: NestedRoute[]
  meta?: { showNestedHeader?: boolean }
}

export interface ResultBean<T = unknown> {
  code: number
  data: T
  message?: string
}

export type KeyCombination = [keyof KeyboardEvent, unknown]

export interface PageConfig {
  name: string // 页面标识符
  path: string // 页面路径
  title?: string // 页面标题
  params?: unknown // 页面参数
  closable?: boolean // 是否可以关闭
  content?: ReactNode // 页面内容（可以是组件、渲染函数或字符串）
  isDefault?: boolean // 是否为默认选中的标签页
  icon?: ReactNode // 页面图标
}
