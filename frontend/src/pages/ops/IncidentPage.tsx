import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Space, Tag, Modal, Select, DatePicker, Statistic, Row, Col, message, Drawer, Form, Input, Popconfirm } from 'antd'
import { PlusOutlined, ReloadOutlined, EyeOutlined, EditOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { ColumnsType } from 'antd/es/table'
import {
  getIncidents,
  deleteIncident,
  Incident,
  IncidentStatus,
  IncidentSeverity
} from '../../api/incident'
import IncidentForm from '../../components/incident/IncidentForm'

const { RangePicker } = DatePicker

const severityColors: Record<IncidentSeverity, string> = {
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

export default function IncidentPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<Incident[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [createVisible, setCreateVisible] = useState(false)
  const [filters, setFilters] = useState<{
    status?: IncidentStatus
    severity?: IncidentSeverity
    page: number
    pageSize: number
  }>({ page: 1, pageSize: 10 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getIncidents(filters)
      setData(res.items)
      setTotal(res.total)
    } catch (e) {
      message.error('获取事件列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters])

  const handleView = (record: Incident) => {
    navigate(`/incident/${record.id}`)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteIncident(id)
      message.success('删除成功')
      fetchData()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const handleCreate = async (values: Incident) => {
    try {
      const res = await fetch('http://localhost:8081/api/incident/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      }).then(r => r.json())
      if (res.id) {
        message.success('创建成功')
        setCreateVisible(false)
        fetchData()
      } else {
        message.error('创建失败')
      }
    } catch (e) {
      message.error('创建失败')
    }
  }

  const columns: ColumnsType<Incident> = [
    {
      title: '事件标题',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
      render: (title, record) => (
        <Space direction="vertical" size="small">
          <a onClick={() => handleView(record)}>{title}</a>
          {record.affectedServices?.length > 0 && (
            <Space size={4}>
              {record.affectedServices.slice(0, 2).map((s) => (
                <Tag key={s} style={{ margin: 0 }}>{s}</Tag>
              ))}
              {record.affectedServices.length > 2 && (
                <Tag style={{ margin: 0 }}>+{record.affectedServices.length - 2}</Tag>
              )}
            </Space>
          )}
        </Space>
      )
    },
    {
      title: '严重级别',
      dataIndex: 'severity',
      key: 'severity',
      width: 100,
      render: (severity: IncidentSeverity) => (
        <Tag color={severityColors[severity]}>{severity}</Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: IncidentStatus) => (
        <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
      )
    },
    {
      title: '负责团队',
      dataIndex: 'team',
      key: 'team',
      width: 120,
      ellipsis: true
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 180,
      render: (time) => time ? new Date(time).toLocaleString('zh-CN') : '-'
    },
    {
      title: '创建人',
      dataIndex: 'createdByName',
      key: 'createdByName',
      width: 100,
      render: (name) => name || '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          >
            详情
          </Button>
          <Popconfirm
            title="确定删除此事件？"
            onConfirm={() => handleDelete(record.id!)}
          >
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="总事件数" value={total} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="进行中"
              value={data.filter((i) => ['triggered', 'investigating', 'identified', 'monitoring'].includes(i.status)).length}
              valueStyle={{ color: '#fa541c' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="已解决"
              value={data.filter((i) => i.status === 'resolved').length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="P1 事件"
              value={data.filter((i) => i.severity === 'P1' && i.status !== 'resolved' && i.status !== 'closed').length}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="事件列表"
        extra={
          <Space>
            <Select
              placeholder="状态筛选"
              allowClear
              style={{ width: 120 }}
              onChange={(v) => setFilters({ ...filters, status: v, page: 1 })}
              options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
            />
            <Select
              placeholder="严重级别"
              allowClear
              style={{ width: 100 }}
              onChange={(v) => setFilters({ ...filters, severity: v, page: 1 })}
              options={[
                { value: 'P1', label: 'P1' },
                { value: 'P2', label: 'P2' },
                { value: 'P3', label: 'P3' },
                { value: 'P4', label: 'P4' }
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateVisible(true)}>
              创建事件
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: filters.page,
            pageSize: filters.pageSize,
            total,
            onChange: (page, pageSize) => setFilters({ ...filters, page, pageSize })
          }}
        />
      </Card>

      <Modal
        open={createVisible}
        onCancel={() => setCreateVisible(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        <IncidentForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={() => setCreateVisible(false)}
        />
      </Modal>
    </div>
  )
}
