import { useState, useEffect, useCallback } from 'react'
import { theme } from 'antd'
import type { ThemeConfig } from 'antd'

const THEME_KEY = 'ai-manage-theme'

export type ThemeMode = 'light' | 'dark'

interface UseThemeReturn {
  themeMode: ThemeMode
  antdTheme: ThemeConfig
  toggleTheme: () => void
  setTheme: (mode: ThemeMode) => void
}

function getStoredTheme(): ThemeMode {
  try {
    return (localStorage.getItem(THEME_KEY) as ThemeMode) || 'light'
  } catch {
    return 'light'
  }
}

function storeTheme(mode: ThemeMode) {
  try {
    localStorage.setItem(THEME_KEY, mode)
  } catch {
    // ignore
  }
}

export function buildAntdTheme(mode: ThemeMode): ThemeConfig {
  return {
    algorithm: mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      // 亮色主题 token (dark 模式下 antd 会自动覆盖大部分)
    },
  }
}

export function useTheme(): UseThemeReturn {
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredTheme)

  useEffect(() => {
    storeTheme(themeMode)
  }, [themeMode])

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeMode(mode)
  }, [])

  const antdTheme = buildAntdTheme(themeMode)

  return { themeMode, antdTheme, toggleTheme, setTheme }
}
