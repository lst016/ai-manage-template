import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, message, Tag, Space } from 'antd';
import { lineageApi } from '../../api/lineage';

const { Option } = Select;

export default function DataLineagePage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await lineageApi.list();
      setData(res.data || []);
    } catch (e) {
      message.error('加载血缘数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (values: any) => {
    try {
      await lineageApi.create(values);
      message.success('血缘关系创建成功');
      setModalVisible(false);
      form.resetFields();
      loadData();
    } catch (e) {
      message.error('创建失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await lineageApi.delete(id);
      message.success('删除成功');
      loadData();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const nodes = [...new Set(data.flatMap((d: any) => [d.sourceTable, d.targetTable]))];
  const edges = data.map((d: any) => ({
    source: d.sourceTable,
    target: d.targetTable,
    type: d.relationType,
  }));

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="数据血缘管理"
        extra={
          <Button type="primary" onClick={() => setModalVisible(true)}>
            + 添加血缘关系
          </Button>
        }
      >
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <Table
              dataSource={data}
              loading={loading}
              rowKey="id"
              columns={[
                { title: '源表', dataIndex: 'sourceTable', key: 'sourceTable' },
                { title: '源字段', dataIndex: 'sourceField', key: 'sourceField' },
                { title: '目标表', dataIndex: 'targetTable', key: 'targetTable' },
                { title: '目标字段', dataIndex: 'targetField', key: 'targetField' },
                {
                  title: '关系类型',
                  dataIndex: 'relationType',
                  key: 'relationType',
                  render: (v: string) => (
                    <Tag color={v === 'DIRECT' ? 'blue' : 'green'}>{v}</Tag>
                  ),
                },
                { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
                {
                  title: '操作',
                  key: 'action',
                  width: 120,
                  render: (_: any, record: any) => (
                    <Space>
                      <Button
                        size="small"
                        danger
                        onClick={() => handleDelete(record.id)}
                      >
                        删除
                      </Button>
                    </Space>
                  ),
                },
              ]}
            />
          </div>
          <div
            style={{
              width: 400,
              border: '1px solid #f0f0f0',
              borderRadius: 8,
              padding: 16,
              minHeight: 400,
            }}
          >
            <h4>血缘图</h4>
            {nodes.length === 0 ? (
              <div style={{ color: '#999', textAlign: 'center', marginTop: 40 }}>
                暂无血缘数据
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {nodes.map((node) => (
                  <Tag
                    key={node}
                    color="blue"
                    style={{ fontSize: 14, padding: '4px 12px' }}
                  >
                    {node}
                  </Tag>
                ))}
                <div style={{ width: '100%', marginTop: 8 }}>
                  {edges.map((e: any, i: number) => (
                    <div key={i} style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                      {e.source} → {e.target}{' '}
                      <span style={{ color: '#999' }}>({e.type})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Modal
        title="添加血缘关系"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="sourceTable" label="源表" rules={[{ required: true }]}>
            <Input placeholder="例如: sys_user" />
          </Form.Item>
          <Form.Item name="sourceField" label="源字段">
            <Input placeholder="例如: id" />
          </Form.Item>
          <Form.Item name="targetTable" label="目标表" rules={[{ required: true }]}>
            <Input placeholder="例如: sys_order" />
          </Form.Item>
          <Form.Item name="targetField" label="目标字段">
            <Input placeholder="例如: user_id" />
          </Form.Item>
          <Form.Item name="relationType" label="关系类型" initialValue="DIRECT">
            <Select>
              <Option value="DIRECT">DIRECT</Option>
              <Option value="TRANSFORM">TRANSFORM</Option>
              <Option value="AGGREGATE">AGGREGATE</Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
