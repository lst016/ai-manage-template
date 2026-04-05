import React, { useState } from 'react'
import { Table, Button, Space } from 'antd'
import { EditOutlined, DeleteOutlined, ExperimentOutlined } from '@ant-design/icons'
import { RowInsightTooltip, BatchInsightModal } from '../template/dataInsight'

interface ColumnConfig {
  field: string
  title: string
  width?: number
  sortable?: boolean
  type?: string
  important?: boolean
  keyField?: boolean
  enums?: Array<{ label: string; value: string | number; color?: string }>
}

interface CrudTableProps {
  columns: ColumnConfig[]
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
  /** 启用 AI 数据解读功能 */
  enableInsight?: boolean
  /** 行选中变化回调 */
  onSelectionChange?: (rows: any[]) => void
}

/**
 * CRUD 表格组件
 * 支持 AI 数据解读功能
 */
function CrudTable({
  columns,
  dataSource,
  loading = false,
  pagination,
  onEdit,
  onDelete,
  rowKey = 'id',
  enableInsight = false,
  onSelectionChange
}: CrudTableProps) {
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [batchModalVisible, setBatchModalVisible] = useState(false)

  const handleSelectionChange = (keys: any[], rows: any[]) => {
    setSelectedRows(rows)
    onSelectionChange?.(rows)
  }

  const tableColumns = [
    ...columns.map(col => ({
      title: col.title,
      dataIndex: col.field,
      key: col.field,
      width: col.width,
      sorter: col.sortable ? true : false,
      // 如果启用 AI 解读，包装单元格内容
      render: enableInsight && col.important 
        ? (value: any, record: any) => (
            <RowInsightTooltip rowData={record} columns={columns}>
              <span style={{ cursor: 'pointer', color: '#1890ff' }}>
                {value}
              </span>
            </RowInsightTooltip>
          )
        : undefined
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

  const rowSelection = enableInsight ? {
    onChange: handleSelectionChange
  } : undefined

  return (
    <div>
      {/* AI 解读操作栏 */}
      {enableInsight && selectedRows.length > 0 && (
        <div style={{ 
          marginBottom: 12, 
          padding: '8px 12px', 
          background: '#f6f8fa', 
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <span style={{ color: '#666' }}>
            已选中 <strong>{selectedRows.length}</strong> 条记录
          </span>
          <Space>
            {/* 选中单行时显示 AI 解读 */}
            {selectedRows.length === 1 && (
              <RowInsightTooltip rowData={selectedRows[0]} columns={columns}>
                <Button 
                  size="small" 
                  icon={<ExperimentOutlined />}
                  type="primary"
                >
                  AI 解读
                </Button>
              </RowInsightTooltip>
            )}
            {/* 选中多行时显示批量对比 */}
            {selectedRows.length > 1 && (
              <Button 
                size="small" 
                icon={<ExperimentOutlined />}
                type="primary"
                onClick={() => setBatchModalVisible(true)}
              >
                对比 {selectedRows.length} 条记录
              </Button>
            )}
            <Button 
              size="small" 
              onClick={() => setSelectedRows([])}
            >
              清空选择
            </Button>
          </Space>
        </div>
      )}

      <Table
        columns={tableColumns}
        dataSource={dataSource}
        loading={loading}
        rowKey={rowKey}
        scroll={{ x: 'max-content' }}
        rowSelection={rowSelection}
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

      {/* 批量对比 Modal */}
      <BatchInsightModal
        visible={batchModalVisible}
        rows={selectedRows}
        columns={columns}
        onClose={() => setBatchModalVisible(false)}
      />
    </div>
  )
}

export default CrudTable
