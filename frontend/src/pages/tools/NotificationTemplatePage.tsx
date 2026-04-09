import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  message,
  Popconfirm,
  Drawer,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { notificationTemplateApi, NotificationTemplate } from '@/api/notificationTemplate';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const NOTIFY_TYPES = [
  { value: 'EMAIL', label: '邮件', color: 'blue' },
  { value: 'SMS', label: '短信', color: 'green' },
  { value: 'WEBHOOK', label: 'Webhook', color: 'orange' },
  { value: 'IN_SITE', label: '站内通知', color: 'purple' },
];

// Regex to find ${variable} patterns
const VARIABLE_PATTERN = /\$\{([^}]+)\}/g;

const NotificationTemplatePage: React.FC = () => {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<NotificationTemplate | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const res = await notificationTemplateApi.list();
      setTemplates(res.data || []);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: NotificationTemplate) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name,
      type: record.type,
      subject: record.subject,
      content: record.content,
      variables: record.variables,
      isActive: record.isActive,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editing?.id) {
        await notificationTemplateApi.update(editing.id, values);
        message.success('更新成功');
      } else {
        await notificationTemplateApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadTemplates();
    } catch (e) {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await notificationTemplateApi.delete(id);
      message.success('删除成功');
      loadTemplates();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const handleToggleActive = async (record: NotificationTemplate) => {
    try {
      await notificationTemplateApi.update(record.id!, { ...record, isActive: !record.isActive });
      message.success(record.isActive ? '已停用' : '已激活');
      loadTemplates();
    } catch (e) {
      message.error('切换状态失败');
    }
  };

  const handlePreview = (record: NotificationTemplate) => {
    setPreviewTemplate(record);
    setPreviewVisible(true);
  };

  const renderVariableHighlight = (content: string) => {
    if (!content) return null;
    const parts = content.split(VARIABLE_PATTERN);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        // This is a variable name
        return <Tag key={i} color="blue" style={{ margin: '2px 4px', fontFamily: 'monospace' }}>{`${'${'}${part}${'}'}`}</Tag>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const getTypeInfo = (type?: string) =>
    NOTIFY_TYPES.find((t) => t.value === type) || { label: type || '-', color: 'default' as const };

  const columns: ColumnsType<NotificationTemplate> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 100,
      render: (v) => {
        const info = getTypeInfo(v);
        return <Tag color={info.color}>{info.label}</Tag>;
      }
    },
    { title: '主题', dataIndex: 'subject', key: 'subject', ellipsis: true },
    {
      title: '变量', dataIndex: 'variables', key: 'variables', width: 120,
      render: (v) => {
        if (!v) return '-';
        try {
          const vars = JSON.parse(v) as string[];
          return (
            <Space wrap>
              {vars.slice(0, 3).map((varName) => (
                <Tag key={varName} color="blue" style={{ fontSize: 11 }}>{varName}</Tag>
              ))}
              {vars.length > 3 && <Tag style={{ fontSize: 11 }}>+{vars.length - 3}</Tag>}
            </Space>
          );
        } catch {
          return '-';
        }
      }
    },
    {
      title: '状态', dataIndex: 'isActive', key: 'isActive', width: 80,
      render: (v, record) => (
        <Switch
          checked={v}
          checkedChildren="激活"
          unCheckedChildren="停用"
          onChange={() => handleToggleActive(record)}
        />
      )
    },
    {
      title: '操作', key: 'action', width: 200,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handlePreview(record)}>
            预览
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id!)}>
            <Button size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Space style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建模板
        </Button>
      </Space>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={templates}
        rowKey="id"
        loading={loading}
      />

      {/* Create/Edit Modal */}
      <Modal
        title={editing ? '编辑通知模板' : '新建通知模板'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="模板名称"
            rules={[{ required: true, message: '请输入模板名称' }]}
          >
            <Input placeholder="例如：用户注册欢迎通知" />
          </Form.Item>
          <Form.Item
            name="type"
            label="通知类型"
            rules={[{ required: true, message: '请选择通知类型' }]}
          >
            <Select placeholder="选择类型">
              {NOTIFY_TYPES.map((t) => (
                <Option key={t.value} value={t.value}>{t.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="subject" label="主题（邮件/站内通知适用）">
            <Input placeholder="邮件主题，如：欢迎 ${userName} 加入平台" />
          </Form.Item>
          <Form.Item
            name="content"
            label="内容"
            rules={[{ required: true, message: '请输入通知内容' }]}
            extra={
              <Text type="secondary" style={{ fontSize: 12 }}>
                支持变量：使用 <Tag color="blue" style={{ fontFamily: 'monospace' }}>{'${变量名}'}</Tag> 格式，如 {'${userName}'}、{'${date}'}
              </Text>
            }
          >
            <TextArea rows={5} placeholder="通知内容，支持变量占位符" />
          </Form.Item>
          <Form.Item
            name="variables"
            label="变量列表"
            extra={'JSON 数组格式，如：["userName", "date"]'}
          >
            <Input placeholder='["userName", "date"]' />
          </Form.Item>
          <Form.Item name="isActive" label="激活状态" valuePropName="checked" initialValue={true}>
            <Switch checkedChildren="激活" unCheckedChildren="停用" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Preview Drawer */}
      <Drawer
        title="模板预览"
        placement="right"
        open={previewVisible}
        onClose={() => setPreviewVisible(false)}
        width={600}
      >
        {previewTemplate && (
          <div>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>模板名称</Text>
                <div style={{ fontWeight: 500 }}>{previewTemplate.name}</div>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>通知类型</Text>
                <div>
                  {(() => {
                    const info = getTypeInfo(previewTemplate.type);
                    return <Tag color={info.color}>{info.label}</Tag>;
                  })()}
                </div>
              </div>
              {previewTemplate.subject && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>主题</Text>
                  <div style={{ marginTop: 4 }}>{renderVariableHighlight(previewTemplate.subject)}</div>
                </div>
              )}
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>内容</Text>
                <div
                  style={{
                    marginTop: 8,
                    padding: 16,
                    background: '#f5f5f5',
                    borderRadius: 8,
                    fontSize: 14,
                    lineHeight: 1.8,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {renderVariableHighlight(previewTemplate.content)}
                </div>
              </div>
              {previewTemplate.variables && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>变量</Text>
                  <div style={{ marginTop: 8 }}>
                    {(() => {
                      try {
                        const vars = JSON.parse(previewTemplate.variables!) as string[];
                        return (
                          <Space wrap>
                            {vars.map((v) => (
                              <Tag key={v} color="blue" style={{ fontFamily: 'monospace' }}>{'${' + v + '}'}</Tag>
                            ))}
                          </Space>
                        );
                      } catch {
                        return <Text type="danger">无效的变量格式</Text>;
                      }
                    })()}
                  </div>
                </div>
              )}
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>状态</Text>
                <div style={{ marginTop: 4 }}>
                  <Tag color={previewTemplate.isActive ? 'green' : 'red'}>
                    {previewTemplate.isActive ? '已激活' : '已停用'}
                  </Tag>
                </div>
              </div>
            </Space>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default NotificationTemplatePage;
