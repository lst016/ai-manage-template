import React from 'react'
import { Table, Button, Space } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'

interface TableColumn {
  field: string
  title: string
  width?: number
  sortable?: boolean
}

interface CrudTableProps {
  columns: TableColumn[]
  dataSource: any[]
  loading?: boolean
  pagination: {
    current: number
    pageSize: number
    total: number
    onChange: (page: number, pageSize: number) => void
  }
  onEdit?: (record: any) => void
  onDelete?: (record: any) => void
  rowKey?: string
}

function CrudTable({
  columns,
  dataSource,
  loading = false,
  pagination,
  onEdit,
  onDelete,
  rowKey = 'id'
}: CrudTableProps) {
  const tableColumns = [
    ...columns.map(col => ({
      title: col.title,
      dataIndex: col.field,
      key: col.field,
      width: col.width,
      sorter: col.sortable ? true : false
    })),
    {
      title: '操作',
      key: 'actions',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Space size="small">
          {onEdit && (
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            >
              编辑
            </Button>
          )}
          {onDelete && (
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => onDelete(record)}
            >
              删除
            </Button>
          )}
        </Space>
      )
    }
  ]

  return (
    <Table
      columns={tableColumns}
      dataSource={dataSource}
      loading={loading}
      rowKey={rowKey}
      scroll={{ x: 'max-content' }}
      pagination={{
        current: pagination.current,
        pageSize: pagination.pageSize,
        total: pagination.total,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条`,
        onChange: pagination.onChange
      }}
    />
  )
}

export default CrudTable
