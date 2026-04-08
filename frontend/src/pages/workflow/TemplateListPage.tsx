import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Row,
  Col,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { workflowTemplateApi, WorkflowTemplate } from '@/api/workflowTemplate';

const { Text } = Typography;
const { Option } = Select;

const CATEGORIES = [
  { value: 'approval', label: '审批流', color: 'blue' },
  { value: 'data_sync', label: '数据同步', color: 'green' },
  { value: 'report', label: '报告生成', color: 'orange' },
];

const TemplateListPage: React.FC = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<WorkflowTemplate | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const res = await workflowTemplateApi.list();
      setTemplates(res.data || []);
    } catch (e) {
      message.error('加载模板失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: WorkflowTemplate) => {
    setEditing(record);
    form.setFieldsValue({
      name: record.name,
      description: record.description,
      category: record.category,
    });
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editing?.id) {
        await workflowTemplateApi.update(editing.id, values);
        message.success('更新成功');
      } else {
        await workflowTemplateApi.create(values);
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
      await workflowTemplateApi.delete(id);
      message.success('删除成功');
      loadTemplates();
    } catch (e) {
      message.error('删除失败');
    }
  };

  const handleCreateFromTemplate = async (template: WorkflowTemplate) => {
    try {
      const name = `${template.name} - ${new Date().toLocaleDateString('zh-CN')}`;
      const res = await workflowTemplateApi.createFromTemplate(template.id!, name);
      message.success('已从模板创建工作流');
      navigate('/workflow/editor/' + res.data.id);
    } catch (e) {
      message.error('从模板创建失败');
    }
  };

  const handleEditDefinition = (template: WorkflowTemplate) => {
    navigate('/workflow/template-editor/' + template.id);
  };

  const getCategoryInfo = (cat?: string) =>
    CATEGORIES.find((c) => c.value === cat) || { label: cat || '未分类', color: 'default' as const };

  const renderTemplateCard = (template: WorkflowTemplate) => {
    const cat = getCategoryInfo(template.category);
    return (
      <Card
        key={template.id}
        hoverable
        style={{ width: '100%' }}
        actions={[
          <Button
            key="run"
            size="small"
            icon={<PlayCircleOutlined />}
            onClick={() => handleCreateFromTemplate(template)}
          >
            创建工作流
          </Button>,
          <Button
            key="edit-def"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditDefinition(template)}
          >
            编辑定义
          </Button>,
          !template.builtin && (
            <Popconfirm
              key="delete"
              title="确认删除此模板?"
              onConfirm={() => handleDelete(template.id!)}
              okText="删除"
              cancelText="取消"
            >
              <Button size="small" danger icon={<DeleteOutlined />}>
                删除
              </Button>
            </Popconfirm>
          ),
        ].filter(Boolean)}
      >
        <Card.Meta
          title={
            <Space>
              <span>{template.name}</span>
              {template.builtin && <Tag color="gold">内置</Tag>}
            </Space>
          }
          description={
            <div style={{ marginTop: 8 }}>
              {template.description && (
                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
                  {template.description}
                </Text>
              )}
              <Space wrap>
                <Tag color={cat.color}>{cat.label}</Tag>
                {template.createdAt && (
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    创建于 {new Date(template.createdAt).toLocaleDateString('zh-CN')}
                  </Text>
                )}
              </Space>
            </div>
          }
        />
      </Card>
    );
  };

  const groupedTemplates = CATEGORIES.map((cat) => ({
    ...cat,
    templates: templates.filter((t) => t.category === cat.value),
  }));

  // Also include uncategorized
  const uncategorized = templates.filter((t) => !t.category || !CATEGORIES.find((c) => c.value === t.category));

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Space style={{ marginBottom: 24 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建模板
        </Button>
      </Space>

      {/* Category sections */}
      {groupedTemplates.map((group) => (
        <div key={group.value} style={{ marginBottom: 32 }}>
          <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag color={group.color} style={{ fontSize: 14, padding: '4px 12px' }}>{group.label}</Tag>
            <Text type="secondary">({group.templates.length})</Text>
          </div>
          <Row gutter={[16, 16]}>
            {group.templates.map((t) => (
              <Col key={t.id} xs={24} sm={12} md={8} lg={6}>
                {renderTemplateCard(t)}
              </Col>
            ))}
          </Row>
        </div>
      ))}

      {/* Uncategorized */}
      {uncategorized.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag style={{ fontSize: 14, padding: '4px 12px' }}>未分类</Tag>
            <Text type="secondary">({uncategorized.length})</Text>
          </div>
          <Row gutter={[16, 16]}>
            {uncategorized.map((t) => (
              <Col key={t.id} xs={24} sm={12} md={8} lg={6}>
                {renderTemplateCard(t)}
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* Empty state */}
      {!loading && templates.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#bbb' }}>
          <AppstoreOutlined style={{ fontSize: 48, marginBottom: 16 }} />
          <div>暂无工作流模板</div>
          <Button type="primary" style={{ marginTop: 16 }} icon={<PlusOutlined />} onClick={handleCreate}>
            创建第一个模板
          </Button>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        title={editing ? '编辑模板' : '新建模板'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="模板名称"
            rules={[{ required: true, message: '请输入模板名称' }]}
          >
            <Input placeholder="例如：数据同步模板" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="模板功能描述（可选）" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select placeholder="选择模板分类">
              {CATEGORIES.map((c) => (
                <Option key={c.value} value={c.value}>{c.label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TemplateListPage;
