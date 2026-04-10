import React, { useState, useRef } from 'react';
import { Button, Space, message, Modal, Form, Input, Select, Tag, Popconfirm } from 'antd';
import { PlusOutlined, ReloadOutlined, DeleteOutlined, PlayCircleOutlined, SwapOutlined } from '@ant-design/icons';
import { ProTable } from '@ant-design/pro-components';
import type { ActionType } from '@ant-design/pro-components';
import { backupApi, SnapshotDTO } from '../../api/backup';

const { Option } = Select;

const statusColors: Record<string, string> = {
  pending: 'default',
  running: 'processing',
  completed: 'success',
  failed: 'error',
};

const statusText: Record<string, string> = {
  pending: '等待中',
  running: '运行中',
  completed: '已完成',
  failed: '失败',
};

const typeText: Record<string, string> = {
  full: '全量',
  incremental: '增量',
  differential: '差异',
};

function BackupManagementPage() {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [replicateModalVisible, setReplicateModalVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [replicateForm] = Form.useForm();
  const [selectedSnapshot, setSelectedSnapshot] = useState<SnapshotDTO | null>(null);

  // 创建快照
  const handleCreate = async (values: any) => {
    try {
      const res = await backupApi.createSnapshot(values);
      if (res.code === 0) {
        message.success('快照创建成功');
        setCreateModalVisible(false);
        createForm.resetFields();
        actionRef.current?.reload();
      } else {
        message.error(res.message || '创建失败');
      }
    } catch (e) {
      message.error('创建失败');
    }
  };

  // 执行快照
  const handleExecute = async (id: number) => {
    try {
      const res = await backupApi.executeSnapshot(id);
      if (res.code === 0) {
        message.success('快照已启动');
        actionRef.current?.reload();
      } else {
        message.error(res.message || '执行失败');
      }
    } catch (e) {
      message.error('执行失败');
    }
  };

  // 删除快照
  const handleDelete = async (id: number) => {
    try {
      const res = await backupApi.deleteSnapshot(id);
      if (res.code === 0) {
        message.success('删除成功');
        actionRef.current?.reload();
      } else {
        message.error(res.message || '删除失败');
      }
    } catch (e) {
      message.error('删除失败');
    }
  };

  // 打开复制弹窗
  const handleOpenReplicate = (record: SnapshotDTO) => {
    setSelectedSnapshot(record);
    replicateForm.setFieldsValue({ snapshotId: record.id });
    setReplicateModalVisible(true);
  };

  // 执行复制
  const handleReplicate = async () => {
    try {
      const values = await replicateForm.validateFields();
      const res = await backupApi.replicate({
        snapshotId: values.snapshotId,
        targetCluster: values.targetCluster,
        indices: values.indices?.split(',').map((s: string) => s.trim()),
      });
      if (res.code === 0) {
        message.success('跨集群复制任务已创建');
        setReplicateModalVisible(false);
        replicateForm.resetFields();
        setSelectedSnapshot(null);
      } else {
        message.error(res.message || '复制失败');
      }
    } catch (e) {
      message.error('复制失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '快照名称', dataIndex: 'snapshotName', width: 180 },
    {
      title: '快照类型',
      dataIndex: 'snapshotType',
      width: 100,
      render: (type: string) => typeText[type] || type,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      hideInSearch: true,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {statusText[status] || status}
        </Tag>
      ),
    },
    { title: '源集群', dataIndex: 'sourceCluster', width: 120, ellipsis: true },
    { title: '目标集群', dataIndex: 'targetCluster', width: 120, ellipsis: true },
    {
      title: '索引模式',
      dataIndex: 'indexPatterns',
      width: 150,
      hideInSearch: true,
      render: (patterns: string[]) => patterns?.join(', ') || '-',
    },
    {
      title: '文档数',
      dataIndex: 'docCount',
      width: 100,
      hideInSearch: true,
      render: (v: number) => v?.toLocaleString() || '-',
    },
    {
      title: '大小',
      dataIndex: 'fileSize',
      width: 100,
      hideInSearch: true,
      render: (v: number) => v ? `${(v / 1024 / 1024).toFixed(2)} MB` : '-',
    },
    { title: '创建人', dataIndex: 'createdBy', width: 100, hideInSearch: true },
    { title: '创建时间', dataIndex: 'createdAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '完成时间',
      dataIndex: 'completedAt',
      width: 160,
      hideInSearch: true,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      width: 200,
      hideInSearch: true,
      render: (_: any, record: SnapshotDTO) => (
        <Space size="small">
          {(record.status === 'pending' || record.status === 'failed') && (
            <Button
              type="link"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => record.id && handleExecute(record.id)}
            >
              执行
            </Button>
          )}
          {record.status === 'completed' && (
            <Button
              type="link"
              size="small"
              icon={<SwapOutlined />}
              onClick={() => handleOpenReplicate(record)}
            >
              复制
            </Button>
          )}
          <Popconfirm title="确认删除？" onConfirm={() => record.id && handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <ProTable<SnapshotDTO>
        headerTitle="备份快照管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              createForm.resetFields();
              setCreateModalVisible(true);
            }}
          >
            创建快照
          </Button>,
          <Button key="reload" icon={<ReloadOutlined />} onClick={() => actionRef.current?.reload()}>
            刷新
          </Button>,
        ]}
        request={async (params) => {
          const res = await backupApi.listSnapshots({
            page: params.current || 1,
            size: params.pageSize || 10,
            keyword: params.keyword,
            status: params.status,
            snapshotType: params.snapshotType,
          });
          return {
            data: res.data?.list || [],
            success: res.code === 0,
            total: res.data?.total || 0,
          };
        }}
        columns={columns}
        pagination={{ defaultPageSize: 10 }}
      />

      {/* 创建快照弹窗 */}
      <Modal
        title="创建快照"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          createForm.resetFields();
        }}
        onOk={() => createForm.submit()}
        width={500}
      >
        <Form form={createForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="snapshotName"
            label="快照名称"
            rules={[{ required: true, message: '请输入快照名称' }]}
          >
            <Input placeholder="请输入快照名称" />
          </Form.Item>
          <Form.Item
            name="snapshotType"
            label="快照类型"
            initialValue="full"
            rules={[{ required: true, message: '请选择快照类型' }]}
          >
            <Select placeholder="请选择快照类型">
              <Option value="full">全量快照</Option>
              <Option value="incremental">增量快照</Option>
              <Option value="differential">差异快照</Option>
            </Select>
          </Form.Item>
          <Form.Item name="sourceCluster" label="源集群">
            <Input placeholder="请输入源集群名称" />
          </Form.Item>
          <Form.Item name="indexPatterns" label="索引模式">
            <Input placeholder="多个索引用逗号分隔，如: index1,index2" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 跨集群复制弹窗 */}
      <Modal
        title="跨集群复制"
        open={replicateModalVisible}
        onCancel={() => {
          setReplicateModalVisible(false);
          replicateForm.resetFields();
          setSelectedSnapshot(null);
        }}
        onOk={handleReplicate}
        width={500}
      >
        <Form form={replicateForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="snapshotId" label="快照ID">
            <Input disabled />
          </Form.Item>
          <Form.Item name="snapshotName" label="快照名称">
            <Input disabled value={selectedSnapshot?.snapshotName} />
          </Form.Item>
          <Form.Item
            name="targetCluster"
            label="目标集群"
            rules={[{ required: true, message: '请输入目标集群' }]}
          >
            <Input placeholder="请输入目标集群名称" />
          </Form.Item>
          <Form.Item name="indices" label="索引（可选）">
            <Input placeholder="留空则复制全部索引，多个用逗号分隔" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default BackupManagementPage;
