import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, ExperimentOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { webhookApi, Webhook } from '@/api/webhook';

const EVENT_TYPES = [
  { value: 'record.created', label: '记录创建' },
  { value: 'record.updated', label: '记录更新' },
  { value: 'record.deleted', label: '记录删除' },
  { value: 'schedule.triggered', label: '定时触发' },
];

const WebhookPage: React.FC = () => {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Webhook | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    setLoading(true);
    try {
      const res = await webhookApi.list();
      setWebhooks(res.data);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Webhook) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editing?.id) {
        await webhookApi.update(editing.id, values);
        message.success('更新成功');
      } else {
        await webhookApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadWebhooks();
    } catch (e) {
      message.error('操作失败');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await webhookApi.toggle(id);
      loadWebhooks();
    } catch (e) {
      message.error('切换失败');
    }
  };

  const handleTest = async (id: number) => {
    try {
      const res = await webhookApi.test(id);
      if (res.data.success) {
        message.success('测试消息已发送');
      } else {
        message.error('测试失败: ' + res.data.error);
      }
    } catch (e) {
      message.error('测试失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await webhookApi.delete(id);
      message.success('删除成功');
      loadWebhooks();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const columns: ColumnsType<Webhook> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '目标URL', dataIndex: 'targetUrl', key: 'targetUrl', ellipsis: true },
    { title: '事件类型', dataIndex: 'eventType', key: 'eventType',
      render: (v) => EVENT_TYPES.find(e => e.value === v)?.label || v
    },
    { title: '关联表', dataIndex: 'tableName', key: 'tableName' },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (status) => {
        const colors: Record<string, string> = { ACTIVE: 'green', PAUSED: 'orange', FAILED: 'red' };
        return <Tag color={colors[status] || 'default'}>{status}</Tag>;
      }
    },
    { title: '重试', dataIndex: 'retryCount', key: 'retryCount' },
    {
      title: '操作', key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => handleToggle(record.id!)}>切换</Button>
          <Button size="small" icon={<ExperimentOutlined />} onClick={() => handleTest(record.id!)}>测试</Button>
          <Button size="small" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id!)}>
            <Button size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建Webhook</Button>
      </Space>
      <Table columns={columns} dataSource={webhooks} rowKey="id" loading={loading} />
      
      <Modal
        title={editing ? '编辑Webhook' : '新建Webhook'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="targetUrl" label="目标URL" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="eventType" label="事件类型" rules={[{ required: true }]}>
            <Select options={EVENT_TYPES} />
          </Form.Item>
          <Form.Item name="tableName" label="关联表名">
            <Input />
          </Form.Item>
          <Form.Item name="maxRetries" label="最大重试次数" initialValue={3}>
            <Input type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default WebhookPage;
