import type { DetailConfigProcess } from './common'

export default {
  inputDataProcess: (data) => {
    const arr = String(data.value).split(',').map(v => v.trim())
    const parsed: Record<string, unknown> = {}
    arr.forEach((v, i) => { parsed[String(i)] = v })
    return parsed
  },
  modelProcess: (data) => {
    const raw = String(data.value ?? '')
    return { ...data, value: raw ? raw.split(',').map(v => v.trim()) : [] }
  },
  outputDataProcess: (data) => {
    const arr = Array.isArray(data.value) ? data.value : []
    return { ...data, value: arr.join(',') }
  },
  columnProcess: (_cols, data) => {
    const idxKeys = data ? Object.keys(data).filter(k => /^\d+$/.test(k)).sort((a, b) => +a - +b) : []
    if (idxKeys.length) return idxKeys.map(k => ({ title: `${+k + 1}`, field: k }))
    return { title: '参数', field: 'value', dynamic: true }
  },
  codeField: 'value',
  codeMode: 'json',
} as DetailConfigProcess
