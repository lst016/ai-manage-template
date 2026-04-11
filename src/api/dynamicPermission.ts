import request from '@/request'
import type { ResultBean } from '@/types/global'

/**
 * V2.1 动态权限 API
 * 表级和字段级权限配置
 */

export interface FieldPermission {
  visible: boolean
  editable: boolean
}

export interface TablePermissionResponse {
  tableName: string
  permission: 'read' | 'write' | 'admin' | 'none'
  permissionLevel?: number
  fields?: Record<string, FieldPermission>
  allowQuery?: number
  allowInsert?: number
  allowUpdate?: number
  allowDelete?: number
  allowExport?: number
}

/**
 * 获取表权限配置
 * @param tableName 表名
 * @param userId 用户ID (可选，默认从 header 获取)
 * @returns 权限配置
 */
export async function getTablePermission(
  tableName: string,
  userId?: number
): Promise<ResultBean<TablePermissionResponse>> {
  const headers: Record<string, string> = {}
  if (userId) {
    headers['X-User-Id'] = String(userId)
  }
  return request.get(`/api/dynamic/permission/${encodeURIComponent(tableName)}`, {
    headers
  })
}

/**
 * 获取表权限配置 (Legacy 旧系统)
 * @param tableName 表名
 * @param userId 用户ID (可选)
 * @returns 权限配置
 */
export async function getTablePermissionLegacy(
  tableName: string,
  userId?: number
): Promise<ResultBean<TablePermissionResponse>> {
  const headers: Record<string, string> = {}
  if (userId) {
    headers['X-User-Id'] = String(userId)
  }
  return request.get(`/api/dynamic/permission/legacy/${encodeURIComponent(tableName)}`, {
    headers
  })
}

/**
 * 根据权限过滤字段列表
 * @param permission 权限配置
 * @param fieldNames 字段名列表
 * @param needWrite 是否需要写权限
 * @returns 过滤后的字段列表
 */
export function filterFieldsByPermission(
  permission: TablePermissionResponse | null,
  fieldNames: string[],
  needWrite: boolean = false
): string[] {
  if (!permission || !permission.fields) {
    // 如果没有权限配置，默认全部可见
    return fieldNames
  }

  return fieldNames.filter(fieldName => {
    const fieldPerm = permission.fields?.[fieldName]
    if (!fieldPerm) {
      // 字段没有单独配置，使用表级权限
      return permission.permission !== 'none'
    }
    return needWrite ? fieldPerm.editable : fieldPerm.visible
  })
}
