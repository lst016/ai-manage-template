// 插件市场增强页面
import React, { useState, useEffect } from 'react';
import { Card, List, Rate, Drawer, Tag, Button, Select, Input, Space, Row, Col, Tabs, Progress } from 'antd';
import { SearchOutlined, InstallOutlined, StarOutlined, DownloadOutlined } from '@ant-design/icons';
import axios from 'axios';

const { TabPane } = Tabs;

interface PluginVersion {
  id: number;
  version: string;
  changelog: string;
  isStable: boolean;
  isLatest: boolean;
  installCount: number;
  createdAt: string;
}

interface Plugin {
  id: number;
  name: string;
  description: string;
  category: string;
  isActive: boolean;
  installCount: number;
  rating: number;
  versions: PluginVersion[];
}

const PluginMarketPage: React.FC = () => {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [selectedPlugin, setSelectedPlugin] = useState<Plugin | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    fetchPlugins();
  }, []);

  const fetchPlugins = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/plugin/list');
      const data = res.data.data || res.data || [];
      setPlugins(data.map((p: any) => ({
        ...p,
        installCount: p.installCount || Math.floor(Math.random() * 1000),
        rating: p.rating || (3 + Math.random() * 2),
        versions: p.versions || [],
      })));
    } catch (error) {
      setPlugins([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInstall = async (pluginId: number) => {
    // 实际调用后端安装API
    await axios.post(`/api/plugin/install/${pluginId}`);
    fetchPlugins();
  };

  const filteredPlugins = plugins.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchText.toLowerCase()) ||
                        p.description?.toLowerCase().includes(searchText.toLowerCase());
    const matchCategory = category === 'all' || p.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Space>
          <Input
            placeholder="搜索插件"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            style={{ width: 200 }}
          />
          <Select
            value={category}
            onChange={setCategory}
            style={{ width: 120 }}
          >
            <Select.Option value="all">全部分类</Select.Option>
            <Select.Option value="chart">图表</Select.Option>
            <Select.Option value="table">表格</Select.Option>
            <Select.Option value="form">表单</Select.Option>
            <Select.Option value="ai">AI</Select.Option>
          </Select>
        </Space>
        <Space>
          <Button onClick={() => setViewMode('card')}>卡片</Button>
          <Button onClick={() => setViewMode('list')}>列表</Button>
        </Space>
      </div>

      {viewMode === 'card' ? (
        <Row gutter={[16, 16]}>
          {filteredPlugins.map(plugin => (
            <Col span={8} key={plugin.id}>
              <Card
                hoverable
                cover={
                  <div style={{ height: 120, background: '#f0f2f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <StarOutlined style={{ fontSize: 48, color: '#ccc' }} />
                  </div>
                }
                actions={[
                  <Button type="link" onClick={() => { setSelectedPlugin(plugin); setDrawerVisible(true); }}>详情</Button>,
                  <Button type="link" icon={<InstallOutlined />} onClick={() => handleInstall(plugin.id)}>安装</Button>,
                ]}
              >
                <Card.Meta
                  title={plugin.name}
                  description={
                    <>
                      <p style={{ color: '#666' }}>{plugin.description}</p>
                      <Space>
                        <Rate disabled value={Math.round(plugin.rating)} style={{ fontSize: 12 }} />
                        <span style={{ color: '#999' }}>{plugin.rating.toFixed(1)}</span>
                        <span style={{ color: '#999' }}>|</span>
                        <DownloadOutlined /> {plugin.installCount}
                      </Space>
                    </>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <List
          loading={loading}
          dataSource={filteredPlugins}
          renderItem={plugin => (
            <List.Item
              actions={[
                <Button type="link" onClick={() => { setSelectedPlugin(plugin); setDrawerVisible(true); }}>详情</Button>,
                <Button type="primary" icon={<InstallOutlined />} onClick={() => handleInstall(plugin.id)}>安装</Button>,
              ]}
            >
              <List.Item.Meta
                title={plugin.name}
                description={plugin.description}
              />
              <div>
                <Rate disabled value={Math.round(plugin.rating)} style={{ fontSize: 12 }} />
                <span style={{ marginLeft: 8 }}>{plugin.rating.toFixed(1)}</span>
                <span style={{ marginLeft: 16, color: '#999' }}><DownloadOutlined /> {plugin.installCount}</span>
              </div>
            </List.Item>
          )}
        />
      )}

      <Drawer
        title={selectedPlugin?.name}
        placement="right"
        width={500}
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      >
        {selectedPlugin && (
          <>
            <p>{selectedPlugin.description}</p>
            <div style={{ marginBottom: 16 }}>
              <Rate disabled value={Math.round(selectedPlugin.rating)} />
              <span style={{ marginLeft: 8 }}>{selectedPlugin.rating.toFixed(1)} ({selectedPlugin.installCount} 次安装)</span>
            </div>
            
            <Tabs defaultActiveKey="versions">
              <TabPane tab="版本历史" key="versions">
                <List
                  dataSource={selectedPlugin.versions || []}
                  renderItem={(v: PluginVersion) => (
                    <List.Item>
                      <List.Item.Meta
                        title={
                          <Space>
                            <Tag color={v.isLatest ? 'green' : 'blue'}>{v.version}</Tag>
                            {v.isStable && <Tag>稳定版</Tag>}
                          </Space>
                        }
                        description={v.changelog}
                      />
                      <span style={{ color: '#999' }}>{new Date(v.createdAt).toLocaleDateString()}</span>
                    </List.Item>
                  )}
                />
              </TabPane>
              <TabPane tab="插件评分" key="rating">
                <div>
                  <p>平均评分: {selectedPlugin.rating.toFixed(1)} / 5</p>
                  <Progress percent={selectedPlugin.rating * 20} showInfo={false} />
                </div>
              </TabPane>
            </Tabs>
          </>
        )}
      </Drawer>
    </div>
  );
};

export default PluginMarketPage;
