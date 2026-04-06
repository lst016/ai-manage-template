import React from 'react'
import { Avatar, Tooltip } from 'antd'
import type { CollabUser } from '../../../hooks/useCollaboration'

interface CollabAvatarsProps {
  users: CollabUser[]
  max?: number
}

export default function CollabAvatars({ users, max = 5 }: CollabAvatarsProps) {
  if (!users || users.length === 0) return null

  const visible = users.slice(0, max)
  const overflow = users.length - max

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ marginRight: 4, fontSize: 12, color: '#52c41a' }}>
        🟢 {users.length}
      </span>
      {visible.map((user) => (
        <Tooltip key={user.id} title={user.name}>
          <Avatar
            size={28}
            style={{
              backgroundColor: stringToColor(user.id),
              border: '2px solid #fff',
              marginLeft: -8,
              fontSize: 11,
            }}
          >
            {user.name ? user.name.charAt(0).toUpperCase() : '?'}
          </Avatar>
        </Tooltip>
      ))}
      {overflow > 0 && (
        <Tooltip title={users.slice(max).map(u => u.name).join(', ')}>
          <Avatar
            size={28}
            style={{
              backgroundColor: '#d9d9d9',
              border: '2px solid #fff',
              marginLeft: -8,
              fontSize: 11,
            }}
          >
            +{overflow}
          </Avatar>
        </Tooltip>
      )}
    </div>
  )
}

// Generate consistent color from string
function stringToColor(str: string): string {
  const colors = [
    '#f56a00', '#7265e6', '#00a2ae', '#fbcb0d',
    '#36cfc9', '#eb2f96', '#fa8c16', '#52c41a',
  ]
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}
