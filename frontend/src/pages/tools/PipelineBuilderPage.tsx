import React, { useEffect, useState, useCallback } from 'react';
import { Card, Button, Space, Modal, Form, Input, Select, message, Popconfirm, Table, Tag } from 'antd';
import { PlusOutlined, PlayCircleOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { pipelineApi, DataPipeline, PipelineNode } from '@/api/pipeline';

const NODE_TYPES = [
  { value: 'SOURCE', label: '数据源', color: '#1890ff' },
  { value: 'TRANSFORM', label: '转换', color: '#52c41a' },
  { value: 'TARGET', label: '目标', color: '#722ed1' },
];

const PipelineBuilderPage: React.FC = () => {
  const [pipelines, setPipelines] = useState<DataPipeline[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPipeline, setSelectedPipeline] = useState<DataPipeline | null>(null);
  const [nodes, setNodes] = useState<PipelineNode[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [nodeModalVisible, setNodeModalVisible] = useState(false);
  const [editingPipeline, setEditingPipeline] = useState<DataPipeline | null>(null);
  const [editingNode, setEditingNode] = useState<PipelineNode | null>(null);
  const [form] = Form.useForm();
  const [nodeForm] = Form.useForm();

  useEffect(() => {
    loadPipelines();
  }, []);

  const loadPipelines = async () => {
    setLoading(true);
    try {
      const res = await pipelineApi.list();
      setPipelines(res.data);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const loadNodes = async (pipelineId: number) => {
    try {
      const res = await pipelineApi.getNodes(pipelineId);
      setNodes(res.data);
    } catch (e) {
      message.error('加载节点失败');
    }
  };

  const handleCreatePipeline = () => {
    setEditingPipeline(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditPipeline = (pipeline: DataPipeline) => {
    setEditingPipeline(pipeline);
    form.setFieldsValue(pipeline);
    setModalVisible(true);
  };

  const handleSavePipeline = async () => {
    try {
      const values = await form.validateFields();
      if (editingPipeline?.id) {
        await pipelineApi.update(editingPipeline.id, values);
        message.success('更新成功');
      } else {
        await pipelineApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadPipelines();
    } catch (e) {
      message.error('操作失败');
    }
  };

  const handleDeletePipeline = async (id: number) => {
    try {
      await pipelineApi.delete(id);
      message.success('删除成功');
      if (selectedPipeline?.id === id) {
        setSelectedPipeline(null);
        setNodes([]);
      }
      loadPipelines();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const handleSelectPipeline = (pipeline: DataPipeline) => {
    setSelectedPipeline(pipeline);
    loadNodes(pipeline.id!);
  };

  const handleAddNode = () => {
    setEditingNode(null);
    nodeForm.resetFields();
    nodeForm.setFieldsValue({ nodeType: 'SOURCE', orderIndex: nodes.length });
    setNodeModalVisible(true);
  };

  const handleEditNode = (node: PipelineNode) => {
    setEditingNode(node);
    nodeForm.setFieldsValue(node);
    setNodeModalVisible(true);
  };

  const handleSaveNode = async () => {
    if (!selectedPipeline?.id) {
      message.error('请先选择 Pipeline');
      return;
    }
    try {
      const values = await nodeForm.validateFields();
      if (editingNode?.id) {
        await pipelineApi.updateNode(editingNode.id, values);
        message.success('更新节点成功');
      } else {
        await pipelineApi.addNode(selectedPipeline.id, values);
        message.success('添加节点成功');
      }
      setNodeModalVisible(false);
      loadNodes(selectedPipeline.id);
    } catch (e) {
      message.error('操作失败');
    }
  };

  const handleDeleteNode = async (nodeId: number) => {
    try {
      await pipelineApi.deleteNode(nodeId);
      message.success('删除节点成功');
      if (selectedPipeline?.id) {
        loadNodes(selectedPipeline.id);
      }
    } catch (e) {
      message.error('删除失败');
    }
  };

  const handleExecute = async () => {
    if (!selectedPipeline?.id) return;
    try {
      const res = await pipelineApi.execute(selectedPipeline.id);
      if (res.data.success) {
        message.success(`执行成功: ${res.data.message}`);
      } else {
        message.error(`执行失败: ${res.data.message}`);
      }
    } catch (e) {
      message.error('执行失败');
    }
  };

  const getNodeColor = (type: string) => {
    return NODE_TYPES.find(n => n.value === type)?.color || '#999';
  };

  const renderFlowDiagram = () => {
    if (nodes.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
          请添加节点构建数据流程
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, gap: 20, flexWrap: 'wrap' }}>
        {nodes.map((node, index) => (
          <React.Fragment key={node.id}>
            <Card
              size="small"
              style={{
                width: 160,
                borderColor: getNodeColor(node.nodeType),
                cursor: 'pointer',
              }}
              onClick={() => handleEditNode(node)}
            >
              <div style={{ textAlign: 'center' }}>
                <Tag color={getNodeColor(node.nodeType)} style={{ marginBottom: 8 }}>
                  {node.nodeType}
                </Tag>
                <div style={{ fontWeight: 500 }}>{node.name}</div>
                <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                  位置: ({node.positionX}, {node.positionY})
                </div>
              </div>
            </Card>
            {index < nodes.length - 1 && (
              <div style={{ fontSize: 24, color: '#ccc' }}>→</div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreatePipeline}>新建 Pipeline</Button>
        </Space>
      </div>

      <div style={{ display: 'flex', gap: 24 }}>
        <Card title="Pipeline 列表" style={{ width: 300, flexShrink: 0 }}>
          <Table
            size="small"
            dataSource={pipelines}
            rowKey="id"
            loading={loading}
            pagination={false}
            rowSelection={{
              selectedRowKeys: selectedPipeline?.id ? [selectedPipeline.id] : [],
              onSelect: (record) => handleSelectPipeline(record),
            }}
            columns={[
              { title: '名称', dataIndex: 'name', key: 'name' },
              {
                title: '状态',
                dataIndex: 'status',
                key: 'status',
                render: (v) => {
                  const colors: Record<string, string> = { DRAFT: 'default', RUNNING: 'processing', COMPLETED: 'success', FAILED: 'error' };
                  return <Tag color={colors[v] || 'default'}>{v}</Tag>;
                }
              },
              {
                title: '操作',
                key: 'action',
                render: (_, record) => (
                  <Space size="small">
                    <Button size="small" onClick={() => handleEditPipeline(record)}>编辑</Button>
                    <Popconfirm title="确认删除?" onConfirm={() => handleDeletePipeline(record.id!)}>
                      <Button size="small" danger>删除</Button>
                    </Popconfirm>
                  </Space>
                )
              }
            ]}
          />
        </Card>

        <Card title={selectedPipeline ? `Pipeline: ${selectedPipeline.name}` : '请选择 Pipeline'} style={{ flex: 1 }}>
          {selectedPipeline ? (
            <>
              <Space style={{ marginBottom: 16 }}>
                <Button icon={<PlusOutlined />} onClick={handleAddNode}>添加节点</Button>
                <Button icon={<PlayCircleOutlined />} type="primary" onClick={handleExecute}>执行</Button>
                <Button icon={<SaveOutlined />} onClick={() => handleEditPipeline(selectedPipeline)}>编辑属性</Button>
              </Space>

              <Card title="流程图" size="small">
                {renderFlowDiagram()}
              </Card>

              <Card title="节点列表" size="small" style={{ marginTop: 16 }}>
                <Table
                  size="small"
                  dataSource={nodes}
                  rowKey="id"
                  pagination={false}
                  columns={[
                    { title: '顺序', dataIndex: 'orderIndex', key: 'orderIndex', width: 70 },
                    { title: '名称', dataIndex: 'name', key: 'name' },
                    {
                      title: '类型',
                      dataIndex: 'nodeType',
                      key: 'nodeType',
                      render: (v) => <Tag color={getNodeColor(v)}>{v}</Tag>
                    },
                    { title: '配置', dataIndex: 'config', key: 'config', ellipsis: true },
                    {
                      title: '操作',
                      key: 'action',
                      render: (_, record) => (
                        <Space size="small">
                          <Button size="small" onClick={() => handleEditNode(record)}>编辑</Button>
                          <Popconfirm title="确认删除?" onConfirm={() => handleDeleteNode(record.id!)}>
                            <Button size="small" danger>删除</Button>
                          </Popconfirm>
                        </Space>
                      )
                    }
                  ]}
                />
              </Card>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
              请从左侧选择一个 Pipeline
            </div>
          )}
        </Card>
      </div>

      <Modal
        title={editingPipeline ? '编辑 Pipeline' : '新建 Pipeline'}
        open={modalVisible}
        onOk={handleSavePipeline}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="DRAFT">
            <Select>
              <Select.Option value="DRAFT">草稿</Select.Option>
              <Select.Option value="ACTIVE">激活</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingNode ? '编辑节点' : '添加节点'}
        open={nodeModalVisible}
        onOk={handleSaveNode}
        onCancel={() => setNodeModalVisible(false)}
      >
        <Form form={nodeForm} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nodeType" label="类型" rules={[{ required: true }]}>
            <Select>
              {NODE_TYPES.map(t => (
                <Select.Option key={t.value} value={t.value}>{t.label}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="orderIndex" label="顺序">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="positionX" label="X 坐标" initialValue={0}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="positionY" label="Y 坐标" initialValue={0}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="config" label="配置 (JSON)">
            <Input.TextArea rows={4} placeholder='{"key": "value"}' />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PipelineBuilderPage;
