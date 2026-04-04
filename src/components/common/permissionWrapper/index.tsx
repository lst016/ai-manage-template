import { useMemo, type ReactNode } from 'react'
import { useAuthStore } from '@/store/useAuthStore'

interface PermissionWrapperProps {
  path: string | string[]
  children?: ReactNode
}

export function PermissionWrapper({ path, children }: PermissionWrapperProps) {
  const checkPathPermission = useAuthStore((s) => s.checkPathPermission)
  const hasPermission = useMemo(() => {
    if (Array.isArray(path)) {
      return path.some((p) => checkPathPermission(p))
    }
    return checkPathPermission(path)
  }, [path, checkPathPermission])
  return hasPermission ? <>{children}</> : null
}

export default PermissionWrapper
