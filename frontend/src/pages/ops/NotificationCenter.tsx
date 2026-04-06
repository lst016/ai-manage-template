import React, { useState, useRef, useEffect } from 'react'
import { ProTable } from '@ant-design/pro-components'
import { Button, message, Tag, Space } from 'antd'
import { CheckOutlined, BellOutlined } from '@ant-design/icons'
import type { ActionType } from '@ant-design/pro-components'
import { getNotificationList, markNotificationRead, SysNotification } from '../../api/ops'

const typeColors: Record<string, string> = {
  info: 'blue',
  warning: 'orange',
  error: 'red'
}

const typeText: Record<string, string> = {
  info: '信息',
  warning: '警告',
  error: '错误'
}

export default function NotificationCenter() {
  const actionRef = useRef<ActionType>()

  const handleMarkRead = async (id: number) => {
    try {
      await markNotificationRead(id)
      message.success('已标记为已读')
      actionRef.current?.reload()
    } catch (e) {
      message.error('操作失败')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '标题', dataIndex: 'title', width: 200 },
    { title: '内容', dataIndex: 'content', ellipsis: true },
    {
      title: '类型',
      dataIndex: 'type',
      width: 80,
      render: (_: any, record: SysNotification) => (
        <Tag color={typeColors[record.type || 'info']}>
          {typeText[record.type || 'info']}
        </Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'isRead',
      width: 80,
      hideInSearch: true,
      render: (v: number) => (
        <Tag color={v === 1 ? 'default' : 'processing'}>
          {v === 1 ? '已读' : '未读'}
        </Tag>
      )
    },
    { title: '时间', dataIndex: 'createdAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '操作',
      width: 100,
      hideInSearch: true,
      render: (_: any, record: SysNotification) => (
        record.isRead !== 1 && (
          <Button type="link" size="small" icon={<CheckOutlined />} onClick={() => handleMarkRead(record.id!)}>
            标记已读
          </Button>
        )
      )
    }
  ]

  return (
    <div>
      <ProTable<SysNotification>
        headerTitle="通知中心"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        request={async () => {
          const res = await getNotificationList()
          return { data: res || [], success: true }
        }}
        columns={columns}
      />
    </div>
  )
}
