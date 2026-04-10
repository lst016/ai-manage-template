import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Switch, Button, Space, Divider, message } from 'antd';
import type { PipelineNode, NodeType } from '../../api/modelPipeline';

interface NodeConfigPanelProps {
  node: PipelineNode | null;
  onUpdate?: (id: number, data: Partial<PipelineNode>) => void;
  onDelete?: (id: number) => void;
  availableModels?: { id: number; name: string; modelKey: string }[];
}

const NODE_TYPE_OPTIONS = [
  { value: 'MODEL', label: '模型节点', icon: '🤖', description: '调用 AI 模型进行处理' },
  { value: 'ROUTER', label: '路由节点', icon: '🔀', description: '根据条件路由到不同节点' },
  { value: 'ENSEMBLE', label: '集成节点', icon: '🎭', description: '组合多个模型的结果' },
  { value: 'TRANSFORM', label: '转换节点', icon: '⚡', description: '数据格式转换处理' },
];

const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({
  node,
  onUpdate,
  onDelete,
  availableModels = [],
}) => {
  const [form] = Form.useForm();
  const [nodeType, setNodeType] = useState<NodeType>('MODEL');

  useEffect(() => {
    if (node) {
      form.setFieldsValue({
        name: node.name,
        nodeType: node.nodeType,
        config: node.config || {},
      });
      setNodeType(node.nodeType);
    } else {
      form.resetFields();
    }
  }, [node, form]);

  if (!node) {
    return (
      <Card title="节点配置" size="small">
        <div style={{ textAlign: 'center', color: '#8c8c8c', padding: '40px 0' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>⚙️</div>
          <div>点击节点进行配置</div>
        </div>
      </Card>
    );
  }

  const handleSave = (values: { name: string; nodeType: NodeType; config: Record<string, any> }) => {
    onUpdate?.(node.id!, {
      name: values.name,
      nodeType: values.nodeType,
      config: values.config,
    });
    message.success('配置已保存');
  };

  const renderConfigFields = () => {
    switch (nodeType) {
      case 'MODEL':
        return (
          <>
            <Form.Item name={['config', 'modelId']} label="选择模型">
              <Select
                placeholder="选择模型"
                options={availableModels.map((m) => ({
                  value: m.id,
                  label: `${m.name} (${m.modelKey})`,
                }))}
              />
            </Form.Item>
            <Form.Item name={['config', 'temperature']} label="Temperature" tooltip="控制随机性，0-1之间">
              <Input type="number" min={0} max={1} step={0.1} placeholder="0.7" />
            </Form.Item>
            <Form.Item name={['config', 'maxTokens']} label="最大 Token 数">
              <Input type="number" min={1} max={100000} placeholder="4096" />
            </Form.Item>
            <Form.Item name={['config', 'systemPrompt']} label="系统提示词">
              <Input.TextArea rows={3} placeholder="输入系统提示词..." />
            </Form.Item>
          </>
        );
      case 'ROUTER':
        return (
          <>
            <Form.Item name={['config', 'routingType']} label="路由类型">
              <Select
                options={[
                  { value: 'condition', label: '条件路由' },
                  { value: 'loadBalance', label: '负载均衡' },
                  { value: 'fallback', label: '降级路由' },
                ]}
              />
            </Form.Item>
            <Form.Item name={['config', 'conditions']} label="路由条件" tooltip="JSON 格式的条件表达式">
              <Input.TextArea
                rows={4}
                placeholder={`[
  { "field": "intent", "operator": "equals", "value": "code" },
  { "field": "intent", "operator": "equals", "value": "general" }
]`}
              />
            </Form.Item>
            <Form.Item name={['config', 'defaultTarget']} label="默认目标节点">
              <Input placeholder="默认路由目标" />
            </Form.Item>
          </>
        );
      case 'ENSEMBLE':
        return (
          <>
            <Form.Item name={['config', 'ensembleType']} label="集成方式">
              <Select
                options={[
                  { value: 'parallel', label: '并行调用' },
                  { value: 'sequential', label: '顺序调用' },
                  { value: 'voting', label: '投票选择' },
                ]}
              />
            </Form.Item>
            <Form.Item name={['config', 'mergeStrategy']} label="结果合并策略">
              <Select
                options={[
                  { value: 'concat', label: '拼接' },
                  { value: 'majority', label: '多数投票' },
                  { value: 'first', label: '取第一个成功' },
                ]}
              />
            </Form.Item>
            <Form.Item name={['config', 'targetNodeIds']} label="目标节点列表">
              <Input.TextArea rows={2} placeholder="节点ID列表，用逗号分隔" />
            </Form.Item>
          </>
        );
      case 'TRANSFORM':
        return (
          <>
            <Form.Item name={['config', 'transformType']} label="转换类型">
              <Select
                options={[
                  { value: 'format', label: '格式转换' },
                  { value: 'filter', label: '数据过滤' },
                  { value: 'map', label: '字段映射' },
                  { value: 'aggregate', label: '聚合计算' },
                ]}
              />
            </Form.Item>
            <Form.Item name={['config', 'inputFormat']} label="输入格式">
              <Input placeholder="如: json, xml, text" />
            </Form.Item>
            <Form.Item name={['config', 'outputFormat']} label="输出格式">
              <Input placeholder="如: json, xml, text" />
            </Form.Item>
            <Form.Item name={['config', 'transformLogic']} label="转换逻辑" tooltip="自定义转换函数或规则">
              <Input.TextArea rows={4} placeholder="输入转换逻辑..." />
            </Form.Item>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <Card
      title="节点配置"
      size="small"
      extra={
        <Button danger size="small" onClick={() => onDelete?.(node.id!)}>
          删除
        </Button>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{
          name: node.name,
          nodeType: node.nodeType,
          config: node.config || {},
        }}
      >
        <Form.Item name="name" label="节点名称" rules={[{ required: true, message: '请输入节点名称' }]}>
          <Input placeholder="输入节点名称" />
        </Form.Item>

        <Form.Item name="nodeType" label="节点类型">
          <Select onChange={(value) => setNodeType(value as NodeType)}>
            {NODE_TYPE_OPTIONS.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                <span>
                  {opt.icon} {opt.label}
                </span>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Divider style={{ margin: '12px 0' }}>节点配置</Divider>

        {renderConfigFields()}

        <Form.Item style={{ marginTop: 16, marginBottom: 0 }}>
          <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
            保存配置
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default NodeConfigPanel;
