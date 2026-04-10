import {useEffect, useState} from 'react'
import {Button, Card, Form, Input, Modal, Space, Tag, Typography, message} from 'antd'
import {ArrowLeftOutlined, EditOutlined, FileTextOutlined} from '@ant-design/icons'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {definePageMeta} from '@/hooks'
import IncidentForm from '@/components/incident/IncidentForm'
import Timeline from '@/components/incident/Timeline'
import {
  addIncidentTimelineEntry,
  getIncident,
  getIncidentPostmortem,
  getIncidentTimeline,
  updateIncident,
} from '@/api/incident'
import type {Incident, IncidentStatus} from '@/api/incident'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/incidents/detail',
  title: '事件详情',
  parent: 'ops/incidents',
  hidden: true,
})

const nextStatuses: IncidentStatus[] = ['OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED']

export default function IncidentDetailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = Number(searchParams.get('id'))
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [commentSaving, setCommentSaving] = useState(false)
  const [incident, setIncident] = useState<Incident | null>(null)
  const [timeline, setTimeline] = useState<Awaited<ReturnType<typeof getIncidentTimeline>>>([])
  const [postmortem, setPostmortem] = useState<Awaited<ReturnType<typeof getIncidentPostmortem>>>(null)
  const [comment, setComment] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [form] = Form.useForm<Incident>()

  const fetchData = async () => {
    if (!id) return
    setLoading(true)
    try {
      const [incidentResponse, timelineResponse, postmortemResponse] = await Promise.all([
        getIncident(id),
        getIncidentTimeline(id),
        getIncidentPostmortem(id),
      ])
      setIncident(incidentResponse)
      setTimeline(timelineResponse)
      setPostmortem(postmortemResponse)
      form.setFieldsValue(incidentResponse)
    } catch {
      message.error('加载事件详情失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const handleStatusChange = async (status: IncidentStatus) => {
    if (!incident?.id) return
    setSaving(true)
    try {
      const updated = await updateIncident(incident.id, {...incident, status})
      setIncident(updated)
      message.success(`状态已切换为 ${status}`)
      fetchData()
    } catch {
      message.error('更新状态失败')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (values: Incident) => {
    if (!incident?.id) return
    setSaving(true)
    try {
      const updated = await updateIncident(incident.id, {...incident, ...values})
      setIncident(updated)
      setEditOpen(false)
      message.success('事件已更新')
      fetchData()
    } catch {
      message.error('保存事件失败')
    } finally {
      setSaving(false)
    }
  }

  const handleAddComment = async () => {
    if (!incident?.id || !comment.trim()) return
    setCommentSaving(true)
    try {
      await addIncidentTimelineEntry(incident.id, {content: comment.trim(), actorId: 0, actorName: 'system', isInternal: false})
      setComment('')
      message.success('时间线已追加')
      fetchData()
    } catch {
      message.error('追加时间线失败')
    } finally {
      setCommentSaving(false)
    }
  }

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Space>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/ops/incidents')}>返回</Button>
        <Typography.Title level={3} style={{margin: 0}}>{incident?.title || '事件详情'}</Typography.Title>
      </Space>

      <Card loading={loading} title="基础信息" extra={<Button icon={<EditOutlined />} onClick={() => setEditOpen(true)} disabled={!incident}>编辑</Button>}>
        {incident ? (
          <Space direction="vertical" size={8} style={{width: '100%'}}>
            <Space wrap>
              <Tag color="blue">{incident.incidentKey || '未生成编号'}</Tag>
              <Tag color="red-inverse">{incident.severity}</Tag>
              <Tag>{incident.status}</Tag>
              {nextStatuses.map((status) => (
                <Button key={status} size="small" type={incident.status === status ? 'primary' : 'default'} loading={saving} onClick={() => handleStatusChange(status)}>
                  {status}
                </Button>
              ))}
            </Space>
            <Typography.Text>{incident.description || '暂无描述'}</Typography.Text>
            <div>负责人：{incident.assignedName || incident.assignedTo || '-'}</div>
            <div>影响服务：{incident.affectedService || '-'} / {incident.affectedComponent || '-'}</div>
            <div>创建时间：{formatDateTime(incident.createdAt)}</div>
            <div>解决时间：{formatDateTime(incident.resolvedAt)}</div>
            <div>持续时间：{incident.durationMinutes ?? '-'} 分钟</div>
          </Space>
        ) : null}
      </Card>

      <Card title="复盘报告" extra={<Button icon={<FileTextOutlined />} onClick={() => id ? navigate(`/ops/incidents/postmortem?id=${id}`) : undefined}>打开复盘</Button>}>
        {postmortem ? (
          <Space direction="vertical" size={8} style={{width: '100%'}}>
            <Typography.Text strong>{postmortem.incidentTitle || incident?.title}</Typography.Text>
            <Typography.Text type="secondary">状态：{postmortem.status || 'DRAFT'}</Typography.Text>
            <Typography.Text>{postmortem.summary || '暂无摘要'}</Typography.Text>
          </Space>
        ) : (
          <Typography.Text type="secondary">当前还没有复盘报告。</Typography.Text>
        )}
      </Card>

      <Card title="时间线追加">
        <Space direction="vertical" style={{width: '100%'}}>
          <Input.TextArea rows={3} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="补充处理过程、沟通记录或恢复结果" />
          <Button type="primary" onClick={handleAddComment} loading={commentSaving}>追加时间线</Button>
        </Space>
      </Card>

      <Card title="事件时间线">
        <Timeline items={timeline} />
      </Card>

      <Modal
        title="编辑事件"
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={760}
      >
        <IncidentForm form={form} onFinish={handleEdit} />
      </Modal>
    </Space>
  )
}
