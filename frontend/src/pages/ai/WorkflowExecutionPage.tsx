import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Select,
  Button,
  Space,
  Tag,
  Drawer,
  Descriptions,
  Timeline,
  Typography,
  Spin,
  message,
  Badge,
  Progress,
  Empty,
  Alert,
  Tooltip,
  Popconfirm,
} from 'antd';
import {
  ReloadOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  PauseCircleOutlined,
  RetweetOutlined,
  WarningOutlined,
  NodeIndexOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  agentWorkflowApi,
  AgentWorkflow,
  AgentWorkflowExecution,
  ExecutionStep,
  WorkflowStats,
} from '../../api/agentWorkflow';

const { Text, Title } = Typography;

// ==================== Helpers ====================
function formatDuration(start?: string, end?: string): string {
  if (!start) return '-';
  const startTime = new Date(start).getTime();
  const endTime = end ? new Date(end).getTime() : Date.now();
  const diff = Math.max(0, endTime - startTime);
  if (diff < 1000) return `${diff}ms`;
  if (diff < 60000) return `${(diff / 1000).toFixed(1)}秒`;
  if (diff < 3600000) return `${(diff / 60000).toFixed(1)}分钟`;
  return `${(diff / 3600000).toFixed(2)}小时`;
}

function formatTime(iso?: string): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('zh-CN');
}

function parseResult(result: any): string {
  if (!result) return '无结果';
  if (typeof result === 'string') {
    try {
      return JSON.stringify(JSON.parse(result), null, 2);
    } catch {
      return result;
    }
  }
  return JSON.stringify(result, null, 2);
}

// ==================== Status Badge ====================
const EXECUTION_STATUS_CONFIG: Record<string, { color: string; bg: string; label: string; icon: React.ReactNode }> = {
  RUNNING: { color: '#1890ff', bg: '#e6f7ff', label: '运行中', icon: <LoadingOutlined spin /> },
  COMPLETED: { color: '#52c41a', bg: '#f6ffed', label: '已完成', icon: <CheckCircleOutlined /> },
  FAILED: { color: '#f5222d', bg: '#fff1f0', label: '失败', icon: <CloseCircleOutlined /> },
  PAUSED: { color: '#fa8c16', bg: '#fff7e6', label: '已暂停', icon: <PauseCircleOutlined /> },
};

const STEP_STATUS_CONFIG: Record<string, { color: string; label: string; icon: React.ReactNode }> = {
  PENDING: { color: '#8c8c8c', label: '等待中', icon: <ClockCircleOutlined /> },
  RUNNING: { color: '#1890ff', label: '执行中', icon: <LoadingOutlined spin /> },
  COMPLETED: { color: '#52c41a', label: '已完成', icon: <CheckCircleOutlined /> },
  FAILED: { color: '#f5222d', label: '失败', icon: <CloseCircleOutlined /> },
};

// ==================== Execution Timeline ====================
interface TimelineEvent {
  time: string;
  status: 'running' | 'completed' | 'failed' | 'pending';
  message: string;
  details?: string;
}

const ExecutionTimeline: React.FC<{ steps?: ExecutionStep[]; startedAt?: string; completedAt?: string; status?: string }> = ({
  steps,
  startedAt,
  completedAt,
  status,
}) => {
  const events: TimelineEvent[] = [];

  if (startedAt) {
    events.push({
      time: startedAt,
      status: 'running',
      message: '工作流开始执行',
    });
  }

  if (steps && steps.length > 0) {
    steps.forEach((step, idx) => {
      if (step.startedAt) {
        events.push({
          time: step.startedAt,
          status: step.status === 'RUNNING' ? 'running' : step.status === 'COMPLETED' ? 'completed' : step.status === 'FAILED' ? 'failed' : 'pending',
          message: `步骤 ${idx + 1}: ${step.stepId} - ${STEP_STATUS_CONFIG[step.status]?.label || step.status}`,
          details: step.result ? parseResult(step.result).substring(0, 200) : undefined,
        });
      }
      if (step.completedAt) {
        events.push({
          time: step.completedAt,
          status: step.status === 'COMPLETED' ? 'completed' : step.status === 'FAILED' ? 'failed' : 'pending',
          message: `步骤 ${idx + 1} ${step.status === 'COMPLETED' ? '完成' : '终止'}`,
        });
      }
    });
  }

  if (completedAt) {
    events.push({
      time: completedAt,
      status: status === 'COMPLETED' ? 'completed' : status === 'FAILED' ? 'failed' : 'completed',
      message: status === 'FAILED' ? '工作流执行失败' : '工作流执行完成',
    });
  }

  if (events.length === 0) {
    return <Empty description="暂无时间线数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <Timeline
      items={events.map((event, idx) => ({
        color:
          event.status === 'running'
            ? 'blue'
            : event.status === 'completed'
            ? 'green'
            : event.status === 'failed'
            ? 'red'
            : 'gray',
        dot: event.status === 'running' ? <LoadingOutlined /> : undefined,
        children: (
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {formatTime(event.time)}
            </Text>
            <div style={{ marginTop: 2 }}>{event.message}</div>
            {event.details && (
              <Text type="secondary" style={{ fontSize: 11 }}>
                {event.details}...
              </Text>
            )}
          </div>
        ),
      }))}
    />
  );
};

