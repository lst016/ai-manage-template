import React from 'react'
import { Skeleton, Card, List, Table, Space, Avatar, Typography } from 'antd'
import type { SkeletonProps } from 'antd'

const { Text } = Typography

// ==================== 通用骨架屏 Props ====================
export interface BaseSkeletonProps {
  /** 是否显示 */
  active?: boolean
  /** 骨架屏样式 */
  style?: React.CSSProperties
  /** className */
  className?: string
}

// ==================== 表格骨架屏 ====================
export interface TableSkeletonProps extends BaseSkeletonProps {
  /** 行数，默认 5 */
  rows?: number
  /** 列数，默认 5 */
  columns?: number
  /** 是否显示复选框列 */
  showCheckbox?: boolean
  /** 是否显示操作列 */
  showAction?: boolean
}

export function TableSkeleton({
  active = true,
  rows = 5,
  columns = 5,
  showCheckbox = false,
  showAction = false,
  style,
  className
}: TableSkeletonProps) {
  const totalColumns = columns + (showCheckbox ? 1 : 0) + (showAction ? 1 : 0)

  return (
    <div style={style} className={className}>
      {/* 搜索栏骨架 */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton.Input key={i} active={active} style={{ width: 160, height: 32 }} />
        ))}
        <Skeleton.Button active={active} style={{ width: 80, height: 32 }} />
      </div>

      {/* 工具栏骨架 */}
      <div style={{ marginBottom: 12, display: 'flex', gap: 8 }}>
        <Skeleton.Button active={active} style={{ width: 60, height: 28 }} />
        <Skeleton.Button active={active} style={{ width: 60, height: 28 }} />
        <div style={{ flex: 1 }} />
        <Skeleton.Button active={active} style={{ width: 100, height: 28 }} />
      </div>

      {/* 表格骨架 */}
      <Table
        pagination={false}
        dataSource={[]}
        columns={Array.from({ length: totalColumns }).map((_, i) => ({
          key: i,
          title: <Skeleton.Input active={active} style={{ width: 60, height: 16 }} />,
          dataIndex: i,
          render: () => <Skeleton.Input active={active} style={{ width: '100%', height: 16 }} />
        }))}
        style={{ background: '#fff' }}
      />
    </div>
  )
}

// ==================== 卡片骨架屏 ====================
export interface CardSkeletonProps extends BaseSkeletonProps {
  /** 卡片数量，默认 3 */
  count?: number
  /** 是否显示封面图 */
  showCover?: boolean
  /** 是否显示描述 */
  showDescription?: boolean
  /** 是否显示额外信息 */
  showExtra?: boolean
}

export function CardSkeleton({
  active = true,
  count = 3,
  showCover = true,
  showDescription = true,
  showExtra = true,
  style,
  className
}: CardSkeletonProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.min(count, 3)}, 1fr)`,
        gap: 16,
        ...style
      }}
      className={className}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} style={{ borderRadius: 8 }}>
          {showCover && (
            <Skeleton.Image active={active} style={{ width: '100%', height: 160 }} />
          )}
          <Skeleton
            active={active}
            title={{ width: '60%' }}
            paragraph={{ rows: showDescription ? 2 : 0, width: ['100%', '80%'] }}
          />
          {showExtra && (
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between' }}>
              <Skeleton.Avatar active={active} size="small" />
              <Skeleton.Input active={active} size="small" style={{ width: 80 }} />
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}

// ==================== 列表骨架屏 ====================
export interface ListSkeletonProps extends BaseSkeletonProps {
  /** 列表项数量，默认 5 */
  count?: number
  /** 是否显示头像 */
  showAvatar?: boolean
  /** 是否显示缩略图 */
  showThumbnail?: boolean
  /** 缩略图位置 */
  thumbnailPosition?: 'avatar' | 'right'
}

export function ListSkeleton({
  active = true,
  count = 5,
  showAvatar = true,
  showThumbnail = false,
  thumbnailPosition = 'avatar',
  style,
  className
}: ListSkeletonProps) {
  return (
    <List
      itemLayout="horizontal"
      dataSource={Array.from({ length: count })}
      renderItem={() => (
        <List.Item>
          <List.Item.Meta
            avatar={
              showAvatar ? (
                <Skeleton.Avatar active={active} size="large" />
              ) : showThumbnail ? (
                <Skeleton.Image active={active} size="large" style={{ width: 48, height: 48 }} />
              ) : undefined
            }
            title={<Skeleton.Input active={active} style={{ width: '40%', height: 20 }} />}
            description={
              <Skeleton.Input active={active} style={{ width: '70%', height: 14 }} />
            }
          />
          {thumbnailPosition === 'right' && (
            <Skeleton.Image active={active} size="small" style={{ width: 48, height: 48 }} />
          )}
        </List.Item>
      )}
      style={style}
      className={className}
    />
  )
}

// ==================== Dashboard 骨架屏 ====================
export interface DashboardSkeletonProps extends BaseSkeletonProps {
  /** 指标卡数量，默认 4 */
  metricCount?: number
  /** 图表数量，默认 2 */
  chartCount?: number
}

export function DashboardSkeleton({
  active = true,
  metricCount = 4,
  chartCount = 2,
  style,
  className
}: DashboardSkeletonProps) {
  return (
    <div style={style} className={className}>
      {/* 指标卡片行 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(metricCount, 4)}, 1fr)`,
          gap: 16,
          marginBottom: 24
        }}
      >
        {Array.from({ length: metricCount }).map((_, i) => (
          <Card key={i} size="small">
            <Skeleton active={active} paragraph={false} title={{ width: '50%' }} />
            <Skeleton.Input active={active} size="small" style={{ width: '80%', height: 28, marginTop: 8 }} />
            <Skeleton.Input active={active} size="small" style={{ width: '40%', height: 14, marginTop: 8 }} />
          </Card>
        ))}
      </div>

      {/* 图表区 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(chartCount, 2)}, 1fr)`,
          gap: 16
        }}
      >
        {Array.from({ length: chartCount }).map((_, i) => (
          <Card key={i} title={<Skeleton.Input active={active} style={{ width: 120, height: 20 }} />}>
            <Skeleton.Rect active={active} style={{ width: '100%', height: 200 }} />
          </Card>
        ))}
      </div>
    </div>
  )
}

// ==================== 表单骨架屏 ====================
export interface FormSkeletonProps extends BaseSkeletonProps {
  /** 表单项数量，默认 4 */
  fieldCount?: number
  /** 是否显示分组 */
  showGroup?: boolean
}

