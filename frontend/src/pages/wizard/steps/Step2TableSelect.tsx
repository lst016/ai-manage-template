import React, { useEffect, useState } from 'react'
import { Select, Card, Form, Table, Tag } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'

interface TableInfo {
  name: string
  comment: string
  rowCount: number
}

function Step2TableSelect() {
  const { datasourceId, selectedTable, setSelectedTable } = useWizardStore()
  const [tables, setTables] = useState<TableInfo[]>([])

  useEffect(() => {
    if (datasourceId) {
      // TODO: 从 API 获取表列表
      // 模拟数据
      setTables([
        { name: 'users', comment: '用户表', rowCount: 1000 },
        { name: 'orders', comment: '订单表', rowCount: 5000 },
        { name: 'products', comment: '产品表', rowCount: 500 }
      ])
    }
  }, [datasourceId])

  const columns = [
    { title: '表名', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'comment', key: 'comment' },
    { title: '行数', dataIndex: 'rowCount', key: 'rowCount' }
  ]

  return (
    <Card title="选择要管理的表">
      <Form layout="vertical">
        <Form.Item label="数据表" required>
          <Table
            dataSource={tables}
            columns={columns}
            rowKey="name"
            size="small"
            pagination={false}
            rowSelection={{
              type: 'radio',
              selectedRowKeys: selectedTable ? [selectedTable] : [],
              onChange: (keys) => setSelectedTable(keys[0] as string)}
            }}
          />
        </Form.Item>
      </Form>
    </Card>
  )
}

export default Step2TableSelect
