import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Space, Tag, message, Popconfirm } from 'antd';
import { PlusOutlined, PlayCircleOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { reportScheduleApi, ReportSchedule } from '@/api/reportSchedule';

const { Option } = Select;

const ReportSchedulePage: React.FC = () => {
  const [schedules, setSchedules] = useState<ReportSchedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ReportSchedule | null>(null);
  const [form] = Form.useForm();

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const res = await reportScheduleApi.list();
      if (res.data.success) {
        setSchedules(res.data.data);
      }
    } catch {
      message.error('获取调度列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleCreate = () => {
    setEditingSchedule(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: ReportSchedule) => {
    setEditingSchedule(record);
    form.setFieldsValue({
      scheduleName: record.scheduleName,
      tableName: record.tableName,
      cronExpr: record.cronExpr,
      enabled: record.enabled,
      notificationChannel: record.notificationChannel,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (editingSchedule?.id) {
        const res = await reportScheduleApi.update(editingSchedule.id, values);
        if (res.data.success) {
          message.success('更新成功');
          setModalVisible(false);
          fetchSchedules();
        }
      } else {
        const res = await reportScheduleApi.create(values);
        if (res.data.success) {
          message.success('创建成功');
          setModalVisible(false);
          fetchSchedules();
        }
      }
    } catch {
      message.error('操作失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await reportScheduleApi.remove(id);
      if (res.data.success) {
        message.success('删除成功');
        fetchSchedules();
      }
    } catch {
      message.error('删除失败');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const res = await reportScheduleApi.toggle(id);
      if (res.data.success) {
        message.success('切换成功');
        fetchSchedules();
      }
    } catch {
      message.error('切换失败');
    }
  };

  const handleTrigger = async (id: number) => {
    try {
      const res = await reportScheduleApi.trigger(id);
      if (res.data.success) {
        message.success('报告生成成功，通知已发送');
      }
    } catch {
      message.error('触发失败');
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '调度名称',
      dataIndex: 'scheduleName',
      key: 'scheduleName',
    },
    {
      title: '目标表',
      dataIndex: 'tableName',
      key: 'tableName',
    },
    {
      title: 'Cron表达式',
      dataIndex: 'cronExpr',
      key: 'cronExpr',
    },
    {
      title: '通知渠道',
      dataIndex: 'notificationChannel',
      key: 'notificationChannel',
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean) => (
        <Tag color={enabled ? 'green' : 'red'}>
          {enabled ? '已启用' : '已禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: ReportSchedule) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={() => handleTrigger(record.id!)}
          >
            触发
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => handleToggle(record.id!)}
          >
            {record.enabled ? '停用' : '启用'}
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="确定删除此调度？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="📅 报告调度管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建调度
          </Button>
        }
      >
        <Table
          dataSource={schedules}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingSchedule ? '编辑调度' : '新建调度'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={loading}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="scheduleName"
            label="调度名称"
            rules={[{ required: true, message: '请输入调度名称' }]}
          >
            <Input placeholder="例如：每日销售报告" />
          </Form.Item>
          <Form.Item
            name="tableName"
            label="目标表"
            rules={[{ required: true, message: '请输入目标表名' }]}
          >
            <Input placeholder="例如：sys_user, page_config" />
          </Form.Item>
          <Form.Item
            name="cronExpr"
            label="Cron表达式"
            rules={[{ required: true, message: '请输入Cron表达式' }]}
            extra="例如: 0 0 9 * * ? (每天9点执行)"
          >
            <Input placeholder="0 0 9 * * ?" />
          </Form.Item>
          <Form.Item
            name="notificationChannel"
            label="通知渠道"
            initialValue="SYSTEM"
          >
            <Select>
              <Option value="SYSTEM">系统通知</Option>
              <Option value="EMAIL">邮件</Option>
              <Option value="SMS">短信</Option>
              <Option value="WEBHOOK">Webhook</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="enabled"
            label="启用状态"
            initialValue={true}
            valuePropName="checked"
          >
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReportSchedulePage;
