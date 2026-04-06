import React from 'react';
import ReactECharts from 'echarts-for-react';

interface PieChartProps {
  data: any[];
  nameField: string;
  valueField: string;
  title?: string;
}

export const PieChart: React.FC<PieChartProps> = ({ data, nameField, valueField, title }) => {
  const option = {
    title: { text: title || '', left: 'center' },
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie',
      radius: '60%',
      data: data.map(d => ({ name: d[nameField], value: d[valueField] })),
    }],
  };
  return <ReactECharts option={option} style={{ height: 400 }} />;
};
