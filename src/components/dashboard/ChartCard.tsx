import { useState, useEffect } from 'react';
import { Card, Empty, Spin } from 'antd';
import ReactECharts from 'echarts-for-react';
import { DashboardCard, dashboardApi } from '@/api/dashboard';

interface Props {
  card: DashboardCard;
}

export default function ChartCard({ card }: Props) {
  const [loading, setLoading] = useState(false);
  const [option, setOption] = useState<any>(null);

  useEffect(() => {
    loadChartData();
  }, [card]);

  const loadChartData = async () => {
    if (!card.chartConfig) return;
    try {
      setLoading(true);
      const config = card.chartConfig;
      if (config.datasourceId && config.query) {
        const data = await dashboardApi.query(config.dashboardId || 0, config.query) as { labels?: unknown[]; values?: unknown[] };
        setOption(buildChartOption(data, config.chartType || 'bar'));
      }
    } catch (e) {
      console.error('Chart data load failed', e);
    } finally {
      setLoading(false);
    }
  };

  const buildChartOption = (data: { labels?: unknown[]; values?: unknown[] }, chartType: string) => {
    return {
      title: { text: card.title },
      tooltip: {},
      xAxis: { type: 'category', data: data.labels || [] },
      yAxis: { type: 'value' },
      series: [{
        type: chartType,
        data: data.values || [],
        itemStyle: { color: '#5470c6' },
      }],
    };
  };

  return (
    <Card
      title={card.title}
      size="small"
      extra={<span className="card-drag-handle" style={{ cursor: 'move' }}>⋮⋮</span>}
    >
      <Spin spinning={loading}>
        {option ? (
          <ReactECharts option={option} style={{ height: 200 }} />
        ) : (
          <Empty description="暂无数据" />
        )}
      </Spin>
    </Card>
  );
}
