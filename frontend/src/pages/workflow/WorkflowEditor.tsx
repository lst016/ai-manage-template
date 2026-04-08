import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragEndEvent,
  MouseSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Button, Space, Input, message, Tooltip, Drawer, Divider, Popconfirm } from 'antd';
import {
  SaveOutlined,
  PlayCircleOutlined,
  CloudUploadOutlined,
  LeftOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DeleteOutlined,
  NodeIndexOutlined,
} from '@ant-design/icons';
import NodePalette, { NODE_DEFINITIONS, NodeDefinition, NodeType } from '../components/workflow/NodePalette';
import WorkflowCanvas, { WorkflowNode, WorkflowEdge } from '../components/workflow/WorkflowCanvas';
import NodeConfigPanel from '../components/workflow/NodeConfigPanel';
import { workflowApi, Workflow } from '@/api/workflow';

const WorkflowEditor: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [paletteCollapsed, setPaletteCollapsed] = useState(false);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } })
  );

  // Load workflow data if editing
  useEffect(() => {
    if (isEditMode && id) {
      loadWorkflow(parseInt(id));
    }
  }, [isEditMode, id]);

  const loadWorkflow = async (workflowId: number) => {
    setLoading(true);
    try {
      const res = await workflowApi.getById(workflowId);
      const wf = res.data;
      setWorkflow(wf);
      setName(wf.name || '');
      setDescription(wf.description || '');

      // Parse definition JSON
      if (wf.nodeConfig) {
        try {
          const def = JSON.parse(wf.nodeConfig);
          setNodes(def.nodes || []);
          setEdges(def.edges || []);
        } catch {
          // start with empty canvas
        }
      }
    } catch (e) {
      message.error('加载工作流失败');
    } finally {
      setLoading(false);
    }
  };

  // Handle drag end from palette to canvas
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || over.id !== 'canvas') return;

      const data = active.data.current as { type: string; nodeType: NodeType; nodeDef: NodeDefinition } | undefined;
      if (!data || data.type !== 'palette') return;

      const newNode: WorkflowNode = {
        id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: data.nodeType,
        name: data.nodeDef.label,
        config: data.nodeDef.defaultConfig,
        position: { x: 100 + Math.random() * 100, y: 100 + Math.random() * 100 },
        orderIndex: nodes.length,
      };
      setNodes((prev) => [...prev, newNode]);
    },
    [nodes.length]
  );

  const handleNodesChange = useCallback((updatedNodes: WorkflowNode[]) => {
    setNodes(updatedNodes);
  }, []);

  const handleEdgesChange = useCallback((updatedEdges: WorkflowEdge[]) => {
    setEdges(updatedEdges);
  }, []);

  const handleSelectNode = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
  }, []);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  const handleConfigChange = useCallback(
    (updatedNode: WorkflowNode) => {
      setNodes((prev) => prev.map((n) => (n.id === updatedNode.id ? updatedNode : n)));
    },
    []
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      setEdges((prev) => prev.filter((e) => e.source !== nodeId && e.target !== nodeId));
      if (selectedNodeId === nodeId) setSelectedNodeId(null);
    },
    [selectedNodeId]
  );

  const handleSave = async () => {
    if (!name.trim()) {
      message.warning('请输入工作流名称');
      return;
    }
    setSaving(true);
    try {
      const definition: WorkflowNode[] = nodes.map((n, idx) => ({ ...n, orderIndex: idx }));
      const payload = {
        name,
        description,
        nodeConfig: JSON.stringify({ nodes: definition, edges }),
        status,
      };

      if (isEditMode && id) {
        await workflowApi.update(parseInt(id), payload);
      } else {
        await workflowApi.create(payload);
      }
      message.success('保存成功');
      if (!isEditMode) {
        navigate('/workflow');
      }
    } catch (e) {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleExecute = async () => {
    if (isEditMode && id) {
      try {
        await workflowApi.execute(parseInt(id), 'MANUAL');
        message.success('执行已触发');
      } catch (e) {
        message.error('执行失败');
      }
    } else {
      message.warning('请先保存工作流再执行');
    }
  };

  const handleSaveAsDraft = async () => {
    setStatus('DRAFT');
    await handleSave();
  };

  const handlePublish = async () => {
    setStatus('PUBLISHED');
    if (!isEditMode || !id) {
      // Save first then publish
      await handleSave();
      setSaving(true);
      try {
        const definition: WorkflowNode[] = nodes.map((n, idx) => ({ ...n, orderIndex: idx }));
        await workflowApi.update(parseInt(id || '0'), {
          name,
          description,
          nodeConfig: JSON.stringify({ nodes: definition, edges }),
          status: 'PUBLISHED',
        });
        message.success('已发布');
      } catch (e) {
        message.error('发布失败');
      } finally {
        setSaving(false);
      }
      return;
    }
    try {
      const definition: WorkflowNode[] = nodes.map((n, idx) => ({ ...n, orderIndex: idx }));
      await workflowApi.update(parseInt(id), {
        name,
        description,
        nodeConfig: JSON.stringify({ nodes: definition, edges }),
        status: 'PUBLISHED',
      });
      message.success('已发布');
    } catch (e) {
      message.error('发布失败');
    }
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        {/* Toolbar */}
        <div
          style={{
            height: 52,
            borderBottom: '1px solid #d9d9d9',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 12,
            background: '#fff',
          }}
        >
          <Button
            type="text"
            icon={<LeftOutlined />}
            onClick={() => navigate('/workflow')}
          >
            返回
          </Button>
          <Divider type="vertical" />
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="工作流名称"
            style={{ width: 200 }}
            variant="borderless"
          />
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="描述（可选）"
            style={{ width: 200 }}
            variant="borderless"
          />
          <div style={{ flex: 1 }} />
          <Space>
            <Button
              icon={<SaveOutlined />}
              onClick={handleSaveAsDraft}
              loading={saving}
            >
              保存
            </Button>
            <Button
              type={status === 'PUBLISHED' ? 'primary' : 'default'}
              icon={<CloudUploadOutlined />}
              onClick={handlePublish}
            >
              {status === 'PUBLISHED' ? '已发布' : '发布'}
            </Button>
            <Button
              icon={<PlayCircleOutlined />}
              onClick={handleExecute}
            >
              执行
            </Button>
            <Button
              icon={<CloudUploadOutlined />}
              onClick={handlePublish}
            >
              发布
            </Button>
          </Space>
        </div>

        {/* Main area */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left: Node Palette */}
          <div
            style={{
              width: 200,
              borderRight: '1px solid #d9d9d9',
              background: '#fff',
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                padding: '8px 12px',
                borderBottom: '1px solid #d9d9d9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontWeight: 500, fontSize: 13 }}>节点面板</span>
              <Button
                type="text"
                size="small"
                icon={paletteCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setPaletteCollapsed(!paletteCollapsed)}
              />
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: paletteCollapsed ? 0 : 8 }}>
              <NodePalette collapsed={paletteCollapsed} />
            </div>
          </div>

          {/* Center: Canvas */}
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            selectedNodeId={selectedNodeId}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
            onSelectNode={handleSelectNode}
            loading={loading}
          />

          {/* Right: Config Panel */}
          <div
            style={{
              width: 280,
              borderLeft: '1px solid #d9d9d9',
              background: '#fff',
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                padding: '8px 12px',
                borderBottom: '1px solid #d9d9d9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontWeight: 500, fontSize: 13 }}>节点配置</span>
              {selectedNodeId && (
                <Popconfirm
                  title="删除此节点？"
                  onConfirm={() => handleDeleteNode(selectedNodeId)}
                  okText="删除"
                  cancelText="取消"
                >
                  <Button type="text" size="small" danger icon={<DeleteOutlined />}>
                    删除
                  </Button>
                </Popconfirm>
              )}
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
              <NodeConfigPanel
                node={selectedNode}
                onChange={handleConfigChange}
                onDelete={handleDeleteNode}
              />
            </div>
          </div>
        </div>
      </div>
    </DndContext>
  );
};

export default WorkflowEditor;
