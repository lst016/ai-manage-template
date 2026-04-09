import { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Tag, Space, message, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { tenantConfigApi, TenantConfig } from '../../api/tenantConfig';

const CONFIG_TYPES = [
  { value: 'STRING', label: '文本' },
  { value: 'JSON', label: 'JSON' },
  { value: 'NUMBER', label: '数字' },
  { value: 'BOOLEAN', label: '布尔' },
  { value: 'URL', label: 'URL' },
  { value: 'COLOR', label: '颜色' },
];

const PRESET_CONFIGS = [
  { key: 'LOGO_URL', label: 'Logo URL', type: 'URL', desc: '租户Logo图片地址' },
  { key: 'PRIMARY_COLOR', label: '主题色', type: 'COLOR', desc: '品牌主色调' },
  { key: 'SECONDARY_COLOR', label: '辅助色', type: 'COLOR', desc: '品牌辅助色调' },
  { key: 'FEATURE_FLAGS', label: '功能开关', type: 'JSON', desc: 'JSON格式功能开关配置' },
  { key: 'STORAGE_BUCKET', label: '存储桶', type: 'STRING', desc: '文件存储桶名称' },
  { key: 'TIMEZONE', label: '时区', type: 'STRING', desc: '租户所在时区' },
  { key: 'LANGUAGE', label: '默认语言', type: 'STRING', desc: '默认界面语言' },
  { key: 'CUSTOM_BRANDING', label: '自定义品牌', type: 'JSON', desc: '自定义品牌配置' },
];

export default function TenantConfigPage() {
  const [configs, setConfigs] = useState<TenantConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConfig, setEditingConfig] = useState<TenantConfig | null>(null);
  const [form] = Form.useForm();
  const [tenantId] = useState(1); // 默认租户ID

  const loadConfigs = async () => {
    setLoading(true);
    try {
      const data = await tenantConfigApi.listFull(tenantId);
      setConfigs(Array.isArray(data) ? data : []);
    } catch {
      message.error('加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadConfigs(); }, []);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      await tenantConfigApi.set(tenantId, values.configKey, {
        value: values.configValue,
        type: values.configType,
        description: values.description,
      });
      message.success('保存成功');
      setModalVisible(false);
      loadConfigs();
    } catch {
      message.error('保存失败');
    }
  };

  const handleDelete = async (key: string) => {
    try {
      await tenantConfigApi.remove(tenantId, key);
      message.success('删除成功');
      loadConfigs();
    } catch {
      message.error('删除失败');
    }
  };

  const openAddModal = (preset?: typeof PRESET_CONFIGS[0]) => {
    setEditingConfig(null);
    form.resetFields();
    if (preset) {
      form.setFieldsValue({ configKey: preset.key, configType: preset.type, description: preset.desc });
    }
    setModalVisible(true);
  };

  const columns = [
    { title: '配置键', dataIndex: 'configKey', key: 'configKey', width: 200 },
    { title: '配置值', dataIndex: 'configValue', key: 'configValue', ellipsis: true },
    { title: '类型', dataIndex: 'configType', key: 'configType', width: 100,
      render: (t: string) => <Tag color="blue">{t}</Tag> },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '操作', key: 'action', width: 120,
      render: (_: unknown, record: TenantConfig) => (
        <Space>
          <Button size="small" type="link" onClick={() => { setEditingConfig(record); form.setFieldsValue(record); setModalVisible(true); }}>编辑</Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.configKey)}>
            <Button size="small" danger type="link" icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      )
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="租户配置管理" extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadConfigs}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openAddModal()}>添加配置</Button>
        </Space>
      }>
        <div style={{ marginBottom: 16 }}>
          {PRESET_CONFIGS.map(preset => (
            <Tag key={preset.key} style={{ cursor: 'pointer', marginBottom: 4 }} onClick={() => openAddModal(preset)}>
              + {preset.label}
            </Tag>
          ))}
        </div>
        <Table columns={columns} dataSource={configs} rowKey="id" loading={loading} pagination={{ pageSize: 10 }} />
      </Card>

      <Modal title={editingConfig ? '编辑配置' : '添加配置'} open={modalVisible} onOk={handleSave} onCancel={() => setModalVisible(false)} width={600}>
        <Form form={form} layout="vertical">
          <Form.Item name="configKey" label="配置键" rules={[{ required: true }]}>
            <Input placeholder="如 LOGO_URL" disabled={!!editingConfig} />
          </Form.Item>
          <Form.Item name="configValue" label="配置值" rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="配置值" />
          </Form.Item>
          <Form.Item name="configType" label="类型" rules={[{ required: true }]}>
            <Select options={CONFIG_TYPES} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input placeholder="配置项描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
