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
} from 'antd';
import {
  ReloadOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  agentWorkflowApi,
  AgentWorkflow,
  AgentWorkflowExecution,
  WorkflowStats,
} from '../../api/agentWorkflow';

const { Text, Title } = Typography;

// ==================== Timeline Item ====================
interface TimelineEvent {
  time: string;
  status: 'running' | 'completed' | 'failed';
  message: string;
}

// ==================== Main Page ====================
const AgentExecutionMonitorPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [workflows, setWorkflows] = useState<AgentWorkflow[]>([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<number | undefined>();
  const [executions, setExecutions] = useState<AgentWorkflowExecution[]>([]);
  const [stats, setStats] = useState<WorkflowStats | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedExecution, setSelectedExecution] = useState<AgentWorkflowExecution | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Load workflows list
  const loadWorkflows = useCallback(async () => {
    try {
      const res = await agentWorkflowApi.list();
      setWorkflows(res.workflows || []);
      // Auto-select first workflow
      if (!selectedWorkflowId && res.workflows?.length > 0) {
        setSelectedWorkflowId(res.workflows[0].id);
      }
    } catch (err) {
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
      setStats(statsRes.stats);
    } catch (err) {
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
    } catch (err) {
      message.error('加载执行详情失败');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  // Check for active execution and refresh
  const checkActiveExecution = useCallback(async () => {
    if (!selectedWorkflowId || !autoRefresh) return;
    try {
      const res = await agentWorkflowApi.getActiveExecution(selectedWorkflowId);
      if (res.hasActive) {
        // Refresh executions if there's an active one
        loadExecutions();
      }
    } catch {
      // Ignore errors in polling
    }
  }, [selectedWorkflowId, autoRefresh, loadExecutions]);

  // Initial load
  useEffect(() => {
    loadWorkflows();
  }, []);

  // Load executions when workflow selection changes
  useEffect(() => {
    if (selectedWorkflowId) {
      loadExecutions();
    }
  }, [selectedWorkflowId, loadExecutions]);

  // Auto-refresh polling
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(checkActiveExecution, 3000);
    return () => clearInterval(interval);
  }, [autoRefresh, checkActiveExecution]);

  // Open execution detail drawer
  const handleViewDetail = (execution: AgentWorkflowExecution) => {
    setDetailVisible(true);
    loadExecutionDetail(execution.id!);
  };

  // Re-execute workflow
  const handleReExecute = async (workflowId: number) => {
    try {
      await agentWorkflowApi.execute(workflowId);
      message.success('工作流已开始执行');
      loadExecutions();
    } catch (err) {
      message.error('执行失败');
    }
  };

  // Format duration
  const formatDuration = (start?: string, end?: string): string => {
    if (!start) return '-';
    const startTime = new Date(start).getTime();
    const endTime = end ? new Date(end).getTime() : Date.now();
    const diff = endTime - startTime;

    if (diff < 1000) return `${diff}ms`;
    if (diff < 60000) return `${(diff / 1000).toFixed(1)}秒`;
    if (diff < 3600000) return `${(diff / 60000).toFixed(1)}分钟`;
    return `${(diff / 3600000).toFixed(1)}小时`;
  };

  // Get timeline events from execution
  const getTimelineEvents = (execution: AgentWorkflowExecution): TimelineEvent[] => {
    const events: TimelineEvent[] = [];
    if (execution.startedAt) {
      events.push({
        time: execution.startedAt,
        status: 'running',
        message: '开始执行',
      });
    }
    if (execution.status === 'COMPLETED' && execution.completedAt) {
      events.push({
        time: execution.completedAt,
        status: 'completed',
        message: `执行完成，耗时: ${formatDuration(execution.startedAt, execution.completedAt)}`,
      });
    }
    if (execution.status === 'FAILED' && execution.errorMessage) {
      events.push({
        time: execution.completedAt || execution.startedAt || new Date().toISOString(),
        status: 'failed',
        message: `执行失败: ${execution.errorMessage}`,
      });
    }
    return events;
  };

  // Columns
  const columns: ColumnsType<AgentWorkflowExecution> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '工作流',
      dataIndex: 'workflowId',
      key: 'workflowId',
      width: 100,
      render: (id: number) => {
        const wf = workflows.find((w) => w.id === id);
        return wf?.name || `ID: ${id}`;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => {
        const config: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
          RUNNING: { color: 'processing', icon: <ClockCircleOutlined />, text: '运行中' },
          COMPLETED: { color: 'success', icon: <CheckCircleOutlined />, text: '已完成' },
          FAILED: { color: 'error', icon: <CloseCircleOutlined />, text: '失败' },
        };
        const c = config[status] || { color: 'default', icon: null, text: status };
        return (
          <Tag color={c.color} icon={c.icon}>
            {c.text}
          </Tag>
        );
      },
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 150,
      render: (progress: number, record: AgentWorkflowExecution) => {
        if (record.status !== 'RUNNING') {
          return progress !== undefined ? `${progress}%` : '-';
        }
        return <Progress percent={progress || 0} size="small" status="active" />;
      },
    },
    {
      title: '开始时间',
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 180,
      render: (text: string) => text ? new Date(text).toLocaleString('zh-CN') : '-',
    },
    {
      title: '耗时',
      key: 'duration',
      width: 120,
      render: (_: any, record: AgentWorkflowExecution) => {
        if (!record.startedAt) return '-';
        return formatDuration(record.startedAt, record.completedAt || undefined);
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: AgentWorkflowExecution) => (
        <Button
          size="small"
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ];

  // Selected workflow name
  const selectedWorkflow = workflows.find((w) => w.id === selectedWorkflowId);

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>执行监控</Title>
        <Space>
          <Select
            placeholder="选择工作流"
            style={{ width: 200 }}
            value={selectedWorkflowId}
            onChange={setSelectedWorkflowId}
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
            icon={<PlayCircleOutlined />}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? '停止刷新' : '自动刷新'}
          </Button>
        </Space>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 16 }}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">总执行次数</Text>
              <div style={{ fontSize: 24, fontWeight: 'bold', marginTop: 8 }}>
                {stats.totalExecutions}
              </div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">成功次数</Text>
              <div style={{ fontSize: 24, fontWeight: 'bold', marginTop: 8, color: '#52c41a' }}>
                {stats.completedExecutions}
              </div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">失败次数</Text>
              <div style={{ fontSize: 24, fontWeight: 'bold', marginTop: 8, color: '#ff4d4f' }}>
                {stats.failedExecutions}
              </div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">成功率</Text>
              <div style={{ fontSize: 24, fontWeight: 'bold', marginTop: 8, color: '#1890ff' }}>
                {(stats.successRate * 100).toFixed(1)}%
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Executions Table */}
      <Card
        title={
          <Space>
            <span>执行历史</span>
            {selectedWorkflow && (
              <Tag color="blue">{selectedWorkflow.name}</Tag>
            )}
          </Space>
        }
        extra={
          selectedWorkflowId && (
            <Button type="primary" size="small" onClick={() => handleReExecute(selectedWorkflowId)}>
              立即执行
            </Button>
          )
        }
      >
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : executions.length === 0 ? (
          <Empty description="暂无执行记录" />
        ) : (
          <Table
            columns={columns}
            dataSource={executions}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: true }}
            size="middle"
          />
        )}
      </Card>

      {/* Active Execution Alert */}
      {executions.some((e) => e.status === 'RUNNING') && (
        <Card
          size="small"
          style={{ marginTop: 16, background: '#e6f7ff', borderColor: '#1890ff' }}
        >
          <Space>
            <Badge status="processing" />
            <Text>
              当前有 <strong>{executions.filter((e) => e.status === 'RUNNING').length}</strong> 个执行任务正在运行
            </Text>
          </Space>
        </Card>
      )}

      {/* Detail Drawer */}
      <Drawer
        title="执行详情"
        placement="right"
        width={600}
        open={detailVisible}
        onClose={() => {
          setDetailVisible(false);
          setSelectedExecution(null);
        }}
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : selectedExecution ? (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="执行ID" span={1}>
                {selectedExecution.id}
              </Descriptions.Item>
              <Descriptions.Item label="工作流ID" span={1}>
                {selectedExecution.workflowId}
              </Descriptions.Item>
              <Descriptions.Item label="状态" span={1}>
                <Tag
                  color={
                    selectedExecution.status === 'COMPLETED'
                      ? 'success'
                      : selectedExecution.status === 'FAILED'
                      ? 'error'
                      : 'processing'
                  }
                >
                  {selectedExecution.status === 'RUNNING'
                    ? '运行中'
                    : selectedExecution.status === 'COMPLETED'
                    ? '已完成'
                    : '失败'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="进度" span={1}>
                {selectedExecution.progress !== undefined ? `${selectedExecution.progress}%` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="开始时间" span={1}>
                {selectedExecution.startedAt
                  ? new Date(selectedExecution.startedAt).toLocaleString('zh-CN')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="结束时间" span={1}>
                {selectedExecution.completedAt
                  ? new Date(selectedExecution.completedAt).toLocaleString('zh-CN')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="耗时" span={2}>
                {formatDuration(selectedExecution.startedAt, selectedExecution.completedAt || undefined)}
              </Descriptions.Item>
              {selectedExecution.errorMessage && (
                <Descriptions.Item label="错误信息" span={2}>
                  <Text type="danger">{selectedExecution.errorMessage}</Text>
                </Descriptions.Item>
              )}
            </Descriptions>

            {/* Timeline */}
            <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>
              执行时间线
            </Title>
            <Timeline
              items={getTimelineEvents(selectedExecution).map((event) => ({
                color:
                  event.status === 'running'
                    ? 'blue'
                    : event.status === 'completed'
                    ? 'green'
                    : 'red',
                children: (
                  <div>
                    <Text type="secondary">
                      {new Date(event.time).toLocaleString('zh-CN')}
                    </Text>
                    <div>{event.message}</div>
                  </div>
                ),
              }))}
            />

            {/* Result */}
            {selectedExecution.result && (
              <>
                <Title level={5} style={{ marginTop: 24, marginBottom: 16 }}>
                  执行结果
                </Title>
                <Card size="small" style={{ background: '#fafafa' }}>
                  <pre
                    style={{
                      margin: 0,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      fontSize: 12,
                      maxHeight: 300,
                      overflow: 'auto',
                    }}
                  >
                    {(() => {
                      try {
                        return JSON.stringify(JSON.parse(selectedExecution.result!), null, 2);
                      } catch {
                        return selectedExecution.result;
                      }
                    })()}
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

export default AgentExecutionMonitorPage;
