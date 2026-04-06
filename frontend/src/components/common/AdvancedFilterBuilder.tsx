import React, { useState } from 'react';
import { Button, Form, Select, Input, Space, Card, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';

interface ColumnConfig {
  key: string;
  title: string;
  dataIndex: string;
}

interface FilterCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
  logic: 'AND' | 'OR';
}

interface AdvancedFilterBuilderProps {
  columns: ColumnConfig[];
  onApply: (filters: FilterCondition[]) => void;
  onReset: () => void;
}

const OPERATORS = [
  { label: '=', value: 'eq' },
  { label: '!=', value: 'ne' },
  { label: '>', value: 'gt' },
  { label: '<', value: 'lt' },
  { label: '>=', value: 'gte' },
  { label: '<=', value: 'lte' },
  { label: '包含', value: 'contains' },
  { label: '开头是', value: 'startsWith' },
  { label: '结尾是', value: 'endsWith' },
];

const AdvancedFilterBuilder: React.FC<AdvancedFilterBuilderProps> = ({ columns, onApply, onReset }) => {
  const [conditions, setConditions] = useState<FilterCondition[]>([
    { id: '1', field: '', operator: 'eq', value: '', logic: 'AND' }
  ]);

  const addCondition = () => {
    setConditions([...conditions, {
      id: Date.now().toString(),
      field: '',
      operator: 'eq',
      value: '',
      logic: 'OR'
    }]);
  };

  const removeCondition = (id: string) => {
    if (conditions.length > 1) {
      setConditions(conditions.filter(c => c.id !== id));
    }
  };

  const updateCondition = (id: string, updates: Partial<FilterCondition>) => {
    setConditions(conditions.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const handleApply = () => {
    const validConditions = conditions.filter(c => c.field && c.value);
    onApply(validConditions);
  };

  const handleReset = () => {
    setConditions([{ id: '1', field: '', operator: 'eq', value: '', logic: 'AND' }]);
    onReset();
  };

  return (
    <Card size="small" title="高级筛选">
      {conditions.map((condition, index) => (
        <Space key={condition.id} style={{ marginBottom: 8 }} align="start">
          {index > 0 && (
            <Tag color="blue">{condition.logic}</Tag>
          )}
          <Select
            placeholder="字段"
            style={{ width: 120 }}
            value={condition.field || undefined}
            onChange={v => updateCondition(condition.id, { field: v })}
            options={columns.map(c => ({ label: c.title, value: c.key }))}
          />
          <Select
            placeholder="操作符"
            style={{ width: 100 }}
            value={condition.operator}
            onChange={v => updateCondition(condition.id, { operator: v })}
            options={OPERATORS}
          />
          <Input
            placeholder="值"
            style={{ width: 150 }}
            value={condition.value}
            onChange={e => updateCondition(condition.id, { value: e.target.value })}
          />
          {conditions.length > 1 && (
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={() => removeCondition(condition.id)}
            />
          )}
        </Space>
      ))}
      <Space>
        <Button type="link" icon={<PlusOutlined />} onClick={addCondition}>
          添加条件
        </Button>
      </Space>
      <div style={{ marginTop: 8 }}>
        <Button type="primary" onClick={handleApply}>应用筛选</Button>
        <Button style={{ marginLeft: 8 }} onClick={handleReset}>重置</Button>
      </div>
    </Card>
  );
};

export default AdvancedFilterBuilder;
