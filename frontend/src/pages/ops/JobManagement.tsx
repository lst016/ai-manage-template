import React, { useState, useRef } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Button, message, Modal, Form, Input, Select, Space, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SwapOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import type { ActionType } from '@ant-design/pro-components'
import { getJobList, createJob, updateJob, deleteJob, toggleJob, ScheduledJob } from '../../api/ops'

const cronHelpText = (
  <div style={{ fontSize: 12, color: '#888' }}>
    CRON表达式格式: 秒 分 时 日 月 周<br />
    例如: <code>0 0 * * * ?</code> 每天执行<br />
    <code>0/10 * * * * ?</code> 每10秒执行<br />
    <code>0 0 8 * * ?</code> 每天8点执行
  </div>
)

export default function JobManagement() {
  const actionRef = useRef<ActionType>()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingJob, setEditingJob] = useState<ScheduledJob | null>(null)
  const [form] = Form.useForm()

  const handleCreate = async (values: any) => {
    try {
      if (editingJob?.id) {
        await updateJob(editingJob.id, values)
        message.success('更新成功')
      } else {
        await createJob(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      form.resetFields()
      actionRef.current?.reload()
    } catch (e) {
      message.error('操作失败')
    }
  }

  const handleEdit = (record: ScheduledJob) => {
    setEditingJob(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteJob(id)
      message.success('删除成功')
      actionRef.current?.reload()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const handleToggle = async (id: number) => {
    try {
      await toggleJob(id)
      message.success('状态切换成功')
      actionRef.current?.reload()
    } catch (e) {
      message.error('操作失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '任务名称', dataIndex: 'jobName', width: 150 },
    { title: '任务分组', dataIndex: 'jobGroup', width: 120 },
    { title: 'CRON表达式', dataIndex: 'cronExpression', width: 150 },
    { title: '目标类', dataIndex: 'targetClass', width: 200, hideInSearch: true },
    { title: '目标方法', dataIndex: 'targetMethod', width: 120, hideInSearch: true },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      hideInSearch: true,
      render: (_: any, record: ScheduledJob) => (
        <span style={{ color: record.status === 1 ? '#52c41a' : '#ff4d4f' }}>
          {record.status === 1 ? '启用' : '禁用'}
        </span>
      )
    },
    { title: '描述', dataIndex: 'description', width: 200 },
    { title: '创建时间', dataIndex: 'createdAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '操作',
      width: 180,
      hideInSearch: true,
      render: (_: any, record: ScheduledJob) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" size="small" icon={<SwapOutlined />} onClick={() => handleToggle(record.id!)}>
            {record.status === 1 ? '停用' : '启用'}
          </Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id!)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <ProTable<ScheduledJob>
        headerTitle="定时任务管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button key="create" type="primary" icon={<PlusOutlined />} onClick={() => {
            setEditingJob(null)
            form.resetFields()
            setModalVisible(true)
          }}>
            新建任务
          </Button>
        ]}
        request={async () => {
          const res = await getJobList()
          return { data: res || [], success: true }
        }}
        columns={columns}
      />

      <Modal
        title={editingJob?.id ? '编辑任务' : '新建任务'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); form.resetFields() }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="jobName" label="任务名称" rules={[{ required: true, message: '请输入任务名称' }]}>
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Form.Item name="jobGroup" label="任务分组">
            <Input placeholder="请输入任务分组" />
          </Form.Item>
          <Form.Item
            name="cronExpression"
            label="CRON表达式"
            extra={<div style={{ marginTop: 8 }}>{cronHelpText}</div>}
          >
            <Input placeholder="如: 0 0 * * * ?" />
          </Form.Item>
          <Form.Item name="targetClass" label="目标类">
            <Input placeholder="如: com.example.MyJob" />
          </Form.Item>
          <Form.Item name="targetMethod" label="目标方法">
            <Input placeholder="如: execute" />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue={1}>
            <Select>
              <Select.Option value={1}>启用</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
