import React, { useState, useEffect, useCallback } from 'react';
import {
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  Badge,
  Divider,
  Timeline,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  HistoryOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  RobotOutlined,
  CodeOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { agentToolApi, AgentTool, AgentToolExecution } from '../../api/agentTool';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// ==================== Constants ====================
const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: '激活', color: 'success' },
  { value: 'INACTIVE', label: '停用', color: 'default' },
];

const EXECUTION_STATUS_OPTIONS = [
  { value: 'RUNNING', label: '运行中', color: 'processing' },
  { value: 'COMPLETED', label: '已完成', color: 'success' },
  { value: 'FAILED', label: '失败', color: 'error' },
];

// ==================== Helpers ====================
function getStatusMeta(status?: string) {
  switch (status) {
    case 'ACTIVE':
      return { color: 'success', label: '激活' };
    case 'INACTIVE':
      return { color: 'default', label: '停用' };
    case 'RUNNING':
      return { color: 'processing', label: '运行中', icon: <RobotOutlined /> };
    case 'COMPLETED':
      return { color: 'success', label: '成功', icon: <CheckCircleOutlined /> };
    case 'FAILED':
      return { color: 'error', label: '失败', icon: <CloseCircleOutlined /> };
    default:
      return { color: 'default', label: status ?? '未知' };
  }
}

function formatDateTime(value?: string) {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 19);
}

function parseJsonSafe<T>(jsonStr: string | undefined, fallback: T): T {
  if (!jsonStr) return fallback;
  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    return fallback;
  }
}

function validateJson(jsonStr: string): { valid: boolean; error?: string } {
  if (!jsonStr.trim()) return { valid: true };
  try {
    JSON.parse(jsonStr);
    return { valid: true };
  } catch (e: any) {
    return { valid: false, error: e.message };
  }
}

// ==================== Types ====================
interface ToolFormValues {
  name: string;
  description: string;
  paramSchema: string;
  code: string;
  status: 'ACTIVE' | 'INACTIVE';
}

interface ExecutionFormValues {
  agentId: number;
  params: string;
}

