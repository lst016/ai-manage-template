import React, { useState, useEffect, useRef } from 'react';
import { Card, Row, Col, Statistic, Table, Tag } from 'antd';
import * as echarts from 'echarts';
import { apiAnalyticsApi } from '../../api/apiAnalytics';

export default function ApiAnalyticsPage() {
  const [overview, setOverview] = useState<any>({});
  const [endpoints, setEndpoints] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const trendChartRef = useRef<HTMLDivElement>(null);
  const trendChartInstance = useRef<echarts.ECharts>();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiAnalyticsApi.overview(),
      apiAnalyticsApi.endpoints(),
      apiAnalyticsApi.history(7),
    ])
      .then(([ov, ep, hist]) => {
        setOverview(ov.data || {});
        setEndpoints(ep.data || []);
        setHistory(hist.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!trendChartRef.current) return;
    trendChartInstance.current = echarts.init(trendChartRef.current);
    const option: echarts.EChartsOption = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['调用量', '错误数'] },
      xAxis: {
        type: 'category',
        data: history.map((h: any) => h.date),
      },
      yAxis: [{ type: 'value', name: '调用量' }, { type: 'value', name: '错误数' }],
      series: [
        {
          name: '调用量',
          type: 'line',
          data: history.map((h: any) => h.callCount),
          smooth: true,
        },
        {
          name: '错误数',
          type: 'line',
          yAxisIndex: 1,
          data: history.map((h: any) => h.errorCount),
          smooth: true,
        },
      ],
    };
    trendChartInstance.current.setOption(option);
    return () => { trendChartInstance.current?.dispose(); };
  }, [history]);

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总调用量"
              value={overview.totalCalls || 0}
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总错误数"
              value={overview.totalErrors || 0}
              loading={loading}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均响应时间"
              value={overview.avgResponseTime || 0}
              suffix="ms"
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="错误率"
              value={overview.errorRate || 0}
              suffix="%"
              loading={loading}
              valueStyle={{ color: (overview.errorRate || 0) > 5 ? '#cf1322' : '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="7天调用趋势" style={{ marginBottom: 24 }} loading={loading}>
        <div ref={trendChartRef} style={{ height: 300 }} />
      </Card>

      <Card title="API 端点统计" loading={loading}>
        <Table
          dataSource={endpoints}
          rowKey="id"
          columns={[
            { title: '端点', dataIndex: 'endpoint', key: 'endpoint' },
            { title: '调用次数', dataIndex: 'callCount', key: 'callCount' },
            {
              title: '错误次数',
              dataIndex: 'errorCount',
              key: 'errorCount',
              render: (v: number) => <Tag color={v > 0 ? 'red' : 'green'}>{v}</Tag>,
            },
            { title: '平均响应(ms)', dataIndex: 'avgResponseTimeMs', key: 'avgResponseTimeMs' },
            { title: '最后调用', dataIndex: 'lastCalledAt', key: 'lastCalledAt' },
          ]}
        />
      </Card>
    </div>
  );
}
