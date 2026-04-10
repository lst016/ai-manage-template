import React, { useState, useEffect } from 'react';
import {
  Button, Card, Col, Drawer, Empty, Form, Input, message, Modal, Popconfirm,
  Row, Select, Space, Statistic, Table, Tag, Timeline, Typography,
} from 'antd';
import {
  CheckCircleOutlined, CloseCircleOutlined, DeleteOutlined, EditOutlined,
  HistoryOutlined, PlusOutlined, PlayCircleOutlined, RobotOutlined, TeamOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  AgentTeam, AgentTeamMember, ExecutionRecord, OrchestrationMode, TeamStatus,
  agentTeamApi,
} from '../../api/agentTeam';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MODE_OPTIONS = [
  { value: 'SEQUENTIAL', label: '顺序执行 (Sequential)' },
  { value: 'PARALLEL', label: '并行执行 (Parallel)' },
  { value: 'HIERARCHICAL', label: '层级编排 (Hierarchical)' },
];
const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: '激活', color: 'success' },
  { value: 'DRAFT', label: '草稿', color: 'default' },
  { value: 'PAUSED', label: '暂停', color: 'warning' },
  { value: 'STOPPED', label: '停止', color: 'error' },
];
const ROLE_OPTIONS = [
  { value: 'LEADER', label: 'Leader' },
  { value: 'MEMBER', label: 'Member' },
];

function getStatusMeta(status?: TeamStatus) {
  switch (status) {
    case 'ACTIVE': return { color: 'success', label: '激活' };
    case 'DRAFT': return { color: 'default', label: '草稿' };
    case 'PAUSED': return { color: 'warning', label: '暂停' };
    case 'STOPPED': return { color: 'error', label: '停止' };
    default: return { color: 'default', label: status ?? '未知' };
  }
}

function formatDateTime(value?: string) {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 19);
}

