import React, { useState } from 'react'
import { Tooltip, Tag } from 'antd'

// Types
interface ColumnConfig {
  field: string
  title: string
  type?: string
  important?: boolean
  keyField?: boolean
  enums?: EnumConfig[]
}

interface EnumConfig {
  label: string
  value: string | number
  color?: string
}

interface HighlightItem {
  field: string
  value: string
  importance: 'high' | 'medium' | 'low'
}

interface AlertItem {
  field: string
  value: string
  alertType: 'anomaly' | 'warning' | 'info'
  message: string
}

interface RowInsight {
  summary: string
  highlights: HighlightItem[]
  alerts: AlertItem[]
  explanations: Record<string, string>
}

interface RowInsightTooltipProps {
  rowData: Record<string, any>
  columns: ColumnConfig[]
  children: React.ReactNode
}

/**
 * 行数据 AI 解读 Tooltip 组件
 * 鼠标悬停时自动获取并显示 AI 解读内容
 */
export default function RowInsightTooltip({ rowData, columns, children }: RowInsightTooltipProps) {
  const [visible, setVisible] = useState(false)
  const [insight, setInsight] = useState<RowInsight | null>(null)
  const [loading, setLoading] = useState(false)

  const handleMouseEnter = async () => {
    setVisible(true)
    if (!insight && !loading) {
      setLoading(true)
      try {
        const response = await fetch('/api/ai/insight/row', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rowData, columns })
        })
        const result = await response.json()
        if (result.code === 0 && result.data) {
          setInsight(result.data)
        }
      } catch (error) {
        console.error('Failed to fetch row insight:', error)
      } finally {
        setLoading(false)
      }
    }
  }

  const renderTooltipContent = () => {
    if (loading) {
      return <div style={{ padding: 8 }}>🔄 AI 解读中...</div>
    }

    if (!insight) {
      return <div style={{ padding: 8 }}>暂无解读</div>
    }

    return (
      <div style={{ maxWidth: 320, minWidth: 200 }}>
        {/* 摘要 */}
        <div style={{ fontWeight: 'bold', marginBottom: 12, fontSize: 14 }}>
          {insight.summary}
        </div>

        {/* 字段解释 */}
        {insight.explanations && Object.keys(insight.explanations).length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>字段含义</div>
            {Object.entries(insight.explanations).map(([field, explanation]) => (
              <Tag key={field} color="blue" style={{ marginBottom: 4 }}>
                {field}: {explanation}
              </Tag>
            ))}
          </div>
        )}

        {/* 重点信息 */}
        {insight.highlights && insight.highlights.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>重点信息</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {insight.highlights.map((h, i) => (
                <Tag key={i} color={h.importance === 'high' ? 'purple' : 'default'}>
                  {h.field}: {h.value}
                </Tag>
              ))}
            </div>
          </div>
        )}

        {/* 异常提示 */}
        {insight.alerts && insight.alerts.length > 0 && (
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>⚠️ 异常提示</div>
            {insight.alerts.map((a, i) => (
              <div 
                key={i} 
                style={{ 
                  color: a.alertType === 'anomaly' ? '#ff4d4f' : a.alertType === 'warning' ? '#faad14' : '#52c41a',
                  fontSize: 12,
                  marginBottom: 2
                }}
              >
                • {a.message}
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Tooltip
      visible={visible}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setVisible(false)}
      title={renderTooltipContent()}
      placement="top"
      overlayStyle={{ maxWidth: 400 }}
    >
      {children}
    </Tooltip>
  )
}
