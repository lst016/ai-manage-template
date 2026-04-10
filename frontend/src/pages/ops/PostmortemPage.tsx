import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Form, Input, Button, Space, Typography, Spin, message, Divider, Table, DatePicker, Select, Empty } from 'antd'
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { getIncidentPostmortem, saveIncidentPostmortem, IncidentPostmortem, Incident } from '../../api/incident'
import { getIncidentDetail } from '../../api/incident'

const { Title, Text } = Typography
const { TextArea } = Input

interface ActionItem {
  id?: string
  description: string
  assigneeName?: string
  dueDate?: string
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  priority?: 'high' | 'medium' | 'low'
}

export default function PostmortemPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [incident, setIncident] = useState<Incident | null>(null)
  const [postmortem, setPostmortem] = useState<IncidentPostmortem | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  const fetchData = async () => {
    if (!id) return
    setLoading(true)
    try {
      const [incidentRes, postmortemRes] = await Promise.all([
        getIncidentDetail(Number(id)),
        getIncidentPostmortem(Number(id))
      ])
      setIncident(incidentRes)
      setPostmortem(postmortemRes)
      if (postmortemRes) {
        form.setFieldsValue(postmortemRes)
      }
    } catch (e) {
      message.error('获取复盘报告失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const handleSave = async () => {
    if (!id) return
    setSaving(true)
    try {
      const values = await form.validateFields()
      await saveIncidentPostmortem(Number(id), {
        ...values,
        incidentId: Number(id)
      })
      message.success('保存成功')
      fetchData()
    } catch (e) {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>加载中...</div>
      </div>
    )
  }

  if (!incident) {
    return (
      <Card>
        <Empty description="事件不存在" />
      </Card>
    )
  }

  const actionItems = postmortem?.actionItems || []

  const actionColumns = [
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '负责人', dataIndex: 'assigneeName', key: 'assigneeName', width: 120 },
    { title: '截止日期', dataIndex: 'dueDate', key: 'dueDate', width: 150 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const colors: Record<string, string> = {
          open: 'default',
          in_progress: 'processing',
          completed: 'success',
          cancelled: 'default'
        }
        const labels: Record<string, string> = {
          open: '待处理',
          in_progress: '进行中',
          completed: '已完成',
          cancelled: '已取消'
        }
        return <span style={{ color: colors[status] || 'default' }}>{labels[status] || status}</span>
      }
    }
  ]

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/incident/${id}`)}>
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>
            复盘报告 - {incident.title}
          </Title>
        </Space>
        <Space>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving}>
            保存
          </Button>
        </Space>
      </Card>

      <Card title="复盘报告">
        <Form form={form} layout="vertical">
          <Form.Item
            name="summary"
            label="总结"
            rules={[{ required: true, message: '请输入总结' }]}
          >
            <TextArea rows={3} placeholder="请简要总结事件" />
          </Form.Item>

          <Form.Item
            name="impact"
            label="影响范围"
            rules={[{ required: true, message: '请描述影响范围' }]}
          >
            <TextArea rows={2} placeholder="请描述事件的影响范围" />
          </Form.Item>

          <Form.Item
            name="rootCause"
            label="根本原因"
            rules={[{ required: true, message: '请分析根本原因' }]}
          >
            <TextArea rows={4} placeholder="请详细分析事件的根本原因" />
          </Form.Item>

          <Form.Item
            name="timeline"
            label="时间线"
            rules={[{ required: true, message: '请描述事件时间线' }]}
          >
            <TextArea rows={4} placeholder="请描述事件发生的时间线" />
          </Form.Item>

          <Form.Item
            name="lessonsLearned"
            label="经验教训"
          >
            <TextArea rows={3} placeholder="从这次事件中我们学到了什么？" />
          </Form.Item>
        </Form>

        <Divider>行动项</Divider>

        {actionItems.length > 0 ? (
          <Table
            columns={actionColumns}
            dataSource={actionItems}
            rowKey="id"
            size="small"
            pagination={false}
          />
        ) : (
          <Text type="secondary">暂无行动项</Text>
        )}
      </Card>
    </div>
  )
}
