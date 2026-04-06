import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, Table, Button, Space, message } from 'antd';
import {
  DashboardOutlined,
  ReloadOutlined,
  ApiOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { systemApi, SystemMetrics } from '@/api/system';

const PerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await systemApi.getMetrics();
      if (res.data.code === 200 || res.data.code === 0) {
        setMetrics(res.data.data);
        setLastUpdate(new Date());
      }
    } catch (error) {
      message.error('获取指标失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000); // 每 30 秒刷新
    return () => clearInterval(interval);
  }, []);

  const handleClearCache = async () => {
    try {
      await systemApi.clearCache();
      systemApi.clearLocalCache();
      message.success('缓存已清除');
      fetchMetrics();
    } catch (error) {
      message.error('清除缓存失败');
    }
  };

  // 格式化内存显示
  const formatMemory = (mb: number) => `${mb} MB`;

  // 格式化运行时间
  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}天 ${hours}小时 ${mins}分钟`;
  };

  // 内存使用率
  const memoryUsagePercent = metrics
    ? Math.round((metrics.memory.heapUsed / metrics.memory.heapMax) * 100)
    : 0;

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={
          <Space>
            <DashboardOutlined />
            性能监控
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchMetrics}
              loading={loading}
            >
              刷新
            </Button>
            <Button onClick={handleClearCache}>
              清除缓存
            </Button>
          </Space>
        }
      >
        {lastUpdate && (
          <div style={{ marginBottom: 16, color: '#999' }}>
            最后更新: {lastUpdate.toLocaleString('zh-CN')}
          </div>
        )}

        <Row gutter={16}>
          {/* 内存使用 */}
          <Col xs={24} sm={12} md={6}>
            <Card size="small">
              <Statistic
                title="堆内存使用"
                value={metrics ? metrics.memory.heapUsed : 0}
                suffix="/"
                valueStyle={{ fontSize: 20 }}
                formatter={(value) => formatMemory(value as number)}
              />
              <Progress
                percent={memoryUsagePercent}
                size="small"
                status={memoryUsagePercent > 80 ? 'exception' : 'normal'}
              />
            </Card>
          </Col>

          {/* 最大内存 */}
          <Col xs={24} sm={12} md={6}>
            <Card size="small">
              <Statistic
                title="最大堆内存"
                value={metrics ? metrics.memory.heapMax : 0}
                suffix="MB"
                valueStyle={{ fontSize: 20 }}
              />
            </Card>
          </Col>

          {/* 线程数 */}
          <Col xs={24} sm={12} md={6}>
            <Card size="small">
              <Statistic
                title="活跃线程"
                value={metrics ? metrics.threads.count : 0}
                suffix={`/ 峰值 ${metrics?.threads.peak || 0}`}
                valueStyle={{ fontSize: 20 }}
                prefix={<ApiOutlined />}
              />
            </Card>
          </Col>

          {/* 运行时间 */}
          <Col xs={24} sm={12} md={6}>
            <Card size="small">
              <Statistic
                title="运行时间"
                value={metrics ? metrics.uptime : 0}
                valueStyle={{ fontSize: 16 }}
                formatter={(value) => formatUptime(value as number)}
                prefix={<ClockCircleOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* 详细信息 */}
        <Row gutter={16} style={{ marginTop: 24 }}>
          <Col span={24}>
            <Card title="详细信息" size="small">
              <Table
                size="small"
                pagination={false}
                dataSource={[
                  { key: 'heapUsed', label: '堆内存已使用', value: metrics ? `${metrics.memory.heapUsed} MB` : '-' },
                  { key: 'heapMax', label: '堆内存最大值', value: metrics ? `${metrics.memory.heapMax} MB` : '-' },
                  { key: 'nonHeapUsed', label: '非堆内存', value: metrics ? `${metrics.memory.nonHeapUsed} MB` : '-' },
                  { key: 'threadCount', label: '当前线程数', value: metrics?.threads.count || 0 },
                  { key: 'threadPeak', label: '峰值线程数', value: metrics?.threads.peak || 0 },
                  { key: 'threadDaemon', label: '守护线程数', value: metrics?.threads.daemon || 0 },
                  { key: 'requestCount', label: '请求总数', value: metrics?.requestCount || 0 },
                ]}
                columns={[
                  { title: '指标', dataIndex: 'label', key: 'label' },
                  { title: '值', dataIndex: 'value', key: 'value' },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default PerformanceDashboard;
