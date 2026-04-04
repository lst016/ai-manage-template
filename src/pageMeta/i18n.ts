// import type { I18nRef, PageMeta } from '@/types';
//
// function interpolate(text: string, values?: Record<string, any>) {
//   if (!values) return text;
//   return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => {
//     return values[k] ?? ''
//   })
// }
//
// export function createPageTranslator(
//   meta: PageMeta,
//   lang: string,
//   globalT?: (key: string, values?: any) => string
// ) {
//   return (ref: I18nRef) => {
//     const local = meta.i18n?.[lang]?.[ref.key]
//     if (local) return interpolate(local, ref.values)
//     if (globalT) return globalT(ref.key, ref.values)
//     return ref.key
//   }
// }
