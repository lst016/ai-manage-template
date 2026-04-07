import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, message, Space, Breadcrumb } from 'antd';
import { EditOutlined, HomeOutlined } from '@ant-design/icons';
import DashboardGrid, { LayoutItem } from '../../components/dashboard/DashboardGrid';
import ChartCard from '../../components/dashboard/ChartCard';
import MetricCard from '../../components/dashboard/MetricCard';
import { dashboardApi, DashboardCard } from '../../api/dashboard';

interface CardConfig {
  id: string;
  cardType: 'chart' | 'metric' | 'table';
  title: string;
  chartConfig?: string;
  chartType?: 'bar' | 'line' | 'pie' | 'funnel';
  queryConfig?: string;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  value?: number;
  suffix?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

const ViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [dashboardName, setDashboardName] = useState('');
  const [dashboardDescription, setDashboardDescription] = useState('');
  const [cards, setCards] = useState<CardConfig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchDashboard(parseInt(id));
    }
  }, [id]);

  const fetchDashboard = async (dashboardId: number) => {
    setLoading(true);
    try {
      const res = await dashboardApi.get(dashboardId);
      const dashboard = res.data;
      if (dashboard) {
        setDashboardName(dashboard.name);
        setDashboardDescription(dashboard.description || '');
        if (dashboard.cards) {
          setCards(dashboard.cards.map((card, idx) => ({
            id: `card-${card.id || idx}`,
            cardType: card.cardType,
            title: card.title,
            chartConfig: card.chartConfig,
            queryConfig: card.queryConfig,
            positionX: card.positionX,
            positionY: card.positionY,
            width: card.width,
            height: card.height,
            chartType: 'bar' as const,
            value: 0,
            suffix: '',
            trend: 'neutral' as const,
            trendValue: '',
          })));
        }
      }
    } catch (error) {
      message.error('加载仪表盘失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const layouts = useMemo((): LayoutItem[] => {
    return cards.map(card => ({
      i: card.id,
      x: card.positionX,
      y: card.positionY,
      w: card.width,
      h: card.height,
      minW: 2,
      minH: 2,
    }));
  }, [cards]);

  const handleEdit = () => {
    if (id) {
      navigate(`/dashboard/builder/${id}`);
    }
  };

  const renderCardContent = (card: CardConfig) => {
    const cardProps = {
      title: card.title,
      chartConfig: card.chartConfig,
      queryConfig: card.queryConfig,
      chartType: card.chartType,
      showControls: false,
    };

    if (card.cardType === 'metric') {
      return (
        <MetricCard
          title={card.title}
          value={card.value || 0}
          suffix={card.suffix}
          trend={card.trend}
          trendValue={card.trendValue}
          showControls={false}
        />
      );
    }

    if (card.cardType === 'table') {
      return (
        <div style={{
          background: '#fff',
          borderRadius: 8,
          padding: 16,
          height: '100%',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}>
          <div style={{ marginBottom: 8, fontWeight: 500 }}>{card.title}</div>
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            表格内容
          </div>
        </div>
      );
    }

    return <ChartCard {...cardProps} />;
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
      }}>
        <div>
          <Breadcrumb
            items={[
              { title: <HomeOutlined /> },
              { title: '仪表盘' },
              { title: dashboardName || '加载中...' },
            ]}
          />
          <h2 style={{ margin: '8px 0 0 0' }}>{dashboardName}</h2>
          {dashboardDescription && (
            <p style={{ color: '#999', margin: 0 }}>{dashboardDescription}</p>
          )}
        </div>
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={handleEdit}
          >
            编辑
          </Button>
        </Space>
      </div>

      <DashboardGrid
        layouts={layouts}
        readOnly={true}
        loading={loading}
      >
        {cards.map(card => (
          <div key={card.id}>
            {renderCardContent(card)}
          </div>
        ))}
      </DashboardGrid>
    </div>
  );
};

export default ViewPage;
