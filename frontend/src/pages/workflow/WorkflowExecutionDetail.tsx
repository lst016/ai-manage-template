import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Spin,
  Tag,
  Timeline,
  Button,
  Collapse,
  Space,
  Row,
  Col,
  Statistic,
  message,
  Divider,
} from 'antd';
import {
  LeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { workflowApi, WorkflowExecution, WorkflowNodeLog } from '@/api/workflow';

const { Panel } = Collapse;

const statusConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  PENDING: { color: 'default', icon: <ClockCircleOutlined />, label: '等待中' },
  RUNNING: { color: 'processing', icon: <SyncOutlined spin />, label: '执行中' },
  COMPLETED: { color: 'success', icon: <CheckCircleOutlined />, label: '已完成' },
  FAILED: { color: 'error', icon: <CloseCircleOutlined />, label: '失败' },
  SUCCESS: { color: 'success', icon: <CheckCircleOutlined />, label: '成功' },
};

const WorkflowExecutionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const executionId = parseInt(id);

  const [loading, setLoading] = useState(true);
  const [execution, setExecution] = useState<WorkflowExecution | null>(null);
  const [logs, setLogs] = useState<WorkflowNodeLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  useEffect(() => {
    loadExecution();
  }, [executionId]);

  const loadExecution = async () => {
    setLoading(true);
    try {
      const res = await workflowApi.getExecution(executionId);
      setExecution(res.data);
      loadLogs();
    } catch (e) {
      message.error('加载执行详情失败');
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await workflowApi.getNodeLogs(executionId);
      setLogs(res.data || []);
    } catch (e) {
      message.error('加载节点日志失败');
    } finally {
      setLogsLoading(false);
    }
  };

  const formatTime = (time?: string) => {
    if (!time) return '-';
    return new Date(time).toLocaleString('zh-CN');
  };

  const formatDuration = (start?: string, end?: string) => {
    if (!start || !end) return '-';
    const ms = new Date(end).getTime() - new Date(start).getTime();
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}min`;
  };

  const parseJson = (str?: string) => {
    if (!str) return null;
    try {
      return JSON.stringify(JSON.parse(str), null, 2);
    } catch {
      return str;
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" tip="加载执行详情..." />
      </div>
    );
  }

  if (!execution) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <ExclamationCircleOutlined style={{ fontSize: 48, color: '#faad14', marginBottom: 16 }} />
        <div>执行详情不存在</div>
        <Button style={{ marginTop: 16 }} onClick={() => navigate('/workflow')}>
          返回工作流列表
        </Button>
      </div>
    );
  }

  const execStatus = statusConfig[execution.status || ''] || statusConfig.PENDING;

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Button icon={<LeftOutlined />} onClick={() => navigate('/workflow')}>
          返回
        </Button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 600 }}>
            执行详情 #{executionId}
          </div>
          <div style={{ color: '#888', fontSize: 13, marginTop: 4 }}>
            工作流 ID: {execution.workflowId}
          </div>
        </div>
        <Button icon={<ReloadOutlined />} onClick={loadExecution}>
          刷新
        </Button>
      </div>

      {/* Status Card */}
      <Card style={{ marginBottom: 24 }}>
        <Row gutter={24}>
          <Col span={6}>
            <Statistic
              title="执行状态"
              value={execStatus.label}
              prefix={execStatus.icon}
              valueStyle={{ color: execStatus.color === 'success' ? '#52c41a' : execStatus.color === 'error' ? '#ff4d4f' : '#1890ff' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="触发方式"
              value={execution.triggerType || '-'}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="开始时间"
              value={formatTime(execution.startTime)}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="结束时间"
              value={formatTime(execution.endTime)}
            />
          </Col>
        </Row>

        {execution.errorMessage && (
          <div style={{ marginTop: 16, padding: 12, background: '#fff2f0', borderRadius: 6, border: '1px solid #ffccc7' }}>
            <div style={{ color: '#ff4d4f', fontWeight: 500, marginBottom: 4 }}>错误信息</div>
            <div style={{ color: '#ff4d4f', fontSize: 13 }}>{execution.errorMessage}</div>
          </div>
        )}

        {execution.resultSummary && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 500, marginBottom: 8 }}>结果摘要</div>
            <pre style={{ background: '#f5f5f5', padding: 12, borderRadius: 6, fontSize: 12, overflow: 'auto', maxHeight: 200 }}>
              {parseJson(execution.resultSummary) || execution.resultSummary}
            </pre>
          </div>
        )}
      </Card>

      {/* Node Logs */}
      <Card
        title="节点执行日志"
        extra={
          <Button size="small" onClick={loadLogs} loading={logsLoading}>
            刷新
          </Button>
        }
      >
        {logsLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin />
          </div>
        ) : logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#bbb' }}>暂无节点日志</div>
        ) : (
          <Collapse defaultActiveKey={[]}>
            {logs.map((log) => {
              const logStatus = statusConfig[log.status || ''] || statusConfig.PENDING;
              return (
                <Panel
                  key={log.id}
                  header={
                    <Space>
                      <Tag color={logStatus.color}>{logStatus.label}</Tag>
                      <span style={{ fontWeight: 500 }}>{log.nodeName}</span>
                      {log.nodeType && <Tag>{log.nodeType}</Tag>}
                      <span style={{ color: '#888', fontSize: 12 }}>
                        {formatDuration(log.startTime, log.endTime)}
                      </span>
                    </Space>
                  }
                >
                  <Row gutter={[16, 16]}>
                    <Col span={12}>
                      <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>开始时间</div>
                      <div>{formatTime(log.startTime)}</div>
                    </Col>
                    <Col span={12}>
                      <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>结束时间</div>
                      <div>{formatTime(log.endTime)}</div>
                    </Col>
                  </Row>

                  {log.errorMessage && (
                    <div style={{ marginTop: 12, padding: 10, background: '#fff2f0', borderRadius: 6, border: '1px solid #ffccc7' }}>
                      <div style={{ color: '#ff4d4f', fontWeight: 500, fontSize: 12, marginBottom: 4 }}>错误</div>
                      <div style={{ color: '#ff4d4f', fontSize: 12 }}>{log.errorMessage}</div>
                    </div>
                  )}

                  {log.inputData && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>输入数据</div>
                      <pre style={{ background: '#f5f5f5', padding: 10, borderRadius: 6, fontSize: 12, overflow: 'auto', maxHeight: 200 }}>
                        {parseJson(log.inputData)}
                      </pre>
                    </div>
                  )}

                  {log.outputData && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>输出数据</div>
                      <pre style={{ background: '#f5f5f5', padding: 10, borderRadius: 6, fontSize: 12, overflow: 'auto', maxHeight: 200 }}>
                        {parseJson(log.outputData)}
                      </pre>
                    </div>
                  )}
                </Panel>
              );
            })}
          </Collapse>
        )}
      </Card>
    </div>
  );
};

export default WorkflowExecutionDetail;
