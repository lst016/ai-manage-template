import React from 'react';
import { Card, Select, Space, Typography } from 'antd';

const { Text } = Typography;

interface MappingEditorProps {
  headers: string[];
  mapping: Record<string, string>;
  onChange: (mapping: Record<string, string>) => void;
}

const MappingEditor: React.FC<MappingEditorProps> = ({
  headers,
  mapping,
  onChange,
}) => {
  const handleChange = (header: string, column: string | null) => {
    onChange({ ...mapping, [header]: column || '' });
  };

  return (
    <Card size="small" title="列映射配置">
      <Space direction="vertical" style={{ width: '100%' }} size="small">
        {headers.map(header => (
          <div key={header} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Text strong style={{ width: 200 }} ellipsis={{ tooltip: header }} title={header}>
              {header}
            </Text>
            <Text type="secondary">→</Text>
            <Select
              value={mapping[header] || undefined}
              onChange={val => handleChange(header, val)}
              placeholder="选择目标列"
              allowClear
              style={{ width: 300 }}
              status={!mapping[header] ? 'warning' : undefined}
            >
              {[...new Set(Object.values(mapping).filter(v => v))].map(col => (
                <Select.Option key={col} value={col}>{col}</Select.Option>
              ))}
            </Select>
            {!mapping[header] && (
              <Text type="warning" style={{ fontSize: 12 }}>未映射（将被忽略）</Text>
            )}
          </div>
        ))}
      </Space>
    </Card>
  );
};

export default MappingEditor;
