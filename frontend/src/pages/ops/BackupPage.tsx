import React, { useState, useRef } from 'react';
import { Button, Space, message, Modal, Form, Select, Upload, Progress, Tag, Popconfirm } from 'antd';
import { PlusOutlined, PlayCircleOutlined, DownloadOutlined, UploadOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { ProTable } from '@ant-design/pro-components';
import type { ActionType } from '@ant-design/pro-components';
import { backupApi, migrationApi, BackupDTO } from '../../api/backup';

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

const backupTypeText: Record<string, string> = {
  full: '全量备份',
  incremental: '增量备份',
  config: '配置备份',
  data: '数据备份',
};

function BackupPage() {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [createForm] = Form.useForm();
  const [importForm] = Form.useForm();
  const [importing, setImporting] = useState(false);

  // 创建备份
  const handleCreate = async (values: any) => {
    try {
      const res = await backupApi.create(values);
      if (res.code === 0) {
        message.success('创建成功');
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

  // 执行备份
  const handleExecute = async (id: number) => {
    try {
      const res = await backupApi.execute(id);
      if (res.code === 0) {
        message.success('备份已启动');
        actionRef.current?.reload();
      } else {
        message.error(res.message || '执行失败');
      }
    } catch (e) {
      message.error('执行失败');
    }
  };

  // 下载备份
  const handleDownload = async (id: number) => {
    try {
      const res = await backupApi.get(id);
      if (res.code === 0 && res.data?.filePath) {
        window.open(res.data.filePath, '_blank');
      } else {
        message.error('备份文件不存在');
      }
    } catch (e) {
      message.error('下载失败');
    }
  };

  // 删除备份
  const handleDelete = async (id: number) => {
    try {
      const res = await backupApi.delete(id);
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

  // 导出全部数据
  const handleExport = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:8081'}/api/migration/export`, {
        method: 'GET',
        responseType: 'blob',
      } as any);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch (e) {
      message.error('导出失败');
    }
  };

  // 导入数据
  const handleImport = async () => {
    try {
      const values = await importForm.validateFields();
      setImporting(true);
      const res = await migrationApi.import(values);
      if (res.code === 0) {
        message.success(`导入完成: 导入 ${res.data.imported}, 跳过 ${res.data.skipped}, 错误 ${res.data.errors}`);
        setImportModalVisible(false);
        importForm.resetFields();
        actionRef.current?.reload();
      } else {
        message.error(res.message || '导入失败');
      }
    } catch (e) {
      message.error('导入失败');
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '备份名称', dataIndex: 'backupName', width: 180 },
    {
      title: '备份类型',
      dataIndex: 'backupType',
      width: 100,
      valueEnum: {
        full: { text: '全量备份' },
        incremental: { text: '增量备份' },
        config: { text: '配置备份' },
        data: { text: '数据备份' },
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      hideInSearch: true,
      render: (_: any, record: BackupDTO) => (
        <Tag color={statusColors[record.status || 'pending']}>
          {statusText[record.status || 'pending']}
        </Tag>
      ),
    },
    {
      title: '文件大小',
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
      render: (_: any, record: BackupDTO) => (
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
              icon={<DownloadOutlined />}
              onClick={() => record.id && handleDownload(record.id)}
            >
              下载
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
      <ProTable<BackupDTO>
        headerTitle="备份管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button key="create" type="primary" icon={<PlusOutlined />} onClick={() => {
            createForm.resetFields();
            createForm.setFieldsValue({ backupType: 'full' });
            setCreateModalVisible(true);
          }}>
            创建备份
          </Button>,
          <Button key="export" icon={<DownloadOutlined />} onClick={handleExport}>
            导出数据
          </Button>,
          <Button key="import" icon={<UploadOutlined />} onClick={() => {
            importForm.resetFields();
            importForm.setFieldsValue({ strategy: 'upsert' });
            setImportModalVisible(true);
          }}>
            导入数据
          </Button>,
          <Button key="reload" icon={<ReloadOutlined />} onClick={() => actionRef.current?.reload()}>
            刷新
          </Button>,
        ]}
        request={async (params) => {
          const res = await backupApi.list({
            page: params.current || 1,
            size: params.pageSize || 10,
            status: params.status,
            backupType: params.backupType,
            keyword: params.keyword,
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

      {/* 创建备份弹窗 */}
      <Modal
        title="创建备份"
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        onOk={() => createForm.submit()}
        width={500}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreate}
        >
          <Form.Item name="backupName" label="备份名称" rules={[{ required: true, message: '请输入备份名称' }]}>
            <Input placeholder="请输入备份名称" />
          </Form.Item>
          <Form.Item name="backupType" label="备份类型" rules={[{ required: true, message: '请选择备份类型' }]}>
            <Select placeholder="请选择备份类型">
              <Option value="full">全量备份</Option>
              <Option value="incremental">增量备份</Option>
              <Option value="config">配置备份</Option>
              <Option value="data">数据备份</Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 导入数据弹窗 */}
      <Modal
        title="导入数据"
        open={importModalVisible}
        onCancel={() => setImportModalVisible(false)}
        onOk={handleImport}
        okText="确认导入"
        confirmLoading={importing}
        width={500}
      >
        <Form
          form={importForm}
          layout="vertical"
          onFinish={handleImport}
        >
          <Form.Item
            name="data"
            label="导入文件"
            rules={[{ required: true, message: '请选择导入文件' }]}
          >
            <Upload.Dragger
              accept=".json"
              maxCount={1}
              beforeUpload={(file) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                  try {
                    const json = JSON.parse(e.target?.result as string);
                    importForm.setFieldsValue({ data: json });
                  } catch {
                    message.error('文件格式错误，请选择 JSON 文件');
                  }
                };
                reader.readAsText(file);
                return false;
              }}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽上传 JSON 文件</p>
            </Upload.Dragger>
          </Form.Item>
          <Form.Item name="strategy" label="导入策略" rules={[{ required: true, message: '请选择导入策略' }]}>
            <Select placeholder="请选择导入策略">
              <Option value="upsert">更新或插入 (Upsert)</Option>
              <Option value="replace">替换 (Replace)</Option>
              <Option value="skip">跳过 (Skip)</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default BackupPage;
