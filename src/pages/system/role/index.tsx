import { useState, useRef } from 'react'
import { Table, Button, Space, Tag, Switch, Popconfirm, message, Tooltip, Tree, Drawer } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { PlusOutlined, EditOutlined, DeleteOutlined, SettingOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import FormDialog from '@/components/common/formDialog'
import type { FormDialogRef } from '@/components/common/formDialog'
import type { Form as FormTypes } from '@/types'
import { definePageMeta } from '@/hooks'
import { updateRole, deleteRole } from '@/api/system'
import type { Role } from '@/types/models'

definePageMeta({ path: 'system/role', title: '角色管理', parent: 'system', isMenu: true })

// 模拟角色数据
const mockRoles: Role[] = [
  { id: 1, roleCode: 'ADMIN', roleName: '超级管理员', roleType: 1, status: 1, roleSort: 1, dataScope: 1, description: '系统最高权限' },
  { id: 2, roleCode: 'TENANT_ADMIN', roleName: '租户管理员', roleType: 2, tenantId: 1, status: 1, roleSort: 2, dataScope: 2, description: '租户级别管理员' },
  { id: 3, roleCode: 'USER', roleName: '普通用户', roleType: 2, tenantId: 1, status: 0, roleSort: 3, dataScope: 3, description: '普通用户角色' },
]

const roleTypeLabels: Record<number, string> = { 1: 'systemRole', 2: 'tenantRole' }
const roleTypeColor: Record<number, string> = { 1: 'red', 2: 'blue' }
const dataScopeLabels: Record<number, string> = { 1: 'allData', 2: 'deptData', 3: 'ownData' }

// 模拟菜单树
const mockMenuTree = [
  { key: 'dashboard', title: '仪表盘', children: [{ key: 'dashboard:view', title: '查看' }] },
  {
    key: 'system', title: '系统管理', children: [
      { key: 'system:user', title: '用户管理', children: [{ key: 'system:user:list', title: '查看' }, { key: 'system:user:create', title: '新增' }, { key: 'system:user:update', title: '编辑' }, { key: 'system:user:delete', title: '删除' }] },
      { key: 'system:role', title: '角色管理', children: [{ key: 'system:role:list', title: '查看' }, { key: 'system:role:create', title: '新增' }, { key: 'system:role:update', title: '编辑' }, { key: 'system:role:delete', title: '删除' }] },
      { key: 'system:tenant', title: '租户管理', children: [{ key: 'system:tenant:list', title: '查看' }, { key: 'system:tenant:create', title: '新增' }, { key: 'system:tenant:update', title: '编辑' }, { key: 'system:tenant:delete', title: '删除' }] },
      { key: 'system:audit', title: '审计日志' },
    ],
  },
  { key: 'ai', title: 'AI管理', children: [
    { key: 'ai:model', title: '模型配置' },
    { key: 'ai:prompt', title: 'Prompt管理' },
  ]},
]

export default function RoleManagement() {
  const { t } = useTranslation()
  const [dataSource, setDataSource] = useState<Role[]>(mockRoles)
  const [formOpen, setFormOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Role | null>(null)
  const [permDrawerOpen, setPermDrawerOpen] = useState(false)
  const [currentRoleId, setCurrentRoleId] = useState<number | null>(null)
  const [selectedPerms, setSelectedPerms] = useState<string[]>([])
  const formRef = useRef<FormDialogRef>(null)

  const formColumns: FormTypes.BaseFormItemConfig[] = [
    { title: t('page.system.role.roleCode'), field: 'roleCode', type: 'input',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { placeholder: t('page.system.role.roleCode') } },
    { title: t('page.system.role.roleName'), field: 'roleName', type: 'input',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { placeholder: t('page.system.role.roleName') } },
    { title: t('page.system.role.roleType'), field: 'roleType', type: 'select',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { extra: { type: 'constant', key: 'roleType' }, placeholder: t('page.system.role.roleType') } },
    { title: t('page.system.role.dataScope'), field: 'dataScope', type: 'select',
      rules: [{ required: true, message: t('formRules.fieldRequired') }],
      attrs: { extra: { type: 'constant', key: 'dataScope' }, placeholder: t('page.system.role.dataScope') } },
    { title: t('page.system.role.sort'), field: 'roleSort', type: 'input',
      attrs: { type: 'number', placeholder: t('page.system.role.sort') } },
    { title: t('page.system.role.description'), field: 'description', type: 'input',
      attrs: { type: 'textarea', placeholder: t('page.system.role.description'), rows: 3 } },
  ]

  const handleOpenForm = (record?: Role) => {
    setEditingRecord(record ?? null)
    setFormOpen(true)
  }

  const handleFormConfirm = async ({ data, close }: { data: Record<string, unknown>; close: () => void }) => {
    try {
      if (editingRecord) {
        const updated = { ...editingRecord, ...data } as Role
        await updateRole(updated)
        setDataSource((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
        message.success(t('page.system.role.updateSuccess'))
      } else {
        const newItem = { ...data, id: Date.now() } as Role
        await updateRole(newItem)
        setDataSource((prev) => [newItem, ...prev])
        message.success(t('page.system.role.createSuccess'))
      }
      close()
      setFormOpen(false)
    } catch {
      // error handled by interceptor
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteRole(id)
      setDataSource((prev) => prev.filter((item) => item.id !== id))
      message.success(t('page.system.role.deleteSuccess'))
    } catch {
      // error handled by interceptor
    }
  }

  const handleOpenPerm = (record: Role) => {
    setCurrentRoleId(record.id!)
    setPermDrawerOpen(true)
    const mockPerms = record.roleCode === 'ADMIN'
      ? ['dashboard:view', 'system:user:list', 'system:user:create', 'system:user:update', 'system:user:delete', 'system:role:list', 'system:role:create', 'system:role:update', 'system:role:delete', 'system:tenant:list', 'system:tenant:create', 'system:tenant:update', 'system:tenant:delete', 'system:audit', 'ai:model', 'ai:prompt']
      : ['dashboard:view', 'ai:model', 'ai:prompt']
    setSelectedPerms(mockPerms)
  }

  const handlePermSave = async () => {
    if (!currentRoleId) return
    try {
      message.success(t('page.system.role.permAssigned'))
      setPermDrawerOpen(false)
    } catch {
      // error handled by interceptor
    }
  }

  const columns: ColumnsType<Role> = [
    { title: t('page.system.role.roleCode'), dataIndex: 'roleCode', width: 140 },
    { title: t('page.system.role.roleName'), dataIndex: 'roleName', width: 140 },
    {
      title: t('page.system.role.roleType'), dataIndex: 'roleType', width: 100,
      render: (_, record) => (
        <Tag color={roleTypeColor[record.roleType]}>
          {roleTypeLabels[record.roleType] ? t(`page.system.role.${roleTypeLabels[record.roleType]}`) : record.roleType}
        </Tag>
      ),
    },
    {
      title: t('page.system.role.dataScope'), dataIndex: 'dataScope', width: 120,
      render: (_, record) => dataScopeLabels[record.dataScope ?? 1] ? t(`page.system.role.${dataScopeLabels[record.dataScope ?? 1]}`) : record.dataScope,
    },
    { title: t('page.system.role.description'), dataIndex: 'description', ellipsis: true },
    { title: t('page.system.role.sort'), dataIndex: 'roleSort', width: 80, sorter: true },
    {
      title: t('page.system.role.status'), dataIndex: 'status', width: 90,
      render: (_, record) => (
        <Switch
          checked={record.status === 1}
          checkedChildren={t('page.system.role.enable')}
          unCheckedChildren={t('page.system.role.disable')}
          disabled
        />
      ),
    },
    {
      title: t('common.operation') || '操作', width: 220, fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t('page.system.role.assignPerm')}>
            <Button size="small" type="link" icon={<SettingOutlined />} onClick={() => handleOpenPerm(record)} />
          </Tooltip>
          <Tooltip title={t('common.edit')}>
            <Button size="small" icon={<EditOutlined />} onClick={() => handleOpenForm(record)} />
          </Tooltip>
          <Popconfirm
            title={t('page.system.role.confirmDelete')}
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
          {t('page.system.role.addRole')}
        </Button>
      </div>
      <Table<Role>
        rowKey="id"
        columns={columns}
        dataSource={dataSource}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        scroll={{ x: 1000 }}
        size="middle"
      />
      <FormDialog
        ref={formRef}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingRecord(null)
        }}
        title={editingRecord ? t('page.system.role.editRole') : t('page.system.role.addRole')}
        columns={formColumns}
        defaultValues={editingRecord as unknown as Record<string, unknown>}
        confirmCallback={handleFormConfirm}
        attrs={{ style: { width: 520 } }}
      />
      <Drawer
        title={t('page.system.role.assignPerm')}
        open={permDrawerOpen}
        onClose={() => setPermDrawerOpen(false)}
        width={400}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setPermDrawerOpen(false)}>{t('common.cancel')}</Button>
            <Button type="primary" onClick={handlePermSave}>{t('common.save')}</Button>
          </div>
        }
      >
        <Tree
          checkable
          defaultExpandAll
          treeData={mockMenuTree}
          checkedKeys={selectedPerms}
          onCheck={(checked) => { setSelectedPerms((checked as string[]) || []) }}
          height={500}
        />
      </Drawer>
    </div>
  )
}
