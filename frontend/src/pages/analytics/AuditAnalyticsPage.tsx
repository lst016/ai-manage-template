import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Select, Tag, Space, message } from 'antd';
import { BarChartOutlined, UserOutlined, OperationOutlined, ClockCircleOutlined, WarningOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { auditApi, AuditLog, AuditLogQuery } from '@/api/audit';
import moment from 'moment';

const { RangePicker } = DatePicker;

interface AggregationItem {
  key: string;
  label: string;
  count: number;
  percentage?: number;
}

interface TrendItem {
  date: string;
  count: number;
  successCount: number;
  failCount: number;
}

const AuditAnalyticsPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState<AuditLogQuery>({ page: 1, size: 20 });
  const [userAggregation, setUserAggregation] = useState<AggregationItem[]>([]);
  const [operationAggregation, setOperationAggregation] = useState<AggregationItem[]>([]);
  const [tableAggregation, setTableAggregation] = useState<AggregationItem[]>([]);
  const [trendData, setTrendData] = useState<TrendItem[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    fail: 0,
    avgExecutionTime: 0,
  });

  useEffect(() => {
    loadData();
  }, [query]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await auditApi.list(query);
      setLogs(res.data.content || []);
      setTotal(res.data.totalElements || 0);
      aggregateData(res.data.content || []);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const aggregateData = (data: AuditLog[]) => {
    const userMap = new Map<string, number>();
    const operationMap = new Map<string, number>();
    const tableMap = new Map<string, number>();
    const trendMap = new Map<string, TrendItem>();
    let successCount = 0;
    let failCount = 0;
    let totalTime = 0;
    let timeCount = 0;

    data.forEach(log => {
      const userKey = log.userName || `User ${log.userId}`;
      userMap.set(userKey, (userMap.get(userKey) || 0) + 1);

      operationMap.set(log.operation, (operationMap.get(log.operation) || 0) + 1);

      if (log.tableName) {
        tableMap.set(log.tableName, (tableMap.get(log.tableName) || 0) + 1);
      }

      const dateKey = moment(log.timestamp).format('YYYY-MM-DD');
      if (!trendMap.has(dateKey)) {
        trendMap.set(dateKey, { date: dateKey, count: 0, successCount: 0, failCount: 0 });
      }
      const trend = trendMap.get(dateKey)!;
      trend.count++;
      if (log.status === 'FAIL' || log.status === 'FAILED') {
        trend.failCount++;
        failCount++;
      } else {
        trend.successCount++;
        successCount++;
      }

      if (log.executionTime) {
        totalTime += log.executionTime;
        timeCount++;
      }
    });

    const totalCount = data.length;
    setUserAggregation(Array.from(userMap.entries()).map(([key, count]) => ({
      key,
      label: key,
      count,
      percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
    })).sort((a, b) => b.count - a.count).slice(0, 10));

    setOperationAggregation(Array.from(operationMap.entries()).map(([key, count]) => ({
      key,
      label: key,
      count,
      percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
    })).sort((a, b) => b.count - a.count).slice(0, 10));

    setTableAggregation(Array.from(tableMap.entries()).map(([key, count]) => ({
      key,
      label: key,
      count,
      percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
    })).sort((a, b) => b.count - a.count).slice(0, 10));

    setTrendData(Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date)));

    setStats({
      total: data.length,
      success: successCount,
      fail: failCount,
      avgExecutionTime: timeCount > 0 ? Math.round(totalTime / timeCount) : 0,
    });
  };

  const handleSearch = (values: any) => {
    setQuery({
      ...query,
      page: 1,
      startTime: values.dateRange?.[0]?.format('YYYY-MM-DD'),
      endTime: values.dateRange?.[1]?.format('YYYY-MM-DD'),
      operation: values.operation,
      status: values.status,
    });
  };

  const columns: ColumnsType<AuditLog> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: '用户', dataIndex: 'userName', key: 'userName', width: 100 },
    { title: '操作', dataIndex: 'operation', key: 'operation', width: 120 },
    { title: '表名', dataIndex: 'tableName', key: 'tableName', width: 120 },
    { title: '记录ID', dataIndex: 'recordId', key: 'recordId', width: 80 },
    { title: 'IP地址', dataIndex: 'ipAddress', key: 'ipAddress', width: 130 },
    { title: '执行时间', dataIndex: 'executionTime', key: 'executionTime', width: 100,
      render: (v) => v ? `${v}ms` : '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status, record) => {
        const isAnomaly = record.status === 'FAIL' || record.status === 'FAILED' || record.executionTime && record.executionTime > 5000;
        return (
          <Tag color={isAnomaly ? 'red' : 'green'}>
            {isAnomaly && <WarningOutlined />}
            {status || 'SUCCESS'}
          </Tag>
        );
      }
    },
    { title: '时间', dataIndex: 'timestamp', key: 'timestamp', width: 170,
      render: (v) => moment(v).format('YYYY-MM-DD HH:mm:ss')
    },
  ];

  const renderAggregationTable = (data: AggregationItem[], title: string) => (
    <Card title={title} size="small" style={{ marginBottom: 16 }}>
      <Table
        size="small"
        dataSource={data}
        rowKey="key"
        pagination={false}
        columns={[
          { title: '名称', dataIndex: 'label', key: 'label' },
          { title: '次数', dataIndex: 'count', key: 'count', sorter: (a, b) => a.count - b.count },
          {
            title: '占比',
            dataIndex: 'percentage',
            key: 'percentage',
            render: (v) => `${v.toFixed(1)}%`
          },
        ]}
      />
    </Card>
  );

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card><Statistic title="总操作数" value={stats.total} prefix={<BarChartOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="成功" value={stats.success} valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="失败" value={stats.fail} valueStyle={{ color: '#ff4d4f' }} prefix={<WarningOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="平均耗时" value={stats.avgExecutionTime} suffix="ms" prefix={<ClockCircleOutlined />} /></Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <RangePicker onChange={(dates) => {
            if (dates) {
              setQuery({ ...query, startTime: dates[0]?.format('YYYY-MM-DD'), endTime: dates[1]?.format('YYYY-MM-DD') });
            }
          }} />
          <Select placeholder="操作类型" allowClear style={{ width: 150 }}
            onChange={(v) => setQuery({ ...query, operation: v })}>
            <Select.Option value="CREATE">CREATE</Select.Option>
            <Select.Option value="UPDATE">UPDATE</Select.Option>
            <Select.Option value="DELETE">DELETE</Select.Option>
            <Select.Option value="QUERY">QUERY</Select.Option>
          </Select>
          <Select placeholder="状态" allowClear style={{ width: 120 }}
            onChange={(v) => setQuery({ ...query, status: v })}>
            <Select.Option value="SUCCESS">成功</Select.Option>
            <Select.Option value="FAIL">失败</Select.Option>
          </Select>
        </Space>
      </Card>

      <Row gutter={16}>
        <Col span={8}>
          {renderAggregationTable(userAggregation, <><UserOutlined /> 按用户聚合</>)}
        </Col>
        <Col span={8}>
          {renderAggregationTable(operationAggregation, <><OperationOutlined /> 按操作类型聚合</>)}
        </Col>
        <Col span={8}>
          {renderAggregationTable(tableAggregation, <><BarChartOutlined /> 按表名聚合</>)}
        </Col>
      </Row>

      <Card title="审计日志详情" style={{ marginTop: 16 }}>
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          loading={loading}
          pagination={{
            total,
            current: query.page,
            pageSize: query.size,
            onChange: (page, size) => setQuery({ ...query, page, size }),
          }}
        />
      </Card>
    </div>
  );
};

export default AuditAnalyticsPage;
