import { definePageMeta } from "@/hooks"
import { useTranslation } from "react-i18next"

definePageMeta({ path: 'operation', title: 'page.operation.title', isMenu: true })

export default function Operation() {
  const { t } = useTranslation()
  return <h1>{t('page.operation.title')}</h1>
}
