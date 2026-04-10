import axios from 'axios'
import type {AxiosInstance, AxiosRequestConfig} from 'axios'
import {message} from 'antd'
import type {ResultBean} from '@/types/global'
import {toWooLoginPage} from '@/utils/wooUtils'

const globalURLStore: Record<string, number> = {}
const returnFullResponse = false

interface TypedRequest extends Omit<AxiosInstance, 'request' | 'get' | 'delete' | 'head' | 'post' | 'put' | 'patch'> {
  request<T = unknown, R = T>(config: AxiosRequestConfig): Promise<R>
  get<T = unknown, R = T>(url: string, config?: AxiosRequestConfig): Promise<R>
  delete<T = unknown, R = T>(url: string, config?: AxiosRequestConfig): Promise<R>
  head<T = unknown, R = T>(url: string, config?: AxiosRequestConfig): Promise<R>
  post<T = unknown, R = T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<R>
  put<T = unknown, R = T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<R>
  patch<T = unknown, R = T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<R>
}

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_API_BASE,
  timeout: 150000,
})

function handleFetchError(url: string) {
  globalURLStore[url] = (globalURLStore[url] ?? 0) + 1
}

function isResultBean(payload: unknown): payload is ResultBean<unknown> {
  return payload != null
    && typeof payload === 'object'
    && 'code' in payload
    && typeof (payload as {code?: unknown}).code === 'number'
}

axiosInstance.interceptors.request.use((config) => {
  const timeZone = localStorage.getItem('timeZone')
  const userId = localStorage.getItem('userId')
  if (timeZone != null) (config.headers as Record<string, string>)['timeZone'] = timeZone
  if (userId != null) (config.headers as Record<string, string>)['userId'] = userId
  if (config.method?.toLowerCase() === 'get' && config.data && typeof config.data === 'object') {
    const params = new URLSearchParams()
    Object.entries(config.data).forEach(([key, value]) => {
      if (value !== null && value !== undefined) params.append(key, String(value))
    })
    config.params = {...config.params, ...Object.fromEntries(params)}
    delete config.data
  }
  return config
})

axiosInstance.interceptors.response.use(
  ((res: any) => {
    const payload = res.data as unknown

    if (isResultBean(payload)) {
      if (payload.code !== 0) {
        handleFetchError(res.config.url ?? '')
        message.error(payload.message ?? (typeof payload.data === 'string' ? payload.data : '未知错误'))
        return Promise.reject(payload.message ?? payload.data)
      }
      if (returnFullResponse) return payload
      return payload.data
    }

    if (returnFullResponse) return res
    return payload
  }) as any,
  (err) => {
    const url = err.config?.url ?? ''
    handleFetchError(url)
    if (err.response?.status === 401) {
      toWooLoginPage()
      message.error(window.__USE_EN__ ? 'Unauthorized, redirecting...' : '无权限，跳转登录页')
      window.location.href = '/login'
    }
    message.error(err.message ?? '请求错误')
    return Promise.reject(err)
  }
)

const request = axiosInstance as TypedRequest

export default request
