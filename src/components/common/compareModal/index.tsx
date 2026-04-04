import { Modal } from 'antd'
import type { ModalProps } from 'antd'
import React, { useMemo } from 'react'
import { forwardRef, type Ref, ReactNode, useImperativeHandle, useState } from 'react'

import forbidIcon from '@/assets/icons/forbid.svg'
import { useTranslation } from '@/hooks/useTranslation'

import './index.scss'

function isCellEmpty(value: ReactNode): boolean {
  return value === null || value === undefined || value === ''
}

function isCellValueEqual(a: ReactNode, b: ReactNode): boolean {
  if (isCellEmpty(a) && isCellEmpty(b)) return true
  if (isCellEmpty(a) || isCellEmpty(b)) return false
  return String(a) === String(b)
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

function formatCellValue(value: unknown): ReactNode {
  if (value === undefined || value === null || value === '') return value
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/** 列配置：key 对应 row 中的字段名，title 为表头文案 */
export interface CompareModalColumn {
  key: string
  title: string
}

/** 行数据：键为列的 key，值为单元格内容 */
export type CompareModalRow = Record<string, ReactNode>

/** JSON 数组项：多列对比时，每项为一列（标题 + 该列的 JSON 数据），data 可用泛型 T 指定结构 */
export interface CompareDataItem<T extends object = object> {
  title: string
  data: T
}

/** key 与展示 label 的对应关系，用于第一列「字段」的展示文案 */
export type KeyLabelMap = Record<string, string>

export interface CompareModalRef {
  open: () => void
  close: () => void
}

/** 支持泛型 T 约束 compareData 中每项 data 的结构，便于类型推断与校验 */
export interface CompareModalProps<T extends object = object> {
  /** 弹窗标题，支持自定义（字符串或 ReactNode） */
  title?: ReactNode
  /** 列配置，支持多列；第一列通常为「字段名」，其余为对比列。传入 compareData 时可省略 */
  columns?: CompareModalColumn[]
  /** 行数据，每行的 key 与 columns[].key 对应。传入 compareData 时可省略 */
  rows?: CompareModalRow[]
  /** 多列对比：JSON 数组，每项为 { title: 列标题, data: 该列数据对象 }，与 keyLabelMap 配合；data 类型由泛型 T 约束 */
  compareData?: CompareDataItem<T>[]
  /** key 与展示 label 的对应（如 { max: '最大匹配', 'config.base': '底分' }），仅与 compareData 一起生效 */
  keyLabelMap?: KeyLabelMap
  /** 第一列「字段」的表头文案，不传则用 i18n compareModal.field */
  fieldColumnTitle?: ReactNode
  /** 关闭时回调（取消 / 遮罩 / 右上角 X） */
  onCancel?: () => void
  /** 点击确认时回调；不传则点击确认仅关闭弹窗 */
  onConfirm?: () => void
  /** 确认按钮文案 */
  confirmText?: ReactNode
  /** 取消按钮文案 */
  cancelText?: ReactNode
  /** 透传 Modal 的其余属性 */
  modalProps?: Omit<ModalProps, 'open' | 'onCancel' | 'title' | 'footer' | 'className'>
}

const FIELD_COL_KEY = '_field'

const CompareModalComponent = <T extends object = object>(
  {
    title,
    columns: columnsProp,
    rows: rowsProp = [],
    compareData,
    keyLabelMap = {},
    fieldColumnTitle,
    onCancel,
    onConfirm,
    confirmText,
    cancelText,
    modalProps,
  }: CompareModalProps<T>,
  ref: React.Ref<CompareModalRef>
) => {
  const [open, setOpen] = useState(false)
  const defaultConfirmText = useTranslation('common.confirm')
  const defaultCancelText = useTranslation('common.cancel')
  const defaultFieldColumnTitle = useTranslation('compareModal.field')
  const resolvedConfirmText = confirmText ?? defaultConfirmText
  const resolvedCancelText = cancelText ?? defaultCancelText
  const resolvedFieldColumnTitle = fieldColumnTitle ?? defaultFieldColumnTitle

  const { columns: derivedColumns, rows: derivedRows } = useMemo(() => {
    if (!compareData?.length) {
      const cols = columnsProp ?? []
      const dataKeys = cols.map((c) => c.key)
      const rowsFiltered =
        dataKeys.length < 2
          ? rowsProp
          : rowsProp.filter((row) => {
              for (let i = 0; i < dataKeys.length; i++) {
                for (let j = i + 1; j < dataKeys.length; j++) {
                  if (!isCellValueEqual(row[dataKeys[i]], row[dataKeys[j]])) return true
                }
              }
              return false
            })
      return { columns: cols, rows: rowsFiltered }
    }
    const flatList = compareData.map((item) => flattenObject(item.data))
    const allKeys = new Set<string>()
    flatList.forEach((flat) => Object.keys(flat).forEach((k) => allKeys.add(k)))
    const sortedKeys = Array.from(allKeys)
      .sort()
      .filter((key) => {
        const values = flatList.map((flat) => formatCellValue(flat[key]))
        for (let i = 0; i < values.length; i++) {
          for (let j = i + 1; j < values.length; j++) {
            if (!isCellValueEqual(values[i], values[j])) return true
          }
        }
        return false
      })
    const columns: CompareModalColumn[] = [
      { key: FIELD_COL_KEY, title: String(resolvedFieldColumnTitle) },
      ...compareData.map((item, i) => ({ key: `_col_${i}`, title: item.title })),
    ]
    const rows: CompareModalRow[] = sortedKeys.map((key) => {
      const row: CompareModalRow = { [FIELD_COL_KEY]: keyLabelMap[key] ?? key }
      compareData.forEach((_, i) => {
        const flat = flatList[i]
        row[`_col_${i}`] = formatCellValue(flat[key])
      })
      return row
    })
    return { columns, rows }
  }, [compareData, keyLabelMap, resolvedFieldColumnTitle, columnsProp, rowsProp])

  const columns = derivedColumns
  const rows = derivedRows
  const hasChanges = rows.length > 0

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false),
  }))

  const handleCancel = () => {
    setOpen(false)
    onCancel?.()
  }

  const handleConfirm = () => {
    if (!hasChanges) return
    onConfirm?.()
    setOpen(false)
  }

  const footer = (
    <div className="compare-modal-footer">
      <button type="button" className="compare-modal-btn compare-modal-btn--cancel" onClick={handleCancel}>
        {resolvedCancelText}
      </button>
      <button type="button" className={`compare-modal-btn compare-modal-btn--confirm${hasChanges ? '' : ' is-disabled'}`} disabled={!hasChanges} onClick={handleConfirm}>
        {resolvedConfirmText}
      </button>
    </div>
  )

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      title={title}
      footer={footer}
      className="compare-modal"
      width={Math.min(560 + (columns.length - 2) * 120, 960)}
      centered
      {...modalProps}
    >
      <div className="compare-modal-body">
        {hasChanges ? (
          <table className="compare-modal-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key}>{col.title}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  {columns.map((col) => {
                    const value = row[col.key]
                    return (
                      <td key={col.key}>
                        {isCellEmpty(value) ? (
                          <img src={forbidIcon} alt="" className="compare-modal-cell-forbid" />
                        ) : (
                          value
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="compare-modal-empty">{useTranslation('compareModal.noChanges')}</div>
        )}
      </div>
    </Modal>
  )
}

const CompareModal = forwardRef<CompareModalRef, CompareModalProps>(CompareModalComponent) as <T extends object = object>(
  props: CompareModalProps<T> & { ref?: Ref<CompareModalRef> }
) => React.ReactElement
export default CompareModal
