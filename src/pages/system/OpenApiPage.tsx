import { useState, useEffect } from 'react'
// TODO: V8.0 T3 X交互 - Ant Design X Toast/Slideover 在 antd@5.29.3 中不可用（antd>=5.22.0 但 Toast/Slideover 尚未内置）
//      预计在 antd 5.30+ 会原生支持，届时替换 message → Toast.show(), Modal.confirm → Slideover
//      2026-04-06: ConfirmSlideover 已实现，使用 antd Drawer 作为底层，接口兼容 Slideover
import { Table, Button, Space, Switch, Popconfirm, message, Modal, Input, Tooltip, Tag, Card, Typography } from 'antd'
import { ConfirmSlideover } from '@/components/common/ConfirmSlideover'
import { PlusOutlined, DeleteOutlined, CopyOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { definePageMeta } from '@/hooks'
import { getApiKeys, createApiKey, deleteApiKey, toggleApiKey } from '@/api/openApi'
import type { ApiKey } from '@/api/openApi'

definePageMeta({ path: 'system/openApi', title: 'Open API', parent: 'system', isMenu: true })

export default function OpenApiPage() {
  const [dataSource, setDataSource] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createName, setCreateName] = useState('')
  const [createLoading, setCreateLoading] = useState(false)
  const [revealedKeys, setRevealedKeys] = useState<Set<number>>(new Set())
  const [keyCreatedInfo, setKeyCreatedInfo] = useState<{ apiKey: string; secret: string } | null>(null)

  // 加载 API Key 列表
  useEffect(() => {
    loadApiKeys()
  }, [])

  const loadApiKeys = async () => {
    try {
      setLoading(true)
      const res = await getApiKeys()
      if (res) {
        setDataSource(res as unknown as ApiKey[])
      }
    } catch (err) {
      console.error('加载 API Key 列表失败:', err)
      message.error('加载 API Key 列表失败')
    } finally {
      setLoading(false)
    }
  }

  // 创建 API Key
  const handleCreate = async () => {
    if (!createName.trim()) {
      message.warning('请输入名称')
      return
    }
    try {
      setCreateLoading(true)
      const res = await createApiKey({ name: createName.trim(), rateLimit: 100 })
      if (res) {
        const newKey = res as unknown as ApiKey & { secret: string }
        message.success('创建成功，请妥善保存 Key 和 Secret')
        // 显示创建的 Key 和 Secret
        setKeyCreatedInfo({
          apiKey: newKey.apiKey || '',
          secret: (newKey as any).secret || '',
        })
        setCreateModalOpen(false)
        setCreateName('')
        loadApiKeys()
      }
    } catch (err) {
      console.error('创建 API Key 失败:', err)
    } finally {
      setCreateLoading(false)
    }
  }

  // 删除 API Key
  const handleDelete = async (id: number) => {
    try {
      await deleteApiKey(id)
      setDataSource(prev => prev.filter(item => item.id !== id))
      message.success('删除成功')
    } catch (err) {
      console.error('删除 API Key 失败:', err)
    }
  }

  // 切换启用/禁用状态
  const handleToggle = async (id: number, checked: boolean) => {
    try {
      await toggleApiKey(id)
      setDataSource(prev => prev.map(item => 
        item.id === id ? { ...item, isEnabled: checked } : item
      ))
      message.success(checked ? '已启用' : '已禁用')
    } catch (err) {
      console.error('切换状态失败:', err)
    }
  }

  // 复制到剪贴板
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      message.success(`${label} 已复制到剪贴板`)
    }).catch(() => {
      message.error('复制失败')
    })
  }

  // 显示/隐藏 Key
  const toggleReveal = (id: number) => {
    setRevealedKeys(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  // 掩码显示 Key
  const maskKey = (key: string) => {
    if (!key) return '***'
    return key.substring(0, 4) + '***' + key.substring(key.length - 4)
  }

  const columns: ColumnsType<ApiKey> = [
    {
      title: 'Key',
      dataIndex: 'apiKey',
      key: 'apiKey',
      width: 200,
      ellipsis: true,
      render: (key: string, record) => {
        const isRevealed = revealedKeys.has(record.id!)
        const displayKey = isRevealed ? key : maskKey(key)
        return (
          <Space>
            <span style={{ fontFamily: 'monospace' }}>{displayKey}</span>
            <Tooltip title={isRevealed ? '隐藏' : '显示'}>
              <Button 
                size="small" 
                type="text" 
                icon={isRevealed ? <EyeInvisibleOutlined /> : <EyeOutlined />} 
                onClick={() => toggleReveal(record.id!)}
              />
            </Tooltip>
            <Tooltip title="复制">
              <Button 
                size="small" 
                type="text" 
                icon={<CopyOutlined />} 
                onClick={() => handleCopy(key, 'Key')}
              />
            </Tooltip>
          </Space>
        )
      }
    },
    { title: '名称', dataIndex: 'name', key: 'name', width: 150, ellipsis: true },
    { title: '限流', dataIndex: 'rateLimit', key: 'rateLimit', width: 120, 
      render: (v: number) => <Tag color="blue">{v || 100} 次/分钟</Tag>
    },
    {
      title: '状态',
      dataIndex: 'isEnabled',
      key: 'isEnabled',
      width: 100,
      render: (isEnabled: boolean, record) => (
        <Switch
          checked={isEnabled}
          onChange={(checked) => handleToggle(record.id!, checked)}
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
      ),
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Popconfirm
          title="确认删除此 API Key？"
          onConfirm={() => handleDelete(record.id!)}
          okText="确认"
          cancelText="取消"
        >
          <Tooltip title="删除">
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Tooltip>
        </Popconfirm>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <Card 
        title="Open API 管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
            创建 Key
          </Button>
        }
      >
        <Table<ApiKey>
          rowKey="id"
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
          size="middle"
        />
      </Card>

      {/* 创建 API Key 弹窗 */}
      <Modal
        title="创建 API Key"
        open={createModalOpen}
        onOk={handleCreate}
        onCancel={() => {
          setCreateModalOpen(false)
          setCreateName('')
        }}
        confirmLoading={createLoading}
        okText="创建"
        cancelText="取消"
      >
        <div style={{ padding: '16px 0' }}>
          <label style={{ display: 'block', marginBottom: 8 }}>名称</label>
          <Input
            placeholder="请输入 API Key 名称"
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            onPressEnter={handleCreate}
          />
          <p style={{ marginTop: 8, color: '#888', fontSize: 12 }}>
            创建后将显示 Key 和 Secret，请妥善保存
          </p>
        </div>
      </Modal>

      {/* API Key 创建成功显示抽屉 */}
      <ConfirmSlideover
        title="API Key 创建成功"
        open={!!keyCreatedInfo}
        onOpenChange={(open) => !open && setKeyCreatedInfo(null)}
        confirmText="关闭"
        confirmLoading={false}
        onConfirm={() => setKeyCreatedInfo(null)}
        onCancel={() => setKeyCreatedInfo(null)}
        footer={
          <Button type="primary" block onClick={() => setKeyCreatedInfo(null)}>
            关闭
          </Button>
        }
      >
        {keyCreatedInfo && (
          <div>
            <p style={{ marginBottom: 12 }}>
              <strong>Key:</strong>
            </p>
            <Typography.Paragraph
              copyable={{ text: keyCreatedInfo.apiKey }}
              style={{ marginBottom: 16, fontFamily: 'monospace' }}
            >
              {keyCreatedInfo.apiKey}
            </Typography.Paragraph>
            <p style={{ marginBottom: 12 }}>
              <strong>Secret:</strong>
            </p>
            <Input.Password
              value={keyCreatedInfo.secret}
              size="small"
              readOnly
              style={{ fontFamily: 'monospace' }}
            />
          </div>
        )}
      </ConfirmSlideover>
    </div>
  )
}
