/**
 * Supported language configurations
 */
export const supportedLangs = ['zh', 'en'] as const
export type SupportedLang = typeof supportedLangs[number]

export interface LangConfig {
  value: SupportedLang
  label: string
  labelEn: string
}

export const langConfigs: LangConfig[] = [
  { value: 'zh', label: '中文', labelEn: 'Chinese' },
  { value: 'en', label: 'English', labelEn: 'English' },
]

export function getLangLabel(lang: SupportedLang, langUi: SupportedLang = 'zh'): string {
  const config = langConfigs.find((c) => c.value === lang)
  if (!config) return lang
  return langUi === 'zh' ? config.label : config.labelEn
}
