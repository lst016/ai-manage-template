import { useState, useCallback } from 'react'

export type XChatMode = 'chat' | 'config'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface UseXChatReturn {
  mode: XChatMode
  setMode: (mode: XChatMode) => void
  toggleMode: () => void
  drawerVisible: boolean
  openDrawer: () => void
  closeDrawer: () => void
  messages: Message[]
  addMessage: (message: Message) => void
  clearMessages: () => void
}

export function useXChat(): UseXChatReturn {
  const [mode, setMode] = useState<XChatMode>('chat')
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])

  const toggleMode = useCallback(() => {
    setMode((m) => (m === 'chat' ? 'config' : 'chat'))
  }, [])

  const openDrawer = useCallback(() => setDrawerVisible(true), [])
  const closeDrawer = useCallback(() => setDrawerVisible(false), [])

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [...prev, message])
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return {
    mode,
    setMode,
    toggleMode,
    drawerVisible,
    openDrawer,
    closeDrawer,
    messages,
    addMessage,
    clearMessages,
  }
}

export default useXChat
