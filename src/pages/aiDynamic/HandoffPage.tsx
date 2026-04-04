import React, { useState } from 'react'
import { Card, Input, Button, Tag, message, Descriptions } from 'antd'
import { RobotOutlined, SendOutlined } from '@ant-design/icons'
import { definePageMeta } from '@/hooks'
import { naturalQuery } from '@/api/aiChat'
import { createHandoff, getHandoffTicket, type HandoffTicket } from '@/api/handoff'

definePageMeta({
  path: '/aiDynamic/handoff',
  title: '需求转接',
  parent: '/system',
  i18n: { zh: { title: '需求转接' }, en: { title: 'Handoff' } },
})

const { TextArea } = Input

const HandoffPage: React.FC = () => {
  const [query, setQuery] = useState('')
  const [tableName, setTableName] = useState('sys_user')
  const [analyzing, setAnalyzing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [complexity, setComplexity] = useState<'low' | 'medium' | 'high' | null>(null)
  const [reason, setReason] = useState('')
  const [ticket, setTicket] = useState<HandoffTicket | null>(null)
  const [ticketId, setTicketId] = useState('')

  const analyzeQuery = async () => {
    if (!query.trim()) return
    setAnalyzing(true)
    try {
      const result: any = await naturalQuery({ message: query, tableName })
      if (result?.complexity) {
        setComplexity(result.complexity)
        setReason(result.reason || '')
      } else {
        setComplexity('high')
        setReason('AI 无法处理此复杂查询，建议人工介入')
      }
    } catch (e: any) {
      setComplexity('high')
      setReason('分析失败: ' + (e.message || ''))
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSubmit = async () => {
    if (!query.trim() || !complexity) return
    setSubmitting(true)
    try {
      const result: any = await createHandoff({
        tableName,
        originalQuery: query,
        complexity,
        reason,
        userId: 1,
      })
      if (result?.data?.ticketId) {
        setTicket(result.data)
        setTicketId(result.data.ticketId)
        message.success('需求已转接，工单号: ' + result.data.ticketId)
      }
    } catch (e: any) {
      message.error('转接失败: ' + (e.message || ''))
    } finally {
      setSubmitting(false)
    }
  }

  const checkTicket = async () => {
    if (!ticketId) return
    try {
      const result: any = await getHandoffTicket(ticketId)
      if (result?.data) setTicket(result.data)
    } catch (e) {
      // ignore
    }
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: 'orange',
      processing: 'blue',
      resolved: 'green',
      closed: 'gray',
    }
    return map[status] || 'default'
  }

  const getComplexityColor = (c: string) => {
    const map: Record<string, string> = { low: 'green', medium: 'orange', high: 'red' }
    return map[c] || 'default'
  }

  return (
    <div style={{ padding: 16, maxWidth: 800, margin: '0 auto' }}>
      <Card title="🤖 AI 需求转接" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>选择表名</label>
          <Input
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="表名，如 sys_user"
            style={{ width: 300 }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>问题描述</label>
          <TextArea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            rows={4}
            placeholder="描述你的需求，如：帮我创建一个新用户，名字叫张三..."
          />
        </div>
        <Button
          onClick={analyzeQuery}
          loading={analyzing}
          icon={<RobotOutlined />}
          style={{ marginBottom: 16 }}
        >
          AI 分析复杂度
        </Button>

        {complexity && (
          <div style={{ marginBottom: 16 }}>
            <Tag color={getComplexityColor(complexity)} style={{ fontSize: 14, padding: '4px 12px' }}>
              复杂度: {complexity.toUpperCase()}
            </Tag>
            {reason && <p style={{ marginTop: 8, color: '#666' }}>原因: {reason}</p>}
          </div>
        )}

        <Button
          type="primary"
          onClick={handleSubmit}
          loading={submitting}
          disabled={!query.trim() || !complexity}
          icon={<SendOutlined />}
        >
          提交转接
        </Button>
      </Card>

      {ticket && (
        <Card
          title="📋 工单状态"
          extra={<Button onClick={checkTicket} size="small">刷新</Button>}
        >
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="工单号">{ticket.ticketId}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={getStatusColor(ticket.status)}>{ticket.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{ticket.createdAt}</Descriptions.Item>
            <Descriptions.Item label="处理人">{ticket.assignee || '未分配'}</Descriptions.Item>
            {ticket.result && (
              <Descriptions.Item label="处理结果" span={2}>{ticket.result}</Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}

      <Card title="🔍 查询工单" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <Input
            value={ticketId}
            onChange={(e) => setTicketId(e.target.value)}
            placeholder="输入工单号，如 TICKET-20260405-001"
            style={{ flex: 1 }}
          />
          <Button onClick={checkTicket}>查询</Button>
        </div>
      </Card>
    </div>
  )
}

export default HandoffPage
