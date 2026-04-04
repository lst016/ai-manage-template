export interface ApiResult<T = unknown> {
  code: number
  data: T
  message?: string
}

export * from './form'
export * from './global'
export * from './pageMeta'
