import { definePageMeta } from '@/hooks'
import { usePageMeta } from '@/hooks/usePageMeta'

definePageMeta({ path: 'system/list/update', title: 'list.update', parent: 'system/list' })

export default function Update() {
  const { title } = usePageMeta()
  return <h1>{title}</h1>
}

