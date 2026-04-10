import React, { useState, useEffect } from 'react';
import {
  Button, Card, Col, Drawer, Empty, Form, Input, InputNumber, message,
  Modal, Progress, Row, Select, Space, Statistic, Table, Tag, Typography,
} from 'antd';
import {
  BarChartOutlined, PlusOutlined, PlayCircleOutlined, SwapOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  AgentEvaluation, EvaluationCompare, EvaluationHistory, EvaluationResult,
  agentEvaluationApi,
} from '../../api/agentEvaluation';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function AgentEvaluationPage() {
  const [evaluations, setEvaluations] = useState<AgentEvaluation[]>([]);
  const [loading, setLoading] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [createLoading, setCreateLoading] = useState(false);

  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedEval, setSelectedEval] = useState<AgentEvaluation | null>(null);
  const [history, setHistory] = useState<EvaluationHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [resultVisible, setResultVisible] = useState(false);
  const [selectedResult, setSelectedResult] = useState<EvaluationResult | null>(null);

  const [compareVisible, setCompareVisible] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareData, setCompareData] = useState<EvaluationCompare | null>(null);
  const [compareForm] = Form.useForm();

  const [runLoading, setRunLoading] = useState<number | null>(null);

  const fetchEvaluations = async () => {
    setLoading(true);
    try {
      const res = await agentEvaluationApi.list();
      setEvaluations(res.data || []);
    } catch {
      message.error('获取评估列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvaluations(); }, []);

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      setCreateLoading(true);
      await agentEvaluationApi.create(values);
      message.success('创建成功');
      setCreateVisible(false);
      createForm.resetFields();
      fetchEvaluations();
    } catch {} finally {
      setCreateLoading(false);
    }
  };

  const handleRun = async (evaluation: AgentEvaluation) => {
    if (!evaluation.id) return;
    setRunLoading(evaluation.id);
    try {
      const res = await agentEvaluationApi.run(evaluation.id);
      message.success('评估运行完成');
      setSelectedResult(res.data || null);
      setResultVisible(true);
      fetchEvaluations();
    } catch {
      message.error('评估运行失败');
    } finally {
      setRunLoading(null);
    }
  };

  const openHistory = async (evaluation: AgentEvaluation) => {
    setSelectedEval(evaluation);
    setHistoryVisible(true);
    setHistoryLoading(true);
    try {
      const res = await agentEvaluationApi.getHistory(evaluation.id!);
      setHistory(res.data || []);
    } catch {
      message.error('获取历史失败');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCompare = async () => {
    try {
      const values = await compareForm.validateFields();
      setCompareLoading(true);
      const res = await agentEvaluationApi.compare(
        Number(values.agentId1),
        Number(values.agentId2)
      );
      setCompareData(res.data || null);
    } catch {
      message.error('对比失败');
    } finally {
      setCompareLoading(false);
    }
  };

  const columns: ColumnsType<AgentEvaluation> = [
    {
      title: '评估名称',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <Space>
          <b>{name}</b>
          {record.status && (
            <Tag color={record.status === 'COMPLETED' ? 'success' : 'processing'}>
              {record.status}
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'Agent ID',
      dataIndex: 'agentId',
      key: 'agentId',
    },
    {
      title: '任务模板',
      dataIndex: 'taskTemplate',
      key: 'taskTemplate',
      ellipsis: true,
    },
    {
      title: '评分',
      dataIndex: 'score',
      key: 'score',
      render: (score) =>
        score != null ? (
          <Progress
            percent={Math.round(score)}
            size="small"
            status={score >= 80 ? 'success' : score >= 60 ? 'normal' : 'exception'}
            format={(p) => `${p}分`}
            style={{ width: 120 }}
          />
        ) : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v) => v ? v.replace('T', ' ').slice(0, 19) : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            type="primary"
            icon={<PlayCircleOutlined />}
            loading={runLoading === record.id}
            onClick={() => handleRun(record)}
          >
            运行
          </Button>
          <Button size="small" icon={<BarChartOutlined />} onClick={() => openHistory(record)}>
            历史
          </Button>
        </Space>
      ),
    },
  ];

  const historyColumns: ColumnsType<EvaluationHistory> = [
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (s) => <Tag color={s === 'SUCCESS' ? 'success' : 'processing'}>{s || '-'}</Tag>,
    },
    {
      title: '评分',
      dataIndex: 'score',
      key: 'score',
      render: (s) => s != null ? `${s}分` : '-',
    },
    { title: '耗时 (ms)', dataIndex: 'durationMs', key: 'durationMs' },
    {
      title: '时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v) => v ? v.replace('T', ' ').slice(0, 19) : '-',
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <Space>
          <Title level={4} style={{ margin: 0 }}>Agent 评估</Title>
        </Space>
        <Space>
          <Button icon={<SwapOutlined />} onClick={() => setCompareVisible(true)}>
            Agent 对比
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateVisible(true)}>
            创建评估
          </Button>
        </Space>
      </Row>

      <Table
        columns={columns}
        dataSource={evaluations}
        rowKey="id"
        loading={loading}
        locale={{ emptyText: <Empty description="暂无评估" /> }}
      />

      {/* Create Drawer */}
      <Drawer
        title="创建评估"
        open={createVisible}
        onClose={() => setCreateVisible(false)}
        width={520}
        extra={
          <Space>
            <Button onClick={() => setCreateVisible(false)}>取消</Button>
            <Button type="primary" loading={createLoading} onClick={handleCreate}>
              创建
            </Button>
          </Space>
        }
      >
        <Form form={createForm} layout="vertical">
          <Form.Item name="name" label="评估名称" rules={[{ required: true }]}>
            <Input placeholder="评估名称" />
          </Form.Item>
          <Form.Item name="agentId" label="Agent ID" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} placeholder="Agent ID" />
          </Form.Item>
          <Form.Item name="taskTemplate" label="任务模板" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="定义评估任务，如：&#10;1. 总结文章内容&#10;2. 回答问题" />
          </Form.Item>
          <Form.Item name="successCriteria" label="成功标准" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="定义成功标准，如：&#10;准确率 > 80%&#10;响应时间 < 2s" />
          </Form.Item>
        </Form>
      </Drawer>

      {/* History Drawer */}
      <Drawer
        title={`评估历史 - ${selectedEval?.name}`}
        open={historyVisible}
        onClose={() => setHistoryVisible(false)}
        width={700}
      >
        <Table
          columns={historyColumns}
          dataSource={history}
          rowKey="id"
          loading={historyLoading}
          size="small"
          pagination={{ pageSize: 10 }}
        />
      </Drawer>

      {/* Result Drawer */}
      <Drawer
        title="评估结果"
        open={resultVisible}
        onClose={() => setResultVisible(false)}
        width={520}
      >
        {selectedResult && (
          <Card>
            <Statistic
              title="评分"
              value={selectedResult.score ?? 0}
              suffix="分"
              valueStyle={{
                color: (selectedResult.score || 0) >= 80 ? '#3f8600'
                  : (selectedResult.score || 0) >= 60 ? '#faad14' : '#cf1322',
              }}
            />
            <pre style={{ marginTop: 16, padding: 12, background: '#f5f5f5', borderRadius: 4, fontSize: 12 }}>
              {JSON.stringify(selectedResult.details || {}, null, 2)}
            </pre>
          </Card>
        )}
      </Drawer>

      {/* Compare Modal */}
      <Modal
        title="Agent 对比"
        open={compareVisible}
        onCancel={() => { setCompareVisible(false); setCompareData(null); }}
        footer={[
          <Button key="cancel" onClick={() => setCompareVisible(false)}>关闭</Button>,
          <Button key="compare" type="primary" loading={compareLoading} onClick={handleCompare}>
            开始对比
          </Button>,
        ]}
      >
        <Form form={compareForm} layout="vertical">
          <Form.Item name="agentId1" label="Agent 1 ID" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} placeholder="Agent ID 1" />
          </Form.Item>
          <Form.Item name="agentId2" label="Agent 2 ID" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} placeholder="Agent ID 2" />
          </Form.Item>
        </Form>
        {compareData && (
          <Card title="对比结果" style={{ marginTop: 16 }}>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="Agent 1 平均分"
                  value={compareData.summary?.avgScore1 ?? 0}
                  suffix="分"
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Agent 2 平均分"
                  value={compareData.summary?.avgScore2 ?? 0}
                  suffix="分"
                />
              </Col>
            </Row>
          </Card>
        )}
      </Modal>
    </div>
  );
}