export function FormSkeleton({
  active = true,
  fieldCount = 4,
  showGroup = false,
  style,
  className
}: FormSkeletonProps) {
  const renderFields = () =>
    Array.from({ length: fieldCount }).map((_, i) => (
      <div key={i} style={{ marginBottom: 24 }}>
        <Skeleton.Input active={active} style={{ width: 100, height: 14, marginBottom: 8 }} />
        <Skeleton.Input active={active} style={{ width: '100%', height: 32 }} />
      </div>
    ))

  if (showGroup) {
    return (
      <Card style={style} className={className}>
        <Skeleton active={active} title={{ width: '30%' }} paragraph={{ rows: 1 }} />
        <div style={{ marginTop: 24 }}>{renderFields()}</div>
        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          <Skeleton.Button active={active} style={{ width: 80, height: 32 }} />
          <Skeleton.Button active={active} style={{ width: 80, height: 32 }} />
        </div>
      </Card>
    )
  }

  return (
    <div style={style} className={className}>
      {renderFields()}
      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <Skeleton.Button active={active} style={{ width: 80, height: 32 }} />
        <Skeleton.Button active={active} style={{ width: 80, height: 32 }} />
      </div>
    </div>
  )
}

// ==================== 全屏加载骨架屏 ====================
export interface FullPageSkeletonProps extends BaseSkeletonProps {
  /** 类型 */
  type?: 'table' | 'card' | 'list' | 'dashboard' | 'form'
  /** 子类型配置 */
  config?: TableSkeletonProps | CardSkeletonProps | ListSkeletonProps | DashboardSkeletonProps | FormSkeletonProps
}

export function FullPageSkeleton({
  active = true,
  type = 'table',
  config,
  style,
  className
}: FullPageSkeletonProps) {
  const contentStyle: React.CSSProperties = {
    background: '#f5f5f5',
    padding: 24,
    borderRadius: 8,
    ...style
  }

  switch (type) {
    case 'card':
      return <CardSkeleton {...(config as CardSkeletonProps)} active={active} style={contentStyle} className={className} />
    case 'list':
      return <ListSkeleton {...(config as ListSkeletonProps)} active={active} style={contentStyle} className={className} />
    case 'dashboard':
      return <DashboardSkeleton {...(config as DashboardSkeletonProps)} active={active} style={contentStyle} className={className} />
    case 'form':
      return <FormSkeleton {...(config as FormSkeletonProps)} active={active} style={contentStyle} className={className} />
    case 'table':
    default:
      return <TableSkeleton {...(config as TableSkeletonProps)} active={active} style={contentStyle} className={className} />
  }
}

// ==================== 默认导出 ====================
export default {
  Table: TableSkeleton,
  Card: CardSkeleton,
  List: ListSkeleton,
  Dashboard: DashboardSkeleton,
  Form: FormSkeleton,
  FullPage: FullPageSkeleton
}
