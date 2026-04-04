import {
  CompareModal,
  type CompareDataItem,
  type CompareModalColumn,
  type CompareModalRef,
  type CompareModalRow,
  type KeyLabelMap,
} from '@/components/common'
import { useTranslation } from '@/hooks/useTranslation'
import { definePageMeta } from '@/hooks'
import { useRef } from 'react'

import './compareModalDemo.scss'

definePageMeta({ path: 'system/compareModalDemo', title: '对比弹窗示例', isMenu: true })

// 用法一：compareData + keyLabelMap（三列中 version 全为 1，弹窗内只展示有变动的项）
const COMPARE_DATA = [
  { title: '版本 A', data: { max: 10, fix: 20, value: 80, version: 1, config: { base: 50 } } },
  { title: '版本 B', data: { max: 20, fix: 40, value: null, version: 1, config: { base: 100 } } },
  { title: '版本 C', data: { max: 15, fix: 30, value: 90, version: 1, config: { base: 60 } } },
] satisfies CompareDataItem[]
const KEY_LABEL_MAP: KeyLabelMap = {
  max: '最大匹配 (max)',
  fix: '固定人数 (fix)',
  value: '底分 (value)',
  version: '不变项 (version)',
  'config.base': '底分 (value)',
}

// 用法二：直接传 columns + rows（「版本号」行三列全同，弹窗内只展示有变动的行）
const COLUMNS: CompareModalColumn[] = [
  { key: 'field', title: '字段' },
  { key: 'v1', title: '版本 A' },
  { key: 'v2', title: '版本 B' },
  { key: 'v3', title: '版本 C' },
]
const ROWS: CompareModalRow[] = [
  { field: '最大匹配', v1: '10', v2: '20', v3: '15' },
  { field: '固定人数', v1: '20', v2: '40', v3: '30' },
  { field: '版本号', v1: '1', v2: '1', v3: '1' },
  { field: '底分', v1: '80', v2: '', v3: '90' },
]

export default function CompareModalDemo() {
  const modalCompareDataRef = useRef<CompareModalRef>(null)
  const modalRowsRef = useRef<CompareModalRef>(null)
  const closeText = useTranslation('compareModal.close')

  return (
    <div className="compare-modal-demo">
      <h2>对比弹窗 CompareModal</h2>
      <p>两种用法：① 传入 compareData（JSON 数组）+ keyLabelMap；② 直接传入 columns + rows。弹窗内<strong>只展示有变动的项</strong>（用法一 version 三列相同、用法二「版本号」行不会出现）。</p>

      <div className="compare-modal-demo-actions">
        <button
          type="button"
          className="compare-modal-demo-trigger"
          onClick={() => modalCompareDataRef.current?.open()}
        >
          用法一：compareData + keyLabelMap
        </button>
        <button
          type="button"
          className="compare-modal-demo-trigger"
          onClick={() => modalRowsRef.current?.open()}
        >
          用法二：columns + rows
        </button>
      </div>

      <CompareModal<typeof COMPARE_DATA[number]['data']>
        ref={modalCompareDataRef}
        title="配置对比（多列 JSON）"
        compareData={COMPARE_DATA}
        keyLabelMap={KEY_LABEL_MAP}
        cancelText={closeText}
      />

      <CompareModal
        ref={modalRowsRef}
        title="配置对比（直接传表）"
        columns={COLUMNS}
        rows={ROWS}
        cancelText={closeText}
      />
    </div>
  )
}
