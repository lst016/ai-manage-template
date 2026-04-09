import { useState, useEffect } from 'react';
import { Card, Table, Button, Statistic, Row, Col, Space, Tag, message, Modal, Form, InputNumber, Popconfirm } from 'antd';
import { ReloadOutlined, ArchiveOutlined } from '@ant-design/icons';
import { auditArchiveApi, AuditArchive } from '../../api/auditArchive';

export default function AuditArchivePage() {
  const [archives, setArchives] = useState<AuditArchive[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ archived30days: 0, totalArchived: 0 });
  const [archiveModalVisible, setArchiveModalVisible] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [form] = Form.useForm();
  const [total, setTotal] = useState(0);

  const loadArchives = async (page = 0) => {
    setLoading(true);
    try {
      const [data, statsData] = await Promise.all([
        auditArchiveApi.list(1, page, 20),
        auditArchiveApi.stats(),
      ]);
      setArchives(Array.isArray(data) ? data : (data?.content || []));
      if (data && typeof data === 'object' && 'totalElements' in data) {
        setTotal((data as { totalElements: number }).totalElements);
      }
      if (statsData) setStats(statsData);
    } catch {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadArchives(); }, []);

  const handleArchive = async () => {
    try {
      const values = await form.validateFields();
      setArchiving(true);
      const result = await auditArchiveApi.triggerArchive(values.retentionDays, values.batchSize);
      message.success(`归档完成，共归档 ${result.archivedCount || 0} 条记录`);
      setArchiveModalVisible(false);
      loadArchives();
    } catch {
      message.error('归档失败');
    } finally {
      setArchiving(false);
    }
  };

  const columns = [
    { title: '原ID', dataIndex: 'originalId', key: 'originalId', width: 80 },
    { title: '表名', dataIndex: 'tableName', key: 'tableName', width: 120 },
    { title: '操作', dataIndex: 'operation', key: 'operation', width: 80,
      render: (o: string) => <Tag color="blue">{o}</Tag> },
    { title: '用户', dataIndex: 'username', key: 'username', width: 120 },
    { title: 'IP地址', dataIndex: 'ipAddress', key: 'ipAddress', width: 130 },
    { title: '详情', dataIndex: 'details', key: 'details', ellipsis: true },
    { title: '归档时间', dataIndex: 'archivedAt', key: 'archivedAt', width: 170,
      render: (t?: string) => t ? new Date(t).toLocaleString() : '' },
    { title: '批次', dataIndex: 'archiveBatch', key: 'archiveBatch', width: 120,
      render: (b?: string) => b ? <Tag>{b.substring(0, 8)}...</Tag> : '-' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card><Statistic title="30天内归档数" value={stats.archived30days} /></Card>
        </Col>
        <Col span={8}>
          <Card><Statistic title="总归档数" value={stats.totalArchived} /></Card>
        </Col>
        <Col span={8}>
          <Card>
            <Space direction="vertical">
              <Button icon={<ReloadOutlined />} onClick={() => loadArchives()}>刷新</Button>
              <Popconfirm title="确认执行归档?" description="将移动超过保留期的审计日志到归档表" onConfirm={() => setArchiveModalVisible(true)}>
                <Button icon={<ArchiveOutlined />} type="primary">执行归档</Button>
              </Popconfirm>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="归档历史">
        <Table columns={columns} dataSource={archives} rowKey="id" loading={loading} pagination={{ pageSize: 20, total }} />
      </Card>

      <Modal title="执行审计归档" open={archiveModalVisible} onOk={handleArchive} onCancel={() => setArchiveModalVisible(false)} confirmLoading={archiving}>
        <Form form={form} layout="vertical" initialValues={{ retentionDays: 90, batchSize: 1000 }}>
          <Form.Item name="retentionDays" label="保留天数" rules={[{ required: true }]}>
            <InputNumber min={7} max={365} style={{ width: 200 }} />
          </Form.Item>
          <Form.Item name="batchSize" label="批次大小" rules={[{ required: true }]}>
            <InputNumber min={100} max={10000} step={100} style={{ width: 200 }} />
          </Form.Item>
          <p style={{ color: '#888' }}>将移动超过 {form.getFieldValue('retentionDays')} 天的审计日志到归档表，每批 {form.getFieldValue('batchSize')} 条。</p>
        </Form>
      </Modal>
    </div>
  );
}
