import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Row, Col, Tag, Button, Space, Descriptions, Typography, Spin, message, Tabs, Empty, Select } from 'antd'
import { ArrowLeftOutlined, EditOutlined, SaveOutlined } from '@ant-design/icons'
import TimelineComponent from '../../components/incident/Timeline'
import IncidentForm from '../../components/incident/IncidentForm'
import {
  getIncidentDetail,
  updateIncident,
  getIncidentTimeline,
  updateIncidentStatus,
  Incident,
  IncidentTimeline,
  IncidentStatus
} from '../../api/incident'

const { Title, Text } = Typography

const severityColors: Record<string, string> = {
  P1: 'red',
  P2: 'orange',
  P3: 'blue',
  P4: 'green'
}

const statusColors: Record<IncidentStatus, string> = {
  triggered: 'red',
  investigating: 'orange',
  identified: 'blue',
  monitoring: 'cyan',
  resolved: 'green',
  closed: 'default'
}

const statusLabels: Record<IncidentStatus, string> = {
  triggered: '已触发',
  investigating: '调查中',
  identified: '已定位',
  monitoring: '监控中',
  resolved: '已解决',
  closed: '已关闭'
}

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [incident, setIncident] = useState<Incident | null>(null)
  const [timeline, setTimeline] = useState<IncidentTimeline[]>([])
  const [loading, setLoading] = useState(true)
  const [editVisible, setEditVisible] = useState(false)
  const [activeTab, setActiveTab] = useState('detail')

  const fetchData = async () => {
    if (!id) return
    setLoading(true)
    try {
      const [incidentRes, timelineRes] = await Promise.all([
        getIncidentDetail(Number(id)),
        getIncidentTimeline(Number(id))
      ])
      setIncident(incidentRes)
      setTimeline(timelineRes)
    } catch (e) {
      message.error('获取事件详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const handleStatusChange = async (status: IncidentStatus) => {
    if (!incident?.id) return
    try {
      await updateIncidentStatus(incident.id, status)
      message.success('状态更新成功')
      fetchData()
    } catch (e) {
      message.error('状态更新失败')
    }
  }

  const handleUpdate = async (values: Incident) => {
    if (!incident?.id) return
    try {
      await updateIncident(incident.id, values)
      message.success('更新成功')
      setEditVisible(false)
      fetchData()
    } catch (e) {
      message.error('更新失败')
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

  const tabItems = [
    {
      key: 'detail',
      label: '事件详情',
      children: (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="事件标题" span={2}>{incident.title}</Descriptions.Item>
          <Descriptions.Item label="严重级别">
            <Tag color={severityColors[incident.severity]}>{incident.severity}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusColors[incident.status]}>{statusLabels[incident.status]}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="负责团队">{incident.team || '-'}</Descriptions.Item>
          <Descriptions.Item label="分配人">{incident.assigneeName || '-'}</Descriptions.Item>
          <Descriptions.Item label="影响范围" span={2}>{incident.impact || '-'}</Descriptions.Item>
          <Descriptions.Item label="影响服务" span={2}>
            {incident.affectedServices?.length ? (
              <Space>
                {incident.affectedServices.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </Space>
            ) : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="开始时间">
            {incident.startTime ? new Date(incident.startTime).toLocaleString('zh-CN') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="解决时间">
            {incident.resolvedAt ? new Date(incident.resolvedAt).toLocaleString('zh-CN') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {incident.createdAt ? new Date(incident.createdAt).toLocaleString('zh-CN') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">{incident.createdByName || '-'}</Descriptions.Item>
          <Descriptions.Item label="事件描述" span={2}>
            {incident.description || '-'}
          </Descriptions.Item>
        </Descriptions>
      )
    },
    {
      key: 'timeline',
      label: '时间线',
      children: <TimelineComponent items={timeline} />
    }
  ]

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/incident')}>
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>{incident.title}</Title>
          <Tag color={severityColors[incident.severity]}>{incident.severity}</Tag>
          <Tag color={statusColors[incident.status]}>{statusLabels[incident.status]}</Tag>
        </Space>

        <Space wrap>
          <span>状态:</span>
          <Select
            value={incident.status}
            onChange={handleStatusChange}
            style={{ width: 120 }}
            options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
          />
          <Button icon={<EditOutlined />} onClick={() => setEditVisible(true)}>
            编辑
          </Button>
        </Space>
      </Card>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
      />

      <Modal
        open={editVisible}
        onCancel={() => setEditVisible(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        <IncidentForm
          mode="edit"
          initialValues={incident}
          onSubmit={handleUpdate}
          onCancel={() => setEditVisible(false)}
        />
      </Modal>
    </div>
  )
}
