import { useState, useEffect, useCallback } from 'react'
import { getTablePermission, TablePermissionResponse } from '@/api/dynamicPermission'

/**
 * 动态表格权限 Hook - V2.1
 * 用于获取和管理表/字段级权限
 */
export function useTablePermission(tableName: string, userId?: number) {
  const [permission, setPermission] = useState<TablePermissionResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // 加载权限配置
  const loadPermission = useCallback(async () => {
    if (!tableName) return

    setLoading(true)
    setError(null)

    try {
      const response = await getTablePermission(tableName, userId)
      if (response.code === 0 && response.data) {
        setPermission(response.data)
      } else {
        setPermission(null)
      }
    } catch (err) {
      console.error('加载表权限失败:', err)
      setError(err instanceof Error ? err : new Error('加载权限失败'))
      setPermission(null)
    } finally {
      setLoading(false)
    }
  }, [tableName, userId])

  // 初始加载
  useEffect(() => {
    loadPermission()
  }, [loadPermission])

  /**
   * 检查字段是否可见
   */
  const isFieldVisible = useCallback(
    (fieldName: string): boolean => {
      if (!permission || !permission.fields) {
        // 如果没有权限配置，默认全部可见
        return true
      }

      const fieldPerm = permission.fields[fieldName]
      if (!fieldPerm) {
        // 字段没有单独配置，使用表级权限
        return permission.permission !== 'none'
      }

      return fieldPerm.visible
    },
    [permission]
  )

  /**
   * 检查字段是否可编辑
   */
  const isFieldEditable = useCallback(
    (fieldName: string): boolean => {
      if (!permission || !permission.fields) {
        // 如果没有权限配置，默认不可编辑
        return false
      }

      const fieldPerm = permission.fields[fieldName]
      if (!fieldPerm) {
        // 字段没有单独配置，使用表级权限
        return permission.permission === 'write' || permission.permission === 'admin'
      }

      return fieldPerm.editable
    },
    [permission]
  )

  /**
   * 根据权限过滤字段配置列表
   * 返回有权限的字段配置
   */
  const filterColumns = useCallback(
    <T extends { dataIndex: string }>(columns: T[]): T[] => {
      if (!permission) {
        // 如果没有权限配置，返回全部字段
        return columns
      }

      return columns.filter(col => isFieldVisible(col.dataIndex))
    },
    [permission, isFieldVisible]
  )

  /**
   * 获取表级权限等级
   * 1: 只读, 2: 读写, 4: 完全控制
   */
  const getPermissionLevel = useCallback((): number => {
    if (!permission) {
      return 1 // 默认只读
    }
    return permission.permissionLevel ?? 1
  }, [permission])

  /**
   * 检查是否有写权限
   */
  const canWrite = useCallback((): boolean => {
    if (!permission) {
      return false
    }
    return permission.permission === 'write' || permission.permission === 'admin'
  }, [permission])

  /**
   * 检查是否有管理员权限
   */
  const isAdmin = useCallback((): boolean => {
    if (!permission) {
      return false
    }
    return permission.permission === 'admin'
  }, [permission])

  /**
   * 刷新权限
   */
  const refresh = useCallback(() => {
    loadPermission()
  }, [loadPermission])

  return {
    // 权限数据
    permission,
    loading,
    error,

    // 权限检查方法
    isFieldVisible,
    isFieldEditable,

    // 便捷方法
    filterColumns,
    getPermissionLevel,
    canWrite,
    isAdmin,

    // 操作
    refresh
  }
}

export type { TablePermissionResponse }
