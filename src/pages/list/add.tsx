import { definePageMeta } from '@/hooks/definePageMeta';
import { usePageMeta } from '@/hooks/usePageMeta';

definePageMeta({ path: 'list/add', title: 'list.add', parent: 'list' });

export default function Add() {
  const { title } = usePageMeta();
  return <h1>{title}</h1>;
}




