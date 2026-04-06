import { useEffect, useRef, useState, useCallback } from 'react'

export interface CollabUser {
  id: string
  name: string
  avatar?: string
}

export interface CollabMessage {
  type: 'JOIN_ROOM' | 'LEAVE_ROOM' | 'CONFIG_UPDATE' | 'PING' | 'USER_LIST' | 'PONG'
  tableName: string
  userId: string
  payload?: any
  timestamp: number
}

interface UseCollaborationReturn {
  onlineUsers: CollabUser[]
  lastUpdate: CollabMessage | null
  sendConfigUpdate: (payload: any) => void
  leave: () => void
}

export function useCollaboration(
  tableName: string,
  currentUserId: string
): UseCollaborationReturn {
  const wsRef = useRef<WebSocket | null>(null)
  const [onlineUsers, setOnlineUsers] = useState<CollabUser[]>([])
  const [lastUpdate, setLastUpdate] = useState<CollabMessage | null>(null)
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)

  const connect = useCallback(() => {
    if (!tableName || !currentUserId) return

    try {
      const ws = new WebSocket('ws://localhost:8081/ws/collab')

      ws.onopen = () => {
        if (!mountedRef.current) return
        ws.send(JSON.stringify({ type: 'JOIN_ROOM', tableName, userId: currentUserId }))
      }

      ws.onmessage = (event) => {
        if (!mountedRef.current) return
        try {
          const msg: CollabMessage = JSON.parse(event.data)
          if (msg.type === 'CONFIG_UPDATE') {
            setLastUpdate(msg)
          } else if (msg.type === 'USER_LIST') {
            setOnlineUsers(msg.payload?.users || [])
          }
        } catch (e) {
          // ignore parse errors
        }
      }

      ws.onerror = () => {
        // ignore errors, reconnect handled by onclose
      }

      ws.onclose = () => {
        wsRef.current = null
        if (mountedRef.current) {
          reconnectTimerRef.current = setTimeout(() => {
            if (mountedRef.current) connect()
          }, 3000)
        }
      }

      wsRef.current = ws
    } catch (e) {
      // ignore connection errors
    }
  }, [tableName, currentUserId])

  useEffect(() => {
    mountedRef.current = true
    connect()
    return () => {
      mountedRef.current = false
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  const sendConfigUpdate = useCallback((payload: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'CONFIG_UPDATE',
        tableName,
        userId: currentUserId,
        payload,
        timestamp: Date.now(),
      }))
    }
  }, [tableName, currentUserId])

  const leave = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'LEAVE_ROOM', tableName, userId: currentUserId }))
    }
    wsRef.current?.close()
  }, [tableName, currentUserId])

  return { onlineUsers, lastUpdate, sendConfigUpdate, leave }
}
