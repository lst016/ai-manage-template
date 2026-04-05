import React, { useState, useEffect } from 'react'
import { Card, Button, Space, Modal, Form, Input, Select, message, Tag, Switch, Popconfirm, Empty, Row, Col, Badge } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, ApiOutlined, FilterOutlined } from '@ant-design/icons'
import { usePluginStore } from '@/store/pluginStore'
import type { PluginRegistry, PluginType } from '@/types/plugin'

const { Option } = Select

const PLUGIN_TYPE_OPTIONS: { label: string; value: PluginType }[] = [
  { label: '富文本编辑器', value: 'RICH_TEXT' },
  { label: '图片上传器', value: 'IMAGE_UPLOADER' },
  { label: '自定义插件', value: 'CUSTOM' },
]

const PluginManagement: React.FC = () => {
  const { plugins, loading, fetchPlugins, registerPlugin, updatePlugin, deletePlugin, togglePlugin } = usePluginStore()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPlugin, setEditingPlugin] = useState<PluginRegistry | null>(null)
  const [typeFilter, setTypeFilter] = useState<PluginType | 'ALL'>('ALL')
  const [form] = Form.useForm()

  useEffect(() => {
    fetchPlugins()
  }, [])

  const filteredPlugins = typeFilter === 'ALL'
    ? plugins
    : plugins.filter((p) => p.pluginType === typeFilter)

  const handleAdd = () => {
    setEditingPlugin(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (plugin: PluginRegistry) => {
    setEditingPlugin(plugin)
    form.setFieldsValue(plugin)
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingPlugin?.id) {
        await updatePlugin(editingPlugin.id, { ...editingPlugin, ...values })
        message.success('更新成功')
      } else {
        await registerPlugin(values as PluginRegistry)
        message.success('注册成功')
      }
      setModalVisible(false)
      fetchPlugins()
    } catch (err: any) {
      message.error(err.message || '操作失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deletePlugin(id)
      message.success('删除成功')
    } catch (err: any) {
      message.error(err.message || '删除失败')
    }
  }

  const handleToggle = async (id: number, enabled: boolean) => {
    try {
      await togglePlugin(id, enabled)
      message.success(enabled ? '已启用' : '已禁用')
    } catch (err: any) {
      message.error(err.message || '操作失败')
    }
  }

  const typeTagColor: Record<PluginType, string> = {
    RICH_TEXT: 'blue',
    IMAGE_UPLOADER: 'green',
    CUSTOM: 'orange',
  }

  return (
    <div style={{ padding: 24, background: '#fff' }}>
      <Card
        title={
          <Space>
            <ApiOutlined />
            插件管理
          </Space>
        }
        extra={
          <Space>
            <Select
              value={typeFilter}
              onChange={setTypeFilter}
              style={{ width: 140 }}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="ALL">全部类型</Option>
              {PLUGIN_TYPE_OPTIONS.map((o) => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              注册插件
            </Button>
          </Space>
        }
      >
        {filteredPlugins.length === 0 ? (
          <Empty description="暂无插件" style={{ padding: 40 }} />
        ) : (
          <Row gutter={[16, 16]}>
            {filteredPlugins.map((plugin) => (
              <Col xs={24} sm={12} lg={8} xl={6} key={plugin.id}>
                <Card
                  size="small"
                  hoverable
                  style={{ border: plugin.enabled ? '1px solid #d9d9d9' : '1px dashed #d9d9d9', opacity: plugin.enabled ? 1 : 0.7 }}
                  actions={[
                    <Switch
                      key="toggle"
                      size="small"
                      checked={plugin.enabled}
                      onChange={(checked) => handleToggle(plugin.id!, checked)}
                      disabled={plugin.builtin}
                    />,
                    !plugin.builtin && (
                      <EditOutlined key="edit" onClick={() => handleEdit(plugin)} />
                    ),
                    !plugin.builtin && (
                      <Popconfirm
                        key="delete"
                        title="确认删除此插件？"
                        onConfirm={() => handleDelete(plugin.id!)}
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
                        {plugin.name}
                        {plugin.builtin && <Badge count="内置" style={{ fontSize: 10 }} />}
                      </Space>
                    }
                    description={
                      <div style={{ marginTop: 8 }}>
                        <Tag color={typeTagColor[plugin.pluginType]}>
                          {PLUGIN_TYPE_OPTIONS.find((o) => o.value === plugin.pluginType)?.label || plugin.pluginType}
                        </Tag>
                        <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                          {plugin.description || '暂无描述'}
                        </div>
                        <div style={{ marginTop: 4, fontSize: 11, color: '#999' }}>
                          v{plugin.version} · {plugin.code}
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

      <Modal
        title={editingPlugin ? '编辑插件' : '注册插件'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="提交"
        cancelText="取消"
        width={520}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="插件名称"
            rules={[{ required: true, message: '请输入插件名称' }]}
          >
            <Input placeholder="请输入插件名称" />
          </Form.Item>
          <Form.Item
            name="code"
            label="插件代码"
            rules={[{ required: true, message: '请输入插件代码' }]}
          >
            <Input placeholder="如 my-rich-text" disabled={!!editingPlugin} />
          </Form.Item>
          <Form.Item
            name="version"
            label="版本号"
            rules={[{ required: true, message: '请输入版本号' }]}
            initialValue="1.0.0"
          >
            <Input placeholder="如 1.0.0" />
          </Form.Item>
          <Form.Item
            name="pluginType"
            label="插件类型"
            rules={[{ required: true, message: '请选择插件类型' }]}
          >
            <Select placeholder="请选择插件类型">
              {PLUGIN_TYPE_OPTIONS.map((o) => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea rows={2} placeholder="插件功能描述" />
          </Form.Item>
          <Form.Item
            name="configSchema"
            label="配置 Schema"
            rules={[{ required: true, message: '请输入配置 Schema（JSON 格式）' }]}
            initialValue="{}"
          >
            <Input.TextArea rows={4} placeholder='{"key": "value"}' />
          </Form.Item>
          <Form.Item
            name="enabled"
            label="启用状态"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default PluginManagement
