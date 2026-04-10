import React, { useState, useEffect } from 'react';
import {
  Button, Card, Col, Descriptions, Drawer, Empty, Form, Input, InputNumber,
  message, Modal, Rate, Row, Select, Space, Tag, Typography,
} from 'antd';
import {
  AppstoreOutlined, InstallOutlined, PlusOutlined, StarOutlined, TrophyOutlined,
} from '@ant-design/icons';
import {
  MarketplaceAgent, MarketplaceCategory, marketplaceAgentApi,
} from '../../api/marketplaceAgent';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const PRICE_TYPE_OPTIONS = [
  { value: '0', label: '免费' },
  { value: '1', label: '付费' },
];

export default function AgentMarketplacePage() {
  const [agents, setAgents] = useState<MarketplaceAgent[]>([]);
  const [featured, setFeatured] = useState<MarketplaceAgent[]>([]);
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const [publishVisible, setPublishVisible] = useState(false);
  const [publishForm] = Form.useForm();
  const [publishLoading, setPublishLoading] = useState(false);

  const [detailVisible, setDetailVisible] = useState(false);
  const [detailAgent, setDetailAgent] = useState<MarketplaceAgent | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [agRes, catRes, featRes] = await Promise.all([
        marketplaceAgentApi.listAgents(),
        marketplaceAgentApi.listCategories(),
        marketplaceAgentApi.listFeatured(),
      ]);
      setAgents(agRes.data || []);
      setCategories(catRes.data || []);
      setFeatured(featRes.data || []);
    } catch {
      message.error('获取市场数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    if (!selectedCategory) {
      marketplaceAgentApi.listAgents().then((res) => setAgents(res.data || []));
    } else {
      marketplaceAgentApi.listByCategory(selectedCategory).then((res) => setAgents(res.data || []));
    }
  }, [selectedCategory]);

  const handlePublish = async () => {
    try {
      const values = await publishForm.validateFields();
      setPublishLoading(true);
      await marketplaceAgentApi.publish(values as any);
      message.success('发布成功');
      setPublishVisible(false);
      publishForm.resetFields();
      fetchAll();
    } catch {} finally {
      setPublishLoading(false);
    }
  };

  const handleInstall = async (agent: MarketplaceAgent) => {
    try {
      await marketplaceAgentApi.install(agent.id!);
      message.success('安装成功');
      fetchAll();
    } catch {
      message.error('安装失败');
    }
  };

  const handleRate = async (agent: MarketplaceAgent, value: number) => {
    try {
      await marketplaceAgentApi.rate(agent.id!, value);
      message.success('评分成功');
      fetchAll();
    } catch {
      message.error('评分失败');
    }
  };

  const openDetail = (agent: MarketplaceAgent) => {
    setDetailAgent(agent);
    setDetailVisible(true);
  };

  const renderAgentCard = (agent: MarketplaceAgent) => (
    <Card
      key={agent.id}
      hoverable
      style={{ width: '100%' }}
      cover={
        <div style={{
          height: 120,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 40,
        }}>
          <AppstoreOutlined />
        </div>
      }
      actions={[
        <Button
          key="install"
          type="text"
          icon={<InstallOutlined />}
          onClick={() => handleInstall(agent)}
          disabled={agent.isInstalled}
        >
          {agent.isInstalled ? '已安装' : '安装'}
        </Button>,
        <Rate
          key="rate"
          value={agent.rating || 0}
          onChange={(val) => handleRate(agent, val)}
          allowHalf
          style={{ fontSize: 14 }}
        />,
      ]}
    >
      <Card.Meta
        title={
          <Space>
            {agent.name}
            {agent.isFeatured && <Tag color="gold" icon={<TrophyOutlined />}>精选</Tag>}
          </Space>
        }
        description={
          <Paragraph ellipsis={{ rows: 2 }} style={{ margin: 0, fontSize: 12, color: '#888' }}>
            {agent.description || '暂无描述'}
          </Paragraph>
        }
      />
      <Row justify="space-between" style={{ marginTop: 12 }}>
        <Tag color="blue">{agent.category}</Tag>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {agent.installCount || 0} 安装
        </Text>
        <Text type={agent.price === 0 ? 'success' : 'warning'} style={{ fontSize: 12 }}>
          {agent.price === 0 ? '免费' : `¥${agent.price}`}
        </Text>
      </Row>
    </Card>
  );

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Agent 市场</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setPublishVisible(true)}>
          发布 Agent
        </Button>
      </Row>

      {/* Featured */}
      {featured.length > 0 && (
        <>
          <Title level={5} style={{ marginBottom: 8 }}><TrophyOutlined /> 精选推荐</Title>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {featured.map((agent) => (
              <Col span={6} key={agent.id}>
                {renderAgentCard({ ...agent, isFeatured: true })}
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* Category Filter */}
      <Space wrap style={{ marginBottom: 16 }}>
        <Tag
          color={selectedCategory === '' ? 'blue' : 'default'}
          onClick={() => setSelectedCategory('')}
          style={{ cursor: 'pointer' }}
        >
          全部
        </Tag>
        {categories.map((cat) => (
          <Tag
            key={cat.name}
            color={selectedCategory === cat.name ? 'blue' : 'default'}
            onClick={() => setSelectedCategory(cat.name)}
            style={{ cursor: 'pointer' }}
          >
            {cat.name} ({cat.count || 0})
          </Tag>
        ))}
      </Space>

      {/* Agent Grid */}
      <Row gutter={[16, 16]}>
        {agents.length === 0 ? (
          <Col span={24}><Empty description="暂无 Agent" /></Col>
        ) : (
          agents.map((agent) => (
            <Col span={6} key={agent.id}>
              {renderAgentCard(agent)}
            </Col>
          ))
        )}
      </Row>

      {/* Publish Drawer */}
      <Drawer
        title="发布 Agent 到市场"
        open={publishVisible}
        onClose={() => setPublishVisible(false)}
        width={480}
        extra={
          <Space>
            <Button onClick={() => setPublishVisible(false)}>取消</Button>
            <Button type="primary" loading={publishLoading} onClick={handlePublish}>
              发布
            </Button>
          </Space>
        }
      >
        <Form form={publishForm} layout="vertical">
          <Form.Item name="agentId" label="Agent ID" rules={[{ required: true, message: '请输入 Agent ID' }]}>
            <Input type="number" placeholder="请输入 Agent ID" />
          </Form.Item>
          <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="Agent 名称" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select
              placeholder="选择分类"
              options={categories.map((c) => ({ value: c.name, label: c.name }))}
            />
          </Form.Item>
          <Form.Item name="price" label="价格" initialValue={0}>
            <InputNumber min={0} precision={2} style={{ width: '100%' }} placeholder="0 表示免费" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} placeholder="描述信息" />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Detail Drawer */}
      <Drawer
        title={detailAgent?.name}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        width={520}
      >
        {detailAgent && (
          <>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="名称">{detailAgent.name}</Descriptions.Item>
              <Descriptions.Item label="分类">
                <Tag color="blue">{detailAgent.category}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="价格">
                {detailAgent.price === 0 ? '免费' : `¥${detailAgent.price}`}
              </Descriptions.Item>
              <Descriptions.Item label="评分">
                <Rate disabled value={detailAgent.rating || 0} allowHalf />
              </Descriptions.Item>
              <Descriptions.Item label="安装数">{detailAgent.installCount || 0}</Descriptions.Item>
              <Descriptions.Item label="描述">{detailAgent.description || '-'}</Descriptions.Item>
            </Descriptions>
            <Row style={{ marginTop: 16 }}>
              <Button
                type="primary"
                icon={<InstallOutlined />}
                onClick={() => { handleInstall(detailAgent); setDetailVisible(false); }}
                disabled={detailAgent.isInstalled}
              >
                {detailAgent.isInstalled ? '已安装' : '安装 Agent'}
              </Button>
            </Row>
          </>
        )}
      </Drawer>
    </div>
  );
}
