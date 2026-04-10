import React, { useState, useRef } from 'react';
import { Button, Space, message, Modal, Form, Input, Select, Tag, Popconfirm } from 'antd';
import { PlusOutlined, ReloadOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { ProTable } from '@ant-design/pro-components';
import type { ActionType } from '@ant-design/pro-components';
import { apiLifecycleApi, ApiVersionDTO, ApiTier, VersionStatus } from '../../api/apiLifecycle';

const { Option } = Select;

const tierOptions = [
  { value: 'stable', label: 'Stable', color: 'green' },
  { value: 'beta', label: 'Beta', color: 'blue' },
  { value: 'deprecated', label: 'Deprecated', color: 'orange' },
  { value: 'legacy', label: 'Legacy', color: 'red' },
];

const statusOptions = [
  { value: 'active', label: '活跃', color: 'green' },
  { value: 'deprecated', label: '已废弃', color: 'orange' },
  { value: 'retired', label: '已停用', color: 'red' },
];

function ApiLifecyclePage() {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [deprecateModalVisible, setDeprecateModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ApiVersionDTO | null>(null);
  const [deprecateRecord, setDeprecateRecord] = useState<ApiVersionDTO | null>(null);
  const [createForm] = Form.useForm();
  const [deprecateForm] = Form.useForm();

  // 创建/更新版本
  const handleSubmit = async (values: any) => {
    try {
      let res;
      if (editingRecord?.id) {
        res = await apiLifecycleApi.updateVersion(editingRecord.id, values);
        message.success('更新成功');
      } else {
        res = await apiLifecycleApi.createVersion(values);
        message.success('创建成功');
      }
      if (res.code === 0) {
        setCreateModalVisible(false);
        createForm.resetFields();
        setEditingRecord(null);
        actionRef.current?.reload();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (e) {
      message.error('操作失败');
    }
  };

  // 废弃版本
  const handleDeprecate = async () => {
    try {
      const values = await deprecateForm.validateFields();
      const res = await apiLifecycleApi.deprecate({
        apiKey: deprecateRecord?.apiKey || '',
        version: deprecateRecord?.version || '',
        deprecateAt: values.deprecateAt,
        retireAt: values.retireAt,
        reason: values.reason,
      });
      if (res.code === 0) {
        message.success('版本已标记为废弃');
        setDeprecateModalVisible(false);
        deprecateForm.resetFields();
        setDeprecateRecord(null);
        actionRef.current?.reload();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (e) {
      message.error('操作失败');
    }
  };

  // 删除版本
  const handleDelete = async (id: number) => {
    try {
      const res = await apiLifecycleApi.deleteVersion(id);
      if (res.code === 0) {
        message.success('删除成功');
        actionRef.current?.reload();
      } else {
        message.error(res.message || '删除失败');
      }
    } catch (e) {
      message.error('删除失败');
    }
  };

  // 打开编辑弹窗
  const handleEdit = (record: ApiVersionDTO) => {
    setEditingRecord(record);
    createForm.setFieldsValue(record);
    setCreateModalVisible(true);
  };

  // 打开废弃弹窗
  const handleOpenDeprecate = (record: ApiVersionDTO) => {
    setDeprecateRecord(record);
    deprecateForm.setFieldsValue({
      apiKey: record.apiKey,
      version: record.version,
    });
    setDeprecateModalVisible(true);
  };

  const getTierBadge = (tier: ApiTier) => {
    const config = tierOptions.find((t) => t.value === tier) || { color: 'default', label: tier };
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  const getStatusBadge = (status: VersionStatus) => {
    const config = statusOptions.find((s) => s.value === status) || { color: 'default', label: status };
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  const columns = [
    { title: 'API Key', dataIndex: 'apiKey', width: 150, ellipsis: true },
    { title: 'API 名称', dataIndex: 'apiName', width: 150 },
    { title: '版本', dataIndex: 'version', width: 100 },
    {
      title: '层级',
      dataIndex: 'tier',
      width: 100,
      render: (tier: ApiTier) => getTierBadge(tier),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: VersionStatus) => getStatusBadge(status),
    },
    { title: '变更日志', dataIndex: 'changelog', ellipsis: true, hideInSearch: true },
    { title: '创建人', dataIndex: 'createdBy', width: 100, hideInSearch: true },
    { title: '创建时间', dataIndex: 'createdAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '操作',
      width: 200,
      hideInSearch: true,
      render: (_: any, record: ApiVersionDTO) => (
        <Space size="small">
          {record.status === 'active' && (
            <Button type="link" size="small" onClick={() => handleOpenDeprecate(record)}>
              废弃
            </Button>
          )}
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除此版本？" onConfirm={() => record.id && handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <ProTable<ApiVersionDTO>
        headerTitle="API 版本管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingRecord(null);
              createForm.resetFields();
              setCreateModalVisible(true);
            }}
          >
            创建版本
          </Button>,
          <Button key="reload" icon={<ReloadOutlined />} onClick={() => actionRef.current?.reload()}>
            刷新
          </Button>,
        ]}
        request={async (params) => {
          const res = await apiLifecycleApi.listVersions({
            page: params.current || 1,
            size: params.pageSize || 10,
            keyword: params.keyword,
            tier: params.tier,
            status: params.status,
          });
          return {
            data: res.data?.list || [],
            success: res.code === 0,
            total: res.data?.total || 0,
          };
        }}
        columns={columns}
        pagination={{ defaultPageSize: 10 }}
      />

      {/* 创建/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑 API 版本' : '创建 API 版本'}
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          setEditingRecord(null);
          createForm.resetFields();
        }}
        onOk={() => createForm.submit()}
        width={600}
      >
        <Form form={createForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="apiKey"
            label="API Key"
            rules={[{ required: true, message: '请输入 API Key' }]}
          >
            <Input placeholder="请输入 API Key，如: /api/v1/users" />
          </Form.Item>
          <Form.Item
            name="apiName"
            label="API 名称"
            rules={[{ required: true, message: '请输入 API 名称' }]}
          >
            <Input placeholder="请输入 API 名称" />
          </Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item
              name="version"
              label="版本号"
              rules={[{ required: true, message: '请输入版本号' }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="如: v1.0.0" />
            </Form.Item>
            <Form.Item
              name="tier"
              label="层级"
              initialValue="stable"
              style={{ flex: 1 }}
            >
              <Select placeholder="选择层级">
                {tierOptions.map((opt) => (
                  <Option key={opt.value} value={opt.value}>
                    {opt.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Space>
          <Space style={{ width: '100%' }}>
            <Form.Item name="deprecateAt" label="废弃时间" style={{ flex: 1 }}>
              <Input placeholder="如: 2024-12-31" />
            </Form.Item>
            <Form.Item name="retireAt" label="停用时间" style={{ flex: 1 }}>
              <Input placeholder="如: 2025-06-30" />
            </Form.Item>
          </Space>
          <Form.Item name="changelog" label="变更日志">
            <Input.TextArea placeholder="请输入变更日志" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 废弃弹窗 */}
      <Modal
        title="废弃 API 版本"
        open={deprecateModalVisible}
        onCancel={() => {
          setDeprecateModalVisible(false);
          deprecateForm.resetFields();
          setDeprecateRecord(null);
        }}
        onOk={handleDeprecate}
        width={500}
      >
        <Form form={deprecateForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="apiKey" label="API Key">
            <Input disabled />
          </Form.Item>
          <Form.Item name="version" label="版本号">
            <Input disabled />
          </Form.Item>
          <Form.Item name="deprecateAt" label="废弃时间">
            <Input placeholder="如: 2024-12-31" />
          </Form.Item>
          <Form.Item name="retireAt" label="停用时间">
            <Input placeholder="如: 2025-06-30" />
          </Form.Item>
          <Form.Item name="reason" label="废弃原因">
            <Input.TextArea placeholder="请输入废弃原因" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ApiLifecyclePage;
