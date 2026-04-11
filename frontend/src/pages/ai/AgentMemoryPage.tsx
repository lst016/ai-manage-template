import React, { useState, useEffect, useCallback } from 'react';
import {
  Button, Card, Col, Drawer, Empty, Form, Input, InputNumber, message, Modal,
  Popconfirm, Row, Select, Space, Table, Tag, Typography,
} from 'antd';
import {
  ClearOutlined, DeleteOutlined, EditOutlined, PlusOutlined,
  SearchOutlined, ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import {
  AgentMemory, agentMemoryApi, MemorySearchRequest,
} from '../../api/agentMemory';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MEMORY_TYPE_OPTIONS = [
  { value: 'SHORT_TERM', label: '短期记忆 (Short Term)' },
  { value: 'LONG_TERM', label: '长期记忆 (Long Term)' },
];

const IMPORTANCE_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: String(i + 1),
}));

function formatDateTime(value?: string) {
  if (!value) return '-';
  return value.replace('T', ' ').slice(0, 19);
}

function getMemoryTypeTag(type?: string) {
  if (type === 'SHORT_TERM') return <Tag color="blue">短期</Tag>;
  if (type === 'LONG_TERM') return <Tag color="purple">长期</Tag>;
  return <Tag>{type ?? '-'}</Tag>;
}

