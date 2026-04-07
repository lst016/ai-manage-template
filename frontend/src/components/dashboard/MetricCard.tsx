import React from 'react';
import { Card, Button, Space, Statistic } from 'antd';
import { ReloadOutlined, DeleteOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

export interface MetricCardProps {
  title?: string;
  value: number | string;
  suffix?: string;
  prefix?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string | number;
  onDelete?: () => void;
  onRefresh?: () => void;
  showControls?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  suffix,
  prefix,
  trend = 'neutral',
  trendValue,
  onDelete,
  onRefresh,
  showControls = true,
}) => {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <ArrowUpOutlined style={{ color: '#52c41a' }} />;
      case 'down':
        return <ArrowDownOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return '#52c41a';
      case 'down':
        return '#ff4d4f';
      default:
        return 'inherit';
    }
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
      styles={{ body: { height: 'calc(100% - 52px)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }}
      style={{ height: '100%' }}
    >
      <Statistic
        value={value}
        suffix={suffix}
        prefix={prefix}
        valueStyle={{
          fontSize: 36,
          fontWeight: 'bold',
          color: getTrendColor(),
        }}
        extra={
          trendValue !== undefined && (
            <div style={{ marginTop: 8, fontSize: 14, color: getTrendColor() }}>
              {getTrendIcon()} {trendValue}
            </div>
          )
        }
      />
    </Card>
  );
};

export default MetricCard;
