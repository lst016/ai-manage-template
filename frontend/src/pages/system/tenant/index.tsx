import React, { useState, useRef } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Button, message, Space, Tag, Popconfirm, Modal, Form, Input, Select, InputNumber, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ActionType } from '@ant-design/pro-components'
import { TenantDTO, getTenantList, createTenant, updateTenant, deleteTenant, setTenantStatus } from '../../api/tenant'
import dayjs from 'dayjs'

const tenantTypeMap: Record<number, string> = {
  1: '集团',
  2: '公司',
  3: '部门',
}

const tenantTypeColor: Record<number, string> = {
  1: 'purple',
  2: 'blue',
  3: 'cyan',
}

export default function TenantManagement() {
  const actionRef = useRef<ActionType>()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingTenant, setEditingTenant] = useState<TenantDTO | null>(null)
  const [form] = Form.useForm()

  const handleCreate = async (values: TenantDTO) => {
    try {
      if (editingTenant?.id) {
        await updateTenant({ ...values, id: editingTenant.id })
        message.success('更新成功')
      } else {
        await createTenant(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      form.resetFields()
      actionRef.current?.reload()
    } catch (e: any) {
      message.error(e?.response?.data?.message || '操作失败')
    }
  }

  const handleEdit = (record: TenantDTO) => {
    setEditingTenant(record)
    form.setFieldsValue({
      ...record,
      expireTime: record.expireTime ? dayjs(record.expireTime) : undefined,
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteTenant(id)
      message.success('删除成功')
      actionRef.current?.reload()
    } catch (e: any) {
      message.error(e?.response?.data?.message || '删除失败')
    }
  }

  const handleToggleStatus = async (record: TenantDTO) => {
    const newStatus = record.status === 1 ? 0 : 1
    try {
      await setTenantStatus(record.id!, newStatus)
      message.success(newStatus === 1 ? '已启用' : '已禁用')
      actionRef.current?.reload()
    } catch (e: any) {
      message.error(e?.response?.data?.message || '操作失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '租户编码', dataIndex: 'tenantCode', width: 150 },
    { title: '租户名称', dataIndex: 'tenantName', width: 180 },
    {
      title: '类型',
      dataIndex: 'tenantType',
      width: 80,
      hideInSearch: true,
      render: (_: any, record: TenantDTO) => (
        <Tag color={tenantTypeColor[record.tenantType || 2]}>
          {tenantTypeMap[record.tenantType || 2]}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      hideInSearch: true,
      render: (_: any, record: TenantDTO) => (
        <Tag color={record.status === 1 ? 'success' : 'default'}>
          {record.status === 1 ? '正常' : '禁用'}
        </Tag>
      ),
    },
    { title: '联系人', dataIndex: 'contactUser', width: 100, hideInSearch: true },
    { title: '联系电话', dataIndex: 'contactPhone', width: 130, hideInSearch: true },
    { title: '联系邮箱', dataIndex: 'contactEmail', width: 180, hideInSearch: true, ellipsis: true },
    { title: '到期时间', dataIndex: 'expireTime', width: 120, hideInSearch: true, valueType: 'date' },
    {
      title: '操作',
      width: 200,
      hideInSearch: true,
      render: (_: any, record: TenantDTO) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => handleToggleStatus(record)}
            style={{ color: record.status === 1 ? '#faad14' : '#52c41a' }}
          >
            {record.status === 1 ? '禁用' : '启用'}
          </Button>
          <Popconfirm title="确认删除该租户?" onConfirm={() => handleDelete(record.id!)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <ProTable<TenantDTO>
        headerTitle="租户管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingTenant(null)
              form.resetFields()
              setModalVisible(true)
            }}
          >
            新建租户
          </Button>,
        ]}
        request={async (params) => {
          try {
            const res = await getTenantList({
              tenantName: params.tenantName,
              tenantCode: params.tenantCode,
              page: params.current,
              pageSize: params.pageSize,
            })
            return { data: res || [], success: true }
          } catch (e) {
            return { data: [], success: false }
          }
        }}
        columns={columns}
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editingTenant?.id ? '编辑租户' : '新建租户'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
        width={640}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          initialValues={{ status: 1, tenantType: 2 }}
        >
          <Form.Item
            name="tenantCode"
            label="租户编码"
            rules={[{ required: true, message: '请输入租户编码' }]}
          >
            <Input placeholder="请输入租户编码" disabled={!!editingTenant?.id} />
          </Form.Item>

          <Form.Item
            name="tenantName"
            label="租户名称"
            rules={[{ required: true, message: '请输入租户名称' }]}
          >
            <Input placeholder="请输入租户名称" />
          </Form.Item>

          <Form.Item name="tenantType" label="租户类型">
            <Select placeholder="请选择租户类型">
              <Select.Option value={1}>集团</Select.Option>
              <Select.Option value={2}>公司</Select.Option>
              <Select.Option value={3}>部门</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="status" label="状态">
            <Select placeholder="请选择状态">
              <Select.Option value={1}>正常</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="contactUser" label="联系人">
            <Input placeholder="请输入联系人" />
          </Form.Item>

          <Form.Item name="contactPhone" label="联系电话">
            <Input placeholder="请输入联系电话" />
          </Form.Item>

          <Form.Item name="contactEmail" label="联系邮箱">
            <Input placeholder="请输入联系邮箱" />
          </Form.Item>

          <Form.Item name="expireTime" label="到期时间">
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" placeholder="请选择到期时间" />
          </Form.Item>

          <Form.Item name="maxUsers" label="最大用户数">
            <InputNumber min={0} max={999999} style={{ width: '100%' }} placeholder="请输入最大用户数" />
          </Form.Item>

          <Form.Item name="logo" label="Logo URL">
            <Input placeholder="请输入Logo URL" />
          </Form.Item>

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
