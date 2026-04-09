import { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Switch, Tag, Space, message, Popconfirm, Alert } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { ssoAuthApi, SsoProvider } from '../../api/ssoAuth';

const PROVIDER_TYPES = [
  { value: 'GOOGLE', label: 'Google OAuth2' },
  { value: 'GITHUB', label: 'GitHub OAuth2' },
  { value: 'DINGTALK', label: '钉钉' },
  { value: 'WECHAT', label: '企业微信' },
  { value: 'SAML2', label: 'SAML2' },
];

export default function SsoSettingsPage() {
  const [providers, setProviders] = useState<SsoProvider[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<SsoProvider | null>(null);
  const [form] = Form.useForm();

  const loadProviders = async () => {
    setLoading(true);
    try {
      const data = await ssoAuthApi.listAll();
      setProviders(Array.isArray(data) ? data : []);
    } catch {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProviders(); }, []);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editing?.id) {
        await ssoAuthApi.update(editing.id, values);
        message.success('更新成功');
      } else {
        await ssoAuthApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadProviders();
    } catch {
      message.error('保存失败');
    }
  };

  const handleToggle = async (provider: SsoProvider) => {
    try {
      await ssoAuthApi.update(provider.id!, { enabled: !provider.enabled });
      message.success('更新成功');
      loadProviders();
    } catch {
      message.error('更新失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await ssoAuthApi.remove(id);
      message.success('删除成功');
      loadProviders();
    } catch {
      message.error('删除失败');
    }
  };

  const openModal = (p?: SsoProvider) => {
    setEditing(p || null);
    form.resetFields();
    if (p) {
      form.setFieldsValue(p);
    } else {
      form.setFieldsValue({ enabled: true, sortOrder: 10, scope: 'openid profile email' });
    }
    setModalVisible(true);
  };

  const columns = [
    { title: '类型', dataIndex: 'providerType', key: 'providerType', width: 120,
      render: (t: string) => <Tag color="green">{t}</Tag> },
    { title: '显示名称', dataIndex: 'displayName', key: 'displayName' },
    { title: 'Client ID', dataIndex: 'clientId', key: 'clientId', ellipsis: true },
    { title: '状态', dataIndex: 'enabled', key: 'enabled', width: 80,
      render: (e: boolean, r: SsoProvider) => (
        <Switch checked={e} onChange={() => handleToggle(r)} />
      ) },
    { title: '排序', dataIndex: 'sortOrder', key: 'sortOrder', width: 60 },
    { title: '操作', key: 'action', width: 180,
      render: (_: unknown, r: SsoProvider) => (
        <Space>
          <Button size="small" type="link" onClick={() => openModal(r)}>编辑</Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(r.id!)}>
            <Button size="small" danger type="link">删除</Button>
          </Popconfirm>
        </Space>
      )
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="SSO 单点登录设置" extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>添加提供商</Button>
      }>
        <Alert message="配置 OAuth2/SAML2 提供商后，用户可使用第三方账号登录系统。" type="info" showIcon style={{ marginBottom: 16 }} />
        <Table columns={columns} dataSource={providers} rowKey="id" loading={loading} pagination={false} />
      </Card>

      <Modal title={editing ? '编辑提供商' : '添加 SSO 提供商'} open={modalVisible} onOk={handleSave} onCancel={() => setModalVisible(false)} width={640}>
        <Form form={form} layout="vertical">
          <Space style={{ width: '100%' }} direction="vertical" size="middle">
            <Form.Item name="providerType" label="提供商类型" rules={[{ required: true }]}>
              <Select options={PROVIDER_TYPES} disabled={!!editing} />
            </Form.Item>
            <Form.Item name="displayName" label="显示名称" rules={[{ required: true }]}>
              <Input placeholder="如：企业微信" />
            </Form.Item>
            <Form.Item name="clientId" label="Client ID">
              <Input placeholder="OAuth2 Client ID" />
            </Form.Item>
            <Form.Item name="clientSecret" label="Client Secret">
              <Input.Password placeholder="OAuth2 Client Secret" />
            </Form.Item>
            <Form.Item name="authorizationUrl" label="Authorization URL">
              <Input placeholder="https://.../authorize" />
            </Form.Item>
            <Form.Item name="tokenUrl" label="Token URL">
              <Input placeholder="https://.../token" />
            </Form.Item>
            <Form.Item name="userinfoUrl" label="UserInfo URL">
              <Input placeholder="https://.../userinfo" />
            </Form.Item>
            <Form.Item name="scope" label="Scope">
              <Input placeholder="openid profile email" />
            </Form.Item>
            <Form.Item name="sortOrder" label="排序">
              <Input type="number" placeholder="10" />
            </Form.Item>
            <Form.Item name="enabled" label="启用" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
