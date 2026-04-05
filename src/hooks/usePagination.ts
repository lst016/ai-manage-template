import { useState, useCallback, useEffect, useRef } from 'react'
import request from '@/request'

interface PaginationData<T> {
  totalCount: number
  items: T[]
  currentPage: number
}

interface PaginationOptions {
  mode: 'table' | 'scroll'
  dataReverse?: boolean
  pageSize?: number
  noPrefix?: boolean
  auto?: boolean
}

interface PaginationState {
  currentPage: number
  pageSize: number
  totalItems: number
  totalPages: number
  loading: boolean
  initialized: boolean
  noPrefix: boolean
  sortConditions: unknown[]
}

export function usePagination<T>(fetchUrl: string, options: PaginationOptions = { mode: 'table' }) {
  const [state, setState] = useState<PaginationState>({
    currentPage: 1,
    pageSize: options.pageSize ?? 30,
    totalItems: 0,
    totalPages: 0,
    loading: false,
    initialized: false,
    noPrefix: options.noPrefix ?? false,
    sortConditions: []
  })
  const [data, setData] = useState<T[]>([])
  const stateRef = useRef(state)
  stateRef.current = state

  // Transform sortConditions to orders format for backend
  const transformToOrders = (sortConditions: unknown[]) => {
    if (!Array.isArray(sortConditions) || sortConditions.length === 0) return []
    return sortConditions.map((s: any) => ({
      field: s.column ?? s.field,
      sort: s.asc === true ? 'ASC' : s.asc === false ? 'DESC' : (s.sort ?? 'ASC')
    }))
  }

  const getParam = useCallback((params?: Record<string, unknown>) => ({
    page: stateRef.current.currentPage,
    pageSize: stateRef.current.pageSize,
    param: params ?? {},
    // Transform sortConditions to orders for backend API compatibility
    orders: transformToOrders(stateRef.current.sortConditions)
  }), [])

  /** 分页列表 URL：requestPath/list（.do 由 request 拦截器统一追加） */
  const listUrl = fetchUrl ? `${fetchUrl.replace(/\/$/, '')}/list` : ''

  const fetchDataInner = useCallback(
    async (reset: boolean, params?: Record<string, unknown>, cb?: (data: PaginationData<T> | null) => void) => {
      setState((s) => ({ ...s, loading: true }))
      try {
        const res = await request.post(listUrl, getParam(params)) as PaginationData<T> | null
        if (!res) {
          setState((s) => ({ ...s, loading: false }))
          return
        }
        const { totalCount = 0, items = [], currentPage } = res
        const pageSize = stateRef.current.pageSize
        const totalPages = Math.ceil(totalCount / pageSize)
        setState((s) => ({
          ...s,
          totalItems: totalCount,
          totalPages,
          currentPage: currentPage ?? s.currentPage,
          loading: false,
          initialized: true
        }))
        if (reset || options.mode === 'table') {
          setData(items)
        } else {
          setData((prev) =>
            options.dataReverse ? [...(items ?? []), ...prev] : [...prev, ...(items ?? [])]
          )
        }
        cb?.(res)
      } catch {
        setState((s) => ({ ...s, loading: false }))
      }
    },
    [listUrl, getParam, options.mode, options.dataReverse]
  )

  const pageSearch = useCallback(
      (params?: Record<string, unknown>, cb?: (data: PaginationData<T> | null) => void) => {
        setState((s) => ({ ...s, currentPage: 1 }))
        stateRef.current = { ...stateRef.current, currentPage: 1 }
        fetchDataInner(true, params, cb)
      },
    [fetchDataInner]
  )

  const gotoPage = useCallback(
    (page: number, params?: Record<string, unknown>) => {
      if (page < 1 || page > stateRef.current.totalPages) return
      setState((s) => ({ ...s, currentPage: page }))
      stateRef.current = { ...stateRef.current, currentPage: page }
      fetchDataInner(true, params)
    },
    [fetchDataInner]
  )

  const tableChange = useCallback(
    (
      next: Partial<Pick<PaginationState, 'currentPage' | 'pageSize' | 'sortConditions'>>,
      params?: Record<string, unknown>
    ) => {
      setState((s) => ({ ...s, ...next }))
      stateRef.current = { ...stateRef.current, ...next }
      fetchDataInner(true, params)
    },
    [fetchDataInner]
  )

  const next = useCallback(
    (params?: Record<string, unknown>, cb?: (data: PaginationData<T> | null) => void) => {
      const s = stateRef.current
      if (!s.initialized) {
        fetchDataInner(true, params, cb)
        setState((prev) => ({ ...prev, initialized: true }))
        return
      }
      if (s.currentPage < s.totalPages) {
        setState((prev) => ({ ...prev, currentPage: prev.currentPage + 1 }))
        stateRef.current = { ...s, currentPage: s.currentPage + 1 }
        fetchDataInner(false, params, cb)
      }
    },
    [fetchDataInner]
  )

  const reset = useCallback(() => {
    setState((s) => ({
      ...s,
      currentPage: 1,
      totalItems: 0,
      totalPages: 0,
      loading: false,
      initialized: false
    }))
    stateRef.current = { ...stateRef.current, currentPage: 1, totalItems: 0, totalPages: 0, loading: false, initialized: false }
    setData([])
  }, [])

  useEffect(() => {
    if (!fetchUrl) return
    if (options.auto === false) return
    if (options.mode === 'table') fetchDataInner(true)
  }, [fetchUrl])

  return {
    paginationState: state,
    paginatedData: data,
    gotoPage,
    next,
    reset,
    paginationParam: getParam,
    pageSearch,
    tableChange
  }
}
