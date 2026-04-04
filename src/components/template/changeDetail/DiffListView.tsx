import { useState, type ReactNode } from 'react'

import { DownOutlined, UpOutlined } from '@ant-design/icons'
import { Button } from 'antd'

import { useTranslation } from '@/hooks/useTranslation'
import type { Form as FormTypes } from '@/types'

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  if (!path) return obj
  return path.split('.').reduce((acc: unknown, key) => {
    if (acc != null && typeof acc === 'object' && key in (acc as object)) {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

function formatDisplayValue(val: unknown): string {
  if (val === undefined || val === null) return ''
  if (typeof val === 'object') return JSON.stringify(val)
  return String(val)
}

type ChangeType = 'add' | 'mod' | 'del' | 'same'

function getChangeType(
  leftVal: unknown,
  rightVal: unknown,
  leftHas: boolean,
  rightHas: boolean
): ChangeType {
  if (leftHas && !rightHas) return 'add'
  if (!leftHas && rightHas) return 'del'
  if (leftHas && rightHas) {
    const l = formatDisplayValue(leftVal)
    const r = formatDisplayValue(rightVal)
    return l !== r ? 'mod' : 'same'
  }
  return 'same'
}

function collectLeafPaths(
  columns: FormTypes.BaseFormItemConfig[],
  parentPath: string
): { path: string; title: string; field: string }[] {
  const result: { path: string; title: string; field: string }[] = []
  for (const col of columns) {
    if (col.hide) continue
    const path = parentPath ? `${parentPath}.${col.field}` : col.field
    if (col.children?.length) {
      result.push(...collectLeafPaths(col.children, path))
    } else {
      result.push({ path, title: col.title, field: col.field })
    }
  }
  return result
}

function countChangedLeaves(
  columns: FormTypes.BaseFormItemConfig[],
  parentPath: string,
  leftData: Record<string, unknown>,
  rightData: Record<string, unknown>
): number {
  let count = 0
  for (const col of columns) {
    if (col.hide) continue
    const path = parentPath ? `${parentPath}.${col.field}` : col.field
    if (col.children?.length) {
      count += countChangedLeaves(col.children, path, leftData, rightData)
    } else {
      const leftVal = getByPath(leftData, path)
      const rightVal = getByPath(rightData, path)
      const leftHas = leftVal !== undefined && leftVal !== null
      const rightHas = rightVal !== undefined && rightVal !== null
      const changeType = getChangeType(leftVal, rightVal, leftHas, rightHas)
      if (changeType !== 'same') count++
    }
  }
  return count
}

interface DiffListViewProps {
  columns: FormTypes.BaseFormItemConfig[]
  leftData: Record<string, unknown>
  rightData: Record<string, unknown>
  showOnlyChanges: boolean
}

export default function DiffListView({
  columns,
  leftData,
  rightData,
  showOnlyChanges,
}: DiffListViewProps) {
  const [collapsedPaths, setCollapsedPaths] = useState<Set<string>>(new Set())
  const t = (key: string, params?: Record<string, string | number>) => useTranslation(`versionCompare.${key}`, params)

  const toggleCollapse = (path: string) => {
    setCollapsedPaths((prev) => {
      const next = new Set(prev)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  }

  const renderRow = (col: FormTypes.BaseFormItemConfig, path: string): ReactNode => {  
    const leftVal = getByPath(leftData, path)
    const rightVal = getByPath(rightData, path)
    const leftHas = leftVal !== undefined && leftVal !== null
    const rightHas = rightVal !== undefined && rightVal !== null
    const changeType = getChangeType(leftVal, rightVal, leftHas, rightHas)

    if (showOnlyChanges && changeType === 'same') return null

    return (
      <div
        key={path}
        className={`change-detail-row ${!showOnlyChanges && changeType !== 'same' ? 'change-detail-row-diff' : ''}`}
      >
        <div className="change-detail-cell change-detail-cell-label">
          {col.title}（{col.field}）
        </div>
        <div className="change-detail-cell change-detail-cell-left">
          {formatDisplayValue(leftVal)}
        </div>
        <div className="change-detail-cell change-detail-cell-right">
          {formatDisplayValue(rightVal)}
        </div>
      </div>
    )
  }

  const renderTableContent = (
    cols: FormTypes.BaseFormItemConfig[],
    parentPath: string,
  ): ReactNode => {
    return cols.map((col) => {
      if (col.hide) return null
      const path = parentPath ? `${parentPath}.${col.field}` : col.field

      if (col.children?.length) {
        const changedCount = countChangedLeaves(col.children, path, leftData, rightData)
        if (showOnlyChanges && changedCount === 0) return null
        const isCollapsed = collapsedPaths.has(path)
        return (
          <div key={path} className="change-detail-section">
            <div className="change-detail-section-row">
              <div>
                <span className="change-detail-section-name">{col.title}（{col.field}）</span>
                <span className="change-detail-group-count">{t('changesCount', { count: changedCount })}</span>
              </div>
              <Button
                type="link"
                size="small"
                className="change-detail-group-toggle"
                icon={isCollapsed ? <DownOutlined /> : <UpOutlined />}
                onClick={() => toggleCollapse(path)}
              >
                {isCollapsed ? t('expand') : t('collapse')}
              </Button>
            </div>
            {!isCollapsed && renderTableContent(col.children, path)}
          </div>
        )
      }

      return renderRow(col, path)
    })
  }

  const renderTopGroup = (col: FormTypes.BaseFormItemConfig, path: string): ReactNode => {
    const changedCount = countChangedLeaves(col.children!, path, leftData, rightData)
    const hasChanges = changedCount > 0
    if (showOnlyChanges && !hasChanges) return null

    const isCollapsed = collapsedPaths.has(path)

    return (
      <div key={path} className="change-detail-group">
        <div className="change-detail-group-header row-between">
          <div>
            <span className="change-detail-group-title">{col.title}（{col.field}）</span>
            <span className="change-detail-group-count">{t('changesCount', { count: changedCount })}</span>
          </div>
          <Button
            type="link"
            size="small"
            className="change-detail-group-toggle"
            icon={isCollapsed ? <DownOutlined /> : <UpOutlined />}
            onClick={() => toggleCollapse(path)}
          >
            {isCollapsed ? t('expand') : t('collapse')}
          </Button>
        </div>
        {!isCollapsed && (
          <div className="change-detail-group-body">
            <div className="change-detail-body-table">
              {renderTableContent(col.children!, path)}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="change-detail-list-view">
      <div className="change-detail-list-body">
        {columns.map((col) => {
          if (col.hide) return null
          const path = col.field
          if (col.children?.length) return renderTopGroup(col, path)
          return renderRow(col, path)
        })}
      </div>
    </div>
  )
}

export function computeListStats(
  columns: FormTypes.BaseFormItemConfig[],
  leftData: Record<string, unknown>,
  rightData: Record<string, unknown>
): { add: number; mod: number; del: number; total: number } {
  const leafPaths = collectLeafPaths(columns, '')
  let add = 0
  let mod = 0
  let del = 0
  for (const { path } of leafPaths) {
    const leftVal = getByPath(leftData, path)
    const rightVal = getByPath(rightData, path)
    const leftHas = leftVal !== undefined && leftVal !== null
    const rightHas = rightVal !== undefined && rightVal !== null
    const changeType = getChangeType(leftVal, rightVal, leftHas, rightHas)
    if (changeType === 'add') add++
    else if (changeType === 'del') del++
    else if (changeType === 'mod') mod++
  }
  return { add, mod, del, total: add + mod + del }
}
