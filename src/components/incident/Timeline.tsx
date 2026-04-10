import {Empty, Space, Tag, Timeline as AntTimeline, Typography} from 'antd'
import type {IncidentTimelineEntry} from '@/api/incident'
import {formatDateTime} from '@/api/opsCommon'

const typeMeta: Record<string, {color: string; label: string}> = {
  status_change: {color: 'processing', label: '状态变化'},
  assignment: {color: 'purple', label: '指派'},
  comment: {color: 'blue', label: '评论'},
}

export default function Timeline({items}: {items: IncidentTimelineEntry[]}) {
  if (!items.length) {
    return <Empty description="暂无时间线" image={Empty.PRESENTED_IMAGE_SIMPLE} />
  }

  return (
    <AntTimeline
      items={items.map((item) => {
        const meta = typeMeta[item.timelineType] ?? {color: 'default', label: item.timelineType}
        return {
          color: meta.color,
          children: (
            <Space direction="vertical" size={4} style={{width: '100%'}}>
              <Space wrap>
                <Tag color={meta.color}>{meta.label}</Tag>
                {item.isInternal ? <Tag>内部</Tag> : null}
                <Typography.Text type="secondary">{formatDateTime(item.createdAt)}</Typography.Text>
              </Space>
              <Typography.Text>{item.content || '-'}</Typography.Text>
              {(item.oldValue || item.newValue) ? (
                <Typography.Text type="secondary">
                  {item.oldValue ?? '-'} → {item.newValue ?? '-'}
                </Typography.Text>
              ) : null}
              <Typography.Text type="secondary">
                操作人：{item.actorName || item.actorId || '系统'}
              </Typography.Text>
            </Space>
          ),
        }
      })}
    />
  )
}
