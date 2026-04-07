import axios from 'axios'
import {message} from 'antd'
import type {ResultBean} from '@/types/global'
import {toWooLoginPage} from '@/utils/wooUtils'

const globalURLStore: Record<string, number> = {}
const returnFullResponse = false

const request = axios.create({
  baseURL: import.meta.env.VITE_APP_API_BASE,
  timeout: 150000
})

function handleFetchError(url: string) {
  globalURLStore[url] = (globalURLStore[url] ?? 0) + 1
}

request.interceptors.request.use((config) => {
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

request.interceptors.response.use(
  (res) => {
    const data = res.data as ResultBean<unknown> | undefined
    if (data && data.code !== 0) {
      handleFetchError(res.config.url ?? '')
      message.error(data.message ?? (data.data as string) ?? '未知错误')
      return Promise.reject(data.message ?? data.data)
    }
    if (returnFullResponse && data != null && typeof data === 'object') return data
    return data != null && typeof data === 'object' && 'data' in data ? (data as ResultBean).data : res.data
  },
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

export default request
