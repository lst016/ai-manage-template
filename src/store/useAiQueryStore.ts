import { create } from 'zustand'

export interface SearchCondition {
  field: string
  operator: string
  value: any
}

export interface OrderCondition {
  field: string
  sort: 'ASC' | 'DESC'
}

interface AiQueryState {
  conditions: SearchCondition[]
  orders: OrderCondition[]
  explanation: string
  setQuery: (conditions: SearchCondition[], orders: OrderCondition[], explanation?: string) => void
  clearQuery: () => void
}

export const useAiQueryStore = create<AiQueryState>((set) => ({
  conditions: [],
  orders: [],
  explanation: '',
  setQuery: (conditions, orders, explanation = '') => 
    set({ conditions, orders, explanation }),
  clearQuery: () => 
    set({ conditions: [], orders: [], explanation: '' }),
}))
