import { useState, useRef } from 'react'
import { Table, Button, Space, Tag, Switch, Popconfirm, message, Tooltip } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useTranslation } from 'react-i18next'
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

const tenantTypeLabels: Record<number, string> = { 1: 'selfBuilt', 2: 'saas' }
const tenantTypeColor: Record<number, string> = { 1: 'blue', 2: 'green' }

export default function TenantManagement() {
  const { t } = useTranslation()
  const [dataSource, setDataSource] = useState<Tenant[]>(mockList)
  const [formOpen, setFormOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Tenant | null>(null)
  const formRef = useRef<FormDialogRef>(null)

  const formColumns: FormTypes.BaseFormItemConfig[] = [
    { title: t('page.system.tenant.tenantCode'), field: 'tenantCode', type: 'input',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { placeholder: t('page.system.tenant.tenantCode') } },
    { title: t('page.system.tenant.tenantName'), field: 'tenantName', type: 'input',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { placeholder: t('page.system.tenant.tenantName') } },
    { title: t('page.system.tenant.tenantType'), field: 'tenantType', type: 'select',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { extra: { type: 'constant', key: 'tenantType' }, placeholder: t('page.system.tenant.tenantType') } },
    { title: t('page.system.tenant.contact'), field: 'contactUser', type: 'input',
      attrs: { placeholder: t('page.system.tenant.contact') } },
    { title: t('page.system.tenant.contactPhone'), field: 'contactPhone', type: 'input',
      attrs: { placeholder: t('page.system.tenant.contactPhone') } },
    { title: t('page.system.tenant.contactEmail'), field: 'contactEmail', type: 'input',
      attrs: { placeholder: t('page.system.tenant.contactEmail') } },
    { title: t('page.system.tenant.expireTime'), field: 'expireTime', type: 'dateTime' },
    { title: t('page.system.tenant.maxUsers'), field: 'maxUsers', type: 'input',
      attrs: { type: 'number', placeholder: t('page.system.tenant.maxUsers') } },
    { title: t('page.system.tenant.dataQuota'), field: 'dataQuota', type: 'input',
      attrs: { type: 'number', placeholder: t('page.system.tenant.dataQuota') } },
  ]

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
        message.success(t('page.system.tenant.updateSuccess'))
      } else {
        const newItem = { ...data, id: Date.now() } as Tenant
        await updateTenant(newItem)
        setDataSource((prev) => [newItem, ...prev])
        message.success(t('page.system.tenant.createSuccess'))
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
      message.success(t('page.system.tenant.deleteSuccess'))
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
      message.success(t('page.system.tenant.updateSuccess'))
    } catch {
      // error handled by interceptor
    }
  }

  const columns: ColumnsType<Tenant> = [
    { title: t('page.system.tenant.tenantCode'), dataIndex: 'tenantCode', width: 140, ellipsis: true },
    { title: t('page.system.tenant.tenantName'), dataIndex: 'tenantName', width: 160, ellipsis: true },
    {
      title: t('page.system.tenant.tenantType'), dataIndex: 'tenantType', width: 100,
      render: (_, record) => (
        <Tag color={tenantTypeColor[record.tenantType]}>
          {tenantTypeLabels[record.tenantType] ? t(`page.system.tenant.${tenantTypeLabels[record.tenantType]}`) : record.tenantType}
        </Tag>
      ),
    },
    {
      title: t('page.system.tenant.status'), dataIndex: 'status', width: 100,
      render: (_, record) => (
        <Switch
          checked={record.status === 1}
          onChange={(checked) => handleStatusChange(record.id!, checked)}
          checkedChildren={t('page.system.tenant.enable')}
          unCheckedChildren={t('page.system.tenant.disable')}
        />
      ),
    },
    { title: t('page.system.tenant.contact'), dataIndex: 'contactUser', width: 120 },
    { title: t('page.system.tenant.contactPhone'), dataIndex: 'contactPhone', width: 140 },
    { title: t('page.system.tenant.contactEmail'), dataIndex: 'contactEmail', width: 180, ellipsis: true },
    { title: t('page.system.tenant.expireTime'), dataIndex: 'expireTime', width: 120 },
    { title: t('page.system.tenant.maxUsers'), dataIndex: 'maxUsers', width: 100 },
    { title: t('page.system.tenant.dataQuota'), dataIndex: 'dataQuota', width: 110 },
    {
      title: t('common.operation') || '操作', width: 150, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t('common.edit')}>
            <Button size="small" icon={<EditOutlined />} onClick={() => handleOpenForm(record)} />
          </Tooltip>
          <Popconfirm
            title={t('page.system.tenant.confirmDelete')}
            onConfirm={() => handleDelete(record.id!)}
            okText={t('common.confirm')}
            cancelText={t('common.cancel')}
          >
            <Tooltip title={t('common.delete')}>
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
          {t('page.system.tenant.addTenant')}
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
        title={editingRecord ? t('page.system.tenant.editTenant') : t('page.system.tenant.addTenant')}
        columns={formColumns}
        defaultValues={editingRecord as unknown as Record<string, unknown>}
        confirmCallback={handleFormConfirm}
        attrs={{ style: { width: 520 } }}
      />
    </div>
  )
}
