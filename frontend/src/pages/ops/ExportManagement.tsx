import React, { useState, useRef } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Button, message, Modal, Form, Input, Select, Progress, Tag, Space, Popconfirm } from 'antd'
import { PlusOutlined, DownloadOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ActionType } from '@ant-design/pro-components'
import { getExportList, createExportTask, deleteExport, downloadExport, ExportTask } from '../../api/ops'

const statusColors: Record<string, string> = {
  pending: 'default',
  processing: 'processing',
  completed: 'success',
  failed: 'error'
}

const statusText: Record<string, string> = {
  pending: '等待中',
  processing: '处理中',
  completed: '已完成',
  failed: '失败'
}

export default function ExportManagement() {
  const actionRef = useRef<ActionType>()
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  const handleCreate = async (values: any) => {
    try {
      await createExportTask(values)
      message.success('创建成功')
      setModalVisible(false)
      form.resetFields()
      actionRef.current?.reload()
    } catch (e) {
      message.error('创建失败')
    }
  }

  const handleDownload = (id: number) => {
    window.location.href = downloadExport(id)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteExport(id)
      message.success('删除成功')
      actionRef.current?.reload()
    } catch (e) {
      message.error('删除失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '任务名称', dataIndex: 'taskName', width: 180 },
    { title: '源表名', dataIndex: 'tableName', width: 120 },
    { title: '文件类型', dataIndex: 'fileType', width: 80, hideInSearch: true },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      hideInSearch: true,
      render: (_: any, record: ExportTask) => (
        <Tag color={statusColors[record.status || 'pending']}>
          {statusText[record.status || 'pending']}
        </Tag>
      )
    },
    {
      title: '进度',
      dataIndex: 'progress',
      width: 150,
      hideInSearch: true,
      render: (_: any, record: ExportTask) => {
        const total = record.totalRows || 0
        const exported = record.exportedRows || 0
        const percent = total > 0 ? Math.round((exported / total) * 100) : 0
        return (
          <Progress
            percent={percent}
            size="small"
            format={() => `${exported}/${total}`}
            status={record.status === 'failed' ? 'exception' : undefined}
          />
        )
      }
    },
    {
      title: '总行数',
      dataIndex: 'totalRows',
      width: 80,
      hideInSearch: true,
      render: (v: number) => v || 0
    },
    {
      title: '已导出',
      dataIndex: 'exportedRows',
      width: 80,
      hideInSearch: true,
      render: (v: number) => v || 0
    },
    { title: '创建时间', dataIndex: 'createdAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '操作',
      width: 150,
      hideInSearch: true,
      render: (_: any, record: ExportTask) => (
        <Space size="small">
          {record.status === 'completed' && (
            <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => handleDownload(record.id!)}>
              下载
            </Button>
          )}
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
      <ProTable<ExportTask>
        headerTitle="导出任务管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button key="create" type="primary" icon={<PlusOutlined />} onClick={() => {
            form.resetFields()
            setModalVisible(true)
          }}>
            新建导出任务
          </Button>
        ]}
        request={async () => {
          const res = await getExportList()
          return { data: res || [], success: true }
        }}
        columns={columns}
      />

      <Modal
        title="新建导出任务"
        open={modalVisible}
        onCancel={() => { setModalVisible(false); form.resetFields() }}
        onOk={() => form.submit()}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="taskName" label="任务名称" rules={[{ required: true, message: '请输入任务名称' }]}>
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Form.Item name="tableName" label="源表名">
            <Input placeholder="请输入源表名" />
          </Form.Item>
          <Form.Item name="fileType" label="文件类型" initialValue="xlsx">
            <Select>
              <Select.Option value="xlsx">Excel (.xlsx)</Select.Option>
              <Select.Option value="csv">CSV (.csv)</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="filterConditions" label="筛选条件(JSON)">
            <Input.TextArea rows={3} placeholder='{"field": "value"}' />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
