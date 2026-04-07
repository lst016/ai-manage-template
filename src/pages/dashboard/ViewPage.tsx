import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spin, Button, Space } from 'antd';
import { LeftOutlined, ExpandOutlined, ReloadOutlined } from '@ant-design/icons';
import { dashboardApi, Dashboard, DashboardCard } from '@/api/dashboard';
import DashboardGrid from '@/components/dashboard/DashboardGrid';
import { definePageMeta } from '@/hooks';

definePageMeta({
  path: '/dashboard/view/:id',
  title: '仪表盘预览',
  parent: '/dashboard/builder',
  i18n: {
    zh: { title: '仪表盘预览' },
    en: { title: 'Dashboard View' },
  },
});

export default function ViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [cards, setCards] = useState<DashboardCard[]>([]);

  useEffect(() => {
    if (id) loadDashboard(Number(id));
  }, [id]);

  const loadDashboard = async (dashboardId: number) => {
    try {
      const res = await dashboardApi.getById(dashboardId);
      if (res.data) {
        setDashboard(res.data);
        const cardsRes = await dashboardApi.getCards(dashboardId);
        setCards(cardsRes.data || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (id) loadDashboard(Number(id));
  };

  const handleFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    }
  };

  if (loading) return <Spin />;

  if (!dashboard) return <div>仪表盘不存在</div>;

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<LeftOutlined />} onClick={() => navigate(-1)}>
            返回
          </Button>
          <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
            刷新
          </Button>
          <Button icon={<ExpandOutlined />} onClick={handleFullscreen}>
            全屏
          </Button>
        </Space>
        <span style={{ marginLeft: 16, fontSize: 18, fontWeight: 600 }}>
          {dashboard.name}
        </span>
        {dashboard.description && (
          <span style={{ marginLeft: 8, color: '#666' }}>
            - {dashboard.description}
          </span>
        )}
      </div>
      <DashboardGrid
        dashboard={dashboard}
        cards={cards}
        onLayoutChange={() => {}}
        onSave={() => {}}
        editable={false}
      />
    </div>
  );
}
