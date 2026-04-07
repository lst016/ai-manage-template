import React, { useMemo } from 'react';
import { Card, Spin, Button, Space } from 'antd';
import { ReloadOutlined, DeleteOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { BarChart } from '@/pages/aiDynamic/components/charts/BarChart';
import { LineChart } from '@/pages/aiDynamic/components/charts/LineChart';
import { PieChart } from '@/pages/aiDynamic/components/charts/PieChart';
import { FunnelChart } from '@/pages/aiDynamic/components/charts/FunnelChart';

export interface ChartCardProps {
  title?: string;
  chartConfig?: string;
  queryConfig?: string;
  chartType?: 'bar' | 'line' | 'pie' | 'funnel';
  onDelete?: () => void;
  onRefresh?: () => void;
  loading?: boolean;
  showControls?: boolean;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  chartConfig,
  chartType = 'bar',
  onDelete,
  onRefresh,
  loading = false,
  showControls = true,
}) => {
  const parsedConfig = useMemo(() => {
    if (!chartConfig) return null;
    try {
      return JSON.parse(chartConfig);
    } catch {
      return null;
    }
  }, [chartConfig]);

  const parsedQueryConfig = useMemo(() => {
    if (!queryConfig) return null;
    try {
      return JSON.parse(queryConfig);
    } catch {
      return null;
    }
  }, [queryConfig]);

  const renderChart = () => {
    if (!parsedConfig) {
      const mockData = parsedQueryConfig?.data || [
        { name: 'A', value: 100 },
        { name: 'B', value: 200 },
        { name: 'C', value: 150 },
      ];

      switch (chartType) {
        case 'bar':
          return <BarChart data={mockData} xField="name" yFields={['value']} title={title} />;
        case 'line':
          return <LineChart data={mockData} xField="name" yFields={['value']} title={title} />;
        case 'pie':
          return <PieChart data={mockData} nameField="name" valueField="value" title={title} />;
        case 'funnel':
          return <FunnelChart data={mockData} nameField="name" valueField="value" title={title} />;
        default:
          return <BarChart data={mockData} xField="name" yFields={['value']} title={title} />;
      }
    }

    return (
      <ReactECharts
        option={parsedConfig}
        style={{ height: '100%', minHeight: 300 }}
        opts={{ renderer: 'canvas' }}
      />
    );
  };

  return (
    <Card
      title={title}
      extra={
        showControls && (
          <Space>
            {onRefresh && (
              <Button
                type="text"
                icon={<ReloadOutlined />}
                onClick={onRefresh}
                size="small"
              />
            )}
            {onDelete && (
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={onDelete}
                size="small"
              />
            )}
          </Space>
        )
      }
      styles={{ body: { height: 'calc(100% - 52px)', padding: 12 } }}
      style={{ height: '100%' }}
    >
      <div style={{ height: '100%', position: 'relative' }}>
        {loading ? (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}>
            <Spin />
          </div>
        ) : (
          renderChart()
        )}
      </div>
    </Card>
  );
};

export default ChartCard;
