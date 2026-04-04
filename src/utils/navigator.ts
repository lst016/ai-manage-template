import { router } from '@/App'

const IFRAME_KEYS = ['isIframe', 'isIframeTabPage'] as const

export function getIframeParams(): Record<string, string> {
  const params = new URLSearchParams(window.location.search)
  const result: Record<string, string> = {}
  for (const key of IFRAME_KEYS) {
    const val = params.get(key)
    if (val) result[key] = val
  }
  return result
}

export function appendIframeParams(url: string): string {
  const iframe = getIframeParams()
  if (!Object.keys(iframe).length) return url
  const [base, qs] = url.split('?')
  const params = new URLSearchParams(qs ?? '')
  for (const [k, v] of Object.entries(iframe)) {
    if (!params.has(k)) params.set(k, v)
  }
  const str = params.toString()
  return str ? `${base}?${str}` : base!
}

export function navigateTo(path: string) {
  router.navigate(appendIframeParams(path))
}
