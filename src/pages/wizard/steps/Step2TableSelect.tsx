import React, { useEffect, useState } from 'react'
import { Card, Table, message } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'
import { getTables, TableDTO } from '../../../api/config'

interface TableInfo extends TableDTO {
  key: string
}

function Step2TableSelect() {
  const { datasourceId, selectedTable, setSelectedTable } = useWizardStore()
  const [tables, setTables] = useState<TableInfo[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (datasourceId) {
      loadTables()
    } else {
      setTables([])
    }
  }, [datasourceId])

  const loadTables = async () => {
    if (!datasourceId) return
    
    setLoading(true)
    try {
      const res = await getTables(datasourceId)
      if (res.code === 0 && res.data) {
        setTables(res.data.map(t => ({ ...t, key: t.tableName })))
      } else {
        message.error(res.message || '加载表列表失败')
      }
    } catch (error) {
      message.error('加载表列表失败')
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { 
      title: '表名', 
      dataIndex: 'tableName', 
      key: 'tableName',
      width: 200
    },
    { 
      title: '表注释', 
      dataIndex: 'tableComment', 
      key: 'tableComment' 
    },
    { 
      title: '引擎', 
      dataIndex: 'engine', 
      key: 'engine',
      width: 100
    },
    { 
      title: '数据大小', 
      dataIndex: 'dataLength', 
      key: 'dataLength',
      width: 120,
      render: (val: number) => val ? `${(val / 1024 / 1024).toFixed(2)} MB` : '-'
    }
  ]

  return (
    <Card title="选择要管理的表" extra={<span>共 {tables.length} 张表</span>}>
      <Table
        dataSource={tables}
        columns={columns}
        rowKey="tableName"
        size="small"
        loading={loading}
        pagination={{ pageSize: 20, size: 'small' }}
        rowSelection={{
          type: 'radio',
          selectedRowKeys: selectedTable ? [selectedTable] : [],
          onChange: (keys) => {
            setSelectedTable(keys[0] as string)
          }
        }}
        onRow={(record) => ({
          onClick: () => setSelectedTable(record.tableName),
          style: { cursor: 'pointer' },
          className: selectedTable === record.tableName ? 'ant-table-row-selected' : ''
        })}
      />
    </Card>
  )
}

export default Step2TableSelect
