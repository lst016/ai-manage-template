import React, { useState, useRef } from 'react';
import { Button, Space, message, Modal, Form, Input, Select, Tag, Popconfirm } from 'antd';
import { PlusOutlined, ReloadOutlined, ScanOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { ProTable } from '@ant-design/pro-components';
import type { ActionType } from '@ant-design/pro-components';
import { dataClassificationApi, DataClassificationDTO, SensitivityLevel, ScanResult } from '../../api/dataClassification';
import SensitivityBadge from '../../components/governance/SensitivityBadge';

const { Option } = Select;

const sensitivityOptions = [
  { value: 'public', label: '公开', color: 'green' },
  { value: 'internal', label: '内部', color: 'cyan' },
  { value: 'confidential', label: '机密', color: 'orange' },
  { value: 'secret', label: '绝密', color: 'red' },
];

function DataClassificationPage() {
  const actionRef = useRef<ActionType>();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DataClassificationDTO | null>(null);
  const [createForm] = Form.useForm();
  const [scanForm] = Form.useForm();
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  // 创建/更新
  const handleSubmit = async (values: any) => {
    try {
      let res;
      if (editingRecord?.id) {
        res = await dataClassificationApi.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        res = await dataClassificationApi.create(values);
        message.success('创建成功');
      }
      if (res.code === 0) {
        setCreateModalVisible(false);
        createForm.resetFields();
        setEditingRecord(null);
        actionRef.current?.reload();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (e) {
      message.error('操作失败');
    }
  };

  // 删除
  const handleDelete = async (id: number) => {
    try {
      const res = await dataClassificationApi.delete(id);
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

  // 扫描表
  const handleScan = async () => {
    try {
      const values = await scanForm.validateFields();
      const res = await dataClassificationApi.scan(values.tableName);
      if (res.code === 0) {
        setScanResult(res.data);
        message.success('扫描完成');
      } else {
        message.error(res.message || '扫描失败');
      }
    } catch (e) {
      message.error('扫描失败');
    }
  };

  // 应用扫描结果
  const handleApplyScanResult = () => {
    if (scanResult) {
      createForm.setFieldsValue({
        tableName: scanResult.tableName,
        sensitivityLevel: scanResult.sensitivityLevel,
        containsPii: scanResult.containsPii,
        containsFinancial: scanResult.containsFinancial,
        containsHealth: scanResult.containsHealth,
      });
      setScanResult(null);
      setScanModalVisible(false);
      setCreateModalVisible(true);
    }
  };

  // 打开编辑弹窗
  const handleEdit = (record: DataClassificationDTO) => {
    setEditingRecord(record);
    createForm.setFieldsValue(record);
    setCreateModalVisible(true);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '表名', dataIndex: 'tableName', width: 180 },
    { title: '数据库', dataIndex: 'databaseName', width: 120, hideInSearch: true },
    {
      title: '敏感度级别',
      dataIndex: 'sensitivityLevel',
      width: 100,
      render: (_: any, record: DataClassificationDTO) => (
        <SensitivityBadge level={record.sensitivityLevel} />
      ),
    },
    {
      title: '标签',
      dataIndex: 'tags',
      width: 200,
      hideInSearch: true,
      render: (_: any, record: DataClassificationDTO) => (
        <Space>
          {record.containsPii && <Tag color="purple">含PII</Tag>}
          {record.containsFinancial && <Tag color="blue">含财务</Tag>}
          {record.containsHealth && <Tag color="red">含健康</Tag>}
        </Space>
      ),
    },
    { title: '描述', dataIndex: 'description', ellipsis: true, hideInSearch: true },
    { title: '创建人', dataIndex: 'createdBy', width: 100, hideInSearch: true },
    { title: '最后扫描', dataIndex: 'lastScannedAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '操作',
      width: 150,
      hideInSearch: true,
      render: (_: any, record: DataClassificationDTO) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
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
      <ProTable<DataClassificationDTO>
        headerTitle="数据分类管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button
            key="scan"
            icon={<ScanOutlined />}
            onClick={() => {
              scanForm.resetFields();
              setScanModalVisible(true);
            }}
          >
            扫描表
          </Button>,
          <Button
            key="create"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingRecord(null);
              createForm.resetFields();
              setCreateModalVisible(true);
            }}
          >
            添加分类
          </Button>,
          <Button key="reload" icon={<ReloadOutlined />} onClick={() => actionRef.current?.reload()}>
            刷新
          </Button>,
        ]}
        request={async (params) => {
          const res = await dataClassificationApi.list({
            page: params.current || 1,
            size: params.pageSize || 10,
            keyword: params.keyword,
            sensitivityLevel: params.sensitivityLevel,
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

      {/* 创建/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑数据分类' : '添加数据分类'}
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          setEditingRecord(null);
          createForm.resetFields();
        }}
        onOk={() => createForm.submit()}
        width={500}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="tableName"
            label="表名"
            rules={[{ required: true, message: '请输入表名' }]}
          >
            <Input placeholder="请输入表名，如: users" />
          </Form.Item>
          <Form.Item name="databaseName" label="数据库名">
            <Input placeholder="请输入数据库名（可选）" />
          </Form.Item>
          <Form.Item
            name="sensitivityLevel"
            label="敏感度级别"
            rules={[{ required: true, message: '请选择敏感度级别' }]}
          >
            <Select placeholder="请选择敏感度级别">
              {sensitivityOptions.map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Space style={{ width: '100%' }}>
            <Form.Item name="containsPii" label="含PII数据" valuePropName="checked">
              <Select placeholder="是否包含PII">
                <Option value={true}>是</Option>
                <Option value={false}>否</Option>
              </Select>
            </Form.Item>
            <Form.Item name="containsFinancial" label="含财务数据" valuePropName="checked">
              <Select placeholder="是否包含财务">
                <Option value={true}>是</Option>
                <Option value={false}>否</Option>
              </Select>
            </Form.Item>
            <Form.Item name="containsHealth" label="含健康数据" valuePropName="checked">
              <Select placeholder="是否包含健康">
                <Option value={true}>是</Option>
                <Option value={false}>否</Option>
              </Select>
            </Form.Item>
          </Space>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 扫描弹窗 */}
      <Modal
        title="扫描数据表"
        open={scanModalVisible}
        onCancel={() => {
          setScanModalVisible(false);
          setScanResult(null);
          scanForm.resetFields();
        }}
        footer={
          scanResult ? (
            <Space>
              <Button onClick={() => setScanResult(null)}>重新扫描</Button>
              <Button type="primary" onClick={handleApplyScanResult}>
                应用结果
              </Button>
            </Space>
          ) : (
            <Space>
              <Button onClick={() => setScanModalVisible(false)}>取消</Button>
              <Button type="primary" onClick={handleScan}>
                开始扫描
              </Button>
            </Space>
          )
        }
        width={500}
      >
        <Form form={scanForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="tableName"
            label="表名"
            rules={[{ required: true, message: '请输入要扫描的表名' }]}
          >
            <Input placeholder="请输入表名，如: users" />
          </Form.Item>
        </Form>
        {scanResult && (
          <div style={{ marginTop: 16, padding: 16, background: '#f5f5f5', borderRadius: 4 }}>
            <p><strong>扫描结果：</strong></p>
            <p>表名：{scanResult.tableName}</p>
            <p>敏感度级别：<SensitivityBadge level={scanResult.sensitivityLevel} /></p>
            <p>包含PII：{scanResult.containsPii ? '是' : '否'}</p>
            <p>包含财务数据：{scanResult.containsFinancial ? '是' : '否'}</p>
            <p>包含健康数据：{scanResult.containsHealth ? '是' : '否'}</p>
            <p>字段数：{scanResult.columns?.length || 0}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default DataClassificationPage;
