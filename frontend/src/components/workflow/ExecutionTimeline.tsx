import React, { useEffect, useState } from 'react';
import { Timeline, Tag, Button, Space, Spin, Drawer, Row, Col, Typography, message } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { workflowApi, WorkflowNodeLog } from '@/api/workflow';

const { Text } = Typography;

export interface ExecutionTimelineNode {
  nodeId: string;
  nodeName: string;
  nodeType?: string;
  status: string;
  executionTime?: number;
  startTime?: string;
  endTime?: string;
}

export interface ExecutionTimelineProps {
  executionId: number;
}

const statusConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  PENDING: { color: 'default', icon: <ClockCircleOutlined />, label: '等待中' },
  RUNNING: { color: 'processing', icon: <SyncOutlined spin />, label: '执行中' },
  SUCCESS: { color: 'success', icon: <CheckCircleOutlined />, label: '成功' },
  COMPLETED: { color: 'success', icon: <CheckCircleOutlined />, label: '已完成' },
  FAILED: { color: 'error', icon: <CloseCircleOutlined />, label: '失败' },
  SKIPPED: { color: 'warning', icon: <ClockCircleOutlined />, label: '已跳过' },
};

const ExecutionTimeline: React.FC<ExecutionTimelineProps> = ({ executionId }) => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<WorkflowNodeLog[]>([]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<WorkflowNodeLog | null>(null);

  useEffect(() => {
    loadLogs();
  }, [executionId]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await workflowApi.getNodeLogs(executionId);
      setLogs(res.data || []);
    } catch (e) {
      message.error('加载节点日志失败');
    } finally {
      setLoading(false);
    }
  };

  const showDetail = (log: WorkflowNodeLog) => {
    setSelectedLog(log);
    setDetailVisible(true);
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
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#bbb' }}>
        暂无执行节点
      </div>
    );
  }

  // Sort by start time
  const sortedLogs = [...logs].sort((a, b) => {
    if (!a.startTime || !b.startTime) return 0;
    return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
  });

  const timelineItems = sortedLogs.map((log) => {
    const cfg = statusConfig[log.status || ''] || statusConfig.PENDING;
    return {
      key: log.id,
      color: cfg.color === 'success' ? 'green' : cfg.color === 'error' ? 'red' : cfg.color === 'processing' ? 'blue' : 'gray',
      dot: cfg.icon,
      children: (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid #f0f0f0',
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: '#fff',
            minWidth: 200,
          }}
          onClick={() => showDetail(log)}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#1890ff';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(24,144,255,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#f0f0f0';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <div>
              <Text strong style={{ fontSize: 13 }}>{log.nodeName}</Text>
              {log.nodeType && (
                <Tag style={{ marginLeft: 8, fontSize: 11 }}>{log.nodeType}</Tag>
              )}
            </div>
            <Button size="small" icon={<EyeOutlined />} type="text">
              详情
            </Button>
          </Space>
          <div style={{ marginTop: 6, display: 'flex', gap: 16 }}>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {formatDuration(log.startTime, log.endTime)}
            </Text>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {formatTime(log.startTime)}
            </Text>
          </div>
          {log.errorMessage && (
            <div style={{ marginTop: 6, color: '#ff4d4f', fontSize: 11 }}>
              {log.errorMessage.slice(0, 60)}{log.errorMessage.length > 60 ? '...' : ''}
            </div>
          )}
        </div>
      ),
    };
  });

  return (
    <>
      <Timeline items={timelineItems} mode="left" style={{ marginTop: 16 }} />

      {/* Node Detail Drawer */}
      <Drawer
        title={`节点详情 - ${selectedLog?.nodeName}`}
        placement="right"
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        width={560}
      >
        {selectedLog && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 12 }}>节点名称</Text>
                <div style={{ fontWeight: 500 }}>{selectedLog.nodeName}</div>
              </Col>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 12 }}>节点类型</Text>
                <div>
                  {selectedLog.nodeType ? (
                    <Tag>{selectedLog.nodeType}</Tag>
                  ) : '-'}
                </div>
              </Col>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 12 }}>状态</Text>
                <div>
                  {(() => {
                    const cfg = statusConfig[selectedLog.status || ''] || statusConfig.PENDING;
                    return (
                      <Tag color={cfg.color === 'success' ? 'green' : cfg.color === 'error' ? 'red' : cfg.color === 'processing' ? 'blue' : 'default'}>
                        {cfg.icon} {cfg.label}
                      </Tag>
                    );
                  })()}
                </div>
              </Col>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 12 }}>执行时长</Text>
                <div>{formatDuration(selectedLog.startTime, selectedLog.endTime)}</div>
              </Col>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 12 }}>开始时间</Text>
                <div>{formatTime(selectedLog.startTime)}</div>
              </Col>
              <Col span={12}>
                <Text type="secondary" style={{ fontSize: 12 }}>结束时间</Text>
                <div>{formatTime(selectedLog.endTime)}</div>
              </Col>
            </Row>

            {selectedLog.errorMessage && (
              <div
                style={{
                  marginTop: 16,
                  padding: 12,
                  background: '#fff2f0',
                  borderRadius: 6,
                  border: '1px solid #ffccc7',
                }}
              >
                <Text type="danger" style={{ fontWeight: 500, fontSize: 13 }}>错误信息</Text>
                <pre style={{
                  marginTop: 8,
                  color: '#ff4d4f',
                  fontSize: 12,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontFamily: 'monospace',
                }}>
                  {selectedLog.errorMessage}
                </pre>
              </div>
            )}

            {selectedLog.inputData && (
              <div style={{ marginTop: 16 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>输入数据</Text>
                <pre style={{
                  marginTop: 8,
                  background: '#f5f5f5',
                  padding: 12,
                  borderRadius: 6,
                  fontSize: 12,
                  overflow: 'auto',
                  maxHeight: 250,
                  fontFamily: 'monospace',
                }}>
                  {parseJson(selectedLog.inputData)}
                </pre>
              </div>
            )}

            {selectedLog.outputData && (
              <div style={{ marginTop: 16 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>输出数据</Text>
                <pre style={{
                  marginTop: 8,
                  background: '#f5f5f5',
                  padding: 12,
                  borderRadius: 6,
                  fontSize: 12,
                  overflow: 'auto',
                  maxHeight: 250,
                  fontFamily: 'monospace',
                }}>
                  {parseJson(selectedLog.outputData)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
};

export default ExecutionTimeline;
