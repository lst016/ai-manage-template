import i18n from '@/i18n'

export function useTranslation(key: string, params: Record<string, string | number> = {}) {
  if (!key?.trim()) return ''
  return i18n.t(key, params)
}