// ==================== Main Page ====================
const WorkflowExecutionPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [workflows, setWorkflows] = useState<AgentWorkflow[]>([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<number | undefined>();
  const [executions, setExecutions] = useState<AgentWorkflowExecution[]>([]);
  const [stats, setStats] = useState<WorkflowStats | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedExecution, setSelectedExecution] = useState<AgentWorkflowExecution | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  // Load workflows list
  const loadWorkflows = useCallback(async () => {
    try {
      const res = await agentWorkflowApi.list();
      setWorkflows(res.workflows || []);
      if (!selectedWorkflowId && res.workflows?.length > 0) {
        setSelectedWorkflowId(res.workflows[0].id);
      }
    } catch {
      message.error('加载工作流列表失败');
    }
  }, [selectedWorkflowId]);

  // Load executions for selected workflow
  const loadExecutions = useCallback(async () => {
    if (!selectedWorkflowId) return;
    try {
      setLoading(true);
      const [execRes, statsRes] = await Promise.all([
        agentWorkflowApi.getExecutions(selectedWorkflowId),
        agentWorkflowApi.getStats(selectedWorkflowId),
      ]);
      setExecutions(execRes.executions || []);
      if (statsRes.stats) {
        setStats(statsRes.stats);
      }
    } catch {
      message.error('加载执行记录失败');
    } finally {
      setLoading(false);
    }
  }, [selectedWorkflowId]);

  // Load execution detail
  const loadExecutionDetail = useCallback(async (executionId: number) => {
    try {
      setDetailLoading(true);
      const res = await agentWorkflowApi.getExecution(executionId);
      setSelectedExecution(res.execution);
    } catch {
      message.error('加载执行详情失败');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  // Check active execution and auto-refresh
  const checkActiveExecution = useCallback(async () => {
    if (!selectedWorkflowId) return;
    try {
      const res = await agentWorkflowApi.getActiveExecution(selectedWorkflowId);
      if (res.hasActive && res.execution) {
        setExecutions((prev) => {
          const exists = prev.some((e) => e.id === res.execution!.id);
          if (exists) {
            return prev.map((e) =>
              e.id === res.execution!.id ? { ...e, ...res.execution } : e
            );
          }
          return [res.execution!, ...prev];
        });
      }
    } catch {
      // Ignore polling errors silently
    }
  }, [selectedWorkflowId]);

  // Initial load
  useEffect(() => {
    loadWorkflows();
  }, []);

  // Load executions when selection changes
  useEffect(() => {
    if (selectedWorkflowId) {
      loadExecutions();
    }
  }, [selectedWorkflowId, loadExecutions]);

  // Polling for auto-refresh
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        checkActiveExecution();
        loadExecutions();
      }, 5000);
      setPollingInterval(interval);
      return () => {
        clearInterval(interval);
        setPollingInterval(null);
      };
    } else {
      if (pollingInterval) {
        clearInterval(pollingInterval);
        setPollingInterval(null);
      }
    }
  }, [autoRefresh, selectedWorkflowId, checkActiveExecution, loadExecutions]);

  // Open execution detail
  const handleViewDetail = (execution: AgentWorkflowExecution) => {
    setDetailVisible(true);
    loadExecutionDetail(execution.id!);
  };

  // Re-execute / retry
  const handleReExecute = async (workflowId: number) => {
    try {
      const res = await agentWorkflowApi.execute(workflowId);
      message.success('工作流已开始执行');
      loadExecutions();
      if (res.execution) {
        setDetailVisible(true);
        setSelectedExecution(res.execution);
      }
    } catch {
      message.error('执行失败');
    }
  };

  // Retry specific execution
  const handleRetry = async (executionId: number) => {
    try {
      await agentWorkflowApi.execute(selectedWorkflowId!);
      message.success('重试已开始');
      loadExecutions();
    } catch {
      message.error('重试失败');
    }
  };

  // Table columns
  const columns: ColumnsType<AgentWorkflowExecution> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 70,
    },
    {
      title: '工作流',
      dataIndex: 'workflowId',
      key: 'workflowId',
      width: 160,
      render: (id: number) => {
        const wf = workflows.find((w) => w.id === id);
        return wf ? (
          <Text>{wf.name}</Text>
        ) : (
          <Text type="secondary">ID: {id}</Text>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => {
        const cfg = EXECUTION_STATUS_CONFIG[status] || EXECUTION_STATUS_CONFIG.RUNNING;
        return (
          <Tag icon={cfg.icon} style={{ color: cfg.color, backgroundColor: cfg.bg, borderColor: cfg.color }}>
            {cfg.label}
          </Tag>
        );
      },
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 150,
      render: (progress?: number, record?: AgentWorkflowExecution) => {
        if (!record || record.status === 'COMPLETED' || record.status === 'FAILED') {
          return (
            <Progress
              percent={progress ?? (record?.status === 'COMPLETED' ? 100 : record?.status === 'FAILED' ? 0 : 0)}
              size="small"
              status={record?.status === 'FAILED' ? 'exception' : record?.status === 'COMPLETED' ? 'success' : 'active'}
              showInfo={false}
            />
          );
        }
        return (
          <Progress
            percent={progress ?? 0}
            size="small"
            status="active"
            strokeColor="#1890ff"
          />
        );
      },
    },
    {
      title: '当前步骤',
      dataIndex: 'currentStep',
      key: 'currentStep',
      width: 150,
      ellipsis: true,
      render: (step?: string) =>
        step ? (
          <Badge status="processing" text={<Text style={{ maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis' }}>{step}</Text>} />
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: '开始时间',
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 170,
      render: (text?: string) => <Text type="secondary">{formatTime(text)}</Text>,
    },
    {
      title: '耗时',
      key: 'duration',
      width: 110,
      render: (_: any, record: AgentWorkflowExecution) => (
        <Text>{formatDuration(record.startedAt, record.completedAt)}</Text>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: AgentWorkflowExecution) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button size="small" type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)} />
          </Tooltip>
          {record.status === 'FAILED' && (
            <Tooltip title="重试">
              <Popconfirm title="确定重试此执行?" onConfirm={() => handleRetry(record.id!)}>
                <Button size="small" type="link" icon={<RetweetOutlined />} />
              </Popconfirm>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  const selectedWorkflow = workflows.find((w) => w.id === selectedWorkflowId);
  const runningCount = executions.filter((e) => e.status === 'RUNNING').length;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div
        style={{
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0 }}>
            工作流执行监控
          </Title>
          <Text type="secondary" style={{ marginTop: 4, display: 'block' }}>
            监控工作流执行进度，查看执行详情和结果
          </Text>
        </div>
        <Space>
          <Select
            placeholder="选择工作流"
            style={{ width: 200 }}
            value={selectedWorkflowId}
            onChange={(val) => setSelectedWorkflowId(val)}
            allowClear
          >
            {workflows.map((wf) => (
              <Select.Option key={wf.id} value={wf.id!}>
                {wf.name}
              </Select.Option>
            ))}
          </Select>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              loadExecutions();
              loadWorkflows();
            }}
          >
            刷新
          </Button>
          <Button
            type={autoRefresh ? 'primary' : 'default'}
            icon={autoRefresh ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? '停止刷新' : '自动刷新'}
          </Button>
          {selectedWorkflowId && (
            <Button
              type="default"
              icon={<PlayCircleOutlined />}
              onClick={() => handleReExecute(selectedWorkflowId)}
            >
              立即执行
            </Button>
          )}
        </Space>
      </div>

      {/* Active Execution Alert */}
      {runningCount > 0 && (
        <Alert
          type="info"
          icon={<LoadingOutlined spin />}
          message={
            <Space>
              <span>
                当前有 <strong>{runningCount}</strong> 个执行任务正在运行
              </span>
              {autoRefresh ? (
                <Badge status="processing" text="自动刷新已开启 (5s)" />
              ) : (
                <Button size="small" type="link" onClick={() => setAutoRefresh(true)}>
                  开启自动刷新
                </Button>
              )}
            </Space>
          }
          style={{ marginBottom: 16 }}
          showIcon
        />
      )}

      {/* Stats Cards */}
      {stats && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 16,
            marginBottom: 16,
          }}
        >
          {[
            { label: '总执行次数', value: stats.totalExecutions, color: '#1890ff' },
            { label: '成功次数', value: stats.completedExecutions, color: '#52c41a' },
            { label: '失败次数', value: stats.failedExecutions, color: '#f5222d' },
            { label: '平均耗时', value: formatDuration(undefined, new Date(Date.now() - stats.averageDuration).toISOString()), color: '#fa8c16' },
          ].map((item) => (
            <Card key={item.label} size="small">
              <div style={{ textAlign: 'center' }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {item.label}
                </Text>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 'bold',
                    marginTop: 8,
                    color: item.color,
                  }}
                >
                  {item.value}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Executions Table */}
      <Card
        title={
          <Space>
            <NodeIndexOutlined />
            <span>执行历史</span>
            {selectedWorkflow && (
              <Tag color="blue">{selectedWorkflow.name}</Tag>
            )}
            {executions.length > 0 && (
              <Text type="secondary">（共 {executions.length} 条）</Text>
            )}
          </Space>
        }
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : executions.length === 0 ? (
          <Empty description="暂无执行记录" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <Table
            columns={columns}
            dataSource={executions}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
            size="middle"
          />
        )}
      </Card>

      {/* Error Summary */}
      {executions.filter((e) => e.status === 'FAILED').length > 0 && (
        <Alert
          type="error"
          icon={<WarningOutlined />}
          message={
            <Space>
              <span>
                有 <strong>{executions.filter((e) => e.status === 'FAILED').length}</strong> 个执行失败
              </span>
              <Text type="secondary" style={{ fontSize: 12 }}>
                点击查看详情了解错误信息
              </Text>
            </Space>
          }
          style={{ marginTop: 16 }}
          showIcon
        />
      )}

      {/* Detail Drawer */}
      <Drawer
        title={
          <Space>
            <EyeOutlined />
            <span>执行详情</span>
            {selectedExecution && (
              <Tag
                icon={EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.icon}
                style={{
                  color: EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.color,
                  backgroundColor: EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.bg,
                  borderColor: EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.color,
                }}
              >
                {EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.label}
              </Tag>
            )}
          </Space>
        }
        placement="right"
        width={640}
        open={detailVisible}
        onClose={() => {
          setDetailVisible(false);
          setSelectedExecution(null);
        }}
        extra={
          selectedExecution && selectedExecution.status === 'FAILED' && (
            <Button
              type="primary"
              size="small"
              icon={<RetweetOutlined />}
              onClick={() => handleRetry(selectedExecution.id!)}
            >
              重试
            </Button>
          )
        }
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : selectedExecution ? (
          <div>
            {/* Overview */}
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="执行ID" span={1}>
                {selectedExecution.id}
              </Descriptions.Item>
              <Descriptions.Item label="工作流ID" span={1}>
                {selectedExecution.workflowId}
              </Descriptions.Item>
              <Descriptions.Item label="状态" span={1}>
                <Tag
                  style={{
                    color: EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.color,
                    backgroundColor: EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.bg,
                    borderColor: EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.color,
                  }}
                >
                  {EXECUTION_STATUS_CONFIG[selectedExecution.status!]?.label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="进度" span={1}>
                <Space>
                  <Progress
                    percent={selectedExecution.progress ?? (selectedExecution.status === 'COMPLETED' ? 100 : 0)}
                    size="small"
                    style={{ width: 120 }}
                    status={
                      selectedExecution.status === 'FAILED'
                        ? 'exception'
                        : selectedExecution.status === 'COMPLETED'
                        ? 'success'
                        : 'active'
                    }
                  />
                  <Text type="secondary">{selectedExecution.progress ?? 0}%</Text>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="当前步骤" span={2}>
                {selectedExecution.currentStep || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="开始时间" span={1}>
                {formatTime(selectedExecution.startedAt)}
              </Descriptions.Item>
              <Descriptions.Item label="结束时间" span={1}>
                {formatTime(selectedExecution.completedAt)}
              </Descriptions.Item>
              <Descriptions.Item label="总耗时" span={2}>
                {formatDuration(selectedExecution.startedAt, selectedExecution.completedAt)}
              </Descriptions.Item>
            </Descriptions>

            {/* Error Message */}
            {selectedExecution.errorMessage && (
              <Alert
                type="error"
                icon={<CloseCircleOutlined />}
                message="错误信息"
                description={
                  <pre
                    style={{
                      margin: '8px 0 0',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontSize: 12,
                      maxHeight: 200,
                      overflow: 'auto',
                      background: '#fff1f0',
                      padding: 8,
                      borderRadius: 4,
                    }}
                  >
                    {selectedExecution.errorMessage}
                  </pre>
                }
                style={{ marginTop: 16 }}
                showIcon
              />
            )}

            {/* Steps Timeline */}
            <Title level={5} style={{ marginTop: 24, marginBottom: 12 }}>
              执行时间线
            </Title>
            <ExecutionTimeline
              steps={selectedExecution.steps}
              startedAt={selectedExecution.startedAt}
              completedAt={selectedExecution.completedAt}
              status={selectedExecution.status}
            />

            {/* Steps Detail List */}
            {selectedExecution.steps && selectedExecution.steps.length > 0 && (
              <>
                <Title level={5} style={{ marginTop: 24, marginBottom: 12 }}>
                  步骤详情
                </Title>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selectedExecution.steps.map((step, idx) => {
                    const cfg = STEP_STATUS_CONFIG[step.status] || STEP_STATUS_CONFIG.PENDING;
                    return (
                      <Card key={step.stepId} size="small">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <Badge count={idx + 1} style={{ backgroundColor: cfg.color }} />
                          <Text strong style={{ flex: 1 }}>
                            {step.stepId}
                          </Text>
                          <Tag icon={cfg.icon} color={cfg.color}>
                            {cfg.label}
                          </Tag>
                        </div>
                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                          <div style={{ display: 'flex', gap: 16 }}>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              开始: {formatTime(step.startedAt)}
                            </Text>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              结束: {formatTime(step.completedAt)}
                            </Text>
                            {step.startedAt && step.completedAt && (
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                耗时: {formatDuration(step.startedAt, step.completedAt)}
                              </Text>
                            )}
                          </div>
                          {step.result && (
                            <div>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                结果:
                              </Text>
                              <pre
                                style={{
                                  margin: '4px 0 0',
                                  padding: 8,
                                  background: '#fafafa',
                                  borderRadius: 4,
                                  fontSize: 11,
                                  maxHeight: 150,
                                  overflow: 'auto',
                                  whiteSpace: 'pre-wrap',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {parseResult(step.result)}
                              </pre>
                            </div>
                          )}
                        </Space>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}

            {/* Result */}
            {selectedExecution.result && (
              <>
                <Title level={5} style={{ marginTop: 24, marginBottom: 12 }}>
                  执行结果
                </Title>
                <Card size="small" style={{ background: '#fafafa' }}>
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontSize: 12,
                      maxHeight: 400,
                      overflow: 'auto',
                    }}
                  >
                    {parseResult(selectedExecution.result)}
                  </pre>
                </Card>
              </>
            )}
          </div>
        ) : (
          <Empty description="暂无详情" />
        )}
      </Drawer>
    </div>
  );
};

export default WorkflowExecutionPage;
