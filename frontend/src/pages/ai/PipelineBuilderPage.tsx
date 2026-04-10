import React, { useState, useEffect, useCallback } from 'react';
import { Layout, Card, Button, Space, message, Modal, Form, Input, Select, Empty, Spin } from 'antd';
import { SaveOutlined, ArrowLeftOutlined, PlayCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PipelineCanvas from '../../components/pipeline/PipelineCanvas';
import NodeConfigPanel from '../../components/pipeline/NodeConfigPanel';
import { modelPipelineApi, type Pipeline, type PipelineNode, type PipelineEdge, type NodeType } from '../../api/modelPipeline';

const { Content, Sider } = Layout;

const NODE_TYPES: { type: NodeType; icon: string; label: string; description: string }[] = [
  { type: 'MODEL', icon: '🤖', label: '模型节点', description: '调用 AI 模型进行处理' },
  { type: 'ROUTER', icon: '🔀', label: '路由节点', description: '根据条件路由到不同节点' },
  { type: 'ENSEMBLE', icon: '🎭', label: '集成节点', description: '组合多个模型的结果' },
  { type: 'TRANSFORM', icon: '⚡', label: '转换节点', description: '数据格式转换处理' },
];

const PipelineBuilderPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const pipelineId = searchParams.get('id');
  const navigate = useNavigate();

  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [nodes, setNodes] = useState<PipelineNode[]>([]);
  const [edges, setEdges] = useState<PipelineEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<PipelineNode | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addNodeModalOpen, setAddNodeModalOpen] = useState(false);
  const [form] = Form.useForm();

  const loadPipeline = useCallback(async () => {
    if (!pipelineId) return;
    setLoading(true);
    try {
      const data = await modelPipelineApi.pipeline.getById(Number(pipelineId));
      setPipeline(data);
      setNodes(data.nodes || []);
      setEdges(data.edges || []);
    } catch (error) {
      message.error('加载流水线失败');
    } finally {
      setLoading(false);
    }
  }, [pipelineId]);

  useEffect(() => {
    loadPipeline();
  }, [loadPipeline]);

  const handleAddNode = async (values: { name: string; nodeType: NodeType }) => {
    if (!pipelineId) return;
    try {
      const result = await modelPipelineApi.node.add({
        pipelineId: Number(pipelineId),
        name: values.name,
        nodeType: values.nodeType,
        positionX: 200 + Math.random() * 400,
        positionY: 100 + Math.random() * 300,
        config: {},
      });
      message.success('节点添加成功');
      setAddNodeModalOpen(false);
      form.resetFields();
      loadPipeline();
    } catch (error) {
      message.error('添加节点失败');
    }
  };

  const handleUpdateNode = async (id: number, data: Partial<PipelineNode>) => {
    try {
      await modelPipelineApi.node.update(id, data);
      loadPipeline();
    } catch (error) {
      message.error('更新节点失败');
    }
  };

  const handleDeleteNode = async (id: number) => {
    try {
      await modelPipelineApi.node.delete(id);
      setSelectedNode(null);
      loadPipeline();
      message.success('节点删除成功');
    } catch (error) {
      message.error('删除节点失败');
    }
  };

  const handleEdgeCreate = async (sourceNodeId: number, targetNodeId: number) => {
    if (!pipelineId) return;
    try {
      await modelPipelineApi.edge.add({
        pipelineId: Number(pipelineId),
        sourceNodeId,
        targetNodeId,
      });
      loadPipeline();
    } catch (error) {
      message.error('创建连接失败');
    }
  };

  const handleNodeDragEnd = async (node: PipelineNode, x: number, y: number) => {
    handleUpdateNode(node.id!, { positionX: x, positionY: y });
  };

  const handleSave = async () => {
    if (!pipeline) return;
    setSaving(true);
    try {
      await modelPipelineApi.pipeline.update(pipeline.id!, { name: pipeline.name, description: pipeline.description });
      message.success('保存成功');
    } catch (error) {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleExecute = async () => {
    if (!pipelineId) return;
    try {
      const result = await modelPipelineApi.execution.execute(Number(pipelineId));
      message.success(`执行已启动 (ID: ${result.id})`);
    } catch (error) {
      message.error('执行失败');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  if (!pipeline) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Empty description="未找到流水线" />
      </div>
    );
  }

  return (
    <Layout style={{ height: '100vh' }}>
      <Sider
        width={240}
        theme="light"
        style={{ borderRight: '1px solid #f0f0f0', padding: 16 }}
      >
        <div style={{ marginBottom: 16 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/ai/model-pipeline')}
            style={{ marginBottom: 16 }}
          >
            返回列表
          </Button>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>节点类型</div>
          <Space direction="vertical" style={{ width: '100%' }}>
            {NODE_TYPES.map((nt) => (
              <Card
                key={nt.type}
                size="small"
                hoverable
                onClick={() => {
                  form.setFieldsValue({ nodeType: nt.type });
                  setAddNodeModalOpen(true);
                }}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 20 }}>{nt.icon}</span>
                  <div>
                    <div style={{ fontWeight: 500 }}>{nt.label}</div>
                    <div style={{ fontSize: 11, color: '#8c8c8c' }}>{nt.description}</div>
                  </div>
                </div>
              </Card>
            ))}
          </Space>
        </div>
      </Sider>

      <Content>
        <div
          style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '12px 24px',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#fff',
            }}
          >
            <div>
              <span style={{ fontSize: 16, fontWeight: 500 }}>{pipeline.name}</span>
              <span style={{ marginLeft: 8, color: '#8c8c8c', fontSize: 12 }}>
                {nodes.length} 节点, {edges.length} 连接
              </span>
            </div>
            <Space>
              <Button icon={<PlusOutlined />} onClick={() => setAddNodeModalOpen(true)}>
                添加节点
              </Button>
              <Button icon={<PlayCircleOutlined />} onClick={handleExecute}>
                执行
              </Button>
              <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving}>
                保存
              </Button>
            </Space>
          </div>

          <div style={{ flex: 1, display: 'flex' }}>
            <div style={{ flex: 1, padding: 16 }}>
              <PipelineCanvas
                nodes={nodes}
                edges={edges}
                selectedNodeId={selectedNode?.id}
                onNodeClick={(node) => setSelectedNode(node)}
                onNodeDragEnd={handleNodeDragEnd}
                onEdgeCreate={handleEdgeCreate}
              />
            </div>

            <div style={{ width: 360, borderLeft: '1px solid #f0f0f0', padding: 16 }}>
              <NodeConfigPanel
                node={selectedNode}
                onUpdate={handleUpdateNode}
                onDelete={handleDeleteNode}
              />
            </div>
          </div>
        </div>
      </Content>

      <Modal
        title="添加节点"
        open={addNodeModalOpen}
        onCancel={() => setAddNodeModalOpen(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleAddNode}>
          <Form.Item
            name="name"
            label="节点名称"
            rules={[{ required: true, message: '请输入节点名称' }]}
          >
            <Input placeholder="输入节点名称" />
          </Form.Item>
          <Form.Item
            name="nodeType"
            label="节点类型"
            rules={[{ required: true, message: '请选择节点类型' }]}
          >
            <Select>
              {NODE_TYPES.map((nt) => (
                <Select.Option key={nt.type} value={nt.type}>
                  <span>
                    {nt.icon} {nt.label}
                  </span>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            添加
          </Button>
        </Form>
      </Modal>
    </Layout>
  );
};

export default PipelineBuilderPage;
