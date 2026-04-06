import React, { useState, useMemo } from 'react';
import { Card, Select, Tabs } from 'antd';
import { BarChart } from './charts/BarChart';
import { LineChart } from './charts/LineChart';
import { PieChart } from './charts/PieChart';
import { FunnelChart } from './charts/FunnelChart';

const { TabPane } = Tabs;

interface ChartPanelProps {
  data: any[];
  columns: any[];
}

export const ChartPanel: React.FC<ChartPanelProps> = ({ data, columns }) => {
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'funnel'>('bar');
  
  // 提取字符串/日期类型字段作为维度字段
  const dimensionFields = useMemo(() => 
    columns.filter(c => ['varchar','text','date','datetime'].includes(c.queryType)),
  [columns]);
  
  // 提取数字类型字段作为度量字段
  const metricFields = useMemo(() => 
    columns.filter(c => ['int','bigint','decimal','float','double'].includes(c.queryType)),
  [columns]);
  
  const [xField, setXField] = useState(dimensionFields[0]?.dataIndex || '');
  const [yFields, setYFields] = useState<string[]>([metricFields[0]?.dataIndex].filter(Boolean));

  const renderChart = () => {
    if (chartType === 'pie') {
      return <PieChart data={data} nameField={xField} valueField={yFields[0] || ''} />;
    }
    if (chartType === 'funnel') {
      return <FunnelChart data={data} nameField={xField} valueField={yFields[0] || ''} />;
    }
    if (chartType === 'line') {
      return <LineChart data={data} xField={xField} yFields={yFields} />;
    }
    return <BarChart data={data} xField={xField} yFields={yFields} />;
  };

  return (
    <Card>
      <div style={{ marginBottom: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
        <Tabs activeKey={chartType} onChange={(k) => setChartType(k as any)} size="small">
          <TabPane tab="柱状图" key="bar" />
          <TabPane tab="折线图" key="line" />
          <TabPane tab="饼图" key="pie" />
          <TabPane tab="漏斗图" key="funnel" />
        </Tabs>
        <span style={{ marginLeft: 16 }}>X轴:</span>
        <Select value={xField} onChange={setXField} style={{ width: 160 }} size="small">
          {dimensionFields.map(f => <Select.Option key={f.dataIndex} value={f.dataIndex}>{f.title}</Select.Option>)}
        </Select>
        <span>Y轴:</span>
        <Select mode="multiple" value={yFields} onChange={setYFields} style={{ width: 200 }} size="small">
          {metricFields.map(f => <Select.Option key={f.dataIndex} value={f.dataIndex}>{f.title}</Select.Option>)}
        </Select>
      </div>
      {renderChart()}
    </Card>
  );
};
