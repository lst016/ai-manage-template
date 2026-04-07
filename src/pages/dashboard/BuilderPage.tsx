import { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Modal, Form, Input, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { dashboardApi, Dashboard, DashboardCard } from '@/api/dashboard';
import DashboardGrid from '@/components/dashboard/DashboardGrid';
import { definePageMeta } from '@/hooks';
import type { Layout, LayoutItem } from 'react-grid-layout';

definePageMeta({
  path: '/dashboard/builder',
  title: '仪表盘构建器',
  icon: '🏗️',
  parent: 'data',
  i18n: {
    zh: { title: '仪表盘构建器' },
    en: { title: 'Dashboard Builder' },
  },
});

export default function BuilderPage() {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [currentDashboard, setCurrentDashboard] = useState<Dashboard | null>(null);
  const [cards, setCards] = useState<DashboardCard[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadDashboards();
  }, []);

  const loadDashboards = async () => {
    const res = await dashboardApi.list();
    if (res.data) setDashboards(res.data);
  };

  const handleCreate = async (values: any) => {
    const res = await dashboardApi.create(values);
    if (res.data?.id) {
      message.success('创建成功');
      setModalVisible(false);
      loadDashboards();
    }
  };

  const handleLayoutChange = (layout: Layout) => {
    // layout is readonly LayoutItem[]
    // Update card positions from layout
    const updatedCards = cards.map((card, index) => {
      const layoutItem = layout.find((l: LayoutItem) => l.i === String(card.id || index));
      if (layoutItem) {
        return {
          ...card,
          positionX: layoutItem.x,
          positionY: layoutItem.y,
          width: layoutItem.w,
          height: layoutItem.h,
        };
      }
      return card;
    });
    setCards(updatedCards);
  };

  const handleSaveLayout = async () => {
    if (!currentDashboard?.id) return;
    const layout = JSON.stringify(cards.map((c) => ({
      id: c.id,
      positionX: c.positionX,
      positionY: c.positionY,
      width: c.width,
      height: c.height,
    })));
    await dashboardApi.update(currentDashboard.id, { 
      ...currentDashboard, 
      layoutConfig: layout 
    });
    message.success('保存成功');
  };

  const handleSelectDashboard = async (d: Dashboard) => {
    setCurrentDashboard(d);
    if (d.id) {
      const res = await dashboardApi.getCards(d.id);
      if (res.data) {
        setCards(res.data);
      } else {
        setCards([]);
      }
    }
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <h2>仪表盘构建器</h2>
        </Col>
        <Col span={12} style={{ textAlign: 'right' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
            新建仪表盘
          </Button>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={6}>
          <Card title="我的仪表盘" size="small">
            {dashboards.map((d, index) => (
              <Card.Grid
                key={d.id || index}
                style={{ width: '100%', cursor: 'pointer' }}
                onClick={() => handleSelectDashboard(d)}
              >
                <div style={{ fontWeight: d.id === currentDashboard?.id ? 600 : 400 }}>
                  {d.name}
                </div>
              </Card.Grid>
            ))}
          </Card>
        </Col>
        <Col span={18}>
          {currentDashboard ? (
            <DashboardGrid
              dashboard={currentDashboard}
              cards={cards}
              onLayoutChange={handleLayoutChange}
              onSave={handleSaveLayout}
              editable={true}
            />
          ) : (
            <Card>
              <div style={{ textAlign: 'center', color: '#999' }}>
                请从左侧选择一个仪表盘，或创建新的
              </div>
            </Card>
          )}
        </Col>
      </Row>

      <Modal
        title="新建仪表盘"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
