import React, { useState } from 'react'
import { Sender } from '@ant-design/x'
import { App } from 'antd'
import { create } from '@ant-design/x'
import type { BubbleProps } from '@ant-design/x'
import { naturalQuery } from '@/api/aiChat'
import './XChatPanel.scss'

// ============ Qwen 请求配置 ============
const qwenRequest = create({
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  model: 'qwen-plus',
  // 注意：在生产环境应该用环境变量，这里简化
  dangerouslyApiKey: import.meta.env.VITE_QWEN_API_KEY || 'your-api-key',
})

// ============ 类型定义 ============
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

interface XChatPanelProps {
  tableName: string
  onQueryChange?: (conditions: any[], orders: any[]) => void
  onConfigChange?: (config: any) => void
}

// ============ 消息气泡样式 ============
const roleColors: Record<string, { bg: string; text: string }> = {
  user: { bg: '#1890ff', text: '#fff' },
  assistant: { bg: '#f5f5f5', text: '#333' },
}

// ============ 组件实现 ============
export default function XChatPanel({ tableName, onQueryChange, onConfigChange }: XChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const { message } = App.useApp()

  // 处理消息发送
  const handleSubmit = async (value: string) => {
    if (!value.trim()) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: value.trim(),
    }

    setMessages((prev) => [...prev, userMessage])

    try {
      // 调用后端自然语言查询接口
      const res = await naturalQuery({
        message: value.trim(),
        tableName,
      })

      const data = res.data

      // 添加 AI 回复
      const aiMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message || '处理完成',
      }

      setMessages((prev) => [...prev, aiMessage])

      // 如果有查询条件，触发查询变化
      if (data.conditions && onQueryChange) {
        onQueryChange(data.conditions, data.orders || [])
      }

      // 如果有表格配置，触发配置变化
      if (data.tableConfig && onConfigChange) {
        onConfigChange(data.tableConfig)
      }

    } catch (error: any) {
      message.error(error.message || '请求失败')

      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: '抱歉，处理您的请求时出现了问题。',
      }
      setMessages((prev) => [...prev, errorMessage])
    }
  }

  // 消息渲染
  const messageRender: BubbleProps['messageRender'] = ({ message: msg, role }) => {
    const style = roleColors[role] || roleColors.assistant
    return (
      <div
        style={{
          background: style.bg,
          color: style.text,
          padding: '8px 12px',
          borderRadius: '12px',
          maxWidth: '100%',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {typeof msg === 'string' ? msg : msg.content}
      </div>
    )
  }

  return (
    <div className="x-chat-panel">
      <Sender
        placeholder="输入你的问题，比如：显示最近7天的用户"
        onSubmit={handleSubmit}
        messages={messages.map((msg) => ({
          key: msg.id,
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          messageRender,
        }))}
        styles={{
          container: {
            borderTop: '1px solid #f0f0f0',
          },
        }}
      />
    </div>
  )
}