export default function AgentMemoryPage() {
  const [memories, setMemories] = useState<AgentMemory[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(false);

  // Filters
  const [filterAgentId, setFilterAgentId] = useState<number | undefined>();
  const [filterMemoryType, setFilterMemoryType] = useState<string | undefined>();

  // Create/Edit drawer
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [editingMemory, setEditingMemory] = useState<AgentMemory | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [form] = Form.useForm();

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchForm] = Form.useForm();

  // Clear confirm
  const [clearModalVisible, setClearModalVisible] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);
  const [clearForm] = Form.useForm();

  const fetchMemories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await agentMemoryApi.list({
        agentId: filterAgentId,
        memoryType: filterMemoryType,
      });
      const list = res.data?.memories ?? res.data ?? [];
      setMemories(list);
      setTotal(list.length);
    } catch {
      message.error('获取记忆列表失败');
    } finally {
      setLoading(false);
    }
  }, [filterAgentId, filterMemoryType]);

  useEffect(() => {
    fetchMemories();
  }, [fetchMemories]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [filterAgentId, filterMemoryType]);

  const handleOpenCreate = () => {
    setDrawerMode('create');
    setEditingMemory(null);
    form.resetFields();
    setDrawerVisible(true);
  };

  const handleOpenEdit = (record: AgentMemory) => {
    setDrawerMode('edit');
    setEditingMemory(record);
    form.setFieldsValue({
      agentId: record.agentId,
      memoryType: record.memoryType,
      content: record.content,
      importance: record.importance,
    });
    setDrawerVisible(true);
  };

  const handleDrawerSave = async () => {
    try {
      const values = await form.validateFields();
      setDrawerLoading(true);
      if (drawerMode === 'create') {
        await agentMemoryApi.create(values as AgentMemory);
        message.success('创建成功');
      } else if (editingMemory?.id) {
        await agentMemoryApi.update(editingMemory.id, values);
        message.success('更新成功');
      }
      setDrawerVisible(false);
      fetchMemories();
    } catch {
      // validation or API error handled by interceptors
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await agentMemoryApi.delete(id);
      message.success('删除成功');
      fetchMemories();
    } catch {
      message.error('删除失败');
    }
  };

  const handleSearch = async () => {
    const values = searchForm.getFieldsValue();
    if (!values.query && !values.agentId && !values.memoryType) {
      message.warning('请输入搜索条件');
      return;
    }
    setSearching(true);
    try {
      const params: MemorySearchRequest = {
        query: values.query,
        agentId: values.agentId,
        memoryType: values.memoryType,
        limit: values.limit || 20,
      };
      const res = await agentMemoryApi.search(params);
      setMemories(res.data?.results ?? []);
      setTotal(res.data?.results?.length ?? 0);
      setSearchVisible(false);
      message.success(`搜索到 ${res.data?.results?.length ?? 0} 条结果`);
    } catch {
      message.error('搜索失败');
    } finally {
      setSearching(false);
    }
  };

  const handleClear = async () => {
    try {
      const values = clearForm.getFieldsValue();
      setClearLoading(true);
      await agentMemoryApi.clear(values.agentId, values.memoryType);
      message.success('清除成功');
      setClearModalVisible(false);
      fetchMemories();
    } catch {
      message.error('清除失败');
    } finally {
      setClearLoading(false);
    }
  };

  const handleReset = () => {
    setFilterAgentId(undefined);
    setFilterMemoryType(undefined);
    setSearchQuery('');
    searchForm.resetFields();
    setPage(1);
  };

  const paginatedMemories = memories.slice((page - 1) * pageSize, page * pageSize);

  const columns: ColumnsType<AgentMemory> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      render: (id) => <Text type="secondary">{id ?? '-'}</Text>,
    },
    {
      title: 'Agent ID',
      dataIndex: 'agentId',
      key: 'agentId',
      width: 120,
    },
    {
      title: '记忆类型',
      dataIndex: 'memoryType',
      key: 'memoryType',
      width: 120,
      render: getMemoryTypeTag,
    },
    {
      title: '内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
      render: (content) => (
        <Text style={{ maxWidth: 400 }} ellipsis={{ tooltip: content }}>
          {content}
        </Text>
      ),
    },
    {
      title: '重要性',
      dataIndex: 'importance',
      key: 'importance',
      width: 100,
      render: (importance: number) => {
        const color = importance >= 7 ? 'red' : importance >= 4 ? 'orange' : 'green';
        return <Tag color={color}>{importance}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: formatDateTime,
    },
    {
      title: '最后访问',
      dataIndex: 'lastAccessedAt',
      key: 'lastAccessedAt',
      width: 180,
      render: formatDateTime,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenEdit(record)}
          />
          <Popconfirm
            title="确认删除此记忆？"
            description="删除后无法恢复"
            onConfirm={() => handleDelete(record.id!)}
            okText="删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Agent 记忆管理</Title>
        <Space>
          <Button icon={<SearchOutlined />} onClick={() => setSearchVisible(true)}>
            搜索记忆
          </Button>
          <Button icon={<ClearOutlined />} onClick={() => setClearModalVisible(true)} danger>
            批量清除
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
            添加记忆
          </Button>
        </Space>
      </Row>

      {/* Filters */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col>
            <Text strong>筛选：</Text>
          </Col>
          <Col>
            <InputNumber
              placeholder="Agent ID"
              value={filterAgentId}
              onChange={(v) => setFilterAgentId(v ?? undefined)}
              style={{ width: 140 }}
              min={1}
              allowClear
            />
          </Col>
          <Col>
            <Select
              placeholder="记忆类型"
              value={filterMemoryType}
              onChange={(v) => setFilterMemoryType(v)}
              options={[
                { value: undefined, label: '全部' },
                ...MEMORY_TYPE_OPTIONS,
              ]}
              style={{ width: 180 }}
              allowClear
            />
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={fetchMemories} loading={loading}>
              刷新
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={paginatedMemories}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (t) => `共 ${t} 条`,
          pageSizeOptions: ['10', '20', '50', '100'],
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
        locale={{ emptyText: <Empty description="暂无记忆" /> }}
        size="middle"
      />

      {/* Create/Edit Drawer */}
      <Drawer
        title={drawerMode === 'create' ? '添加记忆' : '编辑记忆'}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        width={520}
        closable
        destroyOnClose
        extra={
          <Space>
            <Button onClick={() => setDrawerVisible(false)}>取消</Button>
            <Button type="primary" onClick={handleDrawerSave} loading={drawerLoading}>
              {drawerMode === 'create' ? '创建' : '保存'}
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical" requiredMark="optional">
          <Form.Item
            name="agentId"
            label="Agent ID"
            rules={[{ required: true, message: '请输入 Agent ID' }]}
          >
            <InputNumber
              placeholder="请输入 Agent ID"
              style={{ width: '100%' }}
              min={1}
            />
          </Form.Item>

          <Form.Item
            name="memoryType"
            label="记忆类型"
            rules={[{ required: true, message: '请选择记忆类型' }]}
          >
            <Select placeholder="请选择记忆类型" options={MEMORY_TYPE_OPTIONS} />
          </Form.Item>

          <Form.Item
            name="content"
            label="记忆内容"
            rules={[{ required: true, message: '请输入记忆内容' }]}
          >
            <TextArea
              rows={6}
              placeholder="请输入记忆内容"
              showCount
              maxLength={5000}
            />
          </Form.Item>

          <Form.Item
            name="importance"
            label="重要性 (1-10)"
            rules={[{ required: true, message: '请选择重要性' }]}
            extra="数值越高越重要，长期记忆保留时优先考虑"
          >
            <Select placeholder="请选择重要性" options={IMPORTANCE_OPTIONS} />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Search Modal */}
      <Modal
        title="向量搜索记忆"
        open={searchVisible}
        onCancel={() => setSearchVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setSearchVisible(false)}>取消</Button>,
          <Button
            key="search"
            type="primary"
            icon={<SearchOutlined />}
            loading={searching}
            onClick={handleSearch}
          >
            搜索
          </Button>,
        ]}
        destroyOnClose
      >
        <Form form={searchForm} layout="vertical">
          <Form.Item name="query" label="搜索文本" extra="输入文本，系统将基于语义相似度返回最相关的记忆">
            <TextArea rows={4} placeholder="输入搜索内容..." showCount maxLength={2000} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="agentId" label="Agent ID (可选)">
                <InputNumber
                  placeholder="过滤 Agent"
                  style={{ width: '100%' }}
                  min={1}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="memoryType" label="记忆类型 (可选)">
                <Select
                  placeholder="全部类型"
                  options={[{ value: '', label: '全部' }, ...MEMORY_TYPE_OPTIONS]}
                  allowClear
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="limit" label="返回数量" initialValue={20}>
            <InputNumber min={1} max={100} style={{ width: 120 }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Clear Confirm Modal */}
      <Modal
        title="批量清除记忆"
        open={clearModalVisible}
        onCancel={() => setClearModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setClearModalVisible(false)}>取消</Button>,
          <Button
            key="clear"
            type="primary"
            danger
            loading={clearLoading}
            onClick={handleClear}
          >
            确认清除
          </Button>,
        ]}
        destroyOnClose
      >
        <Form form={clearForm} layout="vertical">
          <Form.Item
            name="agentId"
            label="Agent ID"
            rules={[{ required: true, message: '请输入 Agent ID' }]}
            extra="必填，将清除该 Agent 下的所有指定记忆"
          >
            <InputNumber placeholder="请输入 Agent ID" style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item
            name="memoryType"
            label="记忆类型 (可选)"
            extra="不填则清除该 Agent 的所有类型记忆"
          >
            <Select
              placeholder="全部类型"
              options={[{ value: '', label: '全部' }, ...MEMORY_TYPE_OPTIONS]}
              allowClear
            />
          </Form.Item>
        </Form>
        <div style={{ background: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 4, padding: 12, marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            警告：批量清除操作不可恢复，确认要清除的 Agent ID 和记忆类型。
          </Text>
        </div>
      </Modal>
    </div>
  );
}
