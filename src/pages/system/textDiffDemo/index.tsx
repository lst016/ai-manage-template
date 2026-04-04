import { TextDiffViewer, type TextDiffViewerStats } from '@/components/logic'
import { definePageMeta } from '@/hooks'
import { Switch } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import './textDiffDemo.scss'

definePageMeta({ path: 'system/textDiffDemo', title: '纯文本对比', isMenu: true })

/** 左=当前版本（新版），右=对比版本（旧版），与 JSON 对比器一致 */
const OLD_VERSION = `## 功能列表
- 用户管理
- 权限配置
- 报表统计
- 消息通知
- 操作日志

## 配置项
retry: 35
debug: false
host: https://api.example.com

## 依赖
react: ^18.2.0
vue: ^3.4.0
lodash: ^4.17.21

## 脚本
build: vite build
preview: vite preview

## 环境变量
NODE_ENV: production
API_BASE_URL: https://prod..example.com
LOG_LEVEL: info
`

const NEW_VERSION = `# 项目说明 v1.0

## 功能列表
- 用户管理
- 权限配置

## 配置项
retry: 5
debug: true
maxConnections: 50
host: https://api.example.com

## 依赖
react: ^18.0.0
vue: ^3.2.0

## 脚本
build: vite build
start: vite
deploy: npm run build

## 环境变量
NODE_ENV: development
API_BASE_URL: https://dev.example.com
LOG_LEVEL: info
`

export default function TextDiffDemo() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<TextDiffViewerStats>({ add: 0, mod: 0, del: 0, total: 0 })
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
      <TextDiffViewer
        original={OLD_VERSION}
        changed={NEW_VERSION}
        leftTitle="1.0"
        isLeftCurrentVersion
        rightTitle="0.9"
        showOnlyChanges={showOnlyChanges}
        onStatsChange={setStats}
        style={{ flex: 1, minHeight: 0 }}
      />
      <div className="base-diff-editor-footer" style={{ flexShrink: 0 }}>
        <button type="button" className="base-diff-editor-return-btn" onClick={() => navigate(-1)}>
          返回
        </button>
      </div>
    </div>
  )
}
