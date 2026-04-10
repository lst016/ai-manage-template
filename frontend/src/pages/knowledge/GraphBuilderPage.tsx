import React, { useState, useEffect } from 'react';
import { Layout, Card, Table, Button, Space, Modal, Form, Input, Select, message, Drawer, Empty } from 'antd';
import { PlusOutlined, DeleteOutlined, DatabaseOutlined, NodeIndexOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import GraphCanvas from '../../components/knowledge/GraphCanvas';
import EntityPanel from '../../components/knowledge/EntityPanel';
import RelationPanel from '../../components/knowledge/RelationPanel';
import { knowledgeGraphApi, type KgGraph, type KgEntity, type KgRelation } from '../../api/knowledgeGraph';

const { Content, Sider } = Layout;

const ENTITY_TYPES = [
  { value: 'PERSON', label: '人物' },
  { value: 'ORG', label: '组织' },
  { value: 'PLACE', label: '地点' },
  { value: 'EVENT', label: '事件' },
  { value: 'CONCEPT', label: '概念' },
];

const GraphBuilderPage: React.FC = () => {
  const [graphs, setGraphs] = useState<KgGraph[]>([]);
  const [selectedGraph, setSelectedGraph] = useState<KgGraph | null>(null);
  const [entities, setEntities] = useState<KgEntity[]>([]);
  const [relations, setRelations] = useState<KgRelation[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<KgEntity | null>(null);
  const [loading, setLoading] = useState(false);
  const [graphModalOpen, setGraphModalOpen] = useState(false);
  const [entityModalOpen, setEntityModalOpen] = useState(false);
  const [siderCollapsed, setSiderCollapsed] = useState(false);

  const [graphForm] = Form.useForm();
  const [entityForm] = Form.useForm();

  const loadGraphs = async () => {
    try {
      const data = await knowledgeGraphApi.kgGraph.list();
      setGraphs(data);
    } catch (error) {
      message.error('加载图谱列表失败');
    }
  };

  const loadGraphData = async (graph: KgGraph) => {
    setLoading(true);
    try {
      const [entityData, relationData] = await Promise.all([
        knowledgeGraphApi.kgEntity.list(graph.id!),
        knowledgeGraphApi.kgRelation.list(graph.id!),
      ]);
      setEntities(entityData);
      setRelations(relationData);
      setSelectedEntity(null);
    } catch (error) {
      message.error('加载图谱数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGraphs();
  }, []);

  const handleSelectGraph = (graph: KgGraph) => {
    setSelectedGraph(graph);
    loadGraphData(graph);
  };

  const handleCreateGraph = async (values: { name: string; description?: string }) => {
    try {
      await knowledgeGraphApi.kgGraph.create(values);
      message.success('图谱创建成功');
      setGraphModalOpen(false);
      graphForm.resetFields();
      loadGraphs();
    } catch (error) {
      message.error('创建图谱失败');
    }
  };

  const handleDeleteGraph = async (id: number) => {
    try {
      await knowledgeGraphApi.kgGraph.delete(id);
      message.success('图谱删除成功');
      if (selectedGraph?.id === id) {
        setSelectedGraph(null);
        setEntities([]);
        setRelations([]);
      }
      loadGraphs();
    } catch (error) {
      message.error('删除图谱失败');
    }
  };

  const handleAddEntity = async (values: { name: string; entityType: string; properties?: Record<string, any> }) => {
    if (!selectedGraph) return;
    try {
      await knowledgeGraphApi.kgEntity.add({
        graphId: selectedGraph.id!,
        ...values,
      });
      message.success('实体添加成功');
      setEntityModalOpen(false);
      entityForm.resetFields();
      loadGraphData(selectedGraph);
    } catch (error) {
      message.error('添加实体失败');
    }
  };

  const handleUpdateEntity = async (id: number, data: Partial<KgEntity>) => {
    try {
      await knowledgeGraphApi.kgEntity.update(id, data);
      if (selectedGraph) {
        loadGraphData(selectedGraph);
      }
    } catch (error) {
      message.error('更新实体失败');
    }
  };

  const handleDeleteEntity = async (id: number) => {
    try {
      await knowledgeGraphApi.kgEntity.delete(id);
      message.success('实体删除成功');
      if (selectedEntity?.id === id) {
        setSelectedEntity(null);
      }
      if (selectedGraph) {
        loadGraphData(selectedGraph);
      }
    } catch (error) {
      message.error('删除实体失败');
    }
  };

  const handleAddRelation = async (data: Partial<KgRelation>) => {
    try {
      await knowledgeGraphApi.kgRelation.add(data);
      if (selectedGraph) {
        loadGraphData(selectedGraph);
      }
    } catch (error) {
      message.error('添加关系失败');
    }
  };

  const handleNodeDragEnd = async (entity: KgEntity, x: number, y: number) => {
    console.log('Node dragged:', entity.name, x, y);
  };

  const graphColumns: ColumnsType<KgGraph> = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '名称', dataIndex: 'name' },
    { title: '描述', dataIndex: 'description', ellipsis: true },
    { title: '节点数', dataIndex: 'nodeCount', width: 80 },
    { title: '边数', dataIndex: 'edgeCount', width: 80 },
    {
      title: '操作',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button size="small" type="link" onClick={() => handleSelectGraph(record)}>
            打开
          </Button>
          <Button size="small" type="link" danger onClick={() => handleDeleteGraph(record.id!)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ height: '100%' }}>
      <Sider
        width={280}
        theme="light"
        style={{ borderRight: '1px solid #f0f0f0', padding: 16 }}
        collapsible
        collapsed={siderCollapsed}
        onCollapse={setSiderCollapsed}
        trigger={null}
      >
        {!siderCollapsed && (
          <>
            <div style={{ marginBottom: 16 }}>
              <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 500 }}>知识图谱</span>
                <Button size="small" type="primary" icon={<PlusOutlined />} onClick={() => setGraphModalOpen(true)}>
                  新建
                </Button>
              </Space>
              <Table
                size="small"
                dataSource={graphs}
                columns={graphColumns}
                rowKey="id"
                pagination={false}
                style={{ maxHeight: 200, overflow: 'auto' }}
              />
            </div>

            {selectedGraph && (
              <div>
                <div style={{ fontWeight: 500, marginBottom: 8 }}>工具栏</div>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <Button icon={<PlusOutlined />} onClick={() => setEntityModalOpen(true)} style={{ width: '100%', textAlign: 'left' }}>
                    添加实体
                  </Button>
                </Space>
              </div>
            )}
          </>
        )}
      </Sider>

      <Content style={{ display: 'flex', flexDirection: 'column' }}>
        {selectedGraph ? (
          <div style={{ display: 'flex', flex: 1, gap: 16, padding: 16 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card
                title={
                  <Space>
                    <DatabaseOutlined />
                    <span>{selectedGraph.name}</span>
                    <span style={{ fontWeight: 'normal', fontSize: 12, color: '#8c8c8c' }}>
                      ({entities.length} 节点, {relations.length} 边)
                    </span>
                  </Space>
                }
                extra={
                  <Button size="small" onClick={() => { setSelectedGraph(null); setEntities([]); setRelations([]); }}>
                    关闭
                  </Button>
                }
              >
                <div style={{ height: 'calc(100vh - 300px)', minHeight: 400 }}>
                  <GraphCanvas
                    entities={entities}
                    relations={relations}
                    selectedEntityId={selectedEntity?.id}
                    onNodeClick={(entity) => setSelectedEntity(entity)}
                    onNodeDragEnd={handleNodeDragEnd}
                  />
                </div>
              </Card>
            </div>

            <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <EntityPanel
                entity={selectedEntity}
                onUpdate={handleUpdateEntity}
                onDelete={handleDeleteEntity}
              />
              <RelationPanel
                graphId={selectedGraph.id!}
                entities={entities}
                relations={relations}
                onAddRelation={handleAddRelation}
              />
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="请从左侧选择一个图谱或创建新图谱"
            />
          </div>
        )}
      </Content>

      <Modal title="创建图谱" open={graphModalOpen} onCancel={() => setGraphModalOpen(false)} footer={null}>
        <Form form={graphForm} layout="vertical" onFinish={handleCreateGraph}>
          <Form.Item name="name" label="图谱名称" rules={[{ required: true, message: '请输入图谱名称' }]}>
            <Input placeholder="输入图谱名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="输入图谱描述" />
          </Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            创建
          </Button>
        </Form>
      </Modal>

      <Modal title="添加实体" open={entityModalOpen} onCancel={() => setEntityModalOpen(false)} footer={null}>
        <Form form={entityForm} layout="vertical" onFinish={handleAddEntity}>
          <Form.Item name="name" label="实体名称" rules={[{ required: true, message: '请输入实体名称' }]}>
            <Input placeholder="输入实体名称" />
          </Form.Item>
          <Form.Item name="entityType" label="实体类型" rules={[{ required: true, message: '请选择实体类型' }]}>
            <Select options={ENTITY_TYPES} placeholder="选择实体类型" />
          </Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            添加
          </Button>
        </Form>
      </Modal>
    </Layout>
  );
};

export default GraphBuilderPage;
