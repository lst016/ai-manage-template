import { useEffect, useRef, useState, useCallback } from 'react'

interface CollabUser {
  id: string
  name: string
  color?: string
}

interface CursorPosition {
  userId: string
  userName: string
  x: number
  y: number
  element?: string
}

interface UseCollabV2Options {
  /** WebSocket endpoint */
  wsUrl?: string
  /** Table/resource name for room */
  tableName: string
  /** Current user ID */
  userId: string
  /** Current user name */
  userName: string
  /** Auto connect on mount */
  autoConnect?: boolean
  /** Called when remote operation received */
  onOperation?: (op: unknown) => void
  /** Called when cursor move received */
  onCursorMove?: (cursor: CursorPosition) => void
  /** Called when user list changes */
  onUsersChange?: (users: CollabUser[]) => void
}

interface CollabMessage {
  type: string
  [key: string]: unknown
}

const COLORS = [
  '#1890ff', '#52c41a', '#fa8c16', '#f5222d', '#722ed1',
  '#13c2c2', '#eb2f96', '#faad14', '#2f54ed', '#a0d911',
]

export function useCollabV2(options: UseCollabV2Options) {
  const {
    tableName,
    userId,
    userName,
    autoConnect = true,
    onOperation,
    onCursorMove,
    onUsersChange,
  } = options

  const wsRef = useRef<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const [activeUsers, setActiveUsers] = useState<CollabUser[]>([])
  const [remoteCursors, setRemoteCursors] = useState<Map<string, CursorPosition>>(new Map())
  const reconnectTimerRef = useRef<NodeJS.Timeout>()

  const getUserColor = (uid: string): string => {
    let hash = 0
    for (let i = 0; i < uid.length; i++) {
      hash = ((hash << 5) - hash) + uid.charCodeAt(i)
      hash |= 0
    }
    return COLORS[Math.abs(hash) % COLORS.length]
  }

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    // Use existing WS or construct from current location
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const wsUrl = options.wsUrl || `${protocol}//${host}/ws/collab`

    try {
      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        setConnected(true)
        // Join room
        send({
          type: 'JOIN_ROOM',
          tableName,
          userId,
          userName,
        })
      }

      ws.onmessage = (event) => {
        try {
          const msg: CollabMessage = JSON.parse(event.data)
          handleMessage(msg)
        } catch {
          // ignore malformed
        }
      }

      ws.onclose = () => {
        setConnected(false)
        wsRef.current = null
        // Reconnect after 3s
        reconnectTimerRef.current = setTimeout(connect, 3000)
      }

      ws.onerror = () => {
        ws.close()
      }
    } catch {
      // WebSocket not available
    }
  }, [tableName, userId, userName, options.wsUrl])

  const handleMessage = useCallback((msg: CollabMessage) => {
    switch (msg.type) {
      case 'USER_LIST':
        if (msg.payload && typeof msg.payload === 'object') {
          const users = (msg.payload as { users?: CollabUser[] }).users || []
          setActiveUsers(users)
          onUsersChange?.(users)
        }
        break
      case 'USER_JOINED':
      case 'USER_LEFT':
        // USER_LIST will follow, no action needed
        break
      case 'CONFIG_UPDATE':
      case 'OT_OPERATION':
        onOperation?.(msg)
        break
      case 'CURSOR_MOVE':
        if (msg.userId !== userId) {
          const cursor: CursorPosition = {
            userId: msg.userId as string,
            userName: msg.userName as string,
            x: msg.x as number,
            y: msg.y as number,
            element: msg.element as string | undefined,
          }
          setRemoteCursors((prev) => {
            const next = new Map(prev)
            next.set(cursor.userId, cursor)
            return next
          })
          onCursorMove?.(cursor)
        }
        break
      case 'CURSOR_REMOVE':
        setRemoteCursors((prev) => {
          const next = new Map(prev)
          next.delete(msg.userId as string)
          return next
        })
        break
      case 'LOCK_GRANTED':
      case 'LOCK_RELEASED':
        // handled externally if needed
        break
      case 'PONG':
        // heartbeat response
        break
    }
  }, [userId, onOperation, onCursorMove, onUsersChange])

  const send = useCallback((msg: CollabMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg))
    }
  }, [])

  const disconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current)
    }
    if (wsRef.current) {
      send({ type: 'LEAVE_ROOM', tableName })
      wsRef.current.close()
      wsRef.current = null
    }
    setConnected(false)
  }, [send, tableName])

  // Cursor movement
  const moveCursor = useCallback((x: number, y: number, element?: string) => {
    send({
      type: 'CURSOR_MOVE',
      tableName,
      userId,
      userName,
      x,
      y,
      element,
    })
  }, [send, tableName, userId, userName])

  // Send operation (OT)
  const sendOperation = useCallback((operation: {
    operationType: string
    baseVersion: number
    path?: string
    operationData?: unknown
    clientId?: string
  }) => {
    send({
      type: 'OT_OPERATION',
      tableName,
      userId,
      userName,
      ...operation,
      timestamp: Date.now(),
    })
  }, [send, tableName, userId, userName])

  // Lock management
  const requestLock = useCallback((ttl = 30) => {
    send({
      type: 'LOCK_REQUEST',
      tableName,
      userId,
      ttl,
    })
  }, [send, tableName, userId])

  const releaseLock = useCallback(() => {
    send({
      type: 'LOCK_RELEASE',
      tableName,
      userId,
    })
  }, [send, tableName, userId])

  useEffect(() => {
    if (autoConnect) {
      connect()
    }
    return () => {
      disconnect()
    }
  }, [autoConnect, connect, disconnect])

  return {
    connected,
    activeUsers,
    remoteCursors,
    connect,
    disconnect,
    moveCursor,
    sendOperation,
    requestLock,
    releaseLock,
    send,
    getUserColor,
  }
}
