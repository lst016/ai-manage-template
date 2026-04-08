import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Drawer,
  DatePicker,
  Select,
  Input,
  Form,
  Row,
  Col,
  message,
  Modal,
} from 'antd';
import {
  DownloadOutlined,
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { auditApi, AuditLog, AuditLogQuery } from '@/api/audit';

const { RangePicker } = DatePicker;
const { Option } = Select;

const OPERATION_OPTIONS = [
  'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'IMPORT',
];

const STATUS_OPTIONS = [
  { value: 'SUCCESS', label: '成功', color: 'green' },
  { value: 'FAIL', label: '失败', color: 'red' },
];

const AuditLogPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const [filterVisible, setFilterVisible] = useState(false);
  const [filterForm] = Form.useForm();
  const [filters, setFilters] = useState<AuditLogQuery>({});

  useEffect(() => {
    loadData();
  }, [page, pageSize, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await auditApi.list({
        ...filters,
        page: page - 1,
        size: pageSize,
      });
      setData(res.data.content || []);
      setTotal(res.data.totalElements || 0);
    } catch (e) {
      message.error('加载审计日志失败');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    const values = filterForm.getFieldsValue();
    setFilters({
      userId: values.userId,
      operation: values.operation,
      tableName: values.tableName,
      status: values.status,
      startTime: values.timeRange?.[0]?.format('YYYY-MM-DD HH:mm:ss'),
      endTime: values.timeRange?.[1]?.format('YYYY-MM-DD HH:mm:ss'),
      keyword: values.keyword,
    });
    setPage(1);
    setFilterVisible(false);
  };

  const handleReset = () => {
    filterForm.resetFields();
    setFilters({});
    setPage(1);
  };

  const handleExport = async () => {
    try {
      const res = await auditApi.export(filters);
      const blob = new Blob([res as any], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit-log-${Date.now()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch (e) {
      message.error('导出失败');
    }
  };

  const showDetail = async (log: AuditLog) => {
    try {
      const res = await auditApi.getDetail(log.id);
      setSelectedLog(res.data);
      setDetailVisible(true);
    } catch (e) {
      message.error('加载详情失败');
    }
  };

  const parseJson = (str?: string) => {
    if (!str) return null;
    try {
      return JSON.stringify(JSON.parse(str), null, 2);
    } catch {
      return str;
    }
  };

  const columns: ColumnsType<AuditLog> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: '用户ID', dataIndex: 'userId', key: 'userId', width: 80 },
    { title: '用户名', dataIndex: 'userName', key: 'userName', width: 100 },
    { title: '操作', dataIndex: 'operation', key: 'operation', width: 100,
      render: (v) => <Tag>{v}</Tag>
    },
    { title: '表名', dataIndex: 'tableName', key: 'tableName', width: 120, ellipsis: true },
    { title: '记录ID', dataIndex: 'recordId', key: 'recordId', width: 80 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (v) => {
        const cfg = STATUS_OPTIONS.find(s => s.value === v);
        return <Tag color={cfg?.color || 'default'}>{cfg?.label || v}</Tag>;
      }
    },
    { title: 'IP地址', dataIndex: 'ipAddress', key: 'ipAddress', width: 130 },
    { title: '执行时长', dataIndex: 'executionTime', key: 'executionTime', width: 90,
      render: (v) => v ? `${v}ms` : '-'
    },
    { title: '时间', dataIndex: 'timestamp', key: 'timestamp', width: 170,
      render: (v) => v ? new Date(v).toLocaleString('zh-CN') : '-'
    },
    {
      title: '操作', key: 'action', width: 80,
      render: (_, record) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>
          详情
        </Button>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<FilterOutlined />} onClick={() => setFilterVisible(true)}>筛选</Button>
        <Button icon={<DownloadOutlined />} onClick={handleExport}>导出 CSV</Button>
        <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
      </Space>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />

      {/* Filter Drawer */}
      <Drawer
        title="高级筛选"
        placement="right"
        open={filterVisible}
        onClose={() => setFilterVisible(false)}
        width={400}
        footer={
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleReset}>重置</Button>
            <Button type="primary" onClick={handleFilter}>应用筛选</Button>
          </Space>
        }
      >
        <Form form={filterForm} layout="vertical">
          <Form.Item name="keyword" label="关键词">
            <Input placeholder="操作详情关键词" />
          </Form.Item>
          <Form.Item name="userId" label="用户ID">
            <Input type="number" placeholder="用户ID" />
          </Form.Item>
          <Form.Item name="operation" label="操作类型">
            <Select allowClear placeholder="选择操作类型">
              {OPERATION_OPTIONS.map((op) => (
                <Option key={op} value={op}>{op}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="tableName" label="表名">
            <Input placeholder="表名" />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select allowClear placeholder="选择状态">
              {STATUS_OPTIONS.map((s) => (
                <Option key={s.value} value={s.value}>{s.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="timeRange" label="时间范围">
            <RangePicker showTime style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Detail Drawer */}
      <Drawer
        title={`审计日志详情 #${selectedLog?.id}`}
        placement="right"
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        width={500}
      >
        {selectedLog && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>用户ID</div>
                <div>{selectedLog.userId}</div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>用户名</div>
                <div>{selectedLog.userName || '-'}</div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>操作</div>
                <div><Tag>{selectedLog.operation}</Tag></div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>状态</div>
                <div>
                  {(() => {
                    const cfg = STATUS_OPTIONS.find(s => s.value === selectedLog.status);
                    return <Tag color={cfg?.color || 'default'}>{cfg?.label || selectedLog.status}</Tag>;
                  })()}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>表名</div>
                <div>{selectedLog.tableName || '-'}</div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>记录ID</div>
                <div>{selectedLog.recordId || '-'}</div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>IP地址</div>
                <div>{selectedLog.ipAddress || '-'}</div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 12, color: '#888' }}>执行时长</div>
                <div>{selectedLog.executionTime ? `${selectedLog.executionTime}ms` : '-'}</div>
              </Col>
              <Col span={24}>
                <div style={{ fontSize: 12, color: '#888' }}>时间</div>
                <div>{selectedLog.timestamp ? new Date(selectedLog.timestamp).toLocaleString('zh-CN') : '-'}</div>
              </Col>
              <Col span={24}>
                <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>User-Agent</div>
                <div style={{ fontSize: 12, wordBreak: 'break-all', color: '#555' }}>{selectedLog.userAgent || '-'}</div>
              </Col>
            </Row>

            {selectedLog.details && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>详情</div>
                <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 6, fontSize: 12, overflow: 'auto', maxHeight: 300 }}>
                  {parseJson(selectedLog.details)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default AuditLogPage;
