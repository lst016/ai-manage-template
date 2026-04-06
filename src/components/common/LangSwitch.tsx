import { Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import { useAppStore } from '@/store/useAppStore'
import { useShallow } from 'zustand/react/shallow'
import { supportedLangs } from '@/i18n/langs'

export default function LangSwitch() {
  const { lang, setLang } = useAppStore(useShallow((s) => ({
    lang: s.lang,
    setLang: s.setLang,
  })))

  const items: MenuProps['items'] = supportedLangs.map((l) => ({
    key: l,
    label: l === 'zh' ? '中文' : 'English',
    onClick: () => setLang(l),
  }))

  return (
    <Dropdown menu={{ items }} trigger={['click']}>
      <span style={{ cursor: 'pointer', userSelect: 'none' }}>
        {lang === 'zh' ? '中文' : 'EN'}
      </span>
    </Dropdown>
  )
}
