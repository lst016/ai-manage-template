import React from 'react'
import ReactECharts from 'echarts-for-react'

export interface StatChartProps {
  data: Record<string, any>[]
  chartType?: 'bar' | 'line' | 'pie'
  title?: string
  xKey?: string
  yKeys?: string[]
  height?: number
}

const StatChart: React.FC<StatChartProps> = ({
  data = [],
  chartType = 'bar',
  title,
  xKey = 'name',
  yKeys = [],
  height = 400
}) => {
  if (!data.length || !yKeys.length) return null

  const getOption = () => {
    if (chartType === 'pie') {
      return {
        title: title ? { text: title, left: 'center' } : undefined,
        tooltip: { trigger: 'item' },
        legend: { bottom: 10 },
        series: [{
          type: 'pie',
          radius: '60%',
          data: data.map(item => ({ name: item[xKey], value: item[yKeys[0]] })),
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } }
        }]
      }
    }

    const series = yKeys.map(key => ({
      name: key,
      type: chartType as 'bar' | 'line',
      data: data.map(item => item[key]),
      itemStyle: { color: '#1890ff' },
      ...(chartType === 'line' ? { areaStyle: {} } : {})
    }))

    return {
      title: title ? { text: title, left: 'center' } : undefined,
      tooltip: { trigger: 'axis' },
      legend: { data: yKeys, bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: data.map(item => item[xKey]), axisLabel: { rotate: 30 } },
      yAxis: { type: 'value' },
      series
    }
  }

  return (
    <ReactECharts
      option={getOption()}
      style={{ height, width: '100%' }}
      opts={{ renderer: 'svg' }}
    />
  )
}

export default StatChart
