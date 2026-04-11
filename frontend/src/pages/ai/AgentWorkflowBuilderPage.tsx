import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Button,
  Space,
  Table,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Empty,
  Spin,
  Divider,
  Typography,
} from 'antd';
import {
  SaveOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  PauseCircleOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  ArrowLeftOutlined,
  ThunderboltOutlined,
  ApiOutlined,
  ToolOutlined,
  branchesOutlined,
  MergeOutlined,
  CircleOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import {
  agentWorkflowApi,
  AgentWorkflow,
  WorkflowNode,
  WorkflowEdge,
  WorkflowNodeType,
} from '../../api/agentWorkflow';

const { Text, Title } = Typography;
const { TextArea } = Input;

// ==================== Node Panel Types ====================
interface NodePaletteItem {
  type: WorkflowNodeType;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const NODE_PALETTE: NodePaletteItem[] = [
  {
    type: 'START',
    label: '开始',
    icon: <CircleOutlined />,
    color: '#52c41a',
    description: '工作流入口节点',
  },
  {
    type: 'AGENT',
    label: 'Agent',
    icon: <ApiOutlined />,
    color: '#1890ff',
    description: 'AI Agent 执行节点',
  },
  {
    type: 'TOOL',
    label: '工具',
    icon: <ToolOutlined />,
    color: '#722ed1',
    description: '调用外部工具',
  },
  {
    type: 'CONDITION',
    label: '条件',
    icon: <branchesOutlined />,
    color: '#fa8c16',
    description: '条件分支判断',
  },
  {
    type: 'MERGE',
    label: '合并',
    icon: <MergeOutlined />,
    color: '#eb2f96',
    description: '多路径合并',
  },
  {
    type: 'END',
    label: '结束',
    icon: <CheckCircleOutlined />,
    color: '#f5222d',
    description: '工作流结束节点',
  },
];

// ==================== Workflow Canvas ====================
interface CanvasNode extends WorkflowNode {
  x: number;
  y: number;
}

interface CanvasEdge {
  id: string;
  sourceId: string;
  targetId: string;
}

interface WorkflowCanvasProps {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  selectedNodeId?: string;
  onNodeClick: (nodeId: string) => void;
  onNodeDragEnd: (nodeId: string, x: number, y: number) => void;
  onEdgeCreate: (sourceId: string, targetId: string) => void;
  onCanvasClick: () => void;
}

const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  nodes,
  edges,
  selectedNodeId,
  onNodeClick,
  onNodeDragEnd,
  onEdgeCreate,
  onCanvasClick,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [dragging, setDragging] = useState<{ nodeId: string; startX: number; startY: number } | null>(null);
  const [connecting, setConnecting] = useState<{ sourceId: string } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const getMousePos = (e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const findNodeAtPos = (x: number, y: number): CanvasNode | undefined => {
    return nodes.find((n) => Math.abs(x - n.x) < 80 && Math.abs(y - n.y) < 40);
  };

  const handleMouseDown = (e: React.MouseEvent, node: CanvasNode) => {
    e.stopPropagation();
    if (e.shiftKey) {
      setConnecting({ sourceId: node.id });
    } else {
      setDragging({ nodeId: node.id, startX: node.x, startY: node.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const pos = getMousePos(e);
    setMousePos(pos);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const pos = getMousePos(e);
    if (connecting) {
      const target = findNodeAtPos(pos.x, pos.y);
      if (target && target.id !== connecting.sourceId) {
        onEdgeCreate(connecting.sourceId, target.id);
      }
      setConnecting(null);
    }
    setDragging(null);
  };

  const renderConnections = () => {
    return edges.map((edge) => {
      const source = nodes.find((n) => n.id === edge.sourceId);
      const target = nodes.find((n) => n.id === edge.targetId);
      if (!source || !target) return null;

      const sx = source.x + 70;
      const sy = source.y;
      const ex = target.x - 70;
      const ey = target.y;
      const mx = (sx + ex) / 2;

      return (
        <svg key={edge.id} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
          <path
            d={`M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`}
            stroke="#1890ff"
            strokeWidth={2}
            fill="none"
          />
          <polygon points={`${ex},${ey} ${ex - 10},${ey - 5} ${ex - 10},${ey + 5}`} fill="#1890ff" />
        </svg>
      );
    });
  };

  const renderConnectingLine = () => {
    if (!connecting) return null;
    const source = nodes.find((n) => n.id === connecting.sourceId);
    if (!source) return null;
    return (
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
        <line
          x1={source.x + 70} y1={source.y}
          x2={mousePos.x} y2={mousePos.y}
          stroke="#1890ff" strokeWidth={2} strokeDasharray="5,5"
        />
      </svg>
    );
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#fafafa',
        backgroundImage: 'radial-gradient(circle, #d9d9d9 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        border: '1px solid #d9d9d9',
        borderRadius: 4,
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={() => { onCanvasClick(); }}
    >
      {renderConnections()}
      {renderConnectingLine()}

      {nodes.map((node) => {
        const palette = NODE_PALETTE.find((p) => p.type === node.type);
        const isSelected = selectedNodeId === node.id;
        const isConnectingSource = connecting?.sourceId === node.id;

        return (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: node.x - 70,
              top: node.y - 35,
              width: 140,
              height: 70,
              backgroundColor: `${palette?.color}15` || '#f0f0f0',
              border: `2px solid ${isSelected || isConnectingSource ? '#1890ff' : palette?.color || '#d9d9d9'}`,
              borderRadius: 8,
              cursor: dragging?.nodeId === node.id ? 'grabbing' : 'grab',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isSelected ? '0 4px 12px rgba(24,144,255,0.3)' : '0 2px 6px rgba(0,0,0,0.1)',
              userSelect: 'none',
              zIndex: 1,
            }}
            onMouseDown={(e) => handleMouseDown(e, node)}
            onClick={(e) => { e.stopPropagation(); onNodeClick(node.id); }}
          >
            <div style={{ fontSize: 18, marginBottom: 4, color: palette?.color }}>
              {palette?.icon}
            </div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>{node.name}</div>
            <div style={{ fontSize: 10, color: '#8c8c8c' }}>{palette?.label}</div>
          </div>
        );
      })}

      {nodes.length === 0 && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', color: '#8c8c8c' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔧</div>
          <div>从左侧面板点击添加节点</div>
          <div style={{ fontSize: 12, marginTop: 8 }}>按住 Shift 并点击节点可创建连接</div>
        </div>
      )}
    </div>
  );
};

// ==================== Node Config Panel ====================
interface NodeConfigPanelProps {
  node?: CanvasNode;
  onUpdate: (nodeId: string, config: Record<string, any>) => void;
}

const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({ node, onUpdate }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (node?.config) {
      form.setFieldsValue(node.config);
    } else {
      form.resetFields();
    }
  }, [node, form]);

  if (!node) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: '#8c8c8c' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>👈</div>
        <div>选择节点进行配置</div>
      </div>
    );
  }

  const palette = NODE_PALETTE.find((p) => p.type === node.type);

  const handleValuesChange = (_: any, values: Record<string, any>) => {
    onUpdate(node.id, values);
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 18, color: palette?.color }}>{palette?.icon}</span>
        <Text strong>{palette?.label} 配置</Text>
      </div>

      <Form form={form} layout="vertical" onValuesChange={handleValuesChange} size="small">
        <Form.Item label="节点名称" name="name">
          <Input placeholder="请输入节点名称" />
        </Form.Item>

        {node.type === 'AGENT' && (
          <>
            <Form.Item label="Agent ID" name="agentId">
              <Input placeholder="请输入 Agent ID" />
            </Form.Item>
            <Form.Item label="Agent 名称" name="agentName">
              <Input placeholder="请输入 Agent 名称" />
            </Form.Item>
            <Form.Item label="执行模式" name="executionMode">
              <Select placeholder="选择执行模式">
                <Select.Option value="sequential">顺序执行</Select.Option>
                <Select.Option value="parallel">并行执行</Select.Option>
              </Select>
            </Form.Item>
          </>
        )}

        {node.type === 'TOOL' && (
          <>
            <Form.Item label="工具类型" name="toolType">
              <Select placeholder="选择工具类型">
                <Select.Option value="http">HTTP 请求</Select.Option>
                <Select.Option value="database">数据库查询</Select.Option>
                <Select.Option value="file">文件操作</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="工具配置" name="toolConfig">
              <TextArea rows={4} placeholder="请输入工具配置 JSON" />
            </Form.Item>
          </>
        )}

        {node.type === 'CONDITION' && (
          <>
            <Form.Item label="条件表达式" name="condition">
              <TextArea rows={3} placeholder="如: input.age > 18" />
            </Form.Item>
            <Form.Item label="为真时流向" name="trueTarget">
              <Input placeholder="条件为真时的目标节点" />
            </Form.Item>
            <Form.Item label="为假时流向" name="falseTarget">
              <Input placeholder="条件为假时的目标节点" />
            </Form.Item>
          </>
        )}

        {node.type === 'MERGE' && (
          <Form.Item label="合并策略" name="mergeStrategy">
            <Select placeholder="选择合并策略">
              <Select.Option value="all">全部完成</Select.Option>
              <Select.Option value="any">任一完成</Select.Option>
              <Select.Option value="first">取第一个结果</Select.Option>
            </Select>
          </Form.Item>
        )}

        {node.type === 'START' && (
          <Form.Item label="输入参数" name="inputParams">
            <TextArea rows={3} placeholder="定义输入参数" />
          </Form.Item>
        )}

        {node.type === 'END' && (
          <>
            <Form.Item label="输出参数" name="outputParams">
              <TextArea rows={3} placeholder="定义输出参数" />
            </Form.Item>
            <Form.Item label="完成状态" name="finalStatus">
              <Select placeholder="选择完成状态">
                <Select.Option value="success">成功</Select.Option>
                <Select.Option value="failure">失败</Select.Option>
              </Select>
            </Form.Item>
          </>
        )}
      </Form>
    </div>
  );
};

