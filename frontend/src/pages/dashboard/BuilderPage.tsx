import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Input, Button, message, Card, Row, Col, Space, Typography, Dropdown, Modal, Form, Select } from 'antd';
import { SaveOutlined, PlusOutlined, DashboardOutlined, BarChartOutlined, LineChartOutlined, PieChartOutlined, FunnelChartOutlined, NumberOutlined } from '@ant-design/icons';
import DashboardGrid, { LayoutItem } from '../../components/dashboard/DashboardGrid';
import ChartCard from '../../components/dashboard/ChartCard';
import MetricCard from '../../components/dashboard/MetricCard';
import { dashboardApi, Dashboard, DashboardCard } from '../../api/dashboard';

const { Title } = Typography;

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

const BuilderPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [dashboardName, setDashboardName] = useState('新建仪表盘');
  const [dashboardDescription, setDashboardDescription] = useState('');
  const [cards, setCards] = useState<CardConfig[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingCard, setEditingCard] = useState<CardConfig | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [form] = Form.useForm();

  const isEditMode = Boolean(id);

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
            chartType: 'bar',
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

  const handleLayoutChange = useCallback((newLayouts: LayoutItem[]) => {
    setCards(prevCards =>
      prevCards.map(card => {
        const layoutItem = newLayouts.find(l => l.i === card.id);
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
      })
    );
  }, []);

  const addCard = (type: 'chart' | 'metric' | 'table', chartType?: 'bar' | 'line' | 'pie' | 'funnel') => {
    const newCard: CardConfig = {
      id: `card-${Date.now()}`,
      cardType: type,
      title: type === 'chart' ? `${chartType} 图表` : type === 'metric' ? '指标卡片' : '表格',
      positionX: 0,
      positionY: Infinity,
      width: type === 'metric' ? 2 : 4,
      height: type === 'metric' ? 2 : 3,
      chartType: chartType,
      chartConfig: undefined,
      queryConfig: undefined,
    };

    if (type === 'metric') {
      newCard.value = 0;
      newCard.suffix = '';
      newCard.trend = 'neutral';
      newCard.trendValue = '';
    }

    setCards(prev => [...prev, newCard]);
    message.success(`已添加 ${type === 'chart' ? chartType + ' 图表' : type === 'metric' ? '指标卡片' : '表格'}`);
  };

  const handleDeleteCard = (cardId: string) => {
    setCards(prev => prev.filter(card => card.id !== cardId));
    message.success('已删除卡片');
  };

  const handleSave = async () => {
    if (!dashboardName.trim()) {
      message.warning('请输入仪表盘名称');
      return;
    }

    setSaving(true);
    try {
      const dashboardData: Partial<Dashboard> = {
        name: dashboardName,
        description: dashboardDescription,
        layoutConfig: JSON.stringify(layouts),
        cards: cards.map(card => ({
          cardType: card.cardType,
          title: card.title,
          chartConfig: card.chartConfig,
          queryConfig: card.queryConfig,
          positionX: card.positionX,
          positionY: card.positionY,
          width: card.width,
          height: card.height,
        })),
      };

      if (isEditMode && id) {
        await dashboardApi.update(parseInt(id), dashboardData);
        message.success('仪表盘已更新');
      } else {
        const res = await dashboardApi.create(dashboardData);
        message.success('仪表盘已创建');
        navigate(`/dashboard/view/${res.data.id}`, { replace: true });
      }
    } catch (error) {
      message.error('保存失败');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (card: CardConfig) => {
    setEditingCard(card);
    form.setFieldsValue({
      title: card.title,
      chartType: card.chartType || 'bar',
      chartConfig: card.chartConfig,
      queryConfig: card.queryConfig,
      value: card.value,
      suffix: card.suffix,
      trend: card.trend,
      trendValue: card.trendValue,
    });
    setEditModalVisible(true);
  };

  const handleEditOk = () => {
    form.validateFields().then(values => {
      setCards(prev =>
        prev.map(card =>
          card.id === editingCard?.id
            ? {
                ...card,
                title: values.title,
                chartType: values.chartType,
                chartConfig: values.chartConfig,
                queryConfig: values.queryConfig,
                value: values.value,
                suffix: values.suffix,
                trend: values.trend,
                trendValue: values.trendValue,
              }
            : card
        )
      );
      setEditModalVisible(false);
      setEditingCard(null);
      form.resetFields();
      message.success('卡片已更新');
    });
  };

  const chartMenuItems = [
    { key: 'bar', icon: <BarChartOutlined />, label: '柱状图' },
    { key: 'line', icon: <LineChartOutlined />, label: '折线图' },
    { key: 'pie', icon: <PieChartOutlined />, label: '饼图' },
    { key: 'funnel', icon: <FunnelChartOutlined />, label: '漏斗图' },
  ];

  const renderCardContent = (card: CardConfig) => {
    const cardProps = {
      title: card.title,
      chartConfig: card.chartConfig,
      queryConfig: card.queryConfig,
      chartType: card.chartType,
      onDelete: () => handleDeleteCard(card.id),
      onRefresh: () => message.info('刷新数据'),
      showControls: true,
    };

    if (card.cardType === 'metric') {
      return (
        <MetricCard
          title={card.title}
          value={card.value || 0}
          suffix={card.suffix}
          trend={card.trend}
          trendValue={card.trendValue}
          onDelete={() => handleDeleteCard(card.id)}
          onRefresh={() => message.info('刷新数据')}
          showControls={true}
        />
      );
    }

    if (card.cardType === 'table') {
      return (
        <Card
          title={card.title}
          extra={
            <Space>
              <Button type="text" icon={<DashboardOutlined />} onClick={() => openEditModal(card)} size="small">编辑</Button>
              <Button type="text" danger icon={null} onClick={() => handleDeleteCard(card.id)} size="small">删除</Button>
            </Space>
          }
        >
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            表格内容
          </div>
        </Card>
      );
    }

    return <ChartCard {...cardProps} />;
  };

  return (
    <div style={{ padding: 24 }}>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space size="large">
              <Input
                value={dashboardName}
                onChange={e => setDashboardName(e.target.value)}
                placeholder="仪表盘名称"
                style={{ width: 300 }}
                size="large"
              />
              <Input
                value={dashboardDescription}
                onChange={e => setDashboardDescription(e.target.value)}
                placeholder="仪表盘描述（可选）"
                style={{ width: 300 }}
              />
            </Space>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSave}
                loading={saving}
              >
                {isEditMode ? '保存更改' : '创建仪表盘'}
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Row gutter={16}>
        <Col span={4}>
          <Card title="组件面板" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Dropdown
                menu={{
                  items: chartMenuItems,
                  onClick: ({ key }) => addCard('chart', key as 'bar' | 'line' | 'pie' | 'funnel'),
                }}
                trigger={['click']}
              >
                <Button icon={<BarChartOutlined />} block>添加图表</Button>
              </Dropdown>
              <Button icon={<NumberOutlined />} onClick={() => addCard('metric')} block>
                添加指标
              </Button>
              <Button icon={<DashboardOutlined />} onClick={() => addCard('table')} block>
                添加表格
              </Button>
            </Space>
          </Card>
        </Col>
        <Col span={20}>
          <Card bodyStyle={{ padding: 0 }}>
            <DashboardGrid
              layouts={layouts}
              onLayoutChange={handleLayoutChange}
              loading={loading}
            >
              {cards.map(card => (
                <div key={card.id}>
                  {renderCardContent(card)}
                </div>
              ))}
            </DashboardGrid>
          </Card>
        </Col>
      </Row>

      <Modal
        title="编辑卡片"
        open={editModalVisible}
        onOk={handleEditOk}
        onCancel={() => {
          setEditModalVisible(false);
          setEditingCard(null);
          form.resetFields();
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          {editingCard?.cardType === 'chart' && (
            <>
              <Form.Item name="chartType" label="图表类型">
                <Select>
                  <Select.Option value="bar">柱状图</Select.Option>
                  <Select.Option value="line">折线图</Select.Option>
                  <Select.Option value="pie">饼图</Select.Option>
                  <Select.Option value="funnel">漏斗图</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item name="chartConfig" label="图表配置 (JSON)">
                <Input.TextArea rows={4} placeholder='{"tooltip":{"trigger":"axis"}}' />
              </Form.Item>
              <Form.Item name="queryConfig" label="查询配置 (JSON)">
                <Input.TextArea rows={4} placeholder='{"data":[{"name":"A","value":100}]}' />
              </Form.Item>
            </>
          )}
          {editingCard?.cardType === 'metric' && (
            <>
              <Form.Item name="value" label="数值">
                <Input type="number" />
              </Form.Item>
              <Form.Item name="suffix" label="后缀">
                <Input placeholder="如: %, 元, 人" />
              </Form.Item>
              <Form.Item name="trend" label="趋势">
                <Select>
                  <Select.Option value="up">上升</Select.Option>
                  <Select.Option value="down">下降</Select.Option>
                  <Select.Option value="neutral">持平</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item name="trendValue" label="对比值">
                <Input placeholder="如: +10%, -5%" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default BuilderPage;
