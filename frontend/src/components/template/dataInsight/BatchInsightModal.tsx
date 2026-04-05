import React, { useState, useEffect } from 'react'
import { Modal, Table, Statistic, Row, Col, Tag, Alert } from 'antd'
import { CaretUpOutlined, CaretDownOutlined } from '@ant-design/icons'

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

interface StatResult {
  sum: number
  avg: number
  max: number
  min: number
  count: number
}

interface BatchInsight {
  count: number
  stats: Record<string, StatResult>
  comparison: string
}

interface BatchInsightModalProps {
  visible: boolean
  rows: Record<string, any>[]
  columns: ColumnConfig[]
  onClose: () => void
}

/**
 * 批量行对比分析 Modal
 */
export default function BatchInsightModal({ visible, rows, columns, onClose }: BatchInsightModalProps) {
  const [insight, setInsight] = useState<BatchInsight | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (visible && rows.length > 0 && !insight) {
      fetchBatchInsight()
    }
  }, [visible, rows])

  const fetchBatchInsight = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/insight/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows, columns })
      })
      const result = await response.json()
      if (result.code === 0 && result.data) {
        setInsight(result.data)
      }
    } catch (error) {
      console.error('Failed to fetch batch insight:', error)
    } finally {
      setLoading(false)
    }
  }

  // 获取数值类型列
  const numericColumns = columns.filter(col => col.type === 'number')

  return (
    <Modal
      title={`批量数据分析 (${rows.length} 条记录)`}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={700}
      destroyOnClose
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>🔄 AI 分析中...</div>
      ) : insight ? (
        <div>
          {/* 对比分析文本 */}
          <Alert 
            message="AI 分析结论" 
            description={insight.comparison} 
            type="info" 
            showIcon 
            style={{ marginBottom: 24 }}
          />

          {/* 数值字段统计 */}
          {insight.stats && Object.keys(insight.stats).length > 0 && (
            <>
              <h4 style={{ marginBottom: 16 }}>📊 数值字段统计</h4>
              <Row gutter={16}>
                {Object.entries(insight.stats).map(([field, stat]) => {
                  const colConfig = columns.find(c => c.field === field)
                  const title = colConfig?.title || field
                  
                  return (
                    <Col span={12} key={field} style={{ marginBottom: 16 }}>
                      <div style={{ 
                        border: '1px solid #f0f0f0', 
                        borderRadius: 8, 
                        padding: 16,
                        background: '#fafafa'
                      }}>
                        <div style={{ fontWeight: 'bold', marginBottom: 12 }}>{title}</div>
                        <Row gutter={8}>
                          <Col span={12}>
                            <Statistic 
                              title="平均值" 
                              value={stat.avg} 
                              precision={2}
                              prefix={<CaretDownOutlined style={{ color: '#52c41a' }} />}
                            />
                          </Col>
                          <Col span={12}>
                            <Statistic 
                              title="总和" 
                              value={stat.sum} 
                              precision={2}
                            />
                          </Col>
                        </Row>
                        <Row gutter={8} style={{ marginTop: 8 }}>
                          <Col span={12}>
                            <Statistic 
                              title="最大值" 
                              value={stat.max} 
                              precision={2}
                              prefix={<CaretUpOutlined style={{ color: '#ff4d4f' }} />}
                            />
                          </Col>
                          <Col span={12}>
                            <Statistic 
                              title="最小值" 
                              value={stat.min} 
                              precision={2}
                              prefix={<CaretDownOutlined style={{ color: '#52c41a' }} />}
                            />
                          </Col>
                        </Row>
                      </div>
                    </Col>
                  )
                })}
              </Row>
            </>
          )}

          {/* 选中记录预览 */}
          <h4 style={{ marginBottom: 16, marginTop: 24 }}>📋 选中记录预览</h4>
          <Table
            dataSource={rows.slice(0, 5)}
            columns={columns.slice(0, 6).map(col => ({
              title: col.title,
              dataIndex: col.field,
              key: col.field,
              ellipsis: true,
              render: (value: any) => {
                // 枚举类型显示标签
                if (col.enums) {
                  const enumOption = col.enums.find(e => e.value === value)
                  return enumOption ? (
                    <Tag color={enumOption.color}>{enumOption.label}</Tag>
                  ) : value
                }
                // 状态字段
                if (col.field.toLowerCase().includes('status')) {
                  return <Tag>{value}</Tag>
                }
                return value
              }
            }))}
            size="small"
            pagination={false}
            rowKey={(_, index) => String(index)}
            scroll={{ x: 'max-content' }}
          />
          {rows.length > 5 && (
            <div style={{ textAlign: 'center', color: '#888', marginTop: 8 }}>
              还有 {rows.length - 5} 条记录...
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40 }}>暂无数据</div>
      )}
    </Modal>
  )
}
