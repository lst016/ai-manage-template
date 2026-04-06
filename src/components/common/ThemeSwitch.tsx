import { useTheme } from '@/hooks/useTheme'

export default function ThemeSwitch() {
  const { themeMode, toggleTheme } = useTheme()

  return (
    <span
      onClick={toggleTheme}
      style={{ cursor: 'pointer', userSelect: 'none', fontSize: 16 }}
      title={themeMode === 'light' ? '切换到深色模式' : '切换到亮色模式'}
    >
      {themeMode === 'light' ? '🌙' : '☀️'}
    </span>
  )
}