// ==================== Component ====================
export default function AgentToolPage() {
  // Tool list state
  const [tools, setTools] = useState<AgentTool[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

  // Drawer state
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [editingTool, setEditingTool] = useState<AgentTool | null>(null);
  const [form] = Form.useForm<ToolFormValues>();
  const [formLoading, setFormLoading] = useState(false);

  // Execution history drawer
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedToolForHistory, setSelectedToolForHistory] = useState<AgentTool | null>(null);
  const [executions, setExecutions] = useState<AgentToolExecution[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Execute modal
  const [executeModalVisible, setExecuteModalVisible] = useState(false);
  const [executeLoading, setExecuteLoading] = useState(false);
  const [executeResult, setExecuteResult] = useState<AgentToolExecution | null>(null);
  const [executeForm] = Form.useForm<ExecutionFormValues>();

  // Load tools
  const fetchTools = useCallback(async () => {
    setLoading(true);
    try {
      const res = await agentToolApi.listTools({
        status: statusFilter,
      });
      if (res.success && res.tools) {
        setTools(res.tools);
        setTotal(res.tools.length);
      } else {
        setTools([]);
        setTotal(0);
      }
    } catch {
      message.error('加载工具列表失败');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchTools();
  }, [fetchTools]);

  // Pagination handlers
  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  // Open create drawer
  const openCreateDrawer = () => {
    setDrawerMode('create');
    setEditingTool(null);
    form.resetFields();
    form.setFieldsValue({
      status: 'ACTIVE',
      paramSchema: '{\n  "type": "object",\n  "properties": {},\n  "required": []\n}',
      code: '// Tool implementation\nasync function execute(params) {\n  // Your code here\n  return { success: true, result: null };\n}',
    });
    setDrawerVisible(true);
  };

  // Open edit drawer
  const openEditDrawer = (tool: AgentTool) => {
    setDrawerMode('edit');
    setEditingTool(tool);
    form.setFieldsValue({
      name: tool.name,
      description: tool.description,
      paramSchema: JSON.stringify(tool.paramSchema, null, 2),
      code: tool.code,
      status: tool.status,
    });
    setDrawerVisible(true);
  };

  // Close drawer
  const closeDrawer = () => {
    setDrawerVisible(false);
    setEditingTool(null);
    form.resetFields();
  };

  // Save tool (create or update)
  const handleSaveTool = async () => {
    try {
      const values = await form.validateFields();

      // Validate paramSchema JSON
      const schemaValidation = validateJson(values.paramSchema);
      if (!schemaValidation.valid) {
        message.error(`参数 Schema JSON 格式错误: ${schemaValidation.error}`);
        return;
      }

      const paramSchema = values.paramSchema.trim()
        ? JSON.parse(values.paramSchema)
        : {};

      setFormLoading(true);

      if (drawerMode === 'create') {
        const payload: AgentTool = {
          name: values.name,
          description: values.description,
          paramSchema,
          code: values.code,
          status: values.status,
        };
        await agentToolApi.createTool(payload);
        message.success('工具创建成功');
      } else {
        const payload: Partial<AgentTool> = {
          name: values.name,
          description: values.description,
          paramSchema,
          code: values.code,
          status: values.status,
        };
        await agentToolApi.updateTool(editingTool.id!, payload);
        message.success('工具更新成功');
      }

      closeDrawer();
      fetchTools();
    } catch (err: any) {
      if (err.errorFields) {
        // Form validation error, already handled by antd
        return;
      }
      message.error(drawerMode === 'create' ? '创建工具失败' : '更新工具失败');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete tool
  const handleDeleteTool = async (tool: AgentTool) => {
    try {
      await agentToolApi.deleteTool(tool.id!);
      message.success('工具删除成功');
      fetchTools();
    } catch {
      message.error('删除工具失败');
    }
  };

  // Toggle tool status
  const handleToggleStatus = async (tool: AgentTool) => {
    const newStatus = tool.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await agentToolApi.updateTool(tool.id!, { status: newStatus });
      message.success(`工具已${newStatus === 'ACTIVE' ? '激活' : '停用'}`);
      fetchTools();
    } catch {
      message.error('状态切换失败');
    }
  };

  // Open execution history
  const openHistoryDrawer = async (tool: AgentTool) => {
    setSelectedToolForHistory(tool);
    setHistoryVisible(true);
    setHistoryLoading(true);
    try {
      const res = await agentToolApi.getExecutionHistory({ toolId: tool.id, limit: 50 });
      if (res.success && res.executions) {
        setExecutions(res.executions);
      } else {
        setExecutions([]);
      }
    } catch {
      message.error('加载执行历史失败');
      setExecutions([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Open execute modal
  const openExecuteModal = (tool: AgentTool) => {
    setSelectedToolForHistory(tool);
    setExecuteResult(null);
    executeForm.resetFields();
    setExecuteModalVisible(true);
  };

  // Execute tool
  const handleExecuteTool = async () => {
    try {
      const values = await executeForm.validateFields();

      if (!selectedToolForHistory) return;

      let params = {};
      if (values.params.trim()) {
        const paramValidation = validateJson(values.params);
        if (!paramValidation.valid) {
          message.error(`参数 JSON 格式错误: ${paramValidation.error}`);
          return;
        }
        params = JSON.parse(values.params);
      }

      setExecuteLoading(true);
      const res = await agentToolApi.executeTool(
        values.agentId,
        selectedToolForHistory.id!,
        params
      );
      if (res.success) {
        setExecuteResult(res.execution || null);
        message.success('工具执行完成');
      }
    } catch (err: any) {
      if (err.errorFields) return;
      message.error('工具执行失败');
    } finally {
      setExecuteLoading(false);
    }
  };

  // Table columns
  const columns: ColumnsType<AgentTool> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      render: (id?: number) => <Text type="secondary">{id ?? '-'}</Text>,
    },
    {
      title: '工具名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (name: string, record: AgentTool) => (
        <Space direction="vertical" size={0}>
          <Text strong>{name}</Text>
          {record.description && (
            <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
              {record.description.slice(0, 40)}
              {record.description.length > 40 ? '...' : ''}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: '参数 Schema',
      dataIndex: 'paramSchema',
      key: 'paramSchema',
      width: 150,
      render: (schema: Record<string, any>) => (
        <Tooltip
          title={
            <pre style={{ margin: 0, fontSize: 11 }}>
              {JSON.stringify(schema, null, 2)}
            </pre>
          }
        >
          <Tag icon={<CodeOutlined />} style={{ cursor: 'pointer' }}>
            {schema?.type ?? 'object'} · {Object.keys(schema?.properties ?? {}).length} 参数
          </Tag>
        </Tooltip>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const meta = getStatusMeta(status);
        return (
          <Badge status={meta.color as any} text={meta.label} />
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (createdAt?: string) => (
        <Text type="secondary">{formatDateTime(createdAt)}</Text>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 280,
      fixed: 'right',
      render: (_: any, record: AgentTool) => (
        <Space size="small">
          <Tooltip title="执行">
            <Button
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => openExecuteModal(record)}
              disabled={record.status !== 'ACTIVE'}
            />
          </Tooltip>
          <Tooltip title="执行历史">
            <Button
              size="small"
              icon={<HistoryOutlined />}
              onClick={() => openHistoryDrawer(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEditDrawer(record)}
            />
          </Tooltip>
          <Tooltip title={record.status === 'ACTIVE' ? '停用' : '激活'}>
            <Button
              size="small"
              type={record.status === 'ACTIVE' ? 'default' : 'primary'}
              onClick={() => handleToggleStatus(record)}
            >
              {record.status === 'ACTIVE' ? '停用' : '激活'}
            </Button>
          </Tooltip>
          <Popconfirm
            title="确认删除"
            description="删除后无法恢复，确定要删除这个工具吗？"
            onConfirm={() => handleDeleteTool(record)}
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="删除">
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Execution history columns
  const executionColumns: ColumnsType<AgentToolExecution> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      render: (id?: number) => <Text type="secondary">{id ?? '-'}</Text>,
    },
    {
      title: 'Agent ID',
      dataIndex: 'agentId',
      key: 'agentId',
      width: 100,
      render: (agentId: number) => <Tag>#{agentId}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const meta = getStatusMeta(status);
        return (
          <Space>
            {meta.icon}
            <Badge status={meta.color as any} text={meta.label} />
          </Space>
        );
      },
    },
    {
      title: '执行时间',
      dataIndex: 'executedAt',
      key: 'executedAt',
      render: (executedAt?: string) => (
        <Text type="secondary">{formatDateTime(executedAt)}</Text>
      ),
    },
    {
      title: '输入参数',
      dataIndex: 'inputParams',
      key: 'inputParams',
      width: 150,
      render: (params?: Record<string, any>) =>
        params ? (
          <Tooltip title={<pre style={{ margin: 0, fontSize: 11 }}>{JSON.stringify(params, null, 2)}</pre>}>
            <Tag style={{ cursor: 'pointer' }}>查看参数</Tag>
          </Tooltip>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '错误信息',
      dataIndex: 'errorMessage',
      key: 'errorMessage',
      width: 200,
      ellipsis: true,
      render: (error?: string) =>
        error ? (
          <Text type="danger" style={{ fontSize: 12 }}>{error}</Text>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>Agent 工具管理</Title>
          <Text type="secondary">创建、管理和监控 Agent 工具</Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchTools} loading={loading}>
              刷新
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateDrawer}>
              创建工具
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Filter Card */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col>
            <Text strong>状态筛选：</Text>
          </Col>
          <Col>
            <Select
              allowClear
              placeholder="全部状态"
              style={{ width: 160 }}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col>
            <Text type="secondary">
              共 {total} 个工具
            </Text>
          </Col>
        </Row>
      </Card>

      {/* Tool Table */}
      <Card bodyStyle={{ padding: 0 }}>
        <Table
          columns={columns}
          dataSource={tools}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (tot) => `共 ${tot} 条`,
            onChange: handlePageChange,
          }}
          scroll={{ x: 1000 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="暂无工具，点击上方按钮创建"
              />
            ),
          }}
        />
      </Card>

      {/* Create/Edit Drawer */}
      <Drawer
        title={drawerMode === 'create' ? '创建工具' : `编辑工具：${editingTool?.name ?? ''}`}
        placement="right"
        width={640}
        open={drawerVisible}
        onClose={closeDrawer}
        destroyOnClose
        extra={
          <Space>
            <Button onClick={closeDrawer}>取消</Button>
            <Button type="primary" loading={formLoading} onClick={handleSaveTool}>
              {drawerMode === 'create' ? '创建' : '保存'}
            </Button>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'ACTIVE',
          }}
        >
          <Form.Item
            name="name"
            label="工具名称"
            rules={[
              { required: true, message: '请输入工具名称' },
              { max: 100, message: '名称最多 100 个字符' },
            ]}
          >
            <Input placeholder="例如：web_search, calculator" />
          </Form.Item>

          <Form.Item
            name="description"
            label="工具描述"
            rules={[{ max: 500, message: '描述最多 500 个字符' }]}
          >
            <Input.TextArea
              placeholder="描述工具的功能和用途"
              rows={3}
              showCount
              maxLength={500}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              {STATUS_OPTIONS.map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  <Space>
                    <Badge status={opt.color as any} />
                    {opt.label}
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Divider orientation="left">参数 Schema（JSON）</Divider>
          <Form.Item
            name="paramSchema"
            label="参数定义"
            tooltip={
              <span>
                使用 JSON Schema 格式定义工具输入参数，参考{' '}
                <a
                  href="https://json-schema.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  JSON Schema 规范
                </a>
              </span>
            }
          >
            <Input.TextArea
              placeholder='{\n  "type": "object",\n  "properties": {\n    "query": { "type": "string", "description": "搜索关键词" }\n  },\n  "required": ["query"]\n}'
              rows={10}
              style={{ fontFamily: 'Monaco, Consolas, monospace', fontSize: 12 }}
            />
          </Form.Item>

          <Divider orientation="left">工具实现代码</Divider>
          <Form.Item
            name="code"
            label="代码"
            tooltip="工具的核心实现代码，支持 async/await"
          >
            <Input.TextArea
              placeholder={'// Tool implementation\nasync function execute(params) {\n  // Your code here\n  return { success: true, result: null };\n}'}
              rows={20}
              style={{
                fontFamily: 'Monaco, Consolas, monospace',
                fontSize: 12,
                minHeight: 300,
              }}
            />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Execution History Drawer */}
      <Drawer
        title={`执行历史：${selectedToolForHistory?.name ?? ''}`}
        placement="right"
        width={800}
        open={historyVisible}
        onClose={() => {
          setHistoryVisible(false);
          setSelectedToolForHistory(null);
          setExecutions([]);
        }}
      >
        {historyLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text type="secondary">加载中...</Text>
          </div>
        ) : executions.length === 0 ? (
          <Empty description="暂无执行记录" />
        ) : (
          <>
            <div style={{ marginBottom: 16 }}>
              <Text type="secondary">共 {executions.length} 条执行记录</Text>
            </div>
            <Table
              columns={executionColumns}
              dataSource={executions}
              rowKey="id"
              size="small"
              pagination={{
                pageSize: 10,
                showSizeChanger: false,
                showTotal: (tot) => `共 ${tot} 条`,
              }}
              scroll={{ x: 800 }}
            />
          </>
        )}
      </Drawer>

      {/* Execute Modal */}
      <Modal
        title={`执行工具：${selectedToolForHistory?.name ?? ''}`}
        open={executeModalVisible}
        onCancel={() => {
          setExecuteModalVisible(false);
          setExecuteResult(null);
          setSelectedToolForHistory(null);
        }}
        footer={
          executeResult ? (
            <Button
              type="primary"
              onClick={() => {
                setExecuteModalVisible(false);
                setExecuteResult(null);
              }}
            >
              关闭
            </Button>
          ) : (
            <Space>
              <Button onClick={() => setExecuteModalVisible(false)}>取消</Button>
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                loading={executeLoading}
                onClick={handleExecuteTool}
              >
                执行
              </Button>
            </Space>
          )
        }
        width={600}
      >
        {executeResult ? (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card size="small" title="执行结果">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <Text strong>状态：</Text>
                      <Badge
                        status={
                          getStatusMeta(executeResult.status).color as any
                        }
                        text={getStatusMeta(executeResult.status).label}
                      />
                    </Space>
                    {executeResult.executedAt && (
                      <Text type="secondary">
                        执行时间：{formatDateTime(executeResult.executedAt)}
                      </Text>
                    )}
                    {executeResult.outputResult && (
                      <div>
                        <Text strong>输出：</Text>
                        <Card
                          size="small"
                          style={{
                            marginTop: 8,
                            background: '#f5f5f5',
                            fontFamily: 'Monaco, Consolas, monospace',
                            fontSize: 12,
                            maxHeight: 300,
                            overflow: 'auto',
                          }}
                        >
                          <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                            {typeof executeResult.outputResult === 'string'
                              ? executeResult.outputResult
                              : JSON.stringify(executeResult.outputResult, null, 2)}
                          </pre>
                        </Card>
                      </div>
                    )}
                    {executeResult.errorMessage && (
                      <div>
                        <Text strong type="danger">
                          错误信息：
                        </Text>
                        <Paragraph
                          type="danger"
                          style={{
                            fontFamily: 'Monaco, Consolas, monospace',
                            fontSize: 12,
                            marginTop: 8,
                            background: '#fff2f0',
                            padding: 8,
                            borderRadius: 4,
                          }}
                        >
                          {executeResult.errorMessage}
                        </Paragraph>
                      </div>
                    )}
                  </Space>
                </Card>
              </Col>
            </Row>
          </div>
        ) : (
          <Form form={executeForm} layout="vertical">
            <Form.Item
              name="agentId"
              label="Agent ID"
              rules={[{ required: true, message: '请输入 Agent ID' }]}
            >
              <Input type="number" placeholder="输入要执行此工具的 Agent ID" />
            </Form.Item>

            <Form.Item
              name="params"
              label="输入参数（JSON）"
              tooltip="工具执行时使用的输入参数，JSON 格式"
            >
              <Input.TextArea
                placeholder='{\n  "query": "天气"\n}'
                rows={6}
                style={{
                  fontFamily: 'Monaco, Consolas, monospace',
                  fontSize: 12,
                }}
              />
            </Form.Item>

            {selectedToolForHistory && (
              <Card size="small" title="参数 Schema" style={{ marginBottom: 16 }}>
                <pre
                  style={{
                    margin: 0,
                    fontFamily: 'Monaco, Consolas, monospace',
                    fontSize: 11,
                    background: '#f5f5f5',
                    padding: 8,
                    borderRadius: 4,
                    maxHeight: 200,
                    overflow: 'auto',
                  }}
                >
                  {JSON.stringify(selectedToolForHistory.paramSchema, null, 2)}
                </pre>
              </Card>
            )}
          </Form>
        )}
      </Modal>
    </div>
  );
}
