import {Tag} from 'antd'

const severityMeta: Record<string, {color: string; label: string}> = {
  CRITICAL: {color: 'error', label: '严重'},
  HIGH: {color: 'volcano', label: '高'},
  MEDIUM: {color: 'gold', label: '中'},
  LOW: {color: 'green', label: '低'},
  INFO: {color: 'blue', label: '信息'},
}

const statusMeta: Record<string, {color: string; label: string}> = {
  FIRING: {color: 'error', label: '触发中'},
  ACKNOWLEDGED: {color: 'processing', label: '已确认'},
  RESOLVED: {color: 'success', label: '已解决'},
}

interface AlertBadgeProps {
  severity?: string | null
  status?: string | null
  size?: 'small' | 'default'
}

function getStyle(size: 'small' | 'default') {
  return size === 'small'
    ? {fontSize: 12, lineHeight: '18px', paddingInline: 6}
    : undefined
}

export default function AlertBadge({severity, status, size = 'default'}: AlertBadgeProps) {
  if (severity) {
    const config = severityMeta[severity] ?? {color: 'default', label: severity}
    return <Tag color={config.color} style={getStyle(size)}>{config.label}</Tag>
  }

  if (status) {
    const config = statusMeta[status] ?? {color: 'default', label: status}
    return <Tag color={config.color} style={getStyle(size)}>{config.label}</Tag>
  }

  return <Tag style={getStyle(size)}>未知</Tag>
}

export function AlertStatusBadge({status, size = 'default'}: {status?: string | null; size?: 'small' | 'default'}) {
  return <AlertBadge status={status} size={size} />
}
