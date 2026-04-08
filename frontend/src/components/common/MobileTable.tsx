import React, { useState, useRef, useEffect } from 'react'
import { Table, Card, Button, Space } from 'antd'
import { UnorderedListOutlined, AppstoreOutlined } from '@ant-design/icons'
import type { ColumnsType, TableProps } from 'antd/es/table'

interface MobileTableProps<T> {
  /** 表格列定义 */
  columns: ColumnsType<T>
  /** 表格数据 */
  dataSource?: T[]
  /** 加载状态 */
  loading?: boolean
  /** 分页配置 */
  pagination?: TableProps<T>['pagination']
  /** 行 key 的取值字段 */
  rowKey?: string | ((record: T) => string)
  /** 行点击事件 */
  onRow?: (record: T, index: number) => {
    onClick?: () => void
  }
  /** 其他 Table 属性 */
  tableProps?: Partial<TableProps<T>>
}

/**
 * 移动端适配的表格组件
 * - 默认显示卡片视图（每行一个卡片）
 * - 支持切换到横向滚动表格视图
 * - 卡片视图：列名+值垂直排列
 * - 触摸手势支持（横向滑动切视图）
 */
function MobileTable<T extends object>({
  columns,
  dataSource,
  loading,
  pagination,
  rowKey = 'key',
  onRow,
  tableProps
}: MobileTableProps<T>) {
  // 视图模式：card-卡片视图 | table-表格视图
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card')

  // 触摸滑动相关
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX.current = e.touches[0].clientX
    }

    const handleTouchMove = (e: TouchEvent) => {
      touchEndX.current = e.touches[0].clientX
    }

    const handleTouchEnd = () => {
      const diff = touchStartX.current - touchEndX.current
      const threshold = 50 // 滑动阈值

      if (Math.abs(diff) > threshold) {
        if (diff > 0) {
          // 左滑 -> 切换到卡片视图
          setViewMode('card')
        } else {
          // 右滑 -> 切换到表格视图
          setViewMode('table')
        }
      }
    }

    document.addEventListener('touchstart', handleTouchStart)
    document.addEventListener('touchmove', handleTouchMove)
    document.addEventListener('touchend', handleTouchEnd)

    return () => {
      document.removeEventListener('touchstart', handleTouchStart)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  // 获取行 key
  const getRowKey = (record: T, index: number): string => {
    if (typeof rowKey === 'function') {
      return rowKey(record)
    }
    return (record as Record<string, unknown>)[rowKey] as string || String(index)
  }

  // 卡片视图渲染
  const renderCardView = () => {
    if (!dataSource || dataSource.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
          暂无数据
        </div>
      )
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {dataSource.map((record, index) => {
          const key = getRowKey(record, index)
          const rowProps = onRow?.(record, index)

          return (
            <Card
              key={key}
              size="small"
              style={{ borderRadius: 8 }}
              onClick={rowProps?.onClick}
              hoverable={!!rowProps?.onClick}
            >
              {columns.map((col, colIndex) => {
                const value = col.render
                  ? col.render((record as Record<string, unknown>)[col.dataIndex as string], record, colIndex)
                  : (record as Record<string, unknown>)[col.dataIndex as string]

                return (
                  <div
                    key={col.key as string || colIndex}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: colIndex < columns.length - 1 ? '1px solid #f0f0f0' : 'none'
                    }}
                  >
                    <span style={{ color: '#666', fontSize: 13 }}>
                      {col.title as string}
                    </span>
                    <span style={{ color: '#333', fontSize: 13, maxWidth: '60%', textAlign: 'right' }}>
                      {value ?? '-'}
                    </span>
                  </div>
                )
              })}
            </Card>
          )
        })}
      </div>
    )
  }

  // 表格视图渲染
  const renderTableView = () => {
    return (
      <div style={{ overflowX: 'auto' }}>
        <Table<T>
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          pagination={pagination}
          rowKey={rowKey}
          onRow={onRow}
          scroll={{ x: 'max-content' }}
          size="small"
          {...tableProps}
        />
      </div>
    )
  }

  return (
    <div className="mobile-table-container">
      {/* 视图切换按钮 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <Space>
          <Button
            type={viewMode === 'card' ? 'primary' : 'default'}
            icon={<AppstoreOutlined />}
            size="small"
            onClick={() => setViewMode('card')}
          />
          <Button
            type={viewMode === 'table' ? 'primary' : 'default'}
            icon={<UnorderedListOutlined />}
            size="small"
            onClick={() => setViewMode('table')}
          />
        </Space>
      </div>

      {/* 视图内容 */}
      {viewMode === 'card' ? renderCardView() : renderTableView()}

      {/* 提示信息 */}
      {viewMode === 'card' && dataSource && dataSource.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: 12, color: '#999', fontSize: 12 }}>
          左右滑动切换视图
        </div>
      )}
    </div>
  )
}

export default MobileTable
