import React, { useState, useEffect } from 'react'
import { definePageMeta } from '@/hooks'

definePageMeta({
  path: '/aiDynamic/analysis',
  title: '统计分析',
  parent: '/system',
  i18n: { zh: { title: '统计分析' }, en: { title: 'Analysis' } },
})
import { Card, Spin, message, Select } from 'antd'
import { useElementSize } from '@/hooks/useElementSize'

import StatChart from '@/components/template/charts/StatChart'
import { getTableConfig, analyzeData } from '@/api/aiChat'

const AnalysisPage: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [chartData, setChartData] = useState<Record<string, any>[]>([])
  const [tableColumns, setTableColumns] = useState<any[]>([])
  const [selectedTable, setSelectedTable] = useState('sys_user')
  const [metrics, setMetrics] = useState<string[]>(['COUNT(*)'])
  const [groupBy, setGroupBy] = useState<string[]>([])
  const { ref: wrapperRef } = useElementSize<HTMLDivElement>()

  useEffect(() => {
    loadTableConfig()
  }, [selectedTable])

  const loadTableConfig = async () => {
    try {
      const config: any = await getTableConfig(selectedTable)
      if (config?.tableColumns) setTableColumns(config.tableColumns)
    } catch (e) {
      // ignore
    }
  }

  const handleSearch = async () => {
    setLoading(true)
    try {
      const result: any = await analyzeData({
        data: JSON.stringify({
          tableName: selectedTable,
          metrics,
          groupBy,
          conditions: []
        }),
        question: '统计分析'
      })
      if (result?.data) {
        setChartData(Array.isArray(result.data) ? result.data : [])
      } else if (Array.isArray(result)) {
        setChartData(result)
      } else {
        setChartData([])
      }
    } catch (e: any) {
      message.error('查询失败: ' + (e.message || ''))
    } finally {
      setLoading(false)
    }
  }

  const metricOptions = [
    { label: 'COUNT(*)', value: 'COUNT(*)' },
    { label: 'SUM(field)', value: 'SUM(field)' },
    { label: 'AVG(field)', value: 'AVG(field)' },
    { label: 'MAX(field)', value: 'MAX(field)' },
    { label: 'MIN(field)', value: 'MIN(field)' }
  ]

  return (
    <div ref={wrapperRef} style={{ padding: 16 }}>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
          <span>表名:</span>
          <Select
            value={selectedTable}
            onChange={(val) => setSelectedTable(val)}
            style={{ width: 200 }}
            options={[
              { label: 'sys_user', value: 'sys_user' },
              { label: 'sys_order', value: 'sys_order' }
            ]}
          />
          <span style={{ marginLeft: 16 }}>指标:</span>
          <Select
            mode="multiple"
            value={metrics}
            onChange={(val) => setMetrics(val)}
            style={{ width: 300 }}
            options={metricOptions}
          />
          <span style={{ marginLeft: 16 }}>分组:</span>
          <Select
            mode="multiple"
            value={groupBy}
            onChange={(val) => setGroupBy(val)}
            style={{ width: 300 }}
            options={tableColumns.filter((c: any) => !c.hideInForm).map((c: any) => ({ label: c.title || c.dataIndex || c.key, value: c.dataIndex || c.key }))}
          />
        </div>
        <button onClick={handleSearch} style={{ padding: '4px 16px', background: '#1890ff', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
          分析
        </button>
      </Card>
      <Card title="统计结果">
        <Spin spinning={loading}>
          <StatChart
            data={chartData}
            chartType="bar"
            title="统计结果"
            xKey={groupBy[0] || 'name'}
            yKeys={metrics}
            height={400}
          />
        </Spin>
      </Card>
    </div>
  )
}

export default AnalysisPage
