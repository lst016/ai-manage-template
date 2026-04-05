import { useState, useRef, useEffect } from 'react'
import { Input, Button, List, Spin, App } from 'antd'
import { SendOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons'
import { naturalQuery } from '@/api/aiChat'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface PageConfig {
  tableName?: string
  tableColumns?: Array<{ field: string; title: string; dataType: string }>
  searchColumns?: string[]
  searchLayout?: 'inline' | 'horizontal' | 'grid'
  features?: {
    create?: boolean
    update?: boolean
    delete?: boolean
  }
}

export interface XChatPanelProps {
  pageConfig?: PageConfig
  onConfigChange?: (config: Partial<PageConfig>) => void
  messages: Message[]
  onAddMessage: (message: Message) => void
}

export default function XChatPanel({
  pageConfig,
  onConfigChange,
  messages,
  onAddMessage,
}: XChatPanelProps) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const { message } = App.useApp()

  // 自动滚动到底部
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    onAddMessage(userMessage)
    setInput('')
    setLoading(true)

    try {
      // 调用 AI 对话 API
      const res = await naturalQuery({
        message: input.trim(),
        tableName: pageConfig?.tableName || 'unknown',
      })

      const data = res.data

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data?.message || '处理完成',
        timestamp: new Date(),
      }

      onAddMessage(assistantMessage)

      // 如果 AI 返回了配置变更
      if (data?.tableConfig && onConfigChange) {
        onConfigChange(data.tableConfig)
      }

      // 如果有查询条件变化，触发回调
      if (data?.conditions || data?.orders) {
        onConfigChange?.({
          // 透传查询条件变化
        } as Partial<PageConfig>)
      }
    } catch (error: any) {
      message.error(error.message || 'AI 对话失败')
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: '抱歉，处理您的请求时出现了问题。',
        timestamp: new Date(),
      }
      onAddMessage(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* 消息列表 */}
      <div
        ref={listRef}
        style={{ flex: 1, overflow: 'auto', padding: 16 }}
      >
        <List
          dataSource={messages}
          renderItem={(msg) => (
            <List.Item
              style={{
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                border: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  maxWidth: '85%',
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: msg.role === 'user' ? '#1890ff' : '#f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {msg.role === 'user' ? (
                    <UserOutlined style={{ color: '#fff' }} />
                  ) : (
                    <RobotOutlined style={{ color: '#666' }} />
                  )}
                </div>
                <div
                  style={{
                    background: msg.role === 'user' ? '#1890ff' : '#f5f5f5',
                    color: msg.role === 'user' ? '#fff' : '#333',
                    padding: '10px 14px',
                    borderRadius: 12,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {msg.content}
                </div>
              </div>
            </List.Item>
          )}
        />
        {loading && (
          <div style={{ textAlign: 'center', padding: 16 }}>
            <Spin tip="AI 思考中..." />
          </div>
        )}
        {messages.length === 0 && !loading && (
          <div
            style={{
              textAlign: 'center',
              color: '#999',
              padding: 40,
            }}
          >
            <RobotOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <p>👋 你好！可以问我关于表格配置的问题</p>
            <p style={{ fontSize: 12, marginTop: 8 }}>
              例如：「显示最近7天的订单」「添加一列备注」
            </p>
          </div>
        )}
      </div>

      {/* 输入框 */}
      <div style={{ padding: 16, borderTop: '1px solid #f0f0f0' }}>
        <Input.TextArea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPressEnter={(e) => {
            if (!e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="输入你的问题或指令..."
          autoSize={{ minRows: 1, maxRows: 4 }}
          disabled={loading}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          loading={loading}
          style={{ marginTop: 8 }}
          block
        >
          发送
        </Button>
      </div>
    </div>
  )
}
