import { useState, useRef, useEffect } from 'react'
import { Input, Button, List, Spin, message } from 'antd'
import { SendOutlined, RobotOutlined, UserOutlined, BulbOutlined } from '@ant-design/icons'
import { naturalQuery, analyzeData, getSuggestions, type NaturalQueryResponse } from '@/api/aiChat'
import './AiChatPanel.scss'

const { TextArea } = Input

export interface AiChatPanelProps {
    tableName: string
    currentData?: any[]
    currentConditions?: any
    onQueryChange?: (conditions: any[], orders: any[]) => void
    onConfigChange?: (config: any) => void
}

interface Message {
    id: string
    role: 'user' | 'ai'
    content: string
    type?: 'text' | 'table_config' | 'query_result' | 'analysis'
    data?: any
}

export default function AiChatPanel({
    tableName,
    currentData,
    currentConditions,
    onQueryChange,
    onConfigChange
}: AiChatPanelProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [suggestions, setSuggestions] = useState<string[]>([])
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // 加载推荐问题
    useEffect(() => {
        getSuggestions(tableName).then(res => {
            setSuggestions(res.data || [])
        }).catch(() => {})
    }, [tableName])

    // 自动滚动到底部
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // 发送消息
    const handleSend = async () => {
        if (!input.trim()) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim()
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setLoading(true)

        try {
            const res = await naturalQuery({
                message: input.trim(),
                tableName,
                currentConditions
            })

            const aiResponse = res.data as NaturalQueryResponse
            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: aiResponse.message || '',
                type: aiResponse.type,
                data: aiResponse
            }

            setMessages(prev => [...prev, aiMessage])

            // 如果有查询条件，触发查询
            if (aiResponse.conditions && onQueryChange) {
                onQueryChange(aiResponse.conditions, aiResponse.orders || [])
            }

            // 如果有表格配置，触发配置更新
            if (aiResponse.tableConfig && onConfigChange) {
                onConfigChange(aiResponse.tableConfig)
            }

        } catch (error: any) {
            message.error(error.message || '请求失败')
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: '抱歉，处理您的请求时出现了问题。'
            }
            setMessages(prev => [...prev, errorMessage])
        } finally {
            setLoading(false)
        }
    }

    // 分析数据
    const handleAnalyze = async () => {
        if (!currentData || currentData.length === 0) {
            message.warning('请先选择要分析的数据')
            return
        }

        setLoading(true)
        try {
            const res = await analyzeData({
                message: '分析这些数据',
                tableName,
                conditions: []
            })

            const aiResponse = res.data as NaturalQueryResponse
            const aiMessage: Message = {
                id: Date.now().toString(),
                role: 'ai',
                content: aiResponse.message,
                type: 'analysis'
            }

            setMessages(prev => [...prev, aiMessage])

        } catch (error: any) {
            message.error(error.message || '分析失败')
        } finally {
            setLoading(false)
        }
    }

    // 点击推荐问题
    const handleSuggestionClick = (suggestion: string) => {
        setInput(suggestion)
    }

    return (
        <div className="ai-chat-panel">
            <div className="ai-chat-header">
                <RobotOutlined />
                <span>AI 助手</span>
                <Button 
                    size="small" 
                    onClick={handleAnalyze}
                    disabled={!currentData?.length}
                >
                    分析数据
                </Button>
            </div>

            <div className="ai-chat-messages">
                {messages.length === 0 && (
                    <div className="ai-chat-empty">
                        <BulbOutlined />
                        <p>问我任何关于这个表格的问题</p>
                        <div className="suggestions">
                            {suggestions.slice(0, 4).map((s, i) => (
                                <Button 
                                    key={i} 
                                    size="small" 
                                    onClick={() => handleSuggestionClick(s)}
                                >
                                    {s}
                                </Button>
                            ))}
                        </div>
                    </div>
                )}

                <List
                    dataSource={messages}
                    renderItem={(item) => (
                        <List.Item className={`message-item ${item.role}`}>
                            <div className="message-avatar">
                                {item.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
                            </div>
                            <div className="message-content">
                                <div className="message-text">{item.content}</div>
                                {item.type === 'query_result' && item.data?.data && (
                                    <div className="message-data-info">
                                        共找到 {item.data.data.total || 0} 条数据
                                    </div>
                                )}
                            </div>
                        </List.Item>
                    )}
                />
                {loading && (
                    <div className="ai-chat-loading">
                        <Spin size="small" />
                        <span>AI 思考中...</span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="ai-chat-input">
                <TextArea
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="输入你的问题..."
                    autoSize={{ minRows: 1, maxRows: 3 }}
                    onPressEnter={e => {
                        if (!e.shiftKey) {
                            e.preventDefault()
                            handleSend()
                        }
                    }}
                />
                <Button 
                    type="primary" 
                    icon={<SendOutlined />} 
                    onClick={handleSend}
                    loading={loading}
                />
            </div>
        </div>
    )
}
