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
import { useTranslation } from 'react-i18next'

definePageMeta({ path: 'system/openApi', title: 'page.system.openApi.title', parent: 'system', isMenu: true })

export default function OpenApiPage() {
  const [dataSource, setDataSource] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createName, setCreateName] = useState('')
  const [createLoading, setCreateLoading] = useState(false)
  const [revealedKeys, setRevealedKeys] = useState<Set<number>>(new Set())
  const [keyCreatedInfo, setKeyCreatedInfo] = useState<{ apiKey: string; secret: string } | null>(null)
  const { t } = useTranslation()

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
      console.error(t('page.system.openApi.loadFailed'), err)
      message.error(t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  // 创建 API Key
  const handleCreate = async () => {
    if (!createName.trim()) {
      message.warning(t('page.system.openApi.pleaseInputName'))
      return
    }
    try {
      setCreateLoading(true)
      const res = await createApiKey({ name: createName.trim(), rateLimit: 100 })
      if (res) {
        const newKey = res as unknown as ApiKey & { secret: string }
        message.success(t('page.system.openApi.createSuccess'))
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
      console.error(t('page.system.openApi.createFailed'), err)
    } finally {
      setCreateLoading(false)
    }
  }

  // 删除 API Key
  const handleDelete = async (id: number) => {
    try {
      await deleteApiKey(id)
      setDataSource(prev => prev.filter(item => item.id !== id))
      message.success(t('common.success'))
    } catch (err) {
      console.error(t('page.system.openApi.deleteFailed'), err)
    }
  }

  // 切换启用/禁用状态
  const handleToggle = async (id: number, checked: boolean) => {
    try {
      await toggleApiKey(id)
      setDataSource(prev => prev.map(item => 
        item.id === id ? { ...item, isEnabled: checked } : item
      ))
      message.success(checked ? t('page.system.openApi.enabled') : t('page.system.openApi.disabled'))
    } catch (err) {
      console.error(t('page.system.openApi.toggleFailed'), err)
    }
  }

  // 复制到剪贴板
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      message.success(`${label} ${t('common.copySuccess')}`)
    }).catch(() => {
      message.error(t('common.copyFailed'))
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
      title: t('page.system.openApi.key'),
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
            <Tooltip title={isRevealed ? t('page.system.openApi.hide') : t('page.system.openApi.show')}>
              <Button 
                size="small" 
                type="text" 
                icon={isRevealed ? <EyeInvisibleOutlined /> : <EyeOutlined />} 
                onClick={() => toggleReveal(record.id!)}
              />
            </Tooltip>
            <Tooltip title={t('page.system.openApi.copy')}>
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
    { title: t('page.system.openApi.name'), dataIndex: 'name', key: 'name', width: 150, ellipsis: true },
    { title: t('page.system.openApi.rateLimit'), dataIndex: 'rateLimit', key: 'rateLimit', width: 120, 
      render: (v: number) => <Tag color="blue">{v || 100} {t('page.system.openApi.perMinute')}</Tag>
    },
    {
      title: t('page.system.openApi.status'),
      dataIndex: 'isEnabled',
      key: 'isEnabled',
      width: 100,
      render: (isEnabled: boolean, record) => (
        <Switch
          checked={isEnabled}
          onChange={(checked) => handleToggle(record.id!, checked)}
          checkedChildren={t('page.system.openApi.enable')}
          unCheckedChildren={t('page.system.openApi.disable')}
        />
      ),
    },
    { title: t('page.system.openApi.createdAt'), dataIndex: 'createdAt', key: 'createdAt', width: 180 },
    {
      title: t('common.operation'),
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Popconfirm
          title={t('page.system.openApi.confirmDelete')}
          onConfirm={() => handleDelete(record.id!)}
          okText={t('common.confirm')}
          cancelText={t('common.cancel')}
        >
          <Tooltip title={t('common.delete')}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Tooltip>
        </Popconfirm>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <Card 
        title={t('page.system.openApi.title')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
            {t('page.system.openApi.createKey')}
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
        title={t('page.system.openApi.createApiKey')}
        open={createModalOpen}
        onOk={handleCreate}
        onCancel={() => {
          setCreateModalOpen(false)
          setCreateName('')
        }}
        confirmLoading={createLoading}
        okText={t('page.system.openApi.create')}
        cancelText={t('common.cancel')}
      >
        <div style={{ padding: '16px 0' }}>
          <label style={{ display: 'block', marginBottom: 8 }}>{t('page.system.openApi.name')}</label>
          <Input
            placeholder={t('page.system.openApi.pleaseInputName')}
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            onPressEnter={handleCreate}
          />
          <p style={{ marginTop: 8, color: '#888', fontSize: 12 }}>
            {t('page.system.openApi.pleaseSave')}
          </p>
        </div>
      </Modal>

      {/* API Key 创建成功显示抽屉 */}
      <ConfirmSlideover
        title={t('page.system.openApi.createSuccessTitle')}
        open={!!keyCreatedInfo}
        onOpenChange={(open) => !open && setKeyCreatedInfo(null)}
        confirmText={t('common.close')}
        confirmLoading={false}
        onConfirm={() => setKeyCreatedInfo(null)}
        onCancel={() => setKeyCreatedInfo(null)}
        footer={
          <Button type="primary" block onClick={() => setKeyCreatedInfo(null)}>
            {t('common.close')}
          </Button>
        }
      >
        {keyCreatedInfo && (
          <div>
            <p style={{ marginBottom: 12 }}>
              <strong>{t('page.system.openApi.key')}:</strong>
            </p>
            <Typography.Paragraph
              copyable={{ text: keyCreatedInfo.apiKey }}
              style={{ marginBottom: 16, fontFamily: 'monospace' }}
            >
              {keyCreatedInfo.apiKey}
            </Typography.Paragraph>
            <p style={{ marginBottom: 12 }}>
              <strong>{t('page.system.openApi.secret')}:</strong>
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
