import { createContext, useContext } from 'react'

interface TabContextValue {
  path: string
  query: Record<string, string>
}

export const TabContext = createContext<TabContextValue | null>(null)
export const useTabQuery = () => useContext(TabContext)?.query ?? {}
export const useTabPath = () => useContext(TabContext)?.path ?? ''
