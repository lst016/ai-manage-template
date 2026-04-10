import React from 'react'
import { Tag, Badge } from 'antd'
import {
  BellOutlined,
  BellFilled,
  WarningOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type AlertStatus = 'firing' | 'resolved' | 'acknowledged' | 'suppressed'

interface AlertBadgeProps {
  severity?: AlertSeverity
  status?: AlertStatus
  showIcon?: boolean
  size?: 'small' | 'default'
}

const severityConfig: Record<AlertSeverity, { color: string; icon: React.ReactNode; label: string }> = {
  critical: {
    color: '#f5222d',
    icon: <CloseCircleOutlined />,
    label: '严重'
  },
  high: {
    color: '#fa541c',
    icon: <ExclamationCircleOutlined />,
    label: '高'
  },
  medium: {
    color: '#faad14',
    icon: <WarningOutlined />,
    label: '中'
  },
  low: {
    color: '#52c41a',
    icon: <InfoCircleOutlined />,
    label: '低'
  },
  info: {
    color: '#1890ff',
    icon: <InfoCircleOutlined />,
    label: '信息'
  }
}

const statusConfig: Record<AlertStatus, { color: string; icon: React.ReactNode; label: string }> = {
  firing: {
    color: '#f5222d',
    icon: <BellFilled />,
    label: '触发中'
  },
  resolved: {
    color: '#52c41a',
    icon: <CheckCircleOutlined />,
    label: '已解决'
  },
  acknowledged: {
    color: '#1890ff',
    icon: <BellOutlined />,
    label: '已确认'
  },
  suppressed: {
    color: '#8c8c8c',
    icon: <BellOutlined />,
    label: '已静默'
  }
}

export default function AlertBadge({ severity, status, showIcon = true, size = 'default' }: AlertBadgeProps) {
  if (severity) {
    const config = severityConfig[severity]
    const fontSize = size === 'small' ? 12 : 14
    return (
      <Tag
        color={config.color}
        style={{
          margin: 0,
          fontSize,
          padding: size === 'small' ? '0 6px' : '2px 8px'
        }}
      >
        {showIcon && <span style={{ marginRight: 4 }}>{config.icon}</span>}
        {config.label}
      </Tag>
    )
  }

  if (status) {
    const config = statusConfig[status]
    const fontSize = size === 'small' ? 12 : 14
    return (
      <Tag
        color={config.color}
        style={{
          margin: 0,
          fontSize,
          padding: size === 'small' ? '0 6px' : '2px 8px'
        }}
      >
        {showIcon && <span style={{ marginRight: 4 }}>{config.icon}</span>}
        {config.label}
      </Tag>
    )
  }

  return null
}

// 告警状态徽章（带脉冲动画）
export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const config = statusConfig[status]

  return (
    <Badge
      status={status === 'firing' ? 'error' : status === 'resolved' ? 'success' : 'processing'}
      text={
        <span style={{ color: config.color }}>
          {config.icon} {config.label}
        </span>
      }
    />
  )
}

// 严重程度指示器（带圆点）
export function SeverityIndicator({ severity }: { severity: AlertSeverity }) {
  const config = severityConfig[severity]

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ color: config.color }}>{config.icon}</span>
      <span style={{ fontSize: 12, color: config.color }}>{config.label}</span>
    </span>
  )
}
