import { create } from 'zustand'
import i18n from '@/i18n'
import { persist } from 'zustand/middleware'

type Lang = 'zh' | 'en'


type TimeZone = -12 | -11 | -10 | -9 | -8 | -7 | -6 | -5 | -4 | -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

interface CommonSetting {
  tableSpacing: 'small' | 'large'
  fontSize: 'small' | 'medium' | 'large'
}

interface AppState {
  collapsed: boolean
  lang: Lang
  commonSetting: CommonSetting
  timeZone: TimeZone
  setCollapsed: (v: boolean) => void
  toggleCollapsed: () => void
  setLang: (l: Lang) => void
  setCommonSetting: (s: CommonSetting) => void
  setTimeZone: (t: TimeZone) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      collapsed: false,
      lang: (i18n.language === 'en' ? 'en' : 'zh') as Lang,
      commonSetting: {
        tableSpacing: 'small',
        fontSize: 'medium',
      },
      timeZone: 0,
      setCollapsed: (v) => set({ collapsed: v }),
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setLang: (l) => {
        i18n.changeLanguage(l)
        set({ lang: l })
      },
      setCommonSetting: (s) => set({ commonSetting: s }),
      setTimeZone: (t) => set({ timeZone: t }),
    }),
    {
      name: 'app-store',
      onRehydrateStorage: () => (state) => {
        if (state?.lang && state.lang !== i18n.language) {
          i18n.changeLanguage(state.lang)
        }
      },
    }
  )
)
