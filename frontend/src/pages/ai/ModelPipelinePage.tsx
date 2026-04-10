import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Space, Modal, Form, Input, Select, message, Tag, Popconfirm } from 'antd';
import { PlusOutlined, PlayCircleOutlined, DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import { modelPipelineApi, type Pipeline, type PipelineExecution } from '../../api/modelPipeline';

const ModelPipelinePage: React.FC = () => {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [executions, setExecutions] = useState<Map<number, PipelineExecution[]>>(new Map());
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedPipeline, setSelectedPipeline] = useState<Pipeline | null>(null);
  const [form] = Form.useForm();

  const navigate = useNavigate();

  useEffect(() => {
    loadPipelines();
  }, []);

  const loadPipelines = async () => {
    setLoading(true);
    try {
      const data = await modelPipelineApi.pipeline.list();
      setPipelines(data);
      data.forEach((p) => {
        if (p.id) loadExecutions(p.id);
      });
    } catch (error) {
      message.error('加载流水线列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadExecutions = async (pipelineId: number) => {
    try {
      const data = await modelPipelineApi.execution.executions(pipelineId);
      setExecutions((prev) => new Map(prev).set(pipelineId, data.slice(0, 5)));
    } catch (error) {
      console.error('加载执行记录失败', error);
    }
  };

  const handleCreate = async (values: { name: string; description?: string }) => {
    try {
      const result = await modelPipelineApi.pipeline.create(values);
      message.success('流水线创建成功');
      setModalOpen(false);
      form.resetFields();
      loadPipelines();
    } catch (error) {
      message.error('创建流水线失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await modelPipelineApi.pipeline.delete(id);
      message.success('流水线删除成功');
      loadPipelines();
    } catch (error) {
      message.error('删除流水线失败');
    }
  };

  const handleExecute = async (pipeline: Pipeline) => {
    try {
      const result = await modelPipelineApi.execution.execute(pipeline.id!);
      message.success(`执行已启动 (ID: ${result.id})`);
      loadExecutions(pipeline.id!);
    } catch (error) {
      message.error('执行失败');
    }
  };

  const handleOpenBuilder = (pipeline: Pipeline) => {
    navigate(`/ai/pipeline-builder?id=${pipeline.id}`);
  };

  const handleViewDetail = (pipeline: Pipeline) => {
    setSelectedPipeline(pipeline);
    setDetailModalOpen(true);
  };

  const getStatusColor = (status?: string) => {
    const map: Record<string, string> = {
      draft: 'default',
      active: 'success',
      archived: 'warning',
      pending: 'default',
      running: 'processing',
      completed: 'success',
      failed: 'error',
    };
    return map[status || 'draft'] || 'default';
  };

  const columns: ColumnsType<Pipeline> = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 60,
    },
    {
      title: '名称',
      dataIndex: 'name',
      render: (name, record) => (
        <Button type="link" onClick={() => handleViewDetail(record)}>
          {name}
        </Button>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status) => <Tag color={getStatusColor(status)}>{status || 'draft'}</Tag>,
      width: 100,
    },
    {
      title: '节点数',
      dataIndex: 'nodes',
      render: (nodes) => nodes?.length || 0,
      width: 80,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: '操作',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button size="small" type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            详情
          </Button>
          <Button size="small" type="link" icon={<EditOutlined />} onClick={() => handleOpenBuilder(record)}>
            编辑
          </Button>
          <Button size="small" type="link" icon={<PlayCircleOutlined />} onClick={() => handleExecute(record)}>
            执行
          </Button>
          <Popconfirm title="确定删除此流水线？" onConfirm={() => handleDelete(record.id!)}>
            <Button size="small" type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="模型编排流水线"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            创建流水线
          </Button>
        }
      >
        <Table
          dataSource={pipelines}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal title="创建流水线" open={modalOpen} onCancel={() => setModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="流水线名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input placeholder="输入流水线名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="输入描述" />
          </Form.Item>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            创建
          </Button>
        </Form>
      </Modal>

      <Modal
        title="流水线详情"
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalOpen(false)}>
            关闭
          </Button>,
          <Button
            key="edit"
            type="primary"
            onClick={() => {
              setDetailModalOpen(false);
              if (selectedPipeline) handleOpenBuilder(selectedPipeline);
            }}
          >
            编辑流水线
          </Button>,
        ]}
        width={700}
      >
        {selectedPipeline && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <strong>基本信息</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 }}>
              <div>ID: {selectedPipeline.id}</div>
              <div>名称: {selectedPipeline.name}</div>
              <div>描述: {selectedPipeline.description || '-'}</div>
              <div>
                状态: <Tag color={getStatusColor(selectedPipeline.status)}>{selectedPipeline.status || 'draft'}</Tag>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <strong>节点列表</strong>
            </div>
            {selectedPipeline.nodes && selectedPipeline.nodes.length > 0 ? (
              <div style={{ marginBottom: 24 }}>
                {selectedPipeline.nodes.map((node) => (
                  <Card key={node.id} size="small" style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>
                        {node.name} ({node.nodeType})
                      </span>
                      <span style={{ color: '#8c8c8c' }}>
                        位置: ({Math.round(node.positionX)}, {Math.round(node.positionY)})
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div style={{ color: '#8c8c8c', marginBottom: 24 }}>暂无节点</div>
            )}

            <div style={{ marginBottom: 16 }}>
              <strong>最近执行记录</strong>
            </div>
            {executions.get(selectedPipeline.id!) ? (
              <Table
                size="small"
                dataSource={executions.get(selectedPipeline.id!)}
                rowKey="id"
                pagination={false}
                columns={[
                  { title: 'ID', dataIndex: 'id', width: 60 },
                  {
                    title: '状态',
                    dataIndex: 'status',
                    render: (s) => <Tag color={getStatusColor(s)}>{s}</Tag>,
                  },
                  { title: '耗时', dataIndex: 'durationMs', render: (ms) => ms ? `${ms}ms` : '-' },
                  { title: '开始时间', dataIndex: 'startedAt', width: 180 },
                ]}
              />
            ) : (
              <div style={{ color: '#8c8c8c' }}>暂无执行记录</div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ModelPipelinePage;
