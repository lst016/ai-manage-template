import React, { useEffect, useState } from 'react';
import { Table, Tag, Progress, Space, Button, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { aiTaskApi, AiTask } from '@/api/aiTask';

const TASK_TYPES: Record<string, string> = {
  'report.generate': '报告生成',
  'data.analyze': '数据分析',
  'natural.query': '自然语言查询',
};

const AiTaskPage: React.FC = () => {
  const [tasks, setTasks] = useState<AiTask[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await aiTaskApi.list();
      setTasks(res.data.content || []);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await aiTaskApi.cancel(id);
      message.success('已取消');
      loadTasks();
    } catch (e) {
      message.error('取消失败');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'default', PROCESSING: 'processing', SUCCESS: 'success', FAILED: 'error', CANCELLED: 'default'
    };
    return colors[status] || 'default';
  };

  const columns: ColumnsType<AiTask> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型', dataIndex: 'taskType', key: 'taskType',
      render: (v) => TASK_TYPES[v] || v
    },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (status) => <Tag color={getStatusColor(status)}>{status}</Tag>
    },
    {
      title: '进度', dataIndex: 'progress', key: 'progress',
      render: (p) => <Progress percent={p || 0} size="small" />
    },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime' },
    { title: '结束时间', dataIndex: 'endTime', key: 'endTime' },
    {
      title: '操作', key: 'action',
      render: (_, record) => (
        record.status === 'PENDING' || record.status === 'PROCESSING'
          ? <Button size="small" onClick={() => handleCancel(record.id!)}>取消</Button>
          : null
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Button onClick={loadTasks}>刷新</Button>
      </Space>
      <Table columns={columns} dataSource={tasks} rowKey="id" loading={loading} />
    </div>
  );
};

export default AiTaskPage;
