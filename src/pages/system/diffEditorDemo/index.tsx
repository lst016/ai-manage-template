import { BaseDiffEditor, type DiffEditorStats } from '@/components/logic'
import { definePageMeta } from '@/hooks'
import { Switch } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import './diffEditorDemo.scss'

definePageMeta({ path: 'system/diffEditorDemo', title: 'diffEditor示例', isMenu: true })

/**
 * 测试样例：左=当前版本 1.1.0，右=对比版本 1.0.0
 * - 修改、仅左有、仅右有、父级 key 不同整块
 * - orderTest：同层 key 顺序相反，用于触发「两侧都能找到匹配、按距离选先输出」分支
 */
const LEFT_JSON = {
  time: { type: 3, start: 'Mon 10:00' },
  rule: {
    pid: 10,
    type: 1,
    max: 10000,
    min: 20,
    bus: { mode: '1', wait: 1, decay: 0.5, min: 1, max: 10, fixed: 20 },
  },
  bot: { on: true, timeout: 80 },
  carry: { type: 1, value: 50 },
  exp: { on: false, ratio: 100 },
  orderTest: { alpha: { value: 1 }, beta: { value: 2 } },
  arr: [1, 2, 3, 4, 5],
  archive: { on: false, valid: 604800, hour: 24 },
  signup: {},
}

const RIGHT_JSON = {
  time: { type: 3, start: 'Mon 10:00', end: 'Fri 22:00' },
  rule: {
    pid: 10,
    type: 1,
    max: 10000,
    min: 20,
    bus: { mode: '1', wait: 1, decay: 0.5, min: 1, max: 100, fixed: 100 },
  },
  bt: { on: true, timeout: '' },
  exp: { on: false, ratio: 100 },
  orderTest: { beta: { value: 2 }, alpha: { value: 1 } },
  archive: { on: false, valid: 604800 },
  signup: {},
}

export default function DiffEditorDemo() {
  const navigate = useNavigate()
  const [value, setValue] = useState<[string, string]>([
    JSON.stringify(LEFT_JSON, null, 2),
    JSON.stringify(RIGHT_JSON, null, 2),
  ])
  const [stats, setStats] = useState<DiffEditorStats>({ add: 0, mod: 0, del: 0, total: 0 })
  const [showOnlyChanges, setShowOnlyChanges] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div className="base-diff-editor-topbar" style={{ flexShrink: 0 }}>
        <span className="base-diff-editor-topbar-stats">
          改动详情 共{stats.total}项改动, {stats.add}个新增, {stats.mod}个修改, {stats.del}个删除
        </span>
        <label className="base-diff-editor-topbar-toggle" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>只看变动项</span>
          <Switch size="small" checked={showOnlyChanges} onChange={setShowOnlyChanges} />
        </label>
      </div>
      <BaseDiffEditor
        value={value}
        onChange={(values) => setValue(values)}
        leftTitle="1.1.0"
        isLeftCurrentVersion
        rightTitle="1.0.0"
        showOnlyChanges={showOnlyChanges}
        onStatsChange={setStats}
      />
      <div className="base-diff-editor-footer" style={{ flexShrink: 0 }}>
        <button type="button" className="base-diff-editor-return-btn" onClick={() => navigate(-1)}>
          返回
        </button>
      </div>
    </div>
  )
}