import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button, Space, Table, Statistic, Row, Col, message, Tabs, Tag } from 'antd';
import { SearchOutlined, NodeIndexOutlined, DatabaseOutlined, BlockOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { knowledgeGraphApi, type KgGraph, type KgStats, type KgQueryResult } from '../../api/knowledgeGraph';

const { TextArea } = Input;

const GraphExplorePage: React.FC = () => {
  const [graphs, setGraphs] = useState<KgGraph[]>([]);
  const [selectedGraphId, setSelectedGraphId] = useState<number>();
  const [cypherQuery, setCypherQuery] = useState('');
  const [pathSourceId, setPathSourceId] = useState<number>();
  const [pathTargetId, setPathTargetId] = useState<number>();
  const [maxDepth, setMaxDepth] = useState(3);
  const [queryResult, setQueryResult] = useState<KgQueryResult | null>(null);
  const [stats, setStats] = useState<KgStats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadGraphs();
  }, []);

  const loadGraphs = async () => {
    try {
      const data = await knowledgeGraphApi.kgGraph.list();
      setGraphs(data);
      if (data.length > 0 && !selectedGraphId) {
        setSelectedGraphId(data[0].id);
      }
    } catch (error) {
      message.error('加载图谱列表失败');
    }
  };

  useEffect(() => {
    if (selectedGraphId) {
      loadStats(selectedGraphId);
    }
  }, [selectedGraphId]);

  const loadStats = async (graphId: number) => {
    try {
      const data = await knowledgeGraphApi.kgQuery.stats(graphId);
      setStats(data);
    } catch (error) {
      console.error('加载统计信息失败', error);
    }
  };

  const handleCypherQuery = async () => {
    if (!selectedGraphId || !cypherQuery.trim()) {
      message.warning('请输入查询语句并选择图谱');
      return;
    }
    setLoading(true);
    try {
      const result = await knowledgeGraphApi.kgQuery.query(selectedGraphId, cypherQuery);
      setQueryResult(result);
      message.success('查询完成');
    } catch (error) {
      message.error('查询执行失败');
    } finally {
      setLoading(false);
    }
  };

  const handlePathQuery = async () => {
    if (!selectedGraphId || !pathSourceId || !pathTargetId) {
      message.warning('请填写完整路径查询参数');
      return;
    }
    setLoading(true);
    try {
      const result = await knowledgeGraphApi.kgQuery.path(selectedGraphId, {
        sourceEntityId: pathSourceId,
        targetEntityId: pathTargetId,
        maxDepth,
      });
      setQueryResult(result);
      message.success('路径查询完成');
    } catch (error) {
      message.error('路径查询失败');
    } finally {
      setLoading(false);
    }
  };

  const graphOptions = graphs.map((g) => ({ value: g.id, label: g.name }));

  const entityColumns: ColumnsType<any> = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '名称', dataIndex: 'name' },
    { title: '类型', dataIndex: 'entityType', render: (type) => <Tag>{type}</Tag> },
  ];

  const relationColumns: ColumnsType<any> = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '源实体ID', dataIndex: 'sourceEntityId' },
    { title: '关系类型', dataIndex: 'relationType' },
    { title: '目标实体ID', dataIndex: 'targetEntityId' },
  ];

  const tabItems = [
    {
      key: 'cypher',
      label: 'CYPHER 查询',
      children: (
        <div>
          <Form layout="vertical">
            <Form.Item label="CYPHER 语句">
              <TextArea
                rows={4}
                value={cypherQuery}
                onChange={(e) => setCypherQuery(e.target.value)}
                placeholder="MATCH (n)-[r]->(m) RETURN n, r, m LIMIT 100"
              />
            </Form.Item>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleCypherQuery} loading={loading}>
              执行查询
            </Button>
          </Form>
        </div>
      ),
    },
    {
      key: 'path',
      label: '路径查询',
      children: (
        <div>
          <Form layout="vertical">
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="源实体 ID">
                  <Input type="number" value={pathSourceId} onChange={(e) => setPathSourceId(Number(e.target.value))} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="目标实体 ID">
                  <Input type="number" value={pathTargetId} onChange={(e) => setPathTargetId(Number(e.target.value))} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="最大深度">
                  <Input type="number" value={maxDepth} onChange={(e) => setMaxDepth(Number(e.target.value))} min={1} max={10} />
                </Form.Item>
              </Col>
            </Row>
            <Button type="primary" icon={<NodeIndexOutlined />} onClick={handlePathQuery} loading={loading}>
              查询路径
            </Button>
          </Form>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="图谱总数"
              value={stats?.totalGraphs || graphs.length}
              prefix={<DatabaseOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="实体总数"
              value={stats?.totalNodes || 0}
              prefix={<BlockOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="关系总数"
              value={stats?.totalEdges || 0}
              prefix={<NodeIndexOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Form.Item label="选择图谱" style={{ marginBottom: 0 }}>
              <Select
                value={selectedGraphId}
                onChange={setSelectedGraphId}
                options={graphOptions}
                placeholder="选择图谱"
              />
            </Form.Item>
          </Card>
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8 }}>
          <strong>实体类型分布</strong>
        </div>
        <Space wrap>
          {stats?.entityTypes &&
            Object.entries(stats.entityTypes).map(([type, count]) => (
              <Tag key={type} color="blue">
                {type}: {count}
              </Tag>
            ))}
        </Space>
      </Card>

      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8 }}>
          <strong>关系类型分布</strong>
        </div>
        <Space wrap>
          {stats?.relationTypes &&
            Object.entries(stats.relationTypes).map(([type, count]) => (
              <Tag key={type} color="green">
                {type}: {count}
              </Tag>
            ))}
        </Space>
      </Card>

      <Card title="图谱探索">
        <Tabs items={tabItems} />

        {queryResult && (
          <div style={{ marginTop: 24 }}>
            <Row gutter={16}>
              <Col span={12}>
                <Card title="查询结果 - 实体" size="small">
                  <Table
                    size="small"
                    dataSource={queryResult.nodes}
                    columns={entityColumns}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    scroll={{ y: 300 }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card title="查询结果 - 关系" size="small">
                  <Table
                    size="small"
                    dataSource={queryResult.edges}
                    columns={relationColumns}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    scroll={{ y: 300 }}
                  />
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </Card>
    </div>
  );
};

export default GraphExplorePage;
