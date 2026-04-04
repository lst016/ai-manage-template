import { create } from 'zustand'
import request from '@/request'
import constantDicts from '@/constant/dictConstant'
import type { SelectOption } from '@/components/base/Select'

interface DictState {
  constant: Record<string, SelectOption[]>
  remote: Record<string, SelectOption[]>
  loading: Record<string, boolean>
  getDict: (type: 'constant' | 'remote', key: string) => SelectOption[]
  fetchRemoteDict: (key: string) => Promise<SelectOption[]>
}

export const useDictStore = create<DictState>()((set, get) => ({
  constant: { ...constantDicts },
  remote: {},
  loading: {},

  getDict(type, key) {
    if (type === 'constant') return get().constant[key] ?? []
    return get().remote[key] ?? []
  },

  async fetchRemoteDict(key) {
    const cached = get().remote[key]
    if (cached?.length) return cached
    if (get().loading[key]) return cached ?? []
    set((s) => ({ loading: { ...s.loading, [key]: true } }))
    try {
      const res = await request.post<unknown, { key: string | number; value: string }[]>(key)
      const list = Array.isArray(res) ? res.map((item) => ({ value: item.key, label: item.value })) : []
      set((s) => ({
        remote: { ...s.remote, [key]: list },
        loading: { ...s.loading, [key]: false },
      }))
      return list
    } catch {
      set((s) => ({ loading: { ...s.loading, [key]: false } }))
      return get().remote[key] ?? []
    }
  },
}))
