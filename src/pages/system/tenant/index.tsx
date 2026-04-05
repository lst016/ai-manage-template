import { useState, useRef } from 'react'
import { Table, Button, Space, Tag, Switch, Popconfirm, message, Tooltip } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import FormDialog from '@/components/common/formDialog'
import type { FormDialogRef } from '@/components/common/formDialog'
import type { Form as FormTypes } from '@/types'
import { rule as _rule } from '@/utils/formRulesUtil'
import { definePageMeta } from '@/hooks'
import { updateTenant, deleteTenant, updateTenantStatus } from '@/api/system'
import type { Tenant } from '@/types/models'

definePageMeta({ path: 'system/tenant', title: '租户管理', parent: 'system', isMenu: true })

// 模拟数据
const mockList: Tenant[] = [
  {
    id: 1,
    tenantCode: 'TENANT001',
    tenantName: '自建租户A',
    tenantType: 1,
    status: 1,
    contactUser: '张三',
    contactPhone: '13800138000',
    contactEmail: 'zhangsan@example.com',
    expireTime: '2027-12-31',
    maxUsers: 100,
    dataQuota: 500,
  },
  {
    id: 2,
    tenantCode: 'TENANT002',
    tenantName: 'SaaS租户B',
    tenantType: 2,
    status: 0,
    contactUser: '李四',
    contactPhone: '13900139000',
    contactEmail: 'lisi@example.com',
    expireTime: '2026-06-30',
    maxUsers: 50,
    dataQuota: 200,
  },
]

const tenantTypeMap: Record<number, string> = { 1: '自建', 2: 'SaaS' }
const tenantTypeColor: Record<number, string> = { 1: 'blue', 2: 'green' }

const formColumns: FormTypes.BaseFormItemConfig[] = [
  { title: '租户编码', field: 'tenantCode', type: 'input',
    rules: [{ required: true, message: '请输入租户编码' }],
    attrs: { placeholder: '请输入租户编码' } },
  { title: '租户名称', field: 'tenantName', type: 'input',
    rules: [{ required: true, message: '请输入租户名称' }],
    attrs: { placeholder: '请输入租户名称' } },
  { title: '租户类型', field: 'tenantType', type: 'select',
    rules: [{ required: true, message: '请选择租户类型' }],
    attrs: { extra: { type: 'constant', key: 'tenantType' }, placeholder: '请选择租户类型' } },
  { title: '联系人', field: 'contactUser', type: 'input',
    attrs: { placeholder: '请输入联系人' } },
  { title: '联系电话', field: 'contactPhone', type: 'input',
    attrs: { placeholder: '请输入联系电话' } },
  { title: '联系邮箱', field: 'contactEmail', type: 'input',
    attrs: { placeholder: '请输入联系邮箱' } },
  { title: '到期时间', field: 'expireTime', type: 'dateTime' },
  { title: '最大用户数', field: 'maxUsers', type: 'input',
    attrs: { type: 'number', placeholder: '请输入最大用户数' } },
  { title: '数据配额(GB)', field: 'dataQuota', type: 'input',
    attrs: { type: 'number', placeholder: '请输入数据配额' } },
]

export default function TenantManagement() {
  const [dataSource, setDataSource] = useState<Tenant[]>(mockList)
  const [formOpen, setFormOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Tenant | null>(null)
  const formRef = useRef<FormDialogRef>(null)

  const handleOpenForm = (record?: Tenant) => {
    setEditingRecord(record ?? null)
    setFormOpen(true)
  }

  const handleFormConfirm = async ({ data, close }: { data: Record<string, unknown>; close: () => void }) => {
    try {
      if (editingRecord) {
        const updated = { ...editingRecord, ...data } as Tenant
        await updateTenant(updated)
        setDataSource((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
        message.success('更新成功')
      } else {
        const newItem = { ...data, id: Date.now() } as Tenant
        await updateTenant(newItem)
        setDataSource((prev) => [newItem, ...prev])
        message.success('创建成功')
      }
      close()
      setFormOpen(false)
    } catch {
      // error handled by interceptor
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteTenant(id)
      setDataSource((prev) => prev.filter((item) => item.id !== id))
      message.success('删除成功')
    } catch {
      // error handled by interceptor
    }
  }

  const handleStatusChange = async (id: number, checked: boolean) => {
    try {
      await updateTenantStatus(id, checked ? 1 : 0)
      setDataSource((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: checked ? 1 : 0 } : item))
      )
      message.success('状态更新成功')
    } catch {
      // error handled by interceptor
    }
  }

  const columns: ColumnsType<Tenant> = [
    { title: '租户编码', dataIndex: 'tenantCode', width: 140, ellipsis: true },
    { title: '租户名称', dataIndex: 'tenantName', width: 160, ellipsis: true },
    {
      title: '租户类型', dataIndex: 'tenantType', width: 100,
      render: (_, record) => (
        <Tag color={tenantTypeColor[record.tenantType]}>
          {tenantTypeMap[record.tenantType] ?? record.tenantType}
        </Tag>
      ),
    },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (_, record) => (
        <Switch
          checked={record.status === 1}
          onChange={(checked) => handleStatusChange(record.id!, checked)}
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
      ),
    },
    { title: '联系人', dataIndex: 'contactUser', width: 120 },
    { title: '联系电话', dataIndex: 'contactPhone', width: 140 },
    { title: '联系邮箱', dataIndex: 'contactEmail', width: 180, ellipsis: true },
    { title: '到期时间', dataIndex: 'expireTime', width: 120 },
    { title: '最大用户', dataIndex: 'maxUsers', width: 100 },
    { title: '数据配额(GB)', dataIndex: 'dataQuota', width: 110 },
    {
      title: '操作', width: 150, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button size="small" icon={<EditOutlined />} onClick={() => handleOpenForm(record)} />
          </Tooltip>
          <Popconfirm
            title="确认删除此租户？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确认"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ height: '100%', padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenForm()}>
          新增租户
        </Button>
      </div>
      <Table<Tenant>
        rowKey="id"
        columns={columns}
        dataSource={dataSource}
        pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
        scroll={{ x: 1200 }}
        size="middle"
      />
      <FormDialog
        ref={formRef}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingRecord(null)
        }}
        title={editingRecord ? '编辑租户' : '新增租户'}
        columns={formColumns}
        defaultValues={editingRecord as unknown as Record<string, unknown>}
        confirmCallback={handleFormConfirm}
        attrs={{ style: { width: 520 } }}
      />
    </div>
  )
}
