import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { reportTemplateApi, ReportTemplate } from '@/api/reportTemplate';

const REPORT_TYPES = [
  { value: 'CUSTOM', label: '自定义' },
  { value: 'DAILY', label: '日报' },
  { value: 'WEEKLY', label: '周报' },
  { value: 'MONTHLY', label: '月报' },
  { value: 'ANNUAL', label: '年报' },
];

const ReportTemplatePage: React.FC = () => {
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [editing, setEditing] = useState<ReportTemplate | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const res = await reportTemplateApi.list();
      setTemplates(res.data);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ type: 'CUSTOM' });
    setModalVisible(true);
  };

  const handleEdit = (record: ReportTemplate) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editing?.id) {
        await reportTemplateApi.update(editing.id, values);
        message.success('更新成功');
      } else {
        await reportTemplateApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadTemplates();
    } catch (e) {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await reportTemplateApi.delete(id);
      message.success('删除成功');
      loadTemplates();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const handlePreview = async (id: number) => {
    try {
      const res = await reportTemplateApi.preview(id);
      if (res.data.success) {
        setPreviewHtml(res.data.html || '');
        setPreviewVisible(true);
      } else {
        message.error(res.data.message || '预览失败');
      }
    } catch (e) {
      message.error('预览失败');
    }
  };

  const columns: ColumnsType<ReportTemplate> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (v) => {
        const colors: Record<string, string> = {
          CUSTOM: 'default',
          DAILY: 'blue',
          WEEKLY: 'green',
          MONTHLY: 'orange',
          ANNUAL: 'purple',
        };
        const label = REPORT_TYPES.find(t => t.value === v)?.label || v;
        return <Tag color={colors[v] || 'default'}>{label}</Tag>;
      }
    },
    { title: '内容', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt',
      render: (v) => v ? new Date(v).toLocaleString() : '-'
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handlePreview(record.id!)}>预览</Button>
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
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>新建模板</Button>
      </Space>
      <Table columns={columns} dataSource={templates} rowKey="id" loading={loading} />

      <Modal
        title={editing ? '编辑模板' : '新建模板'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}>
            <Select>
              {REPORT_TYPES.map(t => (
                <Select.Option key={t.value} value={t.value}>{t.label}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="content" label="内容 (支持 HTML)">
            <Input.TextArea rows={10} placeholder="<h1>报告标题</h1>&#10;<p>报告内容...</p>" />
          </Form.Item>
          <Form.Item name="config" label="配置 (JSON)">
            <Input.TextArea rows={4} placeholder='{"title": "报告标题", "sections": []}' />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="报告预览"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={800}
      >
        <iframe
          srcDoc={previewHtml}
          style={{ width: '100%', height: 500, border: 'none' }}
          title="Report Preview"
        />
      </Modal>
    </div>
  );
};

export default ReportTemplatePage;
