import React, { useState, useEffect } from 'react';
import { Tree, Table, Button, Space, Drawer, Form, Input, Select, message, Popconfirm, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import type { DataNode } from 'antd/es/tree';
import { departmentApi, DepartmentDTO } from '../../../api/department';

const { Option } = Select;

function DepartmentPage() {
  const [treeData, setTreeData] = useState<DepartmentDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editRecord, setEditRecord] = useState<DepartmentDTO | null>(null);
  const [form] = Form.useForm();
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);

  const fetchTree = async () => {
    setLoading(true);
    try {
      const res = await departmentApi.tree();
      if (res.code === 0) {
        setTreeData(res.data || []);
      }
    } catch (e) {
      message.error('获取部门树失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTree();
  }, []);

  // 转换为 Tree 节点
  const convertToTreeNodes = (data: DepartmentDTO[]): DataNode[] => {
    return data.map((item) => ({
      key: item.id,
      title: item.deptName,
      icon: item.deptCode ? <span style={{ opacity: 0.6 }}>[{item.deptCode}]</span> : undefined,
      children: item.children ? convertToTreeNodes(item.children) : undefined,
    }));
  };

  const handleAdd = () => {
    setEditRecord(null);
    form.resetFields();
    if (selectedKeys.length === 1) {
      form.setFieldsValue({ parentId: selectedKeys[0] });
    }
    setDrawerVisible(true);
  };

  const handleEdit = (record: DepartmentDTO) => {
    setEditRecord(record);
    form.setFieldsValue(record);
    setDrawerVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await departmentApi.delete(id);
      if (res.code === 0) {
        message.success('删除成功');
        fetchTree();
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
      const api = editRecord && editRecord.id ? departmentApi.update : departmentApi.create;
      const res = await api(values as DepartmentDTO);
      if (res.code === 0) {
        message.success(editRecord ? '更新成功' : '创建成功');
        setDrawerVisible(false);
        fetchTree();
      } else {
        message.error(res.message || '操作失败');
      }
    } catch (e) {
      // 表单验证失败
    }
  };

  // 扁平化部门数据用于 Table 展示
  const flattenTree = (data: DepartmentDTO[], result: DepartmentDTO[] = []): DepartmentDTO[] => {
    for (const item of data) {
      result.push(item);
      if (item.children) {
        flattenTree(item.children, result);
      }
    }
    return result;
  };

  const tableColumns = [
    { title: '部门名称', dataIndex: 'deptName', key: 'deptName', width: 200 },
    { title: '部门编码', dataIndex: 'deptCode', key: 'deptCode', width: 120 },
    { title: '负责人', dataIndex: 'leaderName', key: 'leaderName', width: 100 },
    { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 130 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 180, ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (v: number) => (v === 1 ? '启用' : '禁用'),
    },
    { title: '排序', dataIndex: 'sort', key: 'sort', width: 60 },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: DepartmentDTO) => (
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
    <div style={{ padding: 24 }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col flex="none">
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增部门
            </Button>
            <Button icon={<ReloadOutlined />} onClick={fetchTree}>
              刷新
            </Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <div style={{ marginBottom: 16, fontWeight: 500, color: '#333' }}>部门树</div>
          <Tree
            showTreeLine
            showIcon
            blockNode
            treeData={convertToTreeNodes(treeData)}
            selectedKeys={selectedKeys}
            onSelect={(keys) => setSelectedKeys(keys)}
            loading={loading}
            style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: 8 }}
          />
        </Col>
        <Col span={16}>
          <Table
            columns={tableColumns}
            dataSource={flattenTree(treeData)}
            rowKey="id"
            loading={loading}
            pagination={false}
            size="small"
          />
        </Col>
      </Row>

      <Drawer
        title={editRecord ? '编辑部门' : '新增部门'}
        width={500}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onAfterOpenChange={(visible) => {
          if (!visible) {
            setSelectedKeys([]);
          }
        }}
        footer={
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => setDrawerVisible(false)}>取消</Button>
            <Button type="primary" onClick={handleSubmit}>
              确定
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item name="parentId" label="上级部门">
            <Tree
              showTreeLine
              treeData={convertToTreeNodes(treeData)}
              defaultExpandAll
              onChange={(value) => form.setFieldsValue({ parentId: value[0] })}
              style={{ background: '#fafafa', padding: 8, borderRadius: 4, maxHeight: 200, overflow: 'auto' }}
            />
          </Form.Item>
          <Form.Item name="deptName" label="部门名称" rules={[{ required: true, message: '请输入部门名称' }]}>
            <Input placeholder="请输入部门名称" />
          </Form.Item>
          <Form.Item name="deptCode" label="部门编码">
            <Input placeholder="请输入部门编码" />
          </Form.Item>
          <Form.Item name="leaderName" label="负责人">
            <Input placeholder="请输入负责人" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="phone" label="联系电话">
                <Input placeholder="请输入联系电话" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="email" label="邮箱">
                <Input placeholder="请输入邮箱" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="sort" label="排序" initialValue={0}>
                <Input type="number" placeholder="请输入排序" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="状态" initialValue={1}>
                <Select>
                  <Option value={1}>启用</Option>
                  <Option value={0}>禁用</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="请输入描述" rows={3} />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}

export default DepartmentPage;
