import {useEffect, useState} from 'react'
import {Button, Card, Drawer, Form, Input, Modal, Popconfirm, Space, Switch, Table, message} from 'antd'
import {PlusOutlined, ReloadOutlined} from '@ant-design/icons'
import type {ColumnsType} from 'antd/es/table'
import {definePageMeta} from '@/hooks'
import {
  createApiChangeLog,
  deleteApiChangeLog,
  getApiChangeLogStats,
  listApiChangeLogs,
  listBreakingApiChangeLogs,
  updateApiChangeLog,
} from '@/api/session'
import type {ApiChangeLog} from '@/api/session'
import {formatDateTime} from '@/api/opsCommon'

definePageMeta({
  path: 'ops/api-change-log',
  title: 'API 变更日志',
  parent: 'ops',
  isMenu: true,
})

export default function ApiChangeLogPage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getApiChangeLogStats>> | null>(null)
  const [logs, setLogs] = useState<ApiChangeLog[]>([])
  const [total, setTotal] = useState(0)
  const [detail, setDetail] = useState<ApiChangeLog | null>(null)
  const [editingLog, setEditingLog] = useState<ApiChangeLog | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [breakingOnly, setBreakingOnly] = useState(false)
  const [filters, setFilters] = useState<{apiPath?: string; changeType?: string; page: number; pageSize: number}>({page: 1, pageSize: 10})
  const [form] = Form.useForm<ApiChangeLog>()

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsResponse, page] = await Promise.all([
        getApiChangeLogStats(),
        breakingOnly
          ? listBreakingApiChangeLogs(filters.page, filters.pageSize)
          : listApiChangeLogs({apiPath: filters.apiPath, changeType: filters.changeType, page: filters.page, pageSize: filters.pageSize}),
      ])
      setStats(statsResponse)
      setLogs(page.items)
      setTotal(page.total)
    } catch {
      message.error('加载 API 变更日志失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [filters.apiPath, filters.changeType, filters.page, filters.pageSize, breakingOnly])

  const handleCreate = () => {
    setEditingLog(null)
    form.resetFields()
    form.setFieldsValue({apiMethod: 'GET', apiVersion: 'v1', changeType: 'UPDATED', breakingChange: false})
    setModalOpen(true)
  }

  const handleEdit = (record: ApiChangeLog) => {
    setEditingLog(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleSubmit = async (values: ApiChangeLog) => {
    setSaving(true)
    try {
      if (editingLog?.id) {
        await updateApiChangeLog(editingLog.id, {...editingLog, ...values})
      } else {
        await createApiChangeLog(values)
      }
      message.success('API 变更日志已保存')
      setModalOpen(false)
      fetchData()
    } catch {
      message.error('保存 API 变更日志失败')
    } finally {
      setSaving(false)
    }
  }

  const columns: ColumnsType<ApiChangeLog> = [
    {title: 'API Path', dataIndex: 'apiPath', key: 'apiPath'},
    {title: 'Method', dataIndex: 'apiMethod', key: 'apiMethod', width: 100},
    {title: '版本', dataIndex: 'apiVersion', key: 'apiVersion', width: 100},
    {title: '变更类型', dataIndex: 'changeType', key: 'changeType', width: 120},
    {title: 'Breaking', dataIndex: 'breakingChange', key: 'breakingChange', width: 90, render: (value: boolean | undefined) => <Switch checked={value} disabled size="small" />},
    {title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180, render: (value: string) => formatDateTime(value)},
    {
      title: '操作',
      key: 'action',
      width: 170,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => setDetail(record)}>详情</Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该变更日志？" onConfirm={() => record.id ? deleteApiChangeLog(record.id).then(fetchData) : Promise.resolve()}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card
      title="API 变更日志"
      extra={
        <Space>
          <Input placeholder="API Path" value={filters.apiPath} onChange={(event) => setFilters((prev) => ({...prev, apiPath: event.target.value, page: 1}))} style={{width: 220}} />
          <Input placeholder="变更类型" value={filters.changeType} onChange={(event) => setFilters((prev) => ({...prev, changeType: event.target.value, page: 1}))} style={{width: 140}} />
          <Space>
            Breaking Only
            <Switch checked={breakingOnly} onChange={setBreakingOnly} />
          </Space>
          <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新增日志</Button>
        </Space>
      }
    >
      <div style={{marginBottom: 16}}>总记录数：{stats?.total ?? 0}</div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={logs}
        loading={loading}
        pagination={{
          current: filters.page,
          pageSize: filters.pageSize,
          total,
          onChange: (page, pageSize) => setFilters((prev) => ({...prev, page, pageSize})),
        }}
      />

      <Modal
        title={editingLog ? '编辑 API 变更日志' : '新建 API 变更日志'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        width={820}
      >
        <Form<ApiChangeLog> form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="apiPath" label="API Path" rules={[{required: true, message: '请输入 API Path'}]}><Input /></Form.Item>
            <Form.Item name="apiMethod" label="Method"><Input /></Form.Item>
            <Form.Item name="apiVersion" label="版本"><Input /></Form.Item>
            <Form.Item name="changeType" label="变更类型" rules={[{required: true, message: '请输入变更类型'}]}><Input /></Form.Item>
            <Form.Item name="changedBy" label="变更人"><Input /></Form.Item>
            <Form.Item name="breakingChange" label="Breaking Change" valuePropName="checked"><Switch /></Form.Item>
          </div>
          <Form.Item name="changeSummary" label="变更摘要"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="changeReason" label="变更原因"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="affectedClients" label="受影响客户端"><Input /></Form.Item>
          <Form.Item name="changelogUrl" label="变更链接"><Input /></Form.Item>
          <Form.Item name="oldSchema" label="旧 Schema"><Input.TextArea rows={4} /></Form.Item>
          <Form.Item name="newSchema" label="新 Schema"><Input.TextArea rows={4} /></Form.Item>
          <Form.Item name="fieldChanges" label="字段变更(JSON 字符串)"><Input.TextArea rows={4} /></Form.Item>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12}}>
            <Form.Item name="deprecationDate" label="废弃日期"><Input placeholder="2026-05-01" /></Form.Item>
            <Form.Item name="sunsetDate" label="下线日期"><Input placeholder="2026-06-01" /></Form.Item>
          </div>
        </Form>
      </Modal>

      <Drawer title="变更详情" width={640} open={!!detail} onClose={() => setDetail(null)}>
        {detail ? (
          <Space direction="vertical" size={12} style={{width: '100%'}}>
            <Card size="small" title="摘要">{detail.changeSummary || '-'}</Card>
            <Card size="small" title="原因">{detail.changeReason || '-'}</Card>
            <Card size="small" title="旧 Schema">{detail.oldSchema || '-'}</Card>
            <Card size="small" title="新 Schema">{detail.newSchema || '-'}</Card>
            <Card size="small" title="字段变更">{detail.fieldChanges || '-'}</Card>
          </Space>
        ) : null}
      </Drawer>
    </Card>
  )
}
