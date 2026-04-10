import React, { useState, useEffect } from 'react'
import { Card, Spin, Empty, Typography, Space, Segmented } from 'antd'
import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'
import { MetricTimeSeries } from '../../api/observability'

const { Text } = Typography

interface MetricChartProps {
  title: string
  metricKey: string
  data?: MetricTimeSeries
  loading?: boolean
  height?: number
  chartType?: 'line' | 'bar' | 'area'
  unit?: string
  color?: string
  showLegend?: boolean
}

const CHART_COLORS = [
  '#1890ff',
  '#52c41a',
  '#faad14',
  '#f5222d',
  '#722ed1',
  '#13c2c2',
  '#eb2f96',
  '#fa8c16'
]

export default function MetricChart({
  title,
  metricKey,
  data,
  loading = false,
  height = 300,
  chartType = 'line',
  unit = '',
  color,
  showLegend = false
}: MetricChartProps) {
  const [timeRange, setTimeRange] = useState<string>('1h')

  const getOption = (): EChartsOption => {
    if (!data?.dataPoints?.length) {
      return {}
    }

    const times = data.dataPoints.map(p => {
      const date = new Date(p.timestamp)
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    })
    const values = data.dataPoints.map(p => p.value)

    const seriesData = chartType === 'area'
      ? values.map(v => [times[values.indexOf(v)], v])
      : values

    const seriesStyle: any = {
      type: 'line',
      data: seriesData,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        width: 2,
        color: color || CHART_COLORS[0]
      },
      itemStyle: {
        color: color || CHART_COLORS[0]
      },
      areaStyle: chartType === 'area' ? {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: (color || CHART_COLORS[0]) + '80' },
            { offset: 1, color: (color || CHART_COLORS[0]) + '10' }
          ]
        }
      } : undefined
    }

    return {
      title: {
        text: title,
        textStyle: {
          fontSize: 14,
          fontWeight: 500
        },
        left: 0
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const param = Array.isArray(params) ? params[0] : params
          return `${param.name}<br/>${param.seriesName}: ${param.value?.[1] ?? param.value} ${unit || ''}`
        }
      },
      grid: {
        left: 50,
        right: 20,
        top: 50,
        bottom: 30
      },
      xAxis: {
        type: 'category',
        data: times,
        boundaryGap: chartType !== 'line',
        axisLine: {
          lineStyle: { color: '#e8e8e8' }
        },
        axisLabel: {
          color: '#666',
          fontSize: 11
        }
      },
      yAxis: {
        type: 'value',
        name: unit,
        nameTextStyle: {
          color: '#666',
          fontSize: 11
        },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: { color: '#f0f0f0' }
        },
        axisLabel: {
          color: '#666',
          fontSize: 11
        }
      },
      series: [seriesStyle]
    } as EChartsOption
  }

  if (loading) {
    return (
      <Card styles={{ body: { padding: 24, height } }}>
        <div style={{ textAlign: 'center', paddingTop: height / 2 - 20 }}>
          <Spin />
        </div>
      </Card>
    )
  }

  if (!data?.dataPoints?.length) {
    return (
      <Card styles={{ body: { padding: 24, height } }}>
        <div style={{ textAlign: 'center', paddingTop: height / 2 - 40 }}>
          <Empty description="暂无数据" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      </Card>
    )
  }

  return (
    <Card styles={{ body: { padding: 16 } }}>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text strong>{title}</Text>
          <Segmented
            size="small"
            value={timeRange}
            onChange={(v) => setTimeRange(v as string)}
            options={[
              { label: '1h', value: '1h' },
              { label: '6h', value: '6h' },
              { label: '24h', value: '24h' },
              { label: '7d', value: '7d' }
            ]}
          />
        </div>
        <ReactECharts
          option={getOption()}
          style={{ height }}
          opts={{ renderer: 'canvas' }}
        />
      </Space>
    </Card>
  )
}
