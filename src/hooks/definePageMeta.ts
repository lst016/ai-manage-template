import { usePageStore } from '@/store/usePageStore'
import i18n from '@/i18n'
import type { DefinePageMetaInput } from '@/types/pageMeta'

export function definePageMeta(meta: DefinePageMetaInput) {
  const path = meta.path.replace(/^\/+/, '')
  const parent = meta.parent ?? (path.includes('/') ? path.split('/').slice(0, -1).join('/') : undefined)

  if (meta.i18n) {
    for (const [lang, translations] of Object.entries(meta.i18n)) {
      i18n.addResourceBundle(lang, 'translation', translations, true, true)
    }
  }

  const { i18n: _, ...rest } = meta
  const finalMeta = { ...rest, path, parent }
  usePageStore.getState().setMeta(finalMeta)
  return finalMeta
}
