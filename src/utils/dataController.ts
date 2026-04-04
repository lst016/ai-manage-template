import { getDateUtils } from './dateUtils'
import { isEmpty, commaFormat } from './commonUtil'
import { useDictStore } from '@/store/useDictStore'

const dateUtils = getDateUtils()


const dataFormatter: Record<string, (data: unknown, extra?: any) => unknown> = {
  text: (data: unknown) => {
    if (data === null || data === undefined) return ''
    return String(data)
  },
  number: (data: unknown) => {
    if (data == null || data === '') return ''
    return commaFormat(Number(data))
  },
  date: (data: unknown) => {
    if (!data) return ''
    return dateUtils.formatDate(String(data))
  },
  dateTime: (data: unknown) => {
    if (!data) return ''
    return dateUtils.formatDateTime(String(data))
  },
  timeRange: (data: unknown) => {
    if (isEmpty(data)) return ''
    const o = data as { begin?: string; end?: string }
    return dateUtils.format(String(o?.begin ?? ''), 'HH:mm:ss') + ' ~ ' + dateUtils.format(String(o?.end ?? ''), 'HH:mm:ss')
  },
  dict: (data: unknown, config?: any) => {
    if (data === null || data === undefined) return ''
    if (typeof data === 'object' && Object.keys(data as object).length === 0) return ''
    const { extra } = config
    const dictType = (extra?.type as string) ?? 'constant'
    const dictKey = extra?.key as string
    if (dictKey) {
      const list = useDictStore.getState().getDict(dictType as 'constant' | 'remote', dictKey)
      const match = list.find((i) => i.value === data || String(i.value) === String(data))
      if (match) return match.label
    }
    return String(data)
  },
  /** 数字转中文单位：万、亿、万亿 */
  chinese: (data: unknown) => {
    if (data === null || data === undefined || data === '') return ''
    const num = Number(data)
    if (Number.isNaN(num)) return String(data)
    const abs = Math.abs(num)
    const sign = num < 0 ? '-' : ''
    if (abs >= 1e12) return `${sign}${(num / 1e12).toFixed(2).replace(/\.?0+$/, '')}万亿`
    if (abs >= 1e8) return `${sign}${(num / 1e8).toFixed(2).replace(/\.?0+$/, '')}亿`
    if (abs >= 1e4) return `${sign}${(num / 1e4).toFixed(2).replace(/\.?0+$/, '')}万`
    return num
  }
}

export function reduceData(data: unknown, type: string | undefined, config: any = {}): unknown {
  if (type && dataFormatter[type]) {
    try {
      return dataFormatter[type](data, config)
    } catch (e) {
      console.error(e)
      return data
    }
  }
  return dataFormatter.text(data)
}
