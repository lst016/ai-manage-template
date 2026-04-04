import { useState, useRef, useEffect } from 'react'
import { Input, Button, message } from 'antd'
import { SendOutlined, RobotOutlined, UserOutlined } from '@ant-design/icons'
import { useAiQueryStore, type SearchCondition, type OrderCondition } from '@/store/useAiQueryStore'
import request from '@/request'
import './StreamChatPanel.scss'

interface Message {
  role: 'user' | 'ai'
  content: string
}

interface StreamChatPanelProps {
  tableName: string
  onQueryChange: (conditions: SearchCondition[], orders: OrderCondition[]) => void
}

export function StreamChatPanel({ tableName, onQueryChange }: StreamChatPanelProps) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: '你好！我是 AI 助手，可以帮你查询数据。比如："查看 id<10 的用户"' }
  ])
  const [loading, setLoading] = useState(false)
  const { setQuery } = useAiQueryStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    
    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)
    
    try {
      const response = await request.post('/natural-query', {
        message: userMessage,
        tableName
      })
      
      // response 已经是 data 部分 (因为 request interceptor 会 unwrap)
      const { conditions = [], orders = [], explanation = '' } = response
      
      // 添加 AI 回复
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: explanation || '已生成查询条件' 
      }])
      
      // 更新 store
      setQuery(conditions, orders, explanation)
      
      // 通知父组件
      onQueryChange(conditions, orders)
      
      message.success('查询条件已应用')
    } catch (error) {
      message.error('AI 解析失败')
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: '抱歉，解析失败请重试' 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="stream-chat-panel">
      <div className="messages-container">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="message-icon">
              {msg.role === 'ai' ? <RobotOutlined /> : <UserOutlined />}
            </div>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
        {loading && (
          <div className="message ai">
            <div className="message-icon"><RobotOutlined /></div>
            <div className="message-content">AI 思考中...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="input-area">
        <Input.TextArea
          value={input}
          onChange={e => setInput(e.target.value)}
          onPressEnter={e => {
            if (!e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="输入自然语言查询，如：查看 id<10 的用户"
          autoSize={{ minRows: 2, maxRows: 4 }}
        />
        <Button 
          type="primary" 
          icon={<SendOutlined />}
          onClick={handleSend}
          loading={loading}
          disabled={!input.trim()}
        >
          发送
        </Button>
      </div>
    </div>
  )
}
