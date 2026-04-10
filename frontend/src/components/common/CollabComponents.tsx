import { Avatar, Tooltip } from 'antd'
import React from 'react'

interface CursorPosition {
  userId: string
  userName: string
  x: number
  y: number
  element?: string
}

interface LiveCursorsProps {
  cursors: Map<string, CursorPosition>
  getUserColor: (userId: string) => string
  /** Show cursor labels */
  showLabels?: boolean
}

export function LiveCursors({ cursors, getUserColor, showLabels = true }: LiveCursorsProps) {
  if (cursors.size === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    >
      {Array.from(cursors.entries()).map(([userId, cursor]) => (
        <div
          key={userId}
          style={{
            position: 'absolute',
            left: cursor.x,
            top: cursor.y,
            transform: 'translate(-2px, -2px)',
            transition: 'left 0.1s ease, top 0.1s ease',
          }}
        >
          {/* Cursor SVG */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            style={{ display: 'block' }}
          >
            <path
              d="M4 1L16 10L10 11L7 18L4 1Z"
              fill={getUserColor(userId)}
              stroke="#fff"
              strokeWidth="1"
            />
          </svg>

          {/* Label */}
          {showLabels && (
            <div
              style={{
                position: 'absolute',
                top: 18,
                left: 8,
                background: getUserColor(userId),
                color: '#fff',
                padding: '2px 6px',
                borderRadius: 4,
                fontSize: 11,
                whiteSpace: 'nowrap',
                fontFamily: 'sans-serif',
              }}
            >
              {cursor.userName}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

interface PresenceListProps {
  users: Array<{ id: string; name: string }>
  getUserColor: (userId: string) => string
  /** Max visible avatars */
  maxVisible?: number
  /** Show names tooltip */
  showTooltip?: boolean
}

export function PresenceList({
  users,
  getUserColor,
  maxVisible = 5,
  showTooltip = true,
}: PresenceListProps) {
  if (users.length === 0) return null

  const visible = users.slice(0, maxVisible)
  const overflow = users.length - maxVisible

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {visible.map((user) => {
        const color = getUserColor(user.id)
        const avatar = (
          <Avatar
            key={user.id}
            size="small"
            style={{
              background: color,
              border: `2px solid ${color}`,
              fontSize: 10,
            }}
          >
            {user.name?.charAt(0)?.toUpperCase() || '?'}
          </Avatar>
        )

        if (showTooltip) {
          return (
            <Tooltip key={user.id} title={user.name}>
              {avatar}
            </Tooltip>
          )
        }
        return avatar
      })}

      {overflow > 0 && (
        <Avatar size="small" style={{ background: '#ccc' }}>
          +{overflow}
        </Avatar>
      )}
    </div>
  )
}
