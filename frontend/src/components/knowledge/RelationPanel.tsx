import React, { useState, useEffect } from 'react';
import { Card, Form, Select, Input, Button, Space, message } from 'antd';
import type { KgEntity, KgRelation } from '../../api/knowledgeGraph';

interface RelationPanelProps {
  graphId: number;
  entities: KgEntity[];
  relations: KgRelation[];
  onAddRelation?: (data: Partial<KgRelation>) => void;
  onDeleteRelation?: (id: number) => void;
}

const RELATION_TYPES = [
  { value: 'KNOWS', label: '认识' },
  { value: 'WORKS_FOR', label: '工作于' },
  { value: 'LOCATED_IN', label: '位于' },
  { value: 'PART_OF', label: '属于' },
  { value: 'RELATED_TO', label: '相关' },
  { value: 'BELONGS_TO', label: '归属于' },
  { value: 'FOLLOWS', label: '关注' },
  { value: 'INVESTED_IN', label: '投资' },
  { value: 'MARRIED_TO', label: '结婚' },
  { value: 'PARENT_OF', label: '父母于' },
];

const RelationPanel: React.FC<RelationPanelProps> = ({
  graphId,
  entities,
  relations,
  onAddRelation,
  onDeleteRelation,
}) => {
  const [form] = Form.useForm();
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    form.resetFields();
  }, [graphId, form]);

  const handleSubmit = (values: { sourceEntityId: number; targetEntityId: number; relationType: string }) => {
    if (values.sourceEntityId === values.targetEntityId) {
      message.error('源实体和目标实体不能相同');
      return;
    }
    const hasExisting = relations.some(
      (r) =>
        r.sourceEntityId === values.sourceEntityId &&
        r.targetEntityId === values.targetEntityId &&
        r.relationType === values.relationType
    );
    if (hasExisting) {
      message.error('此关系已存在');
      return;
    }
    onAddRelation?.({
      graphId,
      sourceEntityId: values.sourceEntityId,
      targetEntityId: values.targetEntityId,
      relationType: values.relationType,
    });
    form.resetFields();
    setShowForm(false);
    message.success('关系创建成功');
  };

  const entityOptions = entities.map((e) => ({
    value: e.id,
    label: `${e.name} (${e.entityType})`,
  }));

  return (
    <Card title="关系配置" size="small" extra={
      !showForm && (
        <Button size="small" type="primary" onClick={() => setShowForm(true)}>
          添加关系
        </Button>
      )
    }>
      {showForm && (
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginBottom: 16 }}>
          <Form.Item
            name="sourceEntityId"
            label="源实体"
            rules={[{ required: true, message: '请选择源实体' }]}
          >
            <Select
              placeholder="选择源实体"
              options={entityOptions}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="targetEntityId"
            label="目标实体"
            rules={[{ required: true, message: '请选择目标实体' }]}
          >
            <Select
              placeholder="选择目标实体"
              options={entityOptions}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item
            name="relationType"
            label="关系类型"
            rules={[{ required: true, message: '请选择关系类型' }]}
          >
            <Select placeholder="选择关系类型" options={RELATION_TYPES} />
          </Form.Item>
          <Form.Item noStyle>
            {({ getFieldValue }) => (
              <Input
                placeholder="自定义关系类型（可选）"
                style={{ marginBottom: 8 }}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value && !RELATION_TYPES.find((t) => t.value === value)) {
                    form.setFieldValue('relationType', value);
                  }
                }}
              />
            )}
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" size="small">
              创建
            </Button>
            <Button size="small" onClick={() => setShowForm(false)}>
              取消
            </Button>
          </Space>
        </Form>
      )}

      <div style={{ maxHeight: 300, overflow: 'auto' }}>
        {relations.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#8c8c8c', padding: '20px 0' }}>
            暂无关系
          </div>
        ) : (
          <div>
            {relations.map((relation) => {
              const sourceEntity = entities.find((e) => e.id === relation.sourceEntityId);
              const targetEntity = entities.find((e) => e.id === relation.targetEntityId);
              return (
                <div
                  key={relation.id}
                  style={{
                    padding: '8px 12px',
                    marginBottom: 8,
                    background: '#f5f5f5',
                    borderRadius: 4,
                    borderLeft: '3px solid #1890ff',
                  }}
                >
                  <div style={{ fontSize: 12, color: '#595959', marginBottom: 4 }}>
                    {sourceEntity?.name || '未知'} → {relation.relationType} → {targetEntity?.name || '未知'}
                  </div>
                  <div style={{ fontSize: 11, color: '#8c8c8c' }}>
                    ID: {relation.id}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};

export default RelationPanel;
