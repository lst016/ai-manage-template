import React, { useState, useEffect, useRef } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Popconfirm, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import type { ActionType } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { userManagementApi, UserDTO, DeptTreeNode } from '../../../api/userManagement';

const { Option } = Select;

function UserManagementPage() {
  const [modalVisible, setModalVisible] = useState(false);
  const [editRecord, setEditRecord] = useState<UserDTO | null>(null);
  const [form] = Form.useForm();
  const [deptTree, setDeptTree] = useState<DeptTreeNode[]>([]);
  const actionRef = useRef<ActionType>();

  // 加载部门树
  const loadDeptTree = async () => {
    try {
      const res = await userManagementApi.deptTree();
      if (res.code === 0) {
        setDeptTree(res.data || []);
      }
    } catch (e) {
      message.error('获取部门树失败');
    }
  };

  useEffect(() => {
    loadDeptTree();
  }, []);

  // 扁平化部门树
  const flattenDeptTree = (data: DeptTreeNode[], result: DeptTreeNode[] = [], level = 0): DeptTreeNode[] => {
    for (const item of data) {
      result.push({ ...item, deptName: '　'.repeat(level) + item.deptName });
      if (item.children) {
        flattenDeptTree(item.children, result, level + 1);
      }
    }
    return result;
  };

  const handleAdd = () => {
    setEditRecord(null);
    form.resetFields();
    form.setFieldsValue({ status: 1 });
    setModalVisible(true);
  };

  const handleEdit = (record: UserDTO) => {
    setEditRecord(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await userManagementApi.delete(id);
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

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const api = editRecord && editRecord.id ? userManagementApi.update : userManagementApi.create;
      const res = await api(values as UserDTO);
      if (res.code === 0) {
        message.success(editRecord ? '更新成功' : '创建成功');
        setModalVisible(false);
        actionRef.current?.reload();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (e) {
      // 表单验证失败
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60, hideInSearch: true },
    { title: '用户名', dataIndex: 'username', width: 120, copyable: true },
    { title: '昵称', dataIndex: 'nickname', width: 120, hideInSearch: true },
    { title: '部门', dataIndex: 'deptName', width: 150 },
    { title: '邮箱', dataIndex: 'email', width: 180, hideInSearch: true, ellipsis: true },
    { title: '手机号', dataIndex: 'phone', width: 130, hideInSearch: true },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueEnum: {
        1: { text: '启用', status: 'Success' },
        0: { text: '禁用', status: 'Default' },
      },
    },
    {
      title: '角色',
      dataIndex: 'roleNames',
      width: 150,
      hideInSearch: true,
      render: (v: string[]) => v?.join(', ') || '-',
    },
    { title: '创建时间', dataIndex: 'createdAt', width: 160, hideInSearch: true, valueType: 'dateTime' },
    {
      title: '操作',
      width: 150,
      hideInSearch: true,
      render: (_: any, record: UserDTO) => (
        <Space>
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
      <ProTable<UserDTO>
        headerTitle="用户管理"
        actionRef={actionRef}
        rowKey="id"
        search={{ labelWidth: 'auto' }}
        toolBarRender={() => [
          <Button key="create" type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增用户
          </Button>,
        ]}
        request={async (params) => {
          const res = await userManagementApi.list({
            page: params.current || 1,
            size: params.pageSize || 10,
            keyword: params.keyword,
            deptId: params.deptId,
            status: params.status,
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

      <Modal
        title={editRecord ? '编辑用户' : '新增用户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="请输入用户名" disabled={!!editRecord} />
          </Form.Item>
          {!editRecord && (
            <Form.Item name="password" label="密码" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password placeholder="请输入密码" />
            </Form.Item>
          )}
          <Form.Item name="nickname" label="昵称">
            <Input placeholder="请输入昵称" />
          </Form.Item>
          <Form.Item name="deptId" label="部门">
            <Select placeholder="请选择部门" allowClear>
              {flattenDeptTree(deptTree).map((dept) => (
                <Option key={dept.id} value={dept.id}>
                  {dept.deptName}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '请输入正确的邮箱格式' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="phone" label="手机号">
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue={1}>
            <Select>
              <Option value={1}>启用</Option>
              <Option value={0}>禁用</Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default UserManagementPage;
