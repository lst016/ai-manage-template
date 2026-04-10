import React, { useState, useEffect, useRef } from 'react';
import {
  Button, Card, Col, Empty, Input, message, Row, Select, Space, Statistic, Typography,
} from 'antd';
import {
  ApartmentOutlined, BarChartOutlined, ClockCircleOutlined, DollarOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import * as echarts from 'echarts';
import {
  AgentStats, ResponseTimePercentile, TokenUsage, agentOpsApi,
} from '../../api/agentOps';

const { Title } = Typography;

export default function AgentOpsPage() {
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [tokenUsage, setTokenUsage] = useState<TokenUsage[]>([]);
  const [responseTime, setResponseTime] = useState<ResponseTimePercentile | null>(null);
  const [loading, setLoading] = useState(false);

  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [agentInputId, setAgentInputId] = useState<string>('');
  const [recordLoading, setRecordLoading] = useState(false);

  const tokenChartRef = useRef<HTMLDivElement>(null);
  const tokenChartInstance = useRef<echarts.ECharts>();
  const responseChartRef = useRef<HTMLDivElement>(null);
  const responseChartInstance = useRef<echarts.ECharts>();

  const fetchData = async (agentId: number) => {
    setLoading(true);
    try {
      const [statsRes, tokenRes, rtRes] = await Promise.all([
        agentOpsApi.getStats(agentId),
        agentOpsApi.getTokenUsage(agentId),
        agentOpsApi.getResponseTime(agentId),
      ]);
      setStats(statsRes.data || null);
      setTokenUsage(tokenRes.data || []);
      setResponseTime(rtRes.data || null);
    } catch {
      message.error('获取监控数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAgent = () => {
    const id = parseInt(selectedAgentId || agentInputId, 10);
    if (!id) {
      message.warning('请输入有效的 Agent ID');
      return;
    }
    setAgentInputId(selectedAgentId);
    fetchData(id);
  };

  // Token usage chart
  useEffect(() => {
    if (!tokenChartRef.current) return;
    tokenChartInstance.current = echarts.init(tokenChartRef.current);
    const option: echarts.EChartsOption = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['Input Tokens', 'Output Tokens', 'Total'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: tokenUsage.map((t) => t.date || ''),
      },
      yAxis: [
        { type: 'value', name: 'Tokens' },
      ],
      series: [
        {
          name: 'Input Tokens',
          type: 'bar',
          stack: 'total',
          data: tokenUsage.map((t) => t.inputTokens || 0),
        },
        {
          name: 'Output Tokens',
          type: 'bar',
          stack: 'total',
          data: tokenUsage.map((t) => t.outputTokens || 0),
        },
      ],
    };
    tokenChartInstance.current.setOption(option);
    return () => { tokenChartInstance.current?.dispose(); };
  }, [tokenUsage]);

  // Response time chart
  useEffect(() => {
    if (!responseChartRef.current || !responseTime) return;
    responseChartInstance.current = echarts.init(responseChartRef.current);
    const p50 = responseTime.p50 || 0;
    const p95 = responseTime.p95 || 0;
    const p99 = responseTime.p99 || 0;
    const option: echarts.EChartsOption = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['P50', 'P95', 'P99'] },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['P50', 'P95', 'P99'] },
      yAxis: { type: 'value', name: '响应时间 (ms)' },
      series: [
        {
          name: '响应时间',
          type: 'bar',
          data: [
            { value: p50, itemStyle: { color: '#52c41a' } },
            { value: p95, itemStyle: { color: '#faad14' } },
            { value: p99, itemStyle: { color: '#f5222d' } },
          ],
          label: { show: true, formatter: '{c}ms' },
        },
      ],
    };
    responseChartInstance.current.setOption(option);
    return () => { responseChartInstance.current?.dispose(); };
  }, [responseTime]);

  const errorRate = stats
    ? (((stats.errorCount || 0) / (stats.totalCalls || 1)) * 100).toFixed(2)
    : '0.00';

  return (
    <div style={{ padding: 24 }}>
      <Title level={4} style={{ marginBottom: 16 }}>Agent 运维监控</Title>

      {/* Agent Selector */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="输入 Agent ID"
            type="number"
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            style={{ width: 180 }}
            onPressEnter={handleSelectAgent}
          />
          <Button type="primary" icon={<BarChartOutlined />} onClick={handleSelectAgent}>
            查询监控数据
          </Button>
          <Text type="secondary">输入 Agent ID 后点击查询，获取该 Agent 的运维数据</Text>
        </Space>
      </Card>

      {stats ? (
        <>
          {/* Stats Cards */}
          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Card loading={loading}>
                <Statistic
                  title="总调用量"
                  value={stats.totalCalls || 0}
                  prefix={<ThunderboltOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card loading={loading}>
                <Statistic
                  title="成功次数"
                  value={stats.successCount || 0}
                  valueStyle={{ color: '#3f8600' }}
                  prefix={<ApartmentOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card loading={loading}>
                <Statistic
                  title="错误率"
                  value={errorRate}
                  suffix="%"
                  valueStyle={{ color: parseFloat(errorRate) > 5 ? '#cf1322' : '#3f8600' }}
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card loading={loading}>
                <Statistic
                  title="平均响应时间"
                  value={stats.avgResponseTimeMs || 0}
                  suffix="ms"
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Card loading={loading}>
                <Statistic
                  title="总 Token 消耗"
                  value={stats.totalTokens || 0}
                  prefix={<DollarOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* Token Usage Chart */}
          <Card title="Token 使用量趋势" style={{ marginBottom: 16 }}>
            <div ref={tokenChartRef} style={{ width: '100%', height: 300 }} />
            {tokenUsage.length === 0 && (
              <Empty description="暂无 Token 数据" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }} />
            )}
          </Card>

          {/* Response Time Percentile */}
          <Card title="响应时间百分位">
            <Row gutter={16}>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="P50"
                    value={responseTime?.p50 || 0}
                    suffix="ms"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="P95"
                    value={responseTime?.p95 || 0}
                    suffix="ms"
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="P99"
                    value={responseTime?.p99 || 0}
                    suffix="ms"
                    valueStyle={{ color: '#f5222d' }}
                  />
                </Card>
              </Col>
            </Row>
            <div ref={responseChartRef} style={{ width: '100%', height: 200, marginTop: 16 }} />
          </Card>
        </>
      ) : (
        <Card>
          <Empty description="请输入 Agent ID 查询监控数据" />
        </Card>
      )}
    </div>
  );
}
