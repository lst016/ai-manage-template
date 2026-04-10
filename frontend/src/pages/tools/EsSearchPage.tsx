import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Space, Table, Tag, message, Row, Col, Statistic, Modal, Form, Alert } from 'antd';
import { SearchOutlined, ReloadOutlined, SyncOutlined, DatabaseOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { esSearchApi, SearchParams, SearchResult, IndexInfo, RefreshResult } from '../../api/esSearch';

const { Search } = Input;

const healthColors: Record<string, string> = {
  green: 'success',
  yellow: 'warning',
  red: 'error',
};

function EsSearchPage() {
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [indexes, setIndexes] = useState<IndexInfo[]>([]);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<string>('');
  const [refreshModalVisible, setRefreshModalVisible] = useState(false);
  const [refreshLoading, setRefreshLoading] = useState(false);
  const [refreshResult, setRefreshResult] = useState<RefreshResult | null>(null);
  const [refreshForm] = Form.useForm();

  // 加载索引列表
  const fetchIndexes = async () => {
    setLoading(true);
    try {
      const res = await esSearchApi.listIndexes();
      if (res.code === 0) {
        setIndexes(res.data || []);
      } else {
        message.error(res.message || '获取索引列表失败');
      }
    } catch (e) {
      message.error('获取索引列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIndexes();
  }, []);

  // 搜索
  const handleSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      message.warning('请输入搜索关键词');
      return;
    }
    setSearching(true);
    try {
      const params: SearchParams = {
        q: keyword,
        index: selectedIndex || undefined,
        from: 0,
        size: 20,
      };
      const res = await esSearchApi.search(params);
      if (res.code === 0) {
        setSearchResult(res.data);
      } else {
        message.error(res.message || '搜索失败');
      }
    } catch (e) {
      message.error('搜索失败');
    } finally {
      setSearching(false);
    }
  };

  // 刷新索引
  const handleRefresh = async () => {
    try {
      const values = await refreshForm.validateFields();
      setRefreshLoading(true);
      const res = await esSearchApi.refreshIndex(values.tableName);
      if (res.code === 0) {
        setRefreshResult(res.data);
        message.success('刷新成功');
      } else {
        message.error(res.message || '刷新失败');
      }
    } catch (e) {
      message.error('刷新失败');
    } finally {
      setRefreshLoading(false);
    }
  };

  const indexColumns: ColumnsType<IndexInfo> = [
    { title: '索引名称', dataIndex: 'indexName', key: 'indexName', ellipsis: true },
    {
      title: '健康状态',
      dataIndex: 'health',
      key: 'health',
      width: 100,
      render: (health: string) => (
        <Tag color={healthColors[health] || 'default'}>{health.toUpperCase()}</Tag>
      ),
    },
    {
      title: '文档数',
      dataIndex: 'docCount',
      key: 'docCount',
      width: 120,
      render: (v: number) => v?.toLocaleString() || '-',
    },
    {
      title: '大小',
      dataIndex: 'sizeInBytes',
      key: 'sizeInBytes',
      width: 120,
      render: (v: number) => v ? `${(v / 1024 / 1024).toFixed(2)} MB` : '-',
    },
    {
      title: '别名',
      dataIndex: 'alias',
      key: 'alias',
      width: 150,
      render: (alias: string[]) => alias?.join(', ') || '-',
    },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 160 },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button type="link" size="small" onClick={() => {
          refreshForm.setFieldsValue({ tableName: record.indexName });
          setRefreshModalVisible(true);
        }}>
          刷新
        </Button>
      ),
    },
  ];

  const hitColumns: ColumnsType<any> = [
    { title: '索引', dataIndex: '_index', key: '_index', width: 150 },
    { title: 'ID', dataIndex: '_id', key: '_id', width: 100, ellipsis: true },
    {
      title: '分数',
      dataIndex: '_score',
      key: '_score',
      width: 80,
      render: (v: number) => v?.toFixed(2) || '-',
    },
    {
      title: '内容',
      dataIndex: '_source',
      key: '_source',
      render: (source: Record<string, any>) => (
        <div style={{ maxHeight: 200, overflow: 'auto' }}>
          <pre style={{ margin: 0, fontSize: 12 }}>
            {JSON.stringify(source, null, 2)}
          </pre>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="索引总数"
              value={indexes.length}
              prefix={<DatabaseOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总文档数"
              value={indexes.reduce((sum, idx) => sum + (idx.docCount || 0), 0)}
              prefix={<FileTextOutlined />}
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="健康 (绿)"
              value={indexes.filter((idx) => idx.health === 'green').length}
              valueStyle={{ color: '#52c41a' }}
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="健康 (红)"
              value={indexes.filter((idx) => idx.health === 'red').length}
              valueStyle={{ color: '#ff4d4f' }}
              loading={loading}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="索引列表"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchIndexes} loading={loading}>
              刷新
            </Button>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <Table<IndexInfo>
          columns={indexColumns}
          dataSource={indexes}
          rowKey="indexName"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          size="small"
        />
      </Card>

      <Card title="搜索">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <Space style={{ width: '100%' }}>
            <Select
              style={{ width: 200 }}
              placeholder="选择索引（可选）"
              allowClear
              value={selectedIndex || undefined}
              onChange={(v) => setSelectedIndex(v || '')}
              options={indexes.map((idx) => ({ value: idx.indexName, label: idx.indexName }))}
            />
            <Search
              placeholder="输入搜索关键词"
              allowClear
              enterButton={
                <Button type="primary" icon={<SearchOutlined />} loading={searching}>
                  搜索
                </Button>
              }
              onSearch={handleSearch}
              style={{ flex: 1 }}
            />
          </Space>

          {searchResult && (
            <>
              <Alert
                message={`搜索结果: 找到 ${searchResult.total} 条记录，耗时 ${searchResult.took}ms`}
                type="info"
                showIcon
              />
              <Table<any>
                columns={hitColumns}
                dataSource={searchResult.hits}
                rowKey="_id"
                pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条`}}
                size="small"
              />
            </>
          )}
        </Space>
      </Card>

      <Modal
        title="刷新索引"
        open={refreshModalVisible}
        onCancel={() => {
          setRefreshModalVisible(false);
          setRefreshResult(null);
          refreshForm.resetFields();
        }}
        footer={
          refreshResult ? (
            <Button onClick={() => setRefreshResult(null)}>继续刷新其他</Button>
          ) : (
            <Space>
              <Button onClick={() => setRefreshModalVisible(false)}>取消</Button>
              <Button type="primary" onClick={handleRefresh} loading={refreshLoading}>
                刷新
              </Button>
            </Space>
          )
        }
        width={400}
      >
        <Form form={refreshForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="tableName"
            label="索引名称"
            rules={[{ required: true, message: '请输入索引名称' }]}
          >
            <Input placeholder="请输入索引名称" />
          </Form.Item>
        </Form>
        {refreshResult && (
          <Alert
            message="刷新成功"
            description={`索引 ${refreshResult.indexName} 已刷新，耗时 ${refreshResult.took}ms`}
            type="success"
            showIcon
            style={{ marginTop: 16 }}
          />
        )}
      </Modal>
    </div>
  );
}

export default EsSearchPage;
