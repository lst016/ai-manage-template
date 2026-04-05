import React from 'react'
import { Table, Space, Button, Tag } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { TableProps } from 'antd'

interface CrudTableProps<T> {
  dataSource: T[]
  columns: TableProps<T>['columns']
  loading?: boolean
  onEdit?: (record: T) => void
  onDelete?: (record: T) => void
  rowKey?: string | ((record: T) => string)
  actions?: Array<{
    key: string
    label: string
    icon?: React.ReactNode
    danger?: boolean
    onClick: (record: T) => void
  }>
}

function CrudTable<T extends { [key: string]: any }>({
  dataSource,
  columns,
  loading = false,
  onEdit,
  onDelete,
  rowKey = 'id',
  actions
}: CrudTableProps<T>) {
  const actionColumns: TableProps<T>['columns'] = [
    ...columns,
    {
      title: '操作',
      key: 'action',
      width: actions?.length ? actions.length * 80 + 100 : 150,
      render: (_: any, record: T) => (
        <Space size="small">
          {onEdit && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            >
              编辑
            </Button>
          )}
          {onDelete && (
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => onDelete(record)}
            >
              删除
            </Button>
          )}
          {actions?.map(action => (
            <Button
              key={action.key}
              type="link"
              size="small"
              danger={action.danger}
              onClick={() => action.onClick(record)}
            >
              {action.label}
            </Button>
          ))}
        </Space>
      )
    }
  ]

  return (
    <Table<T>
      dataSource={dataSource}
      columns={actionColumns}
      rowKey={rowKey}
      loading={loading}
      pagination={{
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条`
      }}
    />
  )
}

export default CrudTable
