import { definePageMeta } from '@/hooks'
import { usePageMeta } from '@/hooks/usePageMeta'

definePageMeta({ path: 'system/list/add', title: 'list.add', parent: 'system/list' })

export default function Add() {
  const { title } = usePageMeta()
  return <h1>{title}</h1>
}

