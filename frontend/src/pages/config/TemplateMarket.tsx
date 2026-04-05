import React, { useState, useEffect } from 'react'
import { Card, Button, Space, Modal, Form, Input, Select, message, Tag, Popconfirm, Empty, Row, Col, Tabs, Modal as AntModal } from 'antd'
import { AppstoreOutlined, PlusOutlined, DeleteOutlined, EyeOutlined, DownloadOutlined, UploadOutlined, SearchOutlined } from '@ant-design/icons'
import { usePluginStore } from '@/store/pluginStore'
import type { PageTemplate } from '@/types/plugin'

const { Option } = Select

const CATEGORIES = [
  { key: 'ALL', label: '全部' },
  { key: 'ECOMMERCE', label: '电商' },
  { key: 'CRM', label: 'CRM' },
  { key: 'OMS', label: 'OMS' },
  { key: 'CUSTOM', label: '自定义' },
]

const TemplateMarket: React.FC = () => {
  const { templates, loading, fetchTemplates, deleteTemplate, importTemplate, exportTemplate } = usePluginStore()
  const [activeCategory, setActiveCategory] = useState('ALL')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewTemplate, setPreviewTemplate] = useState<PageTemplate | null>(null)
  const [importModalVisible, setImportModalVisible] = useState(false)
  const [importJson, setImportJson] = useState('')
  const [form] = Form.useForm()

  useEffect(() => {
    fetchTemplates()
  }, [])

  const filteredTemplates = templates.filter((t) => {
    const matchCategory = activeCategory === 'ALL' || t.category === activeCategory
    const matchKeyword = !searchKeyword || t.name.includes(searchKeyword) || t.description?.includes(searchKeyword) || t.tags?.includes(searchKeyword)
    return matchCategory && matchKeyword
  })

  const handlePreview = (template: PageTemplate) => {
    setPreviewTemplate(template)
    setPreviewVisible(true)
  }

  const handleExport = async (template: PageTemplate) => {
    try {
      const jsonStr = await exportTemplate(template.id!)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${template.code || template.name}.json`
      a.click()
      URL.revokeObjectURL(url)
      message.success('导出成功')
    } catch (err: any) {
      message.error(err.message || '导出失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteTemplate(id)
      message.success('删除成功')
    } catch (err: any) {
      message.error(err.message || '删除失败')
    }
  }

  const handleImport = async () => {
    try {
      const values = await form.validateFields()
      await importTemplate(values.jsonConfig || importJson)
      message.success('导入成功')
      setImportModalVisible(false)
      setImportJson('')
      form.resetFields()
      fetchTemplates()
    } catch (err: any) {
      message.error(err.message || '导入失败，请检查 JSON 格式')
    }
  }

  const openImportModal = () => {
    setImportModalVisible(true)
  }

  const getCategoryLabel = (cat: string) => {
    return CATEGORIES.find((c) => c.key === cat)?.label || cat
  }

  const getCategoryColor = (cat: string) => {
    const map: Record<string, string> = {
      ECOMMERCE: 'blue',
      CRM: 'green',
      OMS: 'purple',
      CUSTOM: 'orange',
    }
    return map[cat] || 'default'
  }

  const formatJson = (str: string) => {
    try {
      return JSON.stringify(JSON.parse(str), null, 2)
    } catch {
      return str
    }
  }

  return (
    <div style={{ padding: 24, background: '#fff' }}>
      <Card
        title={
          <Space>
            <AppstoreOutlined />
            模板市场
          </Space>
        }
        extra={
          <Space>
            <Input
              placeholder="搜索模板..."
              prefix={<SearchOutlined />}
              style={{ width: 200 }}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
            />
            <Button icon={<UploadOutlined />} onClick={openImportModal}>
              导入模板
            </Button>
          </Space>
        }
      >
        <Tabs
          activeKey={activeCategory}
          onChange={(key) => setActiveCategory(key)}
          items={CATEGORIES.map((cat) => ({
            key: cat.key,
            label: cat.label,
          }))}
          style={{ marginBottom: 16 }}
        />

        {filteredTemplates.length === 0 ? (
          <Empty description="暂无模板" style={{ padding: 40 }} />
        ) : (
          <Row gutter={[16, 16]}>
            {filteredTemplates.map((template) => (
              <Col xs={24} sm={12} lg={8} xl={6} key={template.id}>
                <Card
                  size="small"
                  hoverable
                  cover={
                    template.thumbnail ? (
                      <img
                        alt={template.name}
                        src={template.thumbnail}
                        style={{ height: 140, objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          height: 140,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f0f5ff',
                          color: '#adc6ff',
                          fontSize: 40,
                        }}
                      >
                        <AppstoreOutlined />
                      </div>
                    )
                  }
                  actions={[
                    <EyeOutlined key="preview" onClick={() => handlePreview(template)} title="预览" />,
                    <DownloadOutlined key="export" onClick={() => handleExport(template)} title="导出" />,
                    !template.builtin && (
                      <Popconfirm
                        key="delete"
                        title="确认删除此模板？"
                        onConfirm={() => handleDelete(template.id!)}
                        okText="确认"
                        cancelText="取消"
                      >
                        <DeleteOutlined />
                      </Popconfirm>
                    ),
                  ].filter(Boolean)}
                >
                  <Card.Meta
                    title={
                      <Space>
                        {template.name}
                        {template.builtin && <Tag color="gold" style={{ fontSize: 10 }}>内置</Tag>}
                      </Space>
                    }
                    description={
                      <div style={{ marginTop: 4 }}>
                        <Tag color={getCategoryColor(template.category)} style={{ marginBottom: 4 }}>
                          {getCategoryLabel(template.category)}
                        </Tag>
                        <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>
                          {template.description || '暂无描述'}
                        </div>
                        {template.tags && (
                          <div>
                            {template.tags.split(',').map((tag, i) => (
                              <Tag key={i} style={{ fontSize: 11 }}>{tag.trim()}</Tag>
                            ))}
                          </div>
                        )}
                        <div style={{ fontSize: 11, color: '#999', marginTop: 4 }}>
                          {template.code}
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Card>

      {/* 预览 Modal */}
      <Modal
        title={`模板预览 - ${previewTemplate?.name}`}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewVisible(false)}>
            关闭
          </Button>,
          <Button
            key="export"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => previewTemplate && handleExport(previewTemplate)}
          >
            导出
          </Button>,
        ]}
        width={800}
      >
        {previewTemplate && (
          <div>
            <Space style={{ marginBottom: 16 }}>
              <Tag color={getCategoryColor(previewTemplate.category)}>
                {getCategoryLabel(previewTemplate.category)}
              </Tag>
              {previewTemplate.tags?.split(',').map((tag, i) => (
                <Tag key={i}>{tag.trim()}</Tag>
              ))}
              <span style={{ color: '#666', fontSize: 12 }}>
                代码: {previewTemplate.code}
              </span>
            </Space>
            <div style={{ marginBottom: 12, color: '#333' }}>
              {previewTemplate.description}
            </div>

            <Tabs
              items={[
                {
                  key: 'config',
                  label: '配置快照',
                  children: (
                    <pre
                      style={{
                        background: '#f5f5f5',
                        padding: 12,
                        borderRadius: 4,
                        maxHeight: 400,
                        overflow: 'auto',
                        fontSize: 12,
                      }}
                    >
                      {formatJson(previewTemplate.configSnapshot || '{}')}
                    </pre>
                  ),
                },
                {
                  key: 'datasource',
                  label: '数据源快照',
                  children: (
                    <pre
                      style={{
                        background: '#f5f5f5',
                        padding: 12,
                        borderRadius: 4,
                        maxHeight: 400,
                        overflow: 'auto',
                        fontSize: 12,
                      }}
                    >
                      {formatJson(previewTemplate.datasourceSnapshot || '{}')}
                    </pre>
                  ),
                },
              ]}
            />
          </div>
        )}
      </Modal>

      {/* 导入 Modal */}
      <Modal
        title="导入模板"
        open={importModalVisible}
        onOk={handleImport}
        onCancel={() => {
          setImportModalVisible(false)
          setImportJson('')
          form.resetFields()
        }}
        okText="导入"
        cancelText="取消"
        width={700}
      >
        <p style={{ color: '#666', marginBottom: 12 }}>
          粘贴模板的 JSON 配置文件进行导入。导入后将自动添加到模板市场。
        </p>
        <Form form={form} layout="vertical">
          <Form.Item
            name="jsonConfig"
            label="JSON 配置"
            rules={[{ required: true, message: '请输入 JSON 配置' }]}
          >
            <Input.TextArea
              rows={12}
              placeholder={`{
  "name": "模板名称",
  "code": "template-code",
  "category": "ECOMMERCE",
  "description": "模板描述",
  "thumbnail": "",
  "tags": "电商,商品",
  "configSnapshot": "{}",
  "datasourceSnapshot": "{}"
}`}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              style={{ fontFamily: 'monospace', fontSize: 12 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default TemplateMarket
