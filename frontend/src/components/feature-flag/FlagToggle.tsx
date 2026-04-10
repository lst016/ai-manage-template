import React from 'react'
import { Switch, Popconfirm, Tooltip, message } from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  HistoryOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons'
import type { FeatureFlag } from '../../api/featureFlag'
import { toggleFeatureFlag } from '../../api/featureFlag'

interface FlagToggleProps {
  flag: FeatureFlag
  onToggle?: (newStatus: 'active' | 'inactive') => void
  onEdit?: () => void
  onDelete?: () => void
  onViewHistory?: () => void
  disabled?: boolean
}

export default function FlagToggle({
  flag,
  onToggle,
  onEdit,
  onDelete,
  onViewHistory,
  disabled = false
}: FlagToggleProps) {
  const handleToggle = async (checked: boolean) => {
    try {
      await toggleFeatureFlag(flag.key || '')
      message.success(`开关已${checked ? '启用' : '禁用'}`)
      onToggle?.(checked ? 'active' : 'inactive')
    } catch (error) {
      message.error('切换失败')
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Switch
        checked={flag.status === 'active'}
        onChange={handleToggle}
        checkedChildren={<CheckCircleOutlined />}
        unCheckedChildren={<CloseCircleOutlined />}
        disabled={disabled}
        size="small"
      />
      {onViewHistory && (
        <Tooltip title="查看历史">
          <HistoryOutlined
            style={{ color: '#1890ff', cursor: 'pointer' }}
            onClick={onViewHistory}
          />
        </Tooltip>
      )}
      {onEdit && (
        <Tooltip title="编辑">
          <EditOutlined
            style={{ color: '#52c41a', cursor: 'pointer' }}
            onClick={onEdit}
          />
        </Tooltip>
      )}
      {onDelete && (
        <Popconfirm
          title="确定要删除此开关吗？"
          onConfirm={onDelete}
          okText="确定"
          cancelText="取消"
        >
          <DeleteOutlined style={{ color: '#ff4d4f', cursor: 'pointer' }} />
        </Popconfirm>
      )}
    </div>
  )
}
