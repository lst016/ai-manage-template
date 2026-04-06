import React from 'react';
import ReactECharts from 'echarts-for-react';

interface LineChartProps {
  data: any[];
  xField: string;
  yFields: string[];
  title?: string;
}

export const LineChart: React.FC<LineChartProps> = ({ data, xField, yFields, title }) => {
  const option = {
    title: { text: title || '', left: 'center' },
    tooltip: { trigger: 'axis' },
    legend: { data: yFields, bottom: 0 },
    xAxis: { type: 'category', data: data.map(d => d[xField]) },
    yAxis: { type: 'value' },
    series: yFields.map(field => ({
      name: field,
      type: 'line',
      data: data.map(d => d[field]),
    })),
  };
  return <ReactECharts option={option} style={{ height: 400 }} />;
};
