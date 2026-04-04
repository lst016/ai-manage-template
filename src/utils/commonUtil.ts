import dayjs from 'dayjs'
import type { KeyCombination } from '@/types/global'

export function commaFormat(num: number | string, digits = 2): string {
  if (typeof num === 'string') return num
  if (num === Number.POSITIVE_INFINITY) return '无穷大'
  if (num === Number.NEGATIVE_INFINITY) return '负无穷大'
  const flag = num.toString().indexOf('.') > -1
  const numStrArray = num.toFixed(digits).split('.')
  const numStr = numStrArray[0]
  let result = ''
  if (
    flag &&
    numStrArray.length > 1 &&
    Array.from(numStrArray[1]).reduce((a, b) => (a !== '0' ? a : b)) !== '0'
  ) {
    result = '.' + numStrArray[1]
  }
  let j = 0
  for (let i = numStr.length - 1; i >= 0; i--, j++) {
    result = numStr[i] + result
    if (j % 3 === 2 && i > 0 && numStr[i - 1] !== '-') {
      result = ',' + result
    }
  }
  return result
}

export function capitalizeFirstLetter(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function lowerFirst(s: string): string {
  return s ? s[0].toLowerCase() + s.slice(1) : s
}

export function createURLWithParam(baseUrl: string, params: Record<string, unknown>): string {
  const url = new URL(baseUrl)
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (Object.prototype.hasOwnProperty.call(params, key) && value != null) {
      searchParams.append(key, String(value))
    }
  })
  url.search = searchParams.toString()
  return url.href
}

export function formatDuration(startDate: Date | string): string {
  const now = dayjs()
  const start = dayjs(startDate)
  const diff = now.diff(start, 'second')
  const hours = Math.floor(diff / 3600).toString().padStart(2, '0')
  const minutes = Math.floor((diff % 3600) / 60).toString().padStart(2, '0')
  const seconds = (diff % 60).toString().padStart(2, '0')
  return hours === '00' ? `${minutes}:${seconds}` : `${hours}:${minutes}:${seconds}`
}

export function generateRandomString(minLength: number, maxLength: number): string {
  const length = Math.floor(Math.random() * (maxLength - minLength + 1) + minLength)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function generateSmallRandomString(length: number): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function getLastCharsByNum(str: string, num = 4): string {
  return str.slice(-num)
}

export function isObject(item: unknown): item is Record<string, unknown> {
  return Boolean(item && typeof item === 'object' && !Array.isArray(item))
}

export function cloneDeep<T>(item: T): T {
  if (Array.isArray(item)) {
    return item.map(cloneDeep) as T
  }
  if (isObject(item)) {
    const objCopy: Record<string, unknown> = {}
    Object.keys(item).forEach((key) => {
      objCopy[key] = cloneDeep((item as Record<string, unknown>)[key])
    })
    return objCopy as T
  }
  return item
}

export function isEmpty(value: unknown): boolean {
  if (value == null) return true
  if (typeof value === 'boolean') return false
  if (typeof value === 'string') return value === 'NaN' || value.trim().length === 0
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') {
    return Object.keys(value).length === 0 && value.constructor === Object
  }
  if (typeof value === 'number') return Number.isNaN(value)
  return false
}

export function isKeyCombination(event: KeyboardEvent, keyCombination: KeyCombination[]): boolean {
  return keyCombination.every(([key, value]) => event[key] === value)
}

export function replaceForbiddenWord(content: string, forbiddenWordList: string[]): string {
  try {
    const escapeRegExp = (str: string) => str.replace(/([.*+?^${}()|[\]\\])/g, '\\$1')
    const validWords = forbiddenWordList.filter((w) => w?.trim() !== '')
    if (validWords.length === 0) return content
    const pattern = validWords.map(escapeRegExp).join('|')
    const regex = new RegExp('\\b(' + pattern + ')\\b', 'gi')
    return content.replace(regex, () => '******')
  } catch {
    return content
  }
}

export function filterEmptyFields(obj: unknown): Record<string, unknown> {
  if (obj == null || typeof obj !== 'object' || Array.isArray(obj)) return {}
  const o = obj as Record<string, unknown>
  return Object.keys(o).reduce<Record<string, unknown>>((acc, key) => {
    const value = o[key]
    if (isEmpty(value)) return acc
    if (typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date)) {
      const filtered = filterEmptyFields(value)
      if (!isEmpty(filtered)) acc[key] = filtered
    } else {
      acc[key] = value
    }
    return acc
  }, {})
}

export function generateUniqueId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10)
}

export function playAudio(audioSrc: string): void {
  const audio = new Audio(audioSrc)
  if (document.readyState === 'complete') {
    audio.play().catch(() => {})
  }
}

export function isTabActive(): boolean {
  return document.visibilityState === 'visible'
}

export function recursiveDomCheck(
  container: HTMLElement | null,
  callback: () => void,
  interval = 200,
  maxAttempts = 50
): void {
  let attempts = 0
  const check = () => {
    attempts++
    if (container?.children?.length) {
      callback()
    } else if (attempts < maxAttempts) {
      setTimeout(check, interval)
    }
  }
  check()
}

export function isInIframe(): boolean {
  return typeof window !== 'undefined' && window !== window.top
}

function darkenHexColor(hex: string, factor = 0.2): string {
  hex = hex.replace(/^#/, '')
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('')
  const r = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(0, 2), 16) * (1 - factor))))
  const g = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(2, 4), 16) * (1 - factor))))
  const b = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(4, 6), 16) * (1 - factor))))
  return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')
}

function darkenRGBA(color: string, factor = 0.2): string {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  if (!match) return color
  const r = Math.round(parseInt(match[1], 10) * (1 - factor))
  const g = Math.round(parseInt(match[2], 10) * (1 - factor))
  const b = Math.round(parseInt(match[3], 10) * (1 - factor))
  const a = match[4] !== undefined ? parseFloat(match[4]) : null
  return a === null ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a})`
}

export function darkenColor(color: string, factor = 0.2): string {
  if (/^#/.test(color) || /^([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(color)) return darkenHexColor(color, factor)
  if (/^rgba?\(/.test(color)) return darkenRGBA(color, factor)
  return color
}

export function isJsonString(str: string): boolean {
  if (typeof str !== 'string') return false
  try {
    const obj = JSON.parse(str)
    return typeof obj === 'object' && obj !== null
  } catch {
    return false
  }
}
