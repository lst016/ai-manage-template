import { RollbackConfirmModal, type RollbackConfirmModalRef, type RollbackConfirmRow } from '@/components/logic'
import { definePageMeta } from '@/hooks'
import { useRef } from 'react'

import './rollbackConfirmDemo.scss'

definePageMeta({ path: 'system/rollbackConfirmDemo', title: '回滚确认弹窗示例', isMenu: true })

// 用法一：两段 JSON + keyLabelMap（含「无变动」字段 same，弹窗内只展示有变动的项）
const AFTER_JSON = { max: 10, fix: 20, value: 80, type: 1, same: 99, config: { base: 50 } }
const BEFORE_JSON = { max: 20, fix: 40, value: null, type: null, same: 99, config: { base: 100 } }
const KEY_LABEL_MAP: Record<string, string> = {
  max: '最大匹配 (max)',
  fix: '固定人数 (fix)',
  value: '底分 (value)',
  type: '类型 (type)',
  same: '不变项 (same)',
  'config.base': '底分 (value)',
}

// 用法二：直接传 rows（含一行前后相同「版本号」，弹窗内只展示有变动的行）
const DEMO_ROWS: RollbackConfirmRow[] = [
  { field: '最大匹配 (max)', afterRollback: '10', beforeRollback: '20' },
  { field: '固定人数 (fix)', afterRollback: '20', beforeRollback: '40' },
  { field: '版本号', afterRollback: '1', beforeRollback: '1' },
  { field: '底分 (value)', afterRollback: '80', beforeRollback: '' },
  { field: '类型 (type)', afterRollback: '1', beforeRollback: null },
]

export default function RollbackConfirmDemo() {
  const modalJsonRef = useRef<RollbackConfirmModalRef>(null)
  const modalRowsRef = useRef<RollbackConfirmModalRef>(null)

  return (
    <div className="rollback-confirm-demo">
      <h2>请确认回滚</h2>
      <p>两种用法：① 传入两段 JSON + key→label 映射；② 直接传入 rows。弹窗内<strong>只展示有变动的项</strong>（用法一 same 相同、用法二「版本号」行不会出现）。</p>

      <div className="rollback-confirm-demo-actions">
        <button
          type="button"
          className="rollback-confirm-demo-trigger"
          onClick={() => modalJsonRef.current?.open()}
        >
          用法一：两段 JSON + keyLabelMap
        </button>
        <button
          type="button"
          className="rollback-confirm-demo-trigger"
          onClick={() => modalRowsRef.current?.open()}
        >
          用法二：直接传 rows
        </button>
      </div>

      <RollbackConfirmModal<typeof AFTER_JSON | typeof BEFORE_JSON>
        ref={modalJsonRef}
        afterRollback={AFTER_JSON}
        beforeRollback={BEFORE_JSON}
        keyLabelMap={KEY_LABEL_MAP}
        onConfirm={() => {}}
      />

      <RollbackConfirmModal
        ref={modalRowsRef}
        rows={DEMO_ROWS}
        onConfirm={() => {}}
      />
    </div>
  )
}
