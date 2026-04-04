import React, { useState, useRef, useEffect } from 'react'
import { useXAgent, useXChat, Sender, Bubble } from '@ant-design/x'
import type { BubbleProps } from '@ant-design/x'
import { App } from 'antd'
import { naturalQuery } from '@/api/aiChat'
import './StreamChatPanel.scss'

// ============ New-API 请求配置 ============
const NEW_API_BASE = 'http://localhost:5337/v1'
const DEFAULT_MODEL = 'MiniMax-M2.7-highspeed'

const createNewApiRequest = (apiKey: string, model: string = DEFAULT_MODEL) => ({
  request: async (info: any, callbacks: any) => {
    const { message } = info
    const { onUpdate, onSuccess, onError } = callbacks

    try {
      const response = await fetch(`${NEW_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: message }],
          stream: true,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || `HTTP ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let content = ''

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue

            try {
              const parsed = JSON.parse(data)
              const delta = parsed.choices?.[0]?.delta?.content
              if (delta) {
                content += delta
                onUpdate(content)
              }
            } catch (e) {
              // Ignore parse errors for incomplete chunks
            }
          }
        }
      }

      onSuccess(content)
    } catch (error: any) {
      console.error('Request error:', error)
      onError(error)
    }
  },
})

// ============ 类型定义 ============
interface StreamChatPanelProps {
  tableName: string
  apiKey?: string
  model?: string
  onQueryChange?: (conditions: any[], orders: any[]) => void
  onConfigChange?: (config: any) => void
}

// ============ 组件实现 ============
export default function StreamChatPanel({
  tableName,
  apiKey,
  model = DEFAULT_MODEL,
  onQueryChange,
  onConfigChange,
}: StreamChatPanelProps) {
  const [hasStarted, setHasStarted] = useState(false)
  const { message } = App.useApp()

  // 使用 useXAgent 连接 AI
  const [agent] = useXAgent({
    request: createNewApiRequest(apiKey || '', model),
  })

  // 使用 useXChat 管理消息
  const { onRequest, messages } = useXChat({
    agent,
    slots: {
      renderMessage: ({ message: msg, role }: { message: string; role: string }) => {
        const isUser = role === 'user'
        return (
          <Bubble
            content={msg}
            style={{
              background: isUser ? '#1890ff' : '#f5f5f5',
              color: isUser ? '#fff' : '#333',
            }}
            placement={isUser ? 'end' : 'start'}
          />
        )
      },
    },
  })

  // 监听消息变化，当 AI 回复完成时处理逻辑
  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (lastMessage && lastMessage.role === 'assistant' && !lastMessage.loading && hasStarted) {
      handleAiResponse(lastMessage.content)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, hasStarted])

  // 处理 AI 响应
  const handleAiResponse = async (content: string) => {
    try {
      const res = await naturalQuery({
        message: content,
        tableName,
      })

      const data = res.data

      // 如果有查询条件，触发查询变化
      if (data.conditions && onQueryChange) {
        onQueryChange(data.conditions, data.orders || [])
        message.success('已更新查询条件')
      }

      // 如果有表格配置，触发配置变化
      if (data.tableConfig && onConfigChange) {
        onConfigChange(data.tableConfig)
        message.success('已更新表格配置')
      }
    } catch (error: any) {
      console.error('解析 AI 响应失败:', error)
    }
  }

  // 发送消息
  const handleSubmit = (value: string) => {
    if (!value.trim()) return
    setHasStarted(true)
    onRequest({ message: value })
  }

  return (
    <div className="stream-chat-panel">
      <div className="stream-chat-tips">
        <span>💡 模型：{import.meta.env.VITE_NEW_API_MODEL || 'MiniMax-M2.7-highspeed'}</span>
        <ul>
          <li>显示最近7天的用户</li>
          <li>按创建时间降序排列</li>
          <li>只显示启用的账号</li>
        </ul>
      </div>

      <div className="stream-chat-messages">
        <Bubble.List items={messages} />
      </div>

      <Sender onSubmit={handleSubmit} placeholder="输入你的问题..." />
    </div>
  )
}
