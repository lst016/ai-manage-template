import {createElement} from 'react'
import {lowerFirst} from '@/utils'

const modules = import.meta.glob('../pages/**/*.tsx', {eager: true}) as Record<string, any>

function getRoutePath(p: string) {
  const normalized = p.replace(/\\/g, '/')
  const rel = normalized.replace(/^.*\/pages\//, '')
  const parts = rel.split('/')
  if (parts[parts.length - 1] === 'index.tsx') parts.pop()
  else parts[parts.length - 1] = (parts[parts.length - 1] ?? '').replace(/\.tsx$/, '')
  return parts.map(lowerFirst).join('/')
}

export const pageComponentMap: Record<string, React.ComponentType> = {}

const entries = Object.keys(modules)
  .filter((p) => !p.replace(/\\/g, '/').includes('/pages/ops/'))
  .map((p) => {
    const mod = modules[p]
    if (!mod?.default) return null
    const path = getRoutePath(p)
    if (!path) return null
    const Comp = mod.default
    pageComponentMap[path] = Comp
    return {id: path, path, element: createElement(Comp)}
  })
  .filter(Boolean)

export const pageRoutes = entries
