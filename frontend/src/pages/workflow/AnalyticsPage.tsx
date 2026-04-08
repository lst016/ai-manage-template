import React, { useEffect, useState, useRef } from 'react';
import { Card, Row, Col, Statistic, Select, Spin, Space, Typography } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import * as echarts from 'echarts';
import { workflowApi } from '@/api/workflow';

const { Option } = Select;
const { Text } = Typography;

interface TrendData {
  date: string;
  count: number;
}

interface TopWorkflow {
  workflowId: number;
  workflowName: string;
  count: number;
}

interface StatusDistribution {
  status: string;
  count: number;
}

const AnalyticsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [workflows, setWorkflows] = useState<{ id?: number; name: string }[]>([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<number | null>(null);
  const [stats, setStats] = useState({ total: 0, avgDuration: 0, successRate: 0 });
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [topWorkflows, setTopWorkflows] = useState<TopWorkflow[]>([]);
  const [statusDist, setStatusDist] = useState<StatusDistribution[]>([]);

  const trendChartRef = useRef<HTMLDivElement>(null);
  const topChartRef = useRef<HTMLDivElement>(null);
  const statusChartRef = useRef<HTMLDivElement>(null);
  const trendChart = useRef<echarts.ECharts>();
  const topChart = useRef<echarts.ECharts>();
  const statusChart = useRef<echarts.ECharts>();

  useEffect(() => {
    loadWorkflows();
  }, []);

  useEffect(() => {
    if (workflows.length > 0 && !selectedWorkflowId) {
      setSelectedWorkflowId(workflows[0].id || null);
    }
  }, [workflows]);

  useEffect(() => {
    if (selectedWorkflowId) {
      loadAnalytics(selectedWorkflowId);
    }
  }, [selectedWorkflowId]);

  // Resize charts on window resize
  useEffect(() => {
    const handleResize = () => {
      trendChart.current?.resize();
      topChart.current?.resize();
      statusChart.current?.resize();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadWorkflows = async () => {
    try {
      const res = await workflowApi.list();
      setWorkflows(res.data || []);
    } catch (e) {
      // ignore
    }
  };

  const loadAnalytics = async (workflowId: number) => {
    setLoading(true);
    try {
      // Load executions for this workflow
      const res = await workflowApi.getExecutions(workflowId, 0, 100);
      const executions = res.data.content || [];

      // Calculate stats
      const total = executions.length;
      const durations = executions
        .filter((e: any) => e.startTime && e.endTime)
        .map((e: any) => new Date(e.endTime).getTime() - new Date(e.startTime).getTime());
      const avgDuration = durations.length > 0
        ? durations.reduce((a: number, b: number) => a + b, 0) / durations.length
        : 0;
      const successCount = executions.filter((e: any) =>
        e.status === 'SUCCESS' || e.status === 'COMPLETED'
      ).length;
      const successRate = total > 0 ? (successCount / total) * 100 : 0;

      setStats({ total, avgDuration, successRate });

      // Build trend data (last 30 days)
      const last30Days = Array.from({ length: 30 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (29 - i));
        return d.toISOString().split('T')[0];
      });

      const countByDate: Record<string, number> = {};
      executions.forEach((e: any) => {
        if (e.startTime) {
          const date = e.startTime.split('T')[0];
          countByDate[date] = (countByDate[date] || 0) + 1;
        }
      });
      setTrendData(last30Days.map((date) => ({ date, count: countByDate[date] || 0 })));

      // Status distribution
      const statusCount: Record<string, number> = {};
      executions.forEach((e: any) => {
        const s = e.status || 'UNKNOWN';
        statusCount[s] = (statusCount[s] || 0) + 1;
      });
      setStatusDist(
        Object.entries(statusCount).map(([status, count]) => ({ status, count }))
      );
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  // Render trend chart
  useEffect(() => {
    if (!trendChartRef.current) return;
    if (!trendChart.current) {
      trendChart.current = echarts.init(trendChartRef.current);
    }
    const option: echarts.EChartsOption = {
      title: { text: '执行趋势（近30天）', left: 'center', top: 10, textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 50, right: 20, top: 50, bottom: 30 },
      xAxis: {
        type: 'category',
        data: trendData.map((d) => d.date.slice(5)),
        axisLabel: { fontSize: 10, rotate: 45 },
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          name: '执行次数',
          type: 'line',
          smooth: true,
          data: trendData.map((d) => d.count),
          areaStyle: { opacity: 0.2 },
          lineStyle: { width: 2 },
          itemStyle: { color: '#1890ff' },
        },
      ],
    };
    trendChart.current.setOption(option);
  }, [trendData]);

  // Render top workflows bar chart
  useEffect(() => {
    if (!topChartRef.current) return;
    if (!topChart.current) {
      topChart.current = echarts.init(topChartRef.current);
    }
    const displayData = topWorkflows.slice(0, 10);
    const option: echarts.EChartsOption = {
      title: { text: '工作流执行 Top 10', left: 'center', top: 10, textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      grid: { left: 100, right: 20, top: 50, bottom: 30 },
      xAxis: { type: 'value' },
      yAxis: {
        type: 'category',
        data: displayData.map((d) => d.workflowName || `ID:${d.workflowId}`),
        axisLabel: { fontSize: 11 },
      },
      series: [
        {
          name: '执行次数',
          type: 'bar',
          data: displayData.map((d) => d.count),
          itemStyle: { color: '#52c9a4' },
        },
      ],
    };
    topChart.current.setOption(option);
  }, [topWorkflows]);

  // Render status pie chart
  useEffect(() => {
    if (!statusChartRef.current) return;
    if (!statusChart.current) {
      statusChart.current = echarts.init(statusChartRef.current);
    }
    const statusColors: Record<string, string> = {
      SUCCESS: '#52c41a',
      COMPLETED: '#52c41a',
      FAILED: '#ff4d4f',
      RUNNING: '#1890ff',
      PENDING: '#faad14',
      UNKNOWN: '#d9d9d9',
    };
    const option: echarts.EChartsOption = {
      title: { text: '执行状态分布', left: 'center', top: 10, textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 10, left: 'center' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 14 } },
          data: statusDist.map((d) => ({
            name: d.status,
            value: d.count,
            itemStyle: { color: statusColors[d.status] || '#d9d9d9' },
          })),
        },
      ],
    };
    statusChart.current.setOption(option);
  }, [statusDist]);

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}min`;
  };

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Space style={{ marginBottom: 24 }}>
        <Text strong style={{ fontSize: 16 }}>工作流执行分析</Text>
        <Select
          value={selectedWorkflowId}
          onChange={setSelectedWorkflowId}
          style={{ width: 200 }}
          placeholder="选择工作流"
        >
          {workflows.map((w) => (
            <Option key={w.id} value={w.id}>{w.name}</Option>
          ))}
        </Select>
        <Select
          style={{ width: 120 }}
          defaultValue="30"
          onChange={() => {
            if (selectedWorkflowId) loadAnalytics(selectedWorkflowId);
          }}
        >
          <Option value="7">近7天</Option>
          <Option value="30">近30天</Option>
          <Option value="90">近90天</Option>
        </Select>
      </Space>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Spin size="large" tip="加载分析数据..." />
        </div>
      ) : (
        <>
          {/* Metric Cards */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="总执行次数"
                  value={stats.total}
                  prefix={<BarChartOutlined />}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="平均执行时长"
                  value={formatDuration(stats.avgDuration)}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card>
                <Statistic
                  title="成功率"
                  value={stats.successRate.toFixed(1)}
                  suffix="%"
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Charts */}
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Card style={{ height: 360 }}>
                <div ref={trendChartRef} style={{ width: '100%', height: 320 }} />
              </Card>
            </Col>
            <Col xs={24} lg={8}>
              <Card style={{ height: 360 }}>
                <div ref={statusChartRef} style={{ width: '100%', height: 320 }} />
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
