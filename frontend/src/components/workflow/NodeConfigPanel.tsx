import React from 'react';
import { Form, Input, InputNumber, Select, Divider, Switch } from 'antd';
import type { WorkflowNode } from './WorkflowCanvas';
import { NODE_DEFINITIONS } from './NodePalette';

interface NodeConfigPanelProps {
  node: WorkflowNode | null;
  onChange: (updatedNode: WorkflowNode) => void;
  onDelete: (id: string) => void;
}

const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({ node, onChange, onDelete }) => {
  if (!node) {
    return (
      <div style={{ padding: 16, color: '#bbb', textAlign: 'center', fontSize: 13 }}>
        选择节点以编辑配置
      </div>
    );
  }

  const nodeDef = NODE_DEFINITIONS.find((d) => d.type === node.type);

  const updateConfig = (key: string, value: unknown) => {
    onChange({
      ...node,
      config: { ...node.config, [key]: value },
    });
  };

  const updateName = (name: string) => {
    onChange({ ...node, name });
  };

  return (
    <div style={{ padding: 12 }}>
      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>
        {nodeDef?.icon} {nodeDef?.label} 配置
      </div>

      <Form layout="vertical" size="small">
        <Form.Item label="节点名称">
          <Input
            value={node.name}
            onChange={(e) => updateName(e.target.value)}
            placeholder="请输入节点名称"
          />
        </Form.Item>

        <Divider style={{ margin: '12px 0' }} />

        {node.type === 'ai_report' && (
          <>
            <Form.Item label="报告标题">
              <Input
                value={(node.config as { title?: string }).title || ''}
                onChange={(e) => updateConfig('title', e.target.value)}
                placeholder="请输入报告标题"
              />
            </Form.Item>
            <Form.Item label="报告模板">
              <Input.TextArea
                value={(node.config as { template?: string }).template || ''}
                onChange={(e) => updateConfig('template', e.target.value)}
                placeholder="请输入报告模板，支持变量 {var}"
                rows={4}
              />
            </Form.Item>
          </>
        )}

        {node.type === 'notify' && (
          <>
            <Form.Item label="接收人">
              <Input
                value={(node.config as { recipient?: string }).recipient || ''}
                onChange={(e) => updateConfig('recipient', e.target.value)}
                placeholder="用户ID或邮箱"
              />
            </Form.Item>
            <Form.Item label="通知渠道">
              <Select
                value={(node.config as { channel?: string }).channel || 'email'}
                onChange={(v) => updateConfig('channel', v)}
              >
                <Select.Option value="email">邮件</Select.Option>
                <Select.Option value="sms">短信</Select.Option>
                <Select.Option value="webhook">Webhook</Select.Option>
                <Select.Option value="in_app">站内通知</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="消息内容">
              <Input.TextArea
                value={(node.config as { message?: string }).message || ''}
                onChange={(e) => updateConfig('message', e.target.value)}
                placeholder="通知内容"
                rows={3}
              />
            </Form.Item>
          </>
        )}

        {node.type === 'update_data' && (
          <>
            <Form.Item label="表名">
              <Input
                value={(node.config as { table?: string }).table || ''}
                onChange={(e) => updateConfig('table', e.target.value)}
                placeholder="例如: users"
              />
            </Form.Item>
            <Form.Item label="更新字段 (JSON)">
              <Input.TextArea
                value={JSON.stringify((node.config as { fields?: object }).fields || {}, null, 2)}
                onChange={(e) => {
                  try {
                    updateConfig('fields', JSON.parse(e.target.value));
                  } catch {}
                }}
                placeholder='{"name": "new value"}'
                rows={3}
              />
            </Form.Item>
            <Form.Item label="条件 (JSON)">
              <Input.TextArea
                value={JSON.stringify((node.config as { where?: object }).where || {}, null, 2)}
                onChange={(e) => {
                  try {
                    updateConfig('where', JSON.parse(e.target.value));
                  } catch {}
                }}
                placeholder='{"id": 1}'
                rows={2}
              />
            </Form.Item>
          </>
        )}

        {node.type === 'condition' && (
          <>
            <Form.Item label="条件表达式">
              <Input
                value={(node.config as { expression?: string }).expression || ''}
                onChange={(e) => updateConfig('expression', e.target.value)}
                placeholder='例如: data.value > 100'
              />
            </Form.Item>
            <Form.Item label="条件为真时的分支">
              <Input
                value={(node.config as { trueBranch?: string }).trueBranch || ''}
                onChange={(e) => updateConfig('trueBranch', e.target.value)}
                placeholder="节点ID或分支描述"
              />
            </Form.Item>
            <Form.Item label="条件为假时的分支">
              <Input
                value={(node.config as { falseBranch?: string }).falseBranch || ''}
                onChange={(e) => updateConfig('falseBranch', e.target.value)}
                placeholder="节点ID或分支描述"
              />
            </Form.Item>
          </>
        )}

        {node.type === 'wait' && (
          <Form.Item label="等待时长（秒）">
            <InputNumber
              value={(node.config as { seconds?: number }).seconds || 60}
              onChange={(v) => updateConfig('seconds', v ?? 60)}
              min={1}
              max={86400}
              style={{ width: '100%' }}
            />
          </Form.Item>
        )}
      </Form>
    </div>
  );
};

export default NodeConfigPanel;
