import React from 'react'
import { navigateTo } from '@/utils/navigator'

interface NavLinkProps {
  path: string
  query?: Record<string, string | number>
  children: React.ReactNode
  style?: React.CSSProperties
}

function buildHref(path: string, query?: Record<string, string | number>): string {
  if (!query || !Object.keys(query).length) return path
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => params.set(k, String(v)))
  return `${path}?${params.toString()}`
}

export default function NavLink({ path, query, children, style }: NavLinkProps) {
  const href = buildHref(path, query)
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    navigateTo(href)
  }
  return (
    <a onClick={handleClick} style={{ cursor: 'pointer', ...style }}>
      {children}
    </a>
  )
}