// ==================== Main Page ====================
const AgentWorkflowBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const [viewMode, setViewMode] = useState<'list' | 'builder'>('list');
  const [loading, setLoading] = useState(false);
  const [workflows, setWorkflows] = useState<AgentWorkflow[]>([]);
  const [currentWorkflow, setCurrentWorkflow] = useState<Partial<AgentWorkflow>>({});
  const [canvasNodes, setCanvasNodes] = useState<CanvasNode[]>([]);
  const [edges, setEdges] = useState<CanvasEdge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>();
  const [saveLoading, setSaveLoading] = useState(false);
  const [form] = Form.useForm();

  // Load workflows list
  const loadWorkflows = useCallback(async () => {
    try {
      setLoading(true);
      const res = await agentWorkflowApi.listWorkflows();
      setWorkflows(res.data || []);
    } catch (err) {
      message.error('加载工作流列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load single workflow for editing
  const loadWorkflow = useCallback(async (workflowId: number) => {
    try {
      setLoading(true);
      const res = await agentWorkflowApi.getWorkflow(workflowId);
      const wf = res.data;
      setCurrentWorkflow(wf);
      form.setFieldsValue(wf);

      // Parse workflow config
      if (wf.workflowConfig) {
        try {
          const config = JSON.parse(wf.workflowConfig);
          setCanvasNodes(config.nodes || []);
          setEdges(config.edges || []);
        } catch {
          // Initialize empty canvas if config parsing fails
          setCanvasNodes([]);
          setEdges([]);
        }
      }
    } catch (err) {
      message.error('加载工作流失败');
    } finally {
      setLoading(false);
    }
  }, [form]);

  useEffect(() => {
    if (viewMode === 'list') {
      loadWorkflows();
    } else if (isEditing && id) {
      loadWorkflow(parseInt(id));
    }
  }, [viewMode, isEditing, id, loadWorkflow, loadWorkflows]);

  // Add node from palette
  const handleAddNode = (type: WorkflowNodeType) => {
    const id = `node_${Date.now()}`;
    const newNode: CanvasNode = {
      id,
      type,
      name: `${NODE_PALETTE.find((p) => p.type === type)?.label}节点`,
      x: 200 + Math.random() * 200,
      y: 150 + Math.random() * 100,
      config: {},
    };
    setCanvasNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
    message.success(`已添加${NODE_PALETTE.find((p) => p.type === type)?.label}节点`);
  };

  // Update node config
  const handleNodeConfigUpdate = (nodeId: string, config: Record<string, any>) => {
    setCanvasNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, config: { ...n.config, ...config } } : n))
    );
  };

  // Delete node
  const handleDeleteNode = (nodeId: string) => {
    setCanvasNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) => prev.filter((e) => e.sourceId !== nodeId && e.targetId !== nodeId));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(undefined);
    }
    message.success('节点已删除');
  };

  // Create edge
  const handleEdgeCreate = (sourceId: string, targetId: string) => {
    const exists = edges.some((e) => e.sourceId === sourceId && e.targetId === targetId);
    if (exists) {
      message.warning('连接已存在');
      return;
    }
    const newEdge: CanvasEdge = {
      id: `edge_${Date.now()}`,
      sourceId,
      targetId,
    };
    setEdges((prev) => [...prev, newEdge]);
    message.success('连接已创建');
  };

  // Save workflow
  const handleSave = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue();

      setSaveLoading(true);
      const workflowConfig = JSON.stringify({ nodes: canvasNodes, edges });

      const payload = {
        ...values,
        workflowConfig,
        status: 'DRAFT',
      };

      if (isEditing && id) {
        await agentWorkflowApi.updateWorkflow(parseInt(id), payload);
        message.success('工作流已更新');
      } else {
        const res = await agentWorkflowApi.createWorkflow(payload);
        message.success(`工作流已创建 (ID: ${res.data.id})`);
        setViewMode('list');
        loadWorkflows();
      }
    } catch (err: any) {
      if (err.errorFields) {
        message.error('请填写必填项');
      } else {
        message.error('保存失败');
      }
    } finally {
      setSaveLoading(false);
    }
  };

  // Validate workflow
  const handleValidate = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue();
      const workflowConfig = JSON.stringify({ nodes: canvasNodes, edges });

      const res = await agentWorkflowApi.validateWorkflow({ ...values, workflowConfig });
      if (res.data.valid) {
        message.success('工作流验证通过');
      } else {
        Modal.error({
          title: '验证失败',
          content: (
            <div>
              {res.data.errors.map((err, i) => (
                <div key={i}>{err}</div>
              ))}
            </div>
          ),
        });
      }
    } catch (err: any) {
      if (err.errorFields) {
        message.error('请先填写必填项');
      }
    }
  };

  // Execute workflow
  const handleExecute = async () => {
    if (!isEditing) {
      message.warning('请先保存工作流后再执行');
      return;
    }
    try {
      await agentWorkflowApi.executeWorkflow(parseInt(id!));
      message.success('工作流已开始执行，请在监控页面查看进度');
    } catch (err) {
      message.error('执行失败');
    }
  };

  // Activate workflow
  const handleActivate = async () => {
    if (!isEditing) {
      message.warning('请先保存工作流');
      return;
    }
    try {
      await agentWorkflowApi.activateWorkflow(parseInt(id!));
      message.success('工作流已激活');
      loadWorkflow(parseInt(id!));
    } catch (err) {
      message.error('激活失败');
    }
  };

  // Pause workflow
  const handlePause = async (workflowId: number) => {
    try {
      await agentWorkflowApi.pauseWorkflow(workflowId);
      message.success('工作流已暂停');
      loadWorkflows();
    } catch (err) {
      message.error('暂停失败');
    }
  };

  // Delete workflow
  const handleDelete = async (workflowId: number) => {
    try {
      await agentWorkflowApi.deleteWorkflow(workflowId);
      message.success('工作流已删除');
      loadWorkflows();
    } catch (err) {
      message.error('删除失败');
    }
  };

  // Open workflow editor
  const handleEdit = (workflowId: number) => {
    navigate(`/ai/agent-workflow/${workflowId}`);
    setViewMode('builder');
  };

  // Workflow columns
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          DRAFT: 'default',
          ACTIVE: 'success',
          PAUSED: 'warning',
        };
        const labelMap: Record<string, string> = {
          DRAFT: '草稿',
          ACTIVE: '已激活',
          PAUSED: '已暂停',
        };
        return <Tag color={colorMap[status]}>{labelMap[status] || status}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => text ? new Date(text).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: AgentWorkflow) => (
        <Space>
          <Button size="small" type="link" onClick={() => handleEdit(record.id!)}>
            编辑
          </Button>
          {record.status === 'ACTIVE' && (
            <Button size="small" type="link" danger onClick={() => handlePause(record.id!)}>
              暂停
            </Button>
          )}
          {record.status !== 'ACTIVE' && (
            <Button size="small" type="link" onClick={() => handleActivateWorkflow(record.id!)}>
              激活
            </Button>
          )}
          <Popconfirm title="确定删除?" onConfirm={() => handleDelete(record.id!)}>
            <Button size="small" type="link" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Helper to activate workflow from list
  const handleActivateWorkflow = async (workflowId: number) => {
    try {
      await agentWorkflowApi.activateWorkflow(workflowId);
      message.success('工作流已激活');
      loadWorkflows();
    } catch (err) {
      message.error('激活失败');
    }
  };

  // ==================== Render ====================
  // List View
  if (viewMode === 'list') {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>AI Agent 工作流</Title>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setCurrentWorkflow({});
              form.resetFields();
              setCanvasNodes([]);
              setEdges([]);
              setViewMode('builder');
            }}
          >
            创建工作流
          </Button>
        </div>

        <Card>
          <Table
            columns={columns}
            dataSource={workflows}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </Card>
      </div>
    );
  }

  // Builder View
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div
        style={{
          padding: '8px 16px',
          borderBottom: '1px solid #f0f0f0',
          background: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => setViewMode('list')}>
            返回列表
          </Button>
          <Divider type="vertical" />
          <Form form={form} layout="inline" style={{ marginBottom: 0 }}>
            <Form.Item name="name" rules={[{ required: true, message: '请输入工作流名称' }]}>
              <Input placeholder="工作流名称" style={{ width: 200 }} />
            </Form.Item>
          </Form>
        </Space>

        <Space>
          <Button icon={<SaveOutlined />} onClick={handleSave} loading={saveLoading}>
            保存
          </Button>
          <Button icon={<CheckCircleOutlined />} onClick={handleValidate}>
            验证
          </Button>
          {isEditing && (
            <>
              <Button icon={<PlayCircleOutlined />} onClick={handleExecute}>
                执行
              </Button>
              {currentWorkflow.status !== 'ACTIVE' ? (
                <Button icon={<ThunderboltOutlined />} type="primary" onClick={handleActivate}>
                  激活
                </Button>
              ) : (
                <Button icon={<PauseCircleOutlined />} onClick={() => handlePause(parseInt(id!))}>
                  暂停
                </Button>
              )}
            </>
          )}
        </Space>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left: Node Palette */}
        <div
          style={{
            width: 200,
            borderRight: '1px solid #f0f0f0',
            background: '#fff',
            overflow: 'auto',
            padding: 16,
          }}
        >
          <Text strong style={{ display: 'block', marginBottom: 12 }}>节点面板</Text>
          {NODE_PALETTE.map((item) => (
            <div
              key={item.type}
              onClick={() => handleAddNode(item.type)}
              style={{
                padding: '10px 12px',
                marginBottom: 8,
                background: `${item.color}10`,
                border: `1px solid ${item.color}40`,
                borderRadius: 6,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${item.color}20`;
                e.currentTarget.style.borderColor = item.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = `${item.color}10`;
                e.currentTarget.style.borderColor = `${item.color}40`;
              }}
            >
              <span style={{ color: item.color, fontSize: 16 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{item.label}</div>
                <div style={{ fontSize: 10, color: '#8c8c8c' }}>{item.description}</div>
              </div>
            </div>
          ))}

          <Divider />

          <Text strong style={{ display: 'block', marginBottom: 8 }}>工作流描述</Text>
          <Form form={form} layout="vertical" size="small">
            <Form.Item name="description">
              <TextArea rows={4} placeholder="请输入工作流描述" />
            </Form.Item>
          </Form>
        </div>

        {/* Center: Canvas */}
        <div style={{ flex: 1, padding: 16 }}>
          <WorkflowCanvas
            nodes={canvasNodes}
            edges={edges}
            selectedNodeId={selectedNodeId}
            onNodeClick={(id) => setSelectedNodeId(id)}
            onNodeDragEnd={(nodeId, x, y) => {
              setCanvasNodes((prev) =>
                prev.map((n) => (n.id === nodeId ? { ...n, x, y } : n))
              );
            }}
            onEdgeCreate={handleEdgeCreate}
            onCanvasClick={() => setSelectedNodeId(undefined)}
          />
        </div>

        {/* Right: Config Panel */}
        <div
          style={{
            width: 280,
            borderLeft: '1px solid #f0f0f0',
            background: '#fff',
            overflow: 'auto',
          }}
        >
          {selectedNodeId ? (
            <>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text strong>节点配置</Text>
                <Button
                  size="small"
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteNode(selectedNodeId)}
                >
                  删除
                </Button>
              </div>
              <NodeConfigPanel
                node={canvasNodes.find((n) => n.id === selectedNodeId)}
                onUpdate={handleNodeConfigUpdate}
              />
            </>
          ) : (
            <div style={{ padding: 24, textAlign: 'center', color: '#8c8c8c' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>👈</div>
              <div>选择节点进行配置</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentWorkflowBuilderPage;
