import {Empty} from 'antd'
import ReactECharts from 'echarts-for-react'
import type {EChartsOption} from 'echarts'

export interface MetricChartItem {
  label: string
  value: number
}

interface MetricChartProps {
  title: string
  items: MetricChartItem[]
  type?: 'bar' | 'pie'
  height?: number
}

export default function MetricChart({title, items, type = 'bar', height = 280}: MetricChartProps) {
  if (!items.length) {
    return <Empty description={`${title} 暂无数据`} image={Empty.PRESENTED_IMAGE_SIMPLE} />
  }

  const option: EChartsOption = type === 'pie'
    ? {
        tooltip: {trigger: 'item'},
        legend: {bottom: 0},
        series: [
          {
            name: title,
            type: 'pie',
            radius: ['45%', '70%'],
            itemStyle: {borderRadius: 8, borderColor: '#fff', borderWidth: 2},
            label: {formatter: '{b}: {c}'},
            data: items.map((item) => ({name: item.label, value: item.value})),
          },
        ],
      }
    : {
        tooltip: {trigger: 'axis'},
        grid: {left: 24, right: 16, top: 24, bottom: 40, containLabel: true},
        xAxis: {
          type: 'category',
          data: items.map((item) => item.label),
          axisTick: {alignWithLabel: true},
        },
        yAxis: {type: 'value'},
        series: [
          {
            name: title,
            type: 'bar',
            barMaxWidth: 42,
            data: items.map((item) => item.value),
            itemStyle: {borderRadius: [8, 8, 0, 0]},
          },
        ],
      }

  return <ReactECharts option={option} style={{height}} notMerge lazyUpdate />
}
