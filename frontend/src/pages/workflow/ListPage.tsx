import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, message } from 'antd';
import { PlusOutlined, PlayCircleOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { workflowApi, Workflow, WorkflowExecution } from '@/api/workflow';

const WorkflowListPage: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(false);
  const [execModalVisible, setExecModalVisible] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    setLoading(true);
    try {
      const res = await workflowApi.list();
      setWorkflows(res.data);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async (workflow: Workflow) => {
    try {
      await workflowApi.execute(workflow.id!);
      message.success('工作流已触发');
      loadWorkflows();
    } catch (e) {
      message.error('触发失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await workflowApi.delete(id);
      message.success('删除成功');
      loadWorkflows();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const showExecutions = async (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    try {
      const res = await workflowApi.getExecutions(workflow.id!);
      setExecutions(res.data.content || []);
      setExecModalVisible(true);
    } catch (e) {
      message.error('加载执行记录失败');
    }
  };

  const columns: ColumnsType<Workflow> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: 'Key', dataIndex: 'workflowKey', key: 'workflowKey' },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (status) => {
        const colors: Record<string, string> = { DRAFT: 'default', ACTIVE: 'green', PAUSED: 'orange', ARCHIVED: 'gray' };
        return <Tag color={colors[status] || 'default'}>{status}</Tag>;
      }
    },
    { title: '触发方式', dataIndex: 'triggerType', key: 'triggerType' },
    {
      title: '操作', key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<PlayCircleOutlined />} onClick={() => handleExecute(record)}>执行</Button>
          <Button size="small" icon={<EditOutlined />}>编辑</Button>
          <Button size="small" onClick={() => showExecutions(record)}>历史</Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id!)}>删除</Button>
        </Space>
      )
    }
  ];

  const execColumns: ColumnsType<WorkflowExecution> = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: '状态', dataIndex: 'status', key: 'status' },
    { title: '触发方式', dataIndex: 'triggerType', key: 'triggerType' },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime' },
    { title: '结束时间', dataIndex: 'endTime', key: 'endTime' },
    { title: '结果', dataIndex: 'resultSummary', key: 'resultSummary', ellipsis: true },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />}>新建工作流</Button>
      </Space>
      <Table columns={columns} dataSource={workflows} rowKey="id" loading={loading} />
      
      <Modal
        title={`执行历史 - ${selectedWorkflow?.name}`}
        open={execModalVisible}
        onCancel={() => setExecModalVisible(false)}
        footer={null}
        width={900}
      >
        <Table columns={execColumns} dataSource={executions} rowKey="id" pagination={false} />
      </Modal>
    </div>
  );
};

export default WorkflowListPage;