export default function AgentTeamPage() {
  const [teams, setTeams] = useState<AgentTeam[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [editingTeam, setEditingTeam] = useState<AgentTeam | null>(null);
  const [form] = Form.useForm();

  const [memberDrawerVisible, setMemberDrawerVisible] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<AgentTeam | null>(null);
  const [members, setMembers] = useState<AgentTeamMember[]>([]);
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberForm] = Form.useForm();

  const [historyVisible, setHistoryVisible] = useState(false);
  const [executions, setExecutions] = useState<ExecutionRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [executeModalVisible, setExecuteModalVisible] = useState(false);
  const [executeLoading, setExecuteLoading] = useState(false);
  const [executeResult, setExecuteResult] = useState<ExecutionRecord | null>(null);
  const [executeInput, setExecuteInput] = useState('');

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await agentTeamApi.list();
      setTeams(res.data || []);
    } catch {
      message.error('获取团队列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTeams(); }, []);

  const openCreate = () => {
    setDrawerMode('create');
    setEditingTeam(null);
    form.resetFields();
    setDrawerVisible(true);
  };

  const openEdit = (team: AgentTeam) => {
    setDrawerMode('edit');
    setEditingTeam(team);
    form.setFieldsValue({
      name: team.name,
      description: team.description,
      orchestrationMode: team.orchestrationMode,
      status: team.status,
    });
    setDrawerVisible(true);
  };

  const handleDrawerSave = async () => {
    try {
      const values = await form.validateFields();
      if (drawerMode === 'create') {
        const res = await agentTeamApi.create(values);
        message.success('创建成功');
        setDrawerVisible(false);
        fetchTeams();
      } else if (editingTeam?.id) {
        await agentTeamApi.update(editingTeam.id, values);
        message.success('更新成功');
        setDrawerVisible(false);
        fetchTeams();
      }
    } catch {}
  };

  const handleDelete = async (id: number) => {
    try {
      await agentTeamApi.delete(id);
      message.success('删除成功');
      fetchTeams();
    } catch {
      message.error('删除失败');
    }
  };

  const openMemberDrawer = async (team: AgentTeam) => {
    setSelectedTeam(team);
    setMemberDrawerVisible(true);
    setMemberLoading(true);
    try {
      const res = await agentTeamApi.get(team.id!);
      setMembers(res.data?.members || []);
    } catch {
      message.error('获取成员失败');
    } finally {
      setMemberLoading(false);
    }
  };

  const handleAddMember = async () => {
    try {
      const values = await memberForm.validateFields();
      await agentTeamApi.addMember(selectedTeam!.id!, values);
      message.success('添加成员成功');
      memberForm.resetFields();
      const res = await agentTeamApi.get(selectedTeam!.id!);
      setMembers(res.data?.members || []);
    } catch {}
  };

  const handleRemoveMember = async (memberId: number) => {
    try {
      await agentTeamApi.removeMember(selectedTeam!.id!, memberId);
      message.success('移除成员成功');
      const res = await agentTeamApi.get(selectedTeam!.id!);
      setMembers(res.data?.members || []);
    } catch {
      message.error('移除成员失败');
    }
  };

  const openHistory = async (team: AgentTeam) => {
    setSelectedTeam(team);
    setHistoryVisible(true);
    setHistoryLoading(true);
    try {
      const res = await agentTeamApi.getExecutions(team.id!);
      setExecutions(res.data || []);
    } catch {
      message.error('获取执行历史失败');
    } finally {
      setHistoryLoading(false);
    }
  };

  const openExecuteModal = (team: AgentTeam) => {
    setSelectedTeam(team);
    setExecuteResult(null);
    setExecuteInput('');
    setExecuteModalVisible(true);
  };

  const handleExecute = async () => {
    if (!selectedTeam?.id) return;
    setExecuteLoading(true);
    try {
      let inputObj = {};
      try { inputObj = JSON.parse(executeInput); } catch { inputObj = { message: executeInput }; }
      const res = await agentTeamApi.execute(selectedTeam.id, inputObj);
      setExecuteResult(res.data || null);
      message.success('执行完成');
    } catch {
      message.error('执行失败');
    } finally {
      setExecuteLoading(false);
    }
  };

  const columns: ColumnsType<AgentTeam> = [
    {
      title: '团队名称',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <Space>
          <TeamOutlined />
          <b>{name}</b>
          {(() => {
            const meta = getStatusMeta(record.status);
            return <Tag color={meta.color}>{meta.label}</Tag>;
          })()}
        </Space>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '编排模式',
      dataIndex: 'orchestrationMode',
      key: 'orchestrationMode',
      render: (mode: OrchestrationMode) => {
        const map: Record<OrchestrationMode, string> = {
          SEQUENTIAL: '顺序执行',
          PARALLEL: '并行执行',
          HIERARCHICAL: '层级编排',
        };
        return <Tag>{map[mode] || mode}</Tag>;
      },
    },
    {
      title: '创建者',
      dataIndex: 'createdBy',
      key: 'createdBy',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: formatDateTime,
    },
    {
      title: '操作',
      key: 'action',
      width: 260,
      render: (_, record) => (
        <Space size="small">
          <Button size="small" icon={<PlayCircleOutlined />} onClick={() => openExecuteModal(record)}>
            执行
          </Button>
          <Button size="small" icon={<RobotOutlined />} onClick={() => openMemberDrawer(record)}>
            成员
          </Button>
          <Button size="small" icon={<HistoryOutlined />} onClick={() => openHistory(record)}>
            历史
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(record.id!)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const memberColumns: ColumnsType<AgentTeamMember> = [
    { title: 'Agent ID', dataIndex: 'agentId', key: 'agentId' },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role) => <Tag color={role === 'LEADER' ? 'blue' : 'default'}>{role}</Tag>,
    },
    {
      title: '执行顺序',
      dataIndex: 'executionOrder',
      key: 'executionOrder',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Popconfirm title="确认移除？" onConfirm={() => handleRemoveMember(record.id!)}>
          <Button size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  const historyColumns: ColumnsType<ExecutionRecord> = [
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const color = status === 'SUCCESS' ? 'success' : status === 'FAILED' ? 'error' : 'processing';
        return <Tag color={color}>{status || '-'}</Tag>;
      },
    },
    { title: '耗时 (ms)', dataIndex: 'durationMs', key: 'durationMs' },
    { title: '执行时间', dataIndex: 'createdAt', key: 'createdAt', render: formatDateTime },
    {
      title: '输入',
      dataIndex: 'input',
      key: 'input',
      ellipsis: true,
      render: (v) => <Text style={{ maxWidth: 200 }} ellipsis>{JSON.stringify(v || {})}</Text>,
    },
    {
      title: '输出',
      dataIndex: 'output',
      key: 'output',
      ellipsis: true,
      render: (v) => <Text style={{ maxWidth: 200 }} ellipsis>{JSON.stringify(v || {})}</Text>,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Agent 团队管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          创建团队
        </Button>
      </Row>

      <Table
        columns={columns}
        dataSource={teams}
        rowKey="id"
        loading={loading}
        locale={{ emptyText: <Empty description="暂无团队" /> }}
      />

      {/* Create/Edit Drawer */}
      <Drawer
        title={drawerMode === 'create' ? '创建团队' : '编辑团队'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={480}
        extra={
          <Space>
            <Button onClick={() => setDrawerVisible(false)}>取消</Button>
            <Button type="primary" onClick={handleDrawerSave}>
              {drawerMode === 'create' ? '创建' : '保存'}
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="团队名称" rules={[{ required: true, message: '请输入团队名称' }]}>
            <Input placeholder="请输入团队名称" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} placeholder="请输入描述" />
          </Form.Item>
          <Form.Item name="orchestrationMode" label="编排模式" rules={[{ required: true }]} initialValue="SEQUENTIAL">
            <Select options={MODE_OPTIONS} />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]} initialValue="ACTIVE">
            <Select
              options={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            />
          </Form.Item>
          <Form.Item name="createdBy" label="创建者">
            <Input placeholder="请输入创建者" />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Member Drawer */}
      <Drawer
        title={`团队成员 - ${selectedTeam?.name}`}
        open={memberDrawerVisible}
        onClose={() => setMemberDrawerVisible(false)}
        width={600}
      >
        <Form form={memberForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item name="agentId" label="Agent ID" rules={[{ required: true }]}>
            <Input type="number" placeholder="Agent ID" style={{ width: 120 }} />
          </Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true }]} initialValue="MEMBER">
            <Select options={ROLE_OPTIONS} style={{ width: 120 }} />
          </Form.Item>
          <Form.Item name="executionOrder" label="执行顺序" initialValue={0}>
            <Input type="number" placeholder="0" style={{ width: 80 }} />
          </Form.Item>
          <Button type="primary" onClick={handleAddMember}>添加</Button>
        </Form>
        <Table
          columns={memberColumns}
          dataSource={members}
          rowKey="id"
          loading={memberLoading}
          size="small"
          pagination={false}
        />
      </Drawer>

      {/* History Drawer */}
      <Drawer
        title={`执行历史 - ${selectedTeam?.name}`}
        open={historyVisible}
        onClose={() => setHistoryVisible(false)}
        width={800}
      >
        <Table
          columns={historyColumns}
          dataSource={executions}
          rowKey="id"
          loading={historyLoading}
          size="small"
        />
      </Drawer>

      {/* Execute Modal */}
      <Modal
        title={`执行团队 - ${selectedTeam?.name}`}
        open={executeModalVisible}
        onCancel={() => setExecuteModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setExecuteModalVisible(false)}>关闭</Button>,
          <Button
            key="execute"
            type="primary"
            loading={executeLoading}
            onClick={handleExecute}
            icon={<PlayCircleOutlined />}
          >
            执行
          </Button>,
        ]}
      >
        <Form layout="vertical">
          <Form.Item label="输入 (JSON 或文本)">
            <TextArea
              rows={4}
              value={executeInput}
              onChange={(e) => setExecuteInput(e.target.value)}
              placeholder='{"message": "hello"} 或直接输入文本'
            />
          </Form.Item>
        </Form>
        {executeResult && (
          <Card size="small" style={{ marginTop: 8 }}>
            <Text strong>执行结果：</Text>
            <pre style={{ maxHeight: 300, overflow: 'auto', fontSize: 12 }}>
              {JSON.stringify(executeResult, null, 2)}
            </pre>
          </Card>
        )}
      </Modal>
    </div>
  );
}
