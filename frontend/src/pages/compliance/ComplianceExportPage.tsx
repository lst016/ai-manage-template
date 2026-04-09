import { useState, useEffect } from 'react';
import { Card, Table, Button, Tag, Space, Modal, Form, Select, Input, message, Popconfirm } from 'antd';
import { PlusOutlined, DownloadOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { complianceExportApi, ComplianceExport } from '../../api/complianceExport';

const EXPORT_TYPES = [
  { value: 'AUDIT_REPORT', label: '审计报告' },
  { value: 'DATA_EXPORT', label: '数据导出' },
  { value: 'USER_ACTIVITY', label: '用户活动报告' },
  { value: 'SECURITY_REPORT', label: '安全报告' },
];

const EXPORT_FORMATS = [
  { value: 'CSV', label: 'CSV' },
  { value: 'EXCEL', label: 'Excel' },
  { value: 'PDF', label: 'PDF' },
  { value: 'WORD', label: 'Word' },
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'default', PROCESSING: 'processing', COMPLETED: 'success', FAILED: 'error',
};

export default function ComplianceExportPage() {
  const [exports, setExports] = useState<ComplianceExport[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [total, setTotal] = useState(0);

  const loadExports = async () => {
    setLoading(true);
    try {
      const data = await complianceExportApi.list();
      setExports(Array.isArray(data) ? data : (data?.content || []));
      if (data && typeof data === 'object' && 'totalElements' in data) {
        setTotal((data as { totalElements: number }).totalElements);
      }
    } catch {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadExports(); }, []);

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      await complianceExportApi.create({ ...values, tenantId: 1 });
      message.success('导出任务已创建');
      setModalVisible(false);
      form.resetFields();
      loadExports();
    } catch {
      message.error('创建失败');
    }
  };

  const handleDownload = (id: number) => {
    window.open(complianceExportApi.download(id), '_blank');
  };

  const handleDelete = async (id: number) => {
    try {
      await complianceExportApi.remove(id);
      message.success('删除成功');
      loadExports();
    } catch {
      message.error('删除失败');
    }
  };

  const columns = [
    { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
    { title: '类型', dataIndex: 'exportType', key: 'exportType', width: 140,
      render: (t: string) => <Tag>{t}</Tag> },
    { title: '格式', dataIndex: 'format', key: 'format', width: 80 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => <Tag color={STATUS_COLORS[s] || 'default'}>{s}</Tag> },
    { title: '文件大小', dataIndex: 'fileSize', key: 'fileSize', width: 100,
      render: (s?: number) => s ? `${(s / 1024).toFixed(1)} KB` : '-' },
    { title: '下载次数', dataIndex: 'downloadCount', key: 'downloadCount', width: 100 },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170,
      render: (t?: string) => t ? new Date(t).toLocaleString() : '' },
    { title: '操作', key: 'action', width: 150,
      render: (_: unknown, r: ComplianceExport) => (
        <Space>
          {r.status === 'COMPLETED' && (
            <Button size="small" type="link" icon={<DownloadOutlined />} onClick={() => handleDownload(r.id!)}>下载</Button>
          )}
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(r.id!)}>
            <Button size="small" danger type="link">删除</Button>
          </Popconfirm>
        </Space>
      )
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="合规导出管理" extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadExports}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalVisible(true); }}>新建导出</Button>
        </Space>
      }>
        <Table columns={columns} dataSource={exports} rowKey="id" loading={loading} pagination={{ pageSize: 10, total }} />
      </Card>

      <Modal title="新建导出任务" open={modalVisible} onOk={handleCreate} onCancel={() => setModalVisible(false)} width={500}>
        <Form form={form} layout="vertical" initialValues={{ tenantId: 1, format: 'CSV' }}>
          <Form.Item name="title" label="导出标题" rules={[{ required: true }]}>
            <Input placeholder="如：2026年Q1审计报告" />
          </Form.Item>
          <Form.Item name="exportType" label="导出类型" rules={[{ required: true }]}>
            <Select options={EXPORT_TYPES} />
          </Form.Item>
          <Form.Item name="format" label="导出格式" rules={[{ required: true }]}>
            <Select options={EXPORT_FORMATS} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
