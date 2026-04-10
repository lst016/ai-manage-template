import { useState, useRef, useEffect } from 'react'
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  List,
  message,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd'
import {
  SendOutlined,
  UserOutlined,
  RobotOutlined,
  ClearOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons'
import {
  ChatbotFlow,
  ChatbotExecuteRequest,
  ChatbotExecuteResponse,
  ChatbotMessage,
  getAllFlows,
  executeDialogue,
  getSessionHistory,
} from '../../api/chatbotBuilder'

const { TextArea } = Input
const { Title, Text } = Typography
const { Option } = Select

export default function ChatbotSimulatorPage() {
  const [flows, setFlows] = useState<ChatbotFlow[]>([])
  const [selectedFlowId, setSelectedFlowId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'bot'; content: string; timestamp: Date }>>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionKey, setSessionKey] = useState<string | null>(null)
  const [historyLoading, setHistoryLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getAllFlows().then((res) => {
      setFlows(res.data || [])
      if (res.data && res.data.length > 0) {
        setSelectedFlowId(res.data[0].id!)
      }
    })
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || !selectedFlowId) return
    const userMessage = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMessage, timestamp: new Date() }])
    setLoading(true)

    try {
      const request: ChatbotExecuteRequest = {
        flowId: selectedFlowId,
        message: userMessage,
        sessionKey: sessionKey || undefined,
      }
      const res = await executeDialogue(request)
      const response: ChatbotExecuteResponse = res.data

      if (!sessionKey && response.sessionKey) {
        setSessionKey(response.sessionKey)
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          content: response.message || '收到您的消息了',
          timestamp: new Date(),
        },
      ])

      if (response.isEnd) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            content: '会话已结束。感谢您的使用！',
            timestamp: new Date(),
          },
        ])
      }
    } catch {
      message.error('发送失败，请重试')
      setMessages((prev) => [
        ...prev,
        { role: 'bot', content: '抱歉，发生了错误，请重试。', timestamp: new Date() },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const loadHistory = async () => {
    if (!sessionKey) return
    setHistoryLoading(true)
    try {
      const res = await getSessionHistory(sessionKey)
      const msgs: Array<{ role: 'user' | 'bot'; content: string; timestamp: Date }> = []
      ;(res.data || []).forEach((msg: ChatbotMessage) => {
        msgs.push({
          role: msg.direction === 'IN' ? 'user' : 'bot',
          content: msg.content,
          timestamp: new Date(msg.createdAt || Date.now()),
        })
      })
      setMessages(msgs)
    } catch {
      message.error('加载历史失败')
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleReset = () => {
    setMessages([])
    setSessionKey(null)
  }

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <Row justify="space-between" style={{ marginBottom: 24 }}>
        <Title level={4}>对话模拟器</Title>
        <Space>
          <Select
            value={selectedFlowId}
            onChange={setSelectedFlowId}
            style={{ width: 200 }}
            placeholder="选择流程"
          >
            {flows.map((flow) => (
              <Option key={flow.id} value={flow.id!}>
                {flow.name}
              </Option>
            ))}
          </Select>
          <Button icon={<PlayCircleOutlined />} onClick={loadHistory} disabled={!sessionKey}>
            加载历史
          </Button>
          <Button icon={<ClearOutlined />} onClick={handleReset}>
            重置
          </Button>
        </Space>
      </Row>

      <Card
        style={{ height: 500 }}
        bodyStyle={{ display: 'flex', flexDirection: 'column', padding: 0 }}
      >
        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 16px 0',
          }}
        >
          {messages.length === 0 ? (
            <Empty
              description="开始输入消息与机器人对话"
              style={{ marginTop: 100 }}
            />
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  marginBottom: 12,
                }}
              >
                {msg.role === 'bot' && (
                  <Avatar
                    icon={<RobotOutlined />}
                    style={{ marginRight: 8, background: '#1890ff' }}
                  />
                )}
                <div
                  style={{
                    maxWidth: '70%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: msg.role === 'user' ? '#1890ff' : '#f0f0f0',
                    color: msg.role === 'user' ? '#fff' : '#000',
                  }}
                >
                  <div>{msg.content}</div>
                  <Text
                    type="secondary"
                    style={{
                      fontSize: 10,
                      display: 'block',
                      marginTop: 4,
                      color: msg.role === 'user' ? 'rgba(255,255,255,0.7)' : '#999',
                    }}
                  >
                    {msg.timestamp.toLocaleTimeString()}
                  </Text>
                </div>
                {msg.role === 'user' && (
                  <Avatar
                    icon={<UserOutlined />}
                    style={{ marginLeft: 8, background: '#52c41a' }}
                  />
                )}
              </div>
            ))
          )}
          {loading && (
            <div style={{ textAlign: 'center', padding: 8 }}>
              <Text type="secondary">机器人正在思考...</Text>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div
          style={{
            padding: 12,
            borderTop: '1px solid #f0f0f0',
            display: 'flex',
            gap: 8,
          }}
        >
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入消息... (Enter发送, Shift+Enter换行)"
            autoSize={{ minRows: 1, maxRows: 3 }}
            style={{ flex: 1 }}
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            onClick={handleSend}
            loading={loading}
            disabled={!selectedFlowId}
          >
            发送
          </Button>
        </div>
      </Card>

      {sessionKey && (
        <div style={{ marginTop: 8, textAlign: 'center' }}>
          <Tag>会话ID: {sessionKey}</Tag>
        </div>
      )}
    </div>
  )
}
