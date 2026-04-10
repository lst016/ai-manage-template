import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Button, Input, Tag, Space, Popconfirm, message } from 'antd';
import { EditOutlined, DeleteOutlined, SaveOutlined, CloseOutlined, PlusOutlined } from '@ant-design/icons';
import type { KgEntity } from '../../api/knowledgeGraph';

interface EntityPanelProps {
  entity: KgEntity | null;
  onUpdate?: (id: number, data: Partial<KgEntity>) => void;
  onDelete?: (id: number) => void;
}

const EntityPanel: React.FC<EntityPanelProps> = ({ entity, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [properties, setProperties] = useState<Record<string, string>>({});
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    if (entity?.properties) {
      const strProps: Record<string, string> = {};
      Object.entries(entity.properties).forEach(([key, value]) => {
        strProps[key] = String(value);
      });
      setProperties(strProps);
    } else {
      setProperties({});
    }
    setEditing(false);
  }, [entity]);

  if (!entity) {
    return (
      <Card title="实体属性" size="small">
        <div style={{ textAlign: 'center', color: '#8c8c8c', padding: '40px 0' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>👆</div>
          <div>点击节点查看属性</div>
        </div>
      </Card>
    );
  }

  const handleSave = () => {
    const props: Record<string, any> = {};
    Object.entries(properties).forEach(([key, value]) => {
      try {
        props[key] = JSON.parse(value);
      } catch {
        props[key] = value;
      }
    });
    onUpdate?.(entity.id!, { properties: props });
    setEditing(false);
    message.success('属性已更新');
  };

  const handleAddProperty = () => {
    if (newKey.trim()) {
      setProperties((prev) => ({ ...prev, [newKey.trim()]: newValue }));
      setNewKey('');
      setNewValue('');
    }
  };

  const handleDeleteProperty = (key: string) => {
    setProperties((prev) => {
      const newProps = { ...prev };
      delete newProps[key];
      return newProps;
    });
  };

  const getEntityTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      PERSON: 'blue',
      ORG: 'green',
      PLACE: 'orange',
      EVENT: 'purple',
      CONCEPT: 'cyan',
    };
    return colorMap[type] || 'default';
  };

  return (
    <Card
      title="实体属性"
      size="small"
      extra={
        <Space>
          {editing ? (
            <>
              <Button size="small" type="primary" icon={<SaveOutlined />} onClick={handleSave}>
                保存
              </Button>
              <Button size="small" icon={<CloseOutlined />} onClick={() => setEditing(false)}>
                取消
              </Button>
            </>
          ) : (
            <Button size="small" icon={<EditOutlined />} onClick={() => setEditing(true)}>
              编辑
            </Button>
          )}
        </Space>
      }
    >
      <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
        <Descriptions.Item label="ID">{entity.id}</Descriptions.Item>
        <Descriptions.Item label="名称">{entity.name}</Descriptions.Item>
        <Descriptions.Item label="类型">
          <Tag color={getEntityTypeColor(entity.entityType)}>{entity.entityType}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="图谱ID">{entity.graphId}</Descriptions.Item>
      </Descriptions>

      <div style={{ marginBottom: 8, fontWeight: 500 }}>属性</div>
      {Object.entries(properties).map(([key, value]) => (
        <div
          key={key}
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: 8,
            gap: 8,
          }}
        >
          {editing ? (
            <>
              <Input
                size="small"
                value={key}
                disabled
                style={{ flex: '0 0 100px' }}
              />
              <Input
                size="small"
                value={value}
                onChange={(e) => setProperties((prev) => ({ ...prev, [key]: e.target.value }))}
                style={{ flex: 1 }}
              />
              <Button
                size="small"
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteProperty(key)}
              />
            </>
          ) : (
            <Descriptions column={1} size="small" style={{ flex: 1 }}>
              <Descriptions.Item label={key}>{value}</Descriptions.Item>
            </Descriptions>
          )}
        </div>
      ))}

      {editing && (
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Input
            size="small"
            placeholder="属性名"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            style={{ flex: 1 }}
          />
          <Input
            size="small"
            placeholder="属性值"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            style={{ flex: 1 }}
          />
          <Button size="small" icon={<PlusOutlined />} onClick={handleAddProperty} />
        </div>
      )}

      {!editing && (
        <Popconfirm
          title="确定删除此实体？"
          description="删除后将同时删除所有关联关系"
          onConfirm={() => {
            onDelete?.(entity.id!);
          }}
          okText="确定"
          cancelText="取消"
        >
          <Button
            danger
            type="text"
            icon={<DeleteOutlined />}
            style={{ marginTop: 16, width: '100%' }}
          >
            删除实体
          </Button>
        </Popconfirm>
      )}
    </Card>
  );
};

export default EntityPanel;
