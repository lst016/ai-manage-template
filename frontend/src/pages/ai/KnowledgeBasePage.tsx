import { useEffect, useState } from 'react'
import {
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Form,
  Input,
  List,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Tag,
  Upload,
  Typography,
  Alert
} from 'antd'
import {
  DatabaseOutlined,
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
  PlusOutlined,
  SearchOutlined,
  UploadOutlined
} from '@ant-design/icons'
import {
  KnowledgeBase,
  KnowledgeDocument,
  KnowledgeSearchResult,
  ragKnowledgeApi
} from '../../api/ragKnowledge'

const { Title, Text } = Typography
const { TextArea } = Input

const EMBEDDING_MODELS = [
  { value: 'bge-m3', label: 'bge-m3' },
  { value: 'text-embedding-3-small', label: 'text-embedding-3-small' },
  { value: 'm3e-base', label: 'm3e-base' }
]

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'default',
  PROCESSING: 'processing',
  COMPLETED: 'success',
  FAILED: 'error'
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: '等待中',
  PROCESSING: '处理中',
  COMPLETED: '已完成',
  FAILED: '失败'
}

function formatDateTime(value?: string) {
  if (!value) return '-'
  return value.replace('T', ' ').slice(0, 19)
}

export default function KnowledgeBasePage() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([])
  const [selectedKb, setSelectedKb] = useState<KnowledgeBase | null>(null)
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([])
  const [loadingKb, setLoadingKb] = useState(false)
  const [loadingDocs, setLoadingDocs] = useState(false)

  // Drawer
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingKb, setEditingKb] = useState<KnowledgeBase | null>(null)
  const [form] = Form.useForm()

  // Search Modal
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<KnowledgeSearchResult[]>([])
  const [searching, setSearching] = useState(false)

  // Load knowledge bases
  const loadKnowledgeBases = async () => {
    setLoadingKb(true)
    try {
      const result = await ragKnowledgeApi.listKb()
      setKnowledgeBases(result)
    } catch (error) {
      console.error('加载知识库失败', error)
      message.error('加载知识库列表失败')
    } finally {
      setLoadingKb(false)
    }
  }

  useEffect(() => {
    void loadKnowledgeBases()
  }, [])

  // Load documents when KB selected
  const loadDocuments = async (kbId: number) => {
    setLoadingDocs(true)
    try {
      const result = await ragKnowledgeApi.listDocs(kbId)
      setDocuments(result)
    } catch (error) {
      console.error('加载文档失败', error)
      message.error('加载文档列表失败')
    } finally {
      setLoadingDocs(false)
    }
  }

  const handleSelectKb = (kb: KnowledgeBase) => {
    setSelectedKb(kb)
    if (kb.id) {
      void loadDocuments(kb.id)
    }
  }

  // KB CRUD
  const openCreateDrawer = () => {
    setEditingKb(null)
    form.resetFields()
    setDrawerOpen(true)
  }

  const openEditDrawer = (kb: KnowledgeBase) => {
    setEditingKb(kb)
    form.setFieldsValue({
      name: kb.name,
      description: kb.description,
      embeddingModel: kb.embeddingModel,
      isActive: kb.isActive
    })
    setDrawerOpen(true)
  }

  const handleSaveKb = async () => {
    try {
      const values = await form.validateFields()
      if (editingKb?.id) {
        await ragKnowledgeApi.updateKb(editingKb.id, values)
        message.success('知识库更新成功')
      } else {
        await ragKnowledgeApi.createKb(values)
        message.success('知识库创建成功')
      }
      setDrawerOpen(false)
      await loadKnowledgeBases()
      if (editingKb?.id && selectedKb?.id === editingKb.id) {
        const updated = await ragKnowledgeApi.getKb(editingKb.id)
        setSelectedKb(updated)
      }
    } catch (error) {
      console.error('保存知识库失败', error)
      message.error('保存失败，请检查输入')
    }
  }

  const handleDeleteKb = async (id: number) => {
    try {
      await ragKnowledgeApi.deleteKb(id)
      message.success('知识库删除成功')
      if (selectedKb?.id === id) {
        setSelectedKb(null)
        setDocuments([])
      }
      await loadKnowledgeBases()
    } catch (error) {
      console.error('删除知识库失败', error)
      message.error('删除失败')
    }
  }

  // Document delete
  const handleDeleteDoc = async (id: number) => {
    try {
      await ragKnowledgeApi.deleteDoc(id)
      message.success('文档删除成功')
      if (selectedKb?.id) {
        await loadDocuments(selectedKb.id)
      }
    } catch (error) {
      console.error('删除文档失败', error)
      message.error('删除失败')
    }
  }

  // Search
  const handleSearch = async () => {
    if (!searchQuery.trim() || !selectedKb?.id) return
    setSearching(true)
    try {
      const results = await ragKnowledgeApi.search(selectedKb.id, searchQuery.trim(), 5)
      setSearchResults(results)
    } catch (error) {
      console.error('搜索失败', error)
      message.error('搜索失败，请稍后重试')
    } finally {
      setSearching(false)
    }
  }

  // Simulate upload (just show message, not calling real API)
  const handleUpload = (file: File) => {
    if (!selectedKb?.id) {
      message.warning('请先选择一个知识库')
      return false
    }
    message.info(`模拟上传: ${file.name}（实际未调用 API）`)
    // Simulate adding a pending document
    const mockDoc: KnowledgeDocument = {
      id: Date.now(),
      knowledgeBaseId: selectedKb.id,
      title: file.name,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    }
    setDocuments((prev) => [mockDoc, ...prev])
    return false // Prevent default upload behavior
  }

  return (
    <div style={{ padding: 24 }}>
      <Alert
        type="info"
        showIcon
        message="RAG 知识库管理：创建和管理知识库，上传文档，测试向量搜索效果。"
        style={{ marginBottom: 16 }}
      />

      <Row gutter={[16, 16]}>
        {/* Left: Knowledge Base List */}
        <Col xs={24} md={8} lg={6}>
          <Card
            title={
              <Space>
                <DatabaseOutlined />
                <span>知识库</span>
              </Space>
            }
            extra={
              <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openCreateDrawer}>
                新建
              </Button>
            }
            loading={loadingKb}
            bodyStyle={{ padding: 0, maxHeight: 'calc(100vh - 220px)', overflowY: 'auto' }}
          >
            {knowledgeBases.length === 0 ? (
              <Empty description="暂无知识库" style={{ padding: 24 }} />
            ) : (
              <List
                dataSource={knowledgeBases}
                renderItem={(kb) => (
                  <List.Item
                    key={kb.id}
                    onClick={() => handleSelectKb(kb)}
                    style={{
                      cursor: 'pointer',
                      padding: '12px 16px',
                      background: selectedKb?.id === kb.id ? '#f0f5ff' : undefined,
                      borderLeft: selectedKb?.id === kb.id ? '3px solid #1677ff' : '3px solid transparent'
                    }}
                    actions={[
                      <Button
                        key="edit"
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={(e) => {
                          e.stopPropagation()
                          openEditDrawer(kb)
                        }}
                      />,
                      <Popconfirm
                        key="delete"
                        title="确认删除"
                        description="删除后无法恢复，文档也将一并删除"
                        onConfirm={(e) => {
                          e?.stopPropagation()
                          if (kb.id) void handleDeleteKb(kb.id)
                        }}
                        onCancel={(e) => e?.stopPropagation()}
                      >
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Popconfirm>
                    ]}
                  >
                    <List.Item.Meta
                      title={<Text strong>{kb.name}</Text>}
                      description={
                        <Space direction="vertical" size={2}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {kb.description || '暂无描述'}
                          </Text>
                          <Space size={4}>
                            <Tag color={kb.isActive ? 'success' : 'default'} style={{ marginRight: 0 }}>
                              {kb.isActive ? '启用' : '禁用'}
                            </Tag>
                            <Text type="secondary" style={{ fontSize: 11 }}>
                              {kb.embeddingModel}
                            </Text>
                          </Space>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        {/* Right: Document Management */}
        <Col xs={24} md={16} lg={18}>
          {selectedKb ? (
            <Card
              title={
                <Space>
                  <FileTextOutlined />
                  <span>{selectedKb.name} - 文档管理</span>
                </Space>
              }
              extra={
                <Space>
                  <Button icon={<SearchOutlined />} onClick={() => setSearchModalOpen(true)}>
                    搜索测试
                  </Button>
                  <Upload beforeUpload={handleUpload} showUploadList={false}>
                    <Button icon={<UploadOutlined />}>上传文档</Button>
                  </Upload>
                </Space>
              }
              loading={loadingDocs}
            >
              {/* Statistics */}
              <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                <Col xs={8}>
                  <Card size="small" bodyStyle={{ padding: '12px 16px' }}>
                    <Statistic
                      title="文档数量"
                      value={documents.length}
                      prefix={<FileTextOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={8}>
                  <Card size="small" bodyStyle={{ padding: '12px 16px' }}>
                    <Statistic
                      title="总 Token 数"
                      value={selectedKb.totalTokens || 0}
                    />
                  </Card>
                </Col>
                <Col xs={8}>
                  <Card size="small" bodyStyle={{ padding: '12px 16px' }}>
                    <Statistic
                      title="向量维度"
                      value={selectedKb.vectorDimension || 0}
                    />
                  </Card>
                </Col>
              </Row>

              {/* KB Info */}
              <Card size="small" style={{ marginBottom: 16 }}>
                <Space direction="vertical" size={4} style={{ width: '100%' }}>
                  <Text type="secondary">
                    描述：{selectedKb.description || '暂无描述'}
                  </Text>
                  <Text type="secondary">
                    Embedding 模型：{selectedKb.embeddingModel || '-'}
                  </Text>
                  <Text type="secondary">
                    创建时间：{formatDateTime(selectedKb.createdAt)}
                  </Text>
                </Space>
              </Card>

              {/* Document List */}
              {documents.length === 0 ? (
                <Empty description="暂无文档，请上传文档" />
              ) : (
                <List
                  dataSource={documents}
                  renderItem={(doc) => (
                    <List.Item
                      key={doc.id}
                      actions={[
                        <Tag key="status" color={STATUS_COLORS[doc.status || 'PENDING']}>
                          {STATUS_LABELS[doc.status || 'PENDING']}
                        </Tag>,
                        <Text key="tokens" type="secondary" style={{ fontSize: 12 }}>
                          {doc.tokenCount || 0} tokens
                        </Text>,
                        <Text key="time" type="secondary" style={{ fontSize: 12 }}>
                          {formatDateTime(doc.createdAt)}
                        </Text>,
                        <Popconfirm
                          key="delete"
                          title="确认删除"
                          description="确定要删除此文档吗？"
                          onConfirm={() => doc.id && void handleDeleteDoc(doc.id)}
                        >
                          <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      ]}
                    >
                      <List.Item.Meta
                        title={doc.title || doc.content?.slice(0, 50) || '未命名文档'}
                        description={
                          doc.metadata ? (
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {doc.metadata}
                            </Text>
                          ) : null
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          ) : (
            <Card>
              <Empty description="请从左侧选择一个知识库" />
            </Card>
          )}
        </Col>
      </Row>

      {/* Create/Edit Drawer */}
      <Drawer
        title={editingKb ? '编辑知识库' : '新建知识库'}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={440}
        extra={
          <Space>
            <Button onClick={() => setDrawerOpen(false)}>取消</Button>
            <Button type="primary" onClick={handleSaveKb}>
              保存
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="知识库名称"
            rules={[{ required: true, message: '请输入知识库名称' }]}
          >
            <Input placeholder="请输入知识库名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} placeholder="请输入知识库描述" />
          </Form.Item>
          <Form.Item
            name="embeddingModel"
            label="Embedding 模型"
            rules={[{ required: true, message: '请选择 Embedding 模型' }]}
          >
            <Select placeholder="请选择" options={EMBEDDING_MODELS} />
          </Form.Item>
          <Form.Item name="isActive" label="启用知识库" valuePropName="checked" initialValue={true}>
            <Input type="checkbox" />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Search Modal */}
      <Modal
        title={
          <Space>
            <SearchOutlined />
            <span>搜索测试 - {selectedKb?.name}</span>
          </Space>
        }
        open={searchModalOpen}
        onCancel={() => {
          setSearchModalOpen(false)
          setSearchQuery('')
          setSearchResults([])
        }}
        footer={null}
        width={600}
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Space style={{ width: '100%' }}>
            <Input
              style={{ flex: 1 }}
              placeholder="输入搜索关键词..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onPressEnter={() => void handleSearch()}
            />
            <Button type="primary" icon={<SearchOutlined />} loading={searching} onClick={() => void handleSearch()}>
              搜索
            </Button>
          </Space>
          {searchResults.length > 0 ? (
            <List
              bordered
              dataSource={searchResults}
              renderItem={(result) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <Text strong>{result.title}</Text>
                        <Tag color="blue">score: {result.score.toFixed(4)}</Tag>
                      </Space>
                    }
                    description={
                      <Text type="secondary" ellipsis={{ rows: 2 }}>
                        {result.content}
                      </Text>
                    }
                  />
                </List.Item>
              )}
            />
          ) : searchQuery && !searching ? (
            <Empty description="暂无搜索结果" />
          ) : (
            <Text type="secondary" style={{ textAlign: 'center', display: 'block' }}>
              输入关键词后点击搜索，查看向量检索结果
            </Text>
          )}
        </Space>
      </Modal>
    </div>
  )
}
