import { useTranslation } from '@/hooks/useTranslation'
import { Modal } from 'antd'
import type { ModalProps } from 'antd'
import { useMemo } from 'react'
import React, { forwardRef, type Ref, ReactNode, useImperativeHandle, useState } from 'react'

import forbidIcon from '@/assets/icons/forbid.svg'

import './rollbackConfirmModal.scss'

/** 判断单元格值是否为空（空时显示禁止图标） */
function isCellEmpty(value: ReactNode): boolean {
  return value === null || value === undefined || value === ''
}

/** 递归展平对象，键为路径（用 dot 连接） */
function flattenObject(obj: object, prefix = ''): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as object, path))
    } else {
      result[path] = value
    }
  }
  return result
}

/** 将值格式化为表格展示（对象/数组用 JSON，空值保持原样由组件显示禁止图标） */
function formatCellValue(value: unknown): ReactNode {
  if (value === undefined || value === null || value === '') return value
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/** 判断两格是否相等（用于只展示有变动的项） */
function isCellValueEqual(a: ReactNode, b: ReactNode): boolean {
  if (isCellEmpty(a) && isCellEmpty(b)) return true
  if (isCellEmpty(a) || isCellEmpty(b)) return false
  return String(a) === String(b)
}

/** 表格行：字段名、回滚后、回滚前 */
export type RollbackConfirmRow = {
  field: ReactNode
  afterRollback: ReactNode
  beforeRollback: ReactNode
}

/** 通过 ref 暴露的打开/关闭方法 */
export interface RollbackConfirmModalRef {
  /** 打开弹窗 */
  open: () => void
  /** 关闭弹窗 */
  close: () => void
}

/** JSON key 与展示 label 的对应关系，未在 map 中的 key 用 key 本身展示 */
export type KeyLabelMap = Record<string, string>

/** 支持泛型约束 afterRollback / beforeRollback 的数据结构，便于类型推断与校验 */
export interface RollbackConfirmModalProps<T extends object = object> {
  /** 关闭时回调（取消 / 遮罩 / 右上角 X） */
  onCancel?: () => void
  /** 点击确认时回调 */
  onConfirm?: () => void
  /** 标题，默认「请确认回滚」 */
  title?: string
  /** 回滚后的数据（与 beforeRollback 一起传入时，用两段 JSON 做对比，忽略 rows） */
  afterRollback?: T
  /** 回滚前的数据（与 afterRollback 一起传入时，用两段 JSON 做对比） */
  beforeRollback?: T
  /** JSON key 与展示 label 的对应关系，如 { max: '最大匹配 (max)', value: '底分 (value)' } */
  keyLabelMap?: KeyLabelMap
  /** 字段 key 的展示顺序（扁平化后的 path）；未传则按 key 字母序 */
  fieldOrder?: string[]
  /** 表格行数据（与 afterRollback+beforeRollback 二选一）；不传且未传 JSON 则仅渲染表头 */
  rows?: RollbackConfirmRow[]
  /** 自定义内容，与 rows/JSON 二选一；若传入则只渲染 children，不渲染表格 */
  children?: ReactNode
  /** 透传给 Modal 的其余属性 */
  modalProps?: Omit<ModalProps, 'open' | 'onCancel' | 'title' | 'footer' | 'className'>
}

const RollbackConfirmModalComponent = <T extends object = object>(
  {
    onCancel,
    onConfirm,
    title,
    afterRollback: afterRollbackProp,
    beforeRollback: beforeRollbackProp,
    keyLabelMap = {},
    fieldOrder,
    rows: rowsProp = [],
    children,
    modalProps,
  }: RollbackConfirmModalProps<T>,
  ref: React.Ref<RollbackConfirmModalRef>
) => {
  const [open, setOpen] = useState(false)
  const defaultTitle = useTranslation('rollbackConfirm.title')
  const cancelLabel = useTranslation('common.cancel')
  const confirmLabel = useTranslation('common.confirm')
  const fieldLabel = useTranslation('rollbackConfirm.field')
  const afterRollbackLabel = useTranslation('rollbackConfirm.afterRollback')
  const beforeRollbackLabel = useTranslation('rollbackConfirm.beforeRollback')

  const rowsFromJson = useMemo(() => {
    if (afterRollbackProp == null || beforeRollbackProp == null) return null
    const after = flattenObject(afterRollbackProp)
    const before = flattenObject(beforeRollbackProp)
    const allKeys = new Set([...Object.keys(after), ...Object.keys(before)])
    const changedKeys = Array.from(allKeys).filter((key) => {
      const a = formatCellValue(after[key])
      const b = formatCellValue(before[key])
      return !isCellValueEqual(a, b)
    })
    const orderedKeys = fieldOrder?.length
      ? [
          ...changedKeys.filter((k) => fieldOrder.includes(k)).sort((a, b) => fieldOrder.indexOf(a) - fieldOrder.indexOf(b)),
          ...changedKeys.filter((k) => !fieldOrder.includes(k)).sort(),
        ]
      : changedKeys.sort()
    return orderedKeys.map((key) => ({
      field: keyLabelMap[key] ?? key,
      afterRollback: formatCellValue(after[key]),
      beforeRollback: formatCellValue(before[key]),
    }))
  }, [afterRollbackProp, beforeRollbackProp, keyLabelMap, fieldOrder])

  const rows = useMemo(() => {
    if (rowsFromJson != null) return rowsFromJson
    return rowsProp.filter((row) => !isCellValueEqual(row.afterRollback, row.beforeRollback))
  }, [rowsFromJson, rowsProp])

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false),
  }))

  const handleCancel = () => {
    setOpen(false)
    onCancel?.()
  }

  const handleConfirm = () => {
    onConfirm?.()
    setOpen(false)
  }

  const displayTitle = title ?? defaultTitle

  const footer = (
    <div className="rollback-confirm-modal-footer">
      <button type="button" className="rollback-confirm-modal-btn rollback-confirm-modal-btn--cancel" onClick={handleCancel}>
        {cancelLabel}
      </button>
      <button type="button" className="rollback-confirm-modal-btn rollback-confirm-modal-btn--confirm" onClick={handleConfirm}>
        {confirmLabel}
      </button>
    </div>
  )

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      title={displayTitle}
      footer={footer}
      className="rollback-confirm-modal"
      width={600}
      centered
      {...modalProps}
    >
      <div className="rollback-confirm-modal-body">
        {children != null ? (
          children
        ) : (
          <table className="rollback-confirm-modal-table">
            <colgroup>
              <col className="rollback-confirm-modal-col-field" />
              <col className="rollback-confirm-modal-col-after" />
              <col className="rollback-confirm-modal-col-before" />
            </colgroup>
            <thead>
              <tr>
                <th>{fieldLabel}</th>
                <th>{afterRollbackLabel}</th>
                <th>{beforeRollbackLabel}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td>{row.field}</td>
                  <td>
                    {isCellEmpty(row.afterRollback) ? (
                      <img src={forbidIcon} alt="" className="rollback-confirm-modal-cell-forbid" />
                    ) : (
                      row.afterRollback
                    )}
                  </td>
                  <td>
                    {isCellEmpty(row.beforeRollback) ? (
                      <img src={forbidIcon} alt="" className="rollback-confirm-modal-cell-forbid" />
                    ) : (
                      row.beforeRollback
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Modal>
  )
}

export const RollbackConfirmModal = forwardRef<
  RollbackConfirmModalRef,
  RollbackConfirmModalProps
>(RollbackConfirmModalComponent) as <T extends object = object>(
  props: RollbackConfirmModalProps<T> & { ref?: Ref<RollbackConfirmModalRef> }
) => React.ReactElement

export default RollbackConfirmModal
