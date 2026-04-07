import { Card, Statistic, Space } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { DashboardCard } from '@/api/dashboard';

interface Props {
  card: DashboardCard;
}

export default function MetricCard({ card }: Props) {
  const config = card.chartConfig || {};

  const value = config.value || 0;
  const trend = config.trend || 'up'; // 'up' | 'down' | 'neutral'
  const prefix = config.prefix || undefined;
  const suffix = config.suffix || '';

  const getTrendIcon = () => {
    if (trend === 'up') return <ArrowUpOutlined style={{ color: '#52c41a' }} />;
    if (trend === 'down') return <ArrowDownOutlined style={{ color: '#ff4d4f' }} />;
    return null;
  };

  const trendColor = trend === 'up' ? '#52c41a' : trend === 'down' ? '#ff4d4f' : undefined;

  return (
    <Card
      size="small"
      extra={<span className="card-drag-handle" style={{ cursor: 'move' }}>⋮⋮</span>}
    >
      <Space direction="vertical" size={4}>
        <div style={{ color: '#999', fontSize: 12 }}>{card.title}</div>
        <Space>
          <Statistic
            value={value}
            suffix={suffix}
            prefix={prefix}
            valueStyle={{ color: trendColor, fontSize: 24 }}
          />
          {getTrendIcon()}
        </Space>
      </Space>
    </Card>
  );
}
