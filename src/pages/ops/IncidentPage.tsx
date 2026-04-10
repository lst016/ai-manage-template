import {useEffect, useState} from 'react'
import {Button, Card, Col, Form, Modal, Row, Select, Space, Statistic, Table, Tag, message} from 'antd'
import {PlusOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {useNavigate} from 'react-router-dom'
import {definePageMeta} from '@/hooks'
import IncidentForm from '@/components/incident/IncidentForm'
import {createIncident, getIncidentStats, listIncidents, updateIncident} from '@/api/incident'
import type {Incident, IncidentSeverity, IncidentStatus} from '@/api/incident'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/incidents',
  title: '事件管理',
  parent: 'ops',
  isMenu: true,
})

const severityColor: Record<IncidentSeverity, string> = {
  P1: 'error',
  P2: 'volcano',
  P3: 'gold',
  P4: 'green',
}

export default function IncidentPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getIncidentStats>> | null>(null)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState<{status?: IncidentStatus; severity?: IncidentSeverity; page: number; pageSize: number}>({page: 1, pageSize: 10})
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm<Incident>()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsResponse, page] = await Promise.all([
        getIncidentStats(),
        listIncidents(filters),
      ])
      setStats(statsResponse)
      setIncidents(page.items)
      setTotal(page.total)
    } catch {
      message.error('加载事件列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters.page, filters.pageSize, filters.severity, filters.status])

  const handleCreate = () => {
    setEditingIncident(null)
    form.resetFields()
    form.setFieldsValue({severity: 'P3', status: 'OPEN', priority: 3})
    setModalOpen(true)
  }

  const handleEdit = (record: Incident) => {
    setEditingIncident(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleSubmit = async (values: Incident) => {
    setSaving(true)
    try {
      if (editingIncident?.id) {
        await updateIncident(editingIncident.id, {...editingIncident, ...values})
      } else {
        await createIncident(values)
      }
      message.success('事件已保存')
      setModalOpen(false)
      fetchData()
    } catch {
      message.error('保存事件失败')
    } finally {
      setSaving(false)
    }
  }

  const columns: ColumnsType<Incident> = [
    {title: '事件编号', dataIndex: 'incidentKey', key: 'incidentKey', width: 160},
    {title: '标题', dataIndex: 'title', key: 'title'},
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (value: IncidentSeverity) => <Tag color={severityColor[value]}>{value}</Tag>,
    },
    {title: '状态', dataIndex: 'status', key: 'status', width: 150},
    {title: '负责人', dataIndex: 'assignedName', key: 'assignedName', width: 120},
    {title: '影响服务', dataIndex: 'affectedService', key: 'affectedService', width: 140},
    {title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180, render: (value: string) => formatDateTime(value)},
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => record.id ? navigate(`/ops/incidents/detail?id=${record.id}`) : undefined}>详情</Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
        </Space>
      ),
    },
  ]

  return (
    <Space direction="vertical" size={16} style={{width: '100%'}}>
      <Row gutter={[16, 16]}>
        <Col xs={12} lg={6}><Card><Statistic title="事件总数" value={stats?.total ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Open" value={stats?.open ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Investigating" value={stats?.investigating ?? 0} /></Card></Col>
        <Col xs={12} lg={6}><Card><Statistic title="Resolved" value={stats?.resolved ?? 0} /></Card></Col>
      </Row>

      <Card
        title="事件列表"
        extra={
          <Space>
            <Select
              allowClear
              placeholder="状态"
              style={{width: 160}}
              options={[
                {label: 'OPEN', value: 'OPEN'},
                {label: 'INVESTIGATING', value: 'INVESTIGATING'},
                {label: 'RESOLVED', value: 'RESOLVED'},
                {label: 'CLOSED', value: 'CLOSED'},
              ]}
              onChange={(status) => setFilters((prev) => ({...prev, status: status as IncidentStatus | undefined, page: 1}))}
            />
            <Select
              allowClear
              placeholder="级别"
              style={{width: 120}}
              options={[
                {label: 'P1', value: 'P1'},
                {label: 'P2', value: 'P2'},
                {label: 'P3', value: 'P3'},
                {label: 'P4', value: 'P4'},
              ]}
              onChange={(severity) => setFilters((prev) => ({...prev, severity: severity as IncidentSeverity | undefined, page: 1}))}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建事件</Button>
          </Space>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={incidents}
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters((prev) => ({...prev, page, pageSize})),
          }}
        />
      </Card>

      <Modal
        title={editingIncident ? '编辑事件' : '新建事件'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={760}
      >
        <IncidentForm form={form} onFinish={handleSubmit} />
      </Modal>
    </Space>
  )
}
