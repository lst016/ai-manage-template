import { useState, useRef, useEffect } from 'react'
import { Input, Button, List, Spin, App, Modal, Table, Tag, Space } from 'antd'
import { SendOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons'
import { naturalQuery, generateConfig, modifyConfig, GeneratedConfigResponse } from '@/api/aiChat'
import TemplateSelector from './TemplateSelector'
import ConfigFeedback from './ConfigFeedback'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface PageConfig {
  tableName?: string
  pageKey?: string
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
  const [currentTemplate, setCurrentTemplate] = useState('general')
  const listRef = useRef<HTMLDivElement>(null)
  const { message } = App.useApp()

  // 反馈相关状态
  const [feedbackVisible, setFeedbackVisible] = useState(false)
  const [aiGeneratedConfig, setAiGeneratedConfig] = useState<any>(null)
  const [userFinalConfig, setUserFinalConfig] = useState<any>(null)

  // 自动滚动到底部
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, loading])

  // 检测是否需要生成页面配置
  const detectPageCreation = (text: string): boolean => {
    const patterns = [
      /创建.*页面/,
      /新建.*页面/,
      /生成.*页面/,
      /包含.*订单/,
      /包含.*用户/,
      /包含.*商品/,
      /管理.*页面/,
      /列表.*页面/,
    ]
    return patterns.some(pattern => pattern.test(text))
  }

  // 检测是否需要修改配置
  const detectConfigModification = (text: string): boolean => {
    const patterns = [
      /改成/,
      /修改.*列/,
      /添加.*列/,
      /新增.*列/,
      /删除.*列/,
      /禁用.*功能/,
      /启用.*功能/,
      /列宽/,
      /宽度/,
      /.*下拉.*选择/,
      /.*下拉.*框/,
    ]
    return patterns.some(pattern => pattern.test(text)) && !!pageConfig?.pageKey
  }

  // 处理配置修改
  const handleModifyConfig = async (userMessage: string) => {
    if (!pageConfig?.pageKey) return

    try {
      const res = await modifyConfig({
        pageKey: pageConfig.pageKey,
        message: userMessage,
      })

      const result = res.data

      if (result?.modifications?.length > 0) {
        // 显示修改摘要
        const summary = result.modifications.map((m: any) => {
          switch (m.type) {
            case 'column_type': return `列类型 → ${m.newValue}`
            case 'add_column': return `添加列: ${m.title}`
            case 'remove_column': return `删除列: ${m.field}`
            case 'column_width': return `列宽 → ${m.width}`
            case 'feature': return `${m.feature} → ${m.enabled ? '启用' : '禁用'}`
            default: return m.type
          }
        }).join('\n')

        message.success(`配置已更新:\n${summary}`)

        // 触发配置热更新
        if (result.newConfig && onConfigChange) {
          // 保存 AI 生成的原始配置快照
          setAiGeneratedConfig({
            tableColumns: pageConfig.tableColumns,
            searchColumns: pageConfig.searchColumns,
            features: pageConfig.features,
          })
          
          const finalConfig = {
            tableColumns: result.newConfig.tableColumns?.map((c: any) => ({
              field: c.field,
              title: c.title,
              dataType: c.type,
            })),
            searchColumns: result.newConfig.searchColumns,
            features: result.newConfig.features,
          }
          setUserFinalConfig(finalConfig)
          onConfigChange(finalConfig as PageConfig)
          
          // 弹出反馈问卷
          setTimeout(() => {
            setFeedbackVisible(true)
          }, 500)
        }
      }
    } catch (error: any) {
      message.error(error.message || '配置修改失败')
    }
  }

  // 生成配置处理
  const handleGenerateConfig = async (description: string) => {
    try {
      const res = await generateConfig({
        description,
        datasourceKey: 'mysql_default',
      })
      
      const config = res.data
      
      // 保存 AI 生成的原始配置快照
      const aiConfigSnapshot = {
        tableName: config.tableName,
        tableColumns: config.tableColumns.map((c: any) => ({
          field: c.field,
          title: c.title,
          dataType: c.type,
        })),
        searchColumns: config.searchColumns,
        features: config.features,
      }
      
      // 显示预览 Modal
      Modal.confirm({
        title: '生成的配置预览',
        width: 800,
        icon: <RobotOutlined />,
        content: (
          <div style={{ maxHeight: 400, overflow: 'auto' }}>
            <div style={{ marginBottom: 16 }}>
              <h4>基本信息</h4>
              <p><strong>页面名称:</strong> {config.pageName}</p>
              <p><strong>数据表:</strong> {config.tableName}</p>
              <p><strong>页面 Key:</strong> {config.pageKey}</p>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <h4>表格列 ({config.tableColumns?.length || 0} 列)</h4>
              <Table 
                size="small"
                dataSource={config.tableColumns}
                rowKey="field"
                pagination={false}
                columns={[
                  { title: '字段', dataIndex: 'field', key: 'field' },
                  { title: '标题', dataIndex: 'title', key: 'title' },
                  { title: '类型', dataIndex: 'type', key: 'type', render: (type: string) => <Tag color="blue">{type}</Tag> },
                  { title: '宽度', dataIndex: 'width', key: 'width' },
                  { 
                    title: '必填', 
                    dataIndex: 'required', 
                    key: 'required',
                    render: (required?: boolean) => required ? <Tag color="red">是</Tag> : <Tag>否</Tag>
                  },
                ]}
              />
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <h4>搜索列 ({config.searchColumns?.length || 0} 列)</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {config.searchColumns?.map((col: any) => (
                  <Tag key={col.field} color="green">{col.title} ({col.type})</Tag>
                ))}
              </div>
            </div>
            
            <div>
              <h4>功能开关</h4>
              <div style={{ display: 'flex', gap: 8 }}>
                {config.features?.create && <Tag color="blue">新增</Tag>}
                {config.features?.update && <Tag color="orange">编辑</Tag>}
                {config.features?.delete && <Tag color="red">删除</Tag>}
                {config.features?.export && <Tag color="purple">导出</Tag>}
              </div>
            </div>
          </div>
        ),
        onOk: () => {
          // 保存 AI 生成的原始配置快照
          setAiGeneratedConfig(aiConfigSnapshot)
          
          // 保存配置
          if (onConfigChange) {
            const finalConfig = {
              tableName: config.tableName,
              pageKey: config.pageKey,
              tableColumns: config.tableColumns.map((c: any) => ({
                field: c.field,
                title: c.title,
                dataType: c.type,
              })),
              searchColumns: config.searchColumns.map((c: any) => c.field),
              features: config.features,
            } as PageConfig
            setUserFinalConfig(finalConfig)
            onConfigChange(finalConfig)
          }
          message.success('配置已应用')
          
          // 弹出反馈问卷
          setTimeout(() => {
            setFeedbackVisible(true)
          }, 500)
        },
        onCancel: () => {
          message.info('已取消')
        },
      })
    } catch (error: any) {
      message.error(error.message || '生成配置失败')
    }
  }

  // 处理反馈提交
  const handleFeedbackSubmit = (feedbackId: number) => {
    console.log('反馈已提交，ID:', feedbackId)
  }

  // 处理反馈关闭
  const handleFeedbackClose = () => {
    setFeedbackVisible(false)
    setAiGeneratedConfig(null)
    setUserFinalConfig(null)
  }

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

    // 检测是否需要生成页面配置
    if (detectPageCreation(input.trim())) {
      const loadingMessage = message.loading('正在生成配置...', 0)
      try {
        await handleGenerateConfig(input.trim())
        loadingMessage()
        setLoading(false)
        return
      } catch (error: any) {
        loadingMessage()
        message.error(error.message || '生成配置失败')
        setLoading(false)
        return
      }
    }

    // 检测是否需要修改配置
    if (detectConfigModification(input.trim())) {
      const loadingMessage = message.loading('正在修改配置...', 0)
      try {
        await handleModifyConfig(input.trim())
        loadingMessage()
        setLoading(false)
        return
      } catch (error: any) {
        loadingMessage()
        message.error(error.message || '配置修改失败')
        setLoading(false)
        return
      }
    }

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

      {/* 模板选择器 */}
      <div style={{ padding: '8px 16px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' }}>
        <Space>
          <span style={{ color: '#666', fontSize: 12 }}>行业模板：</span>
          <TemplateSelector
            value={currentTemplate}
            onChange={setCurrentTemplate}
          />
        </Space>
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

      {/* AI 配置反馈弹窗 */}
      <ConfigFeedback
        visible={feedbackVisible}
        onClose={handleFeedbackClose}
        aiConfig={aiGeneratedConfig}
        finalConfig={userFinalConfig}
        pageKey={pageConfig?.pageKey || ''}
        onFeedbackSubmit={handleFeedbackSubmit}
      />
    </div>
  )
}
