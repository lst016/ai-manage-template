import React, { useEffect, useState } from 'react'
import { Card, Table, Checkbox, Select, Form, Tag, Space, Button } from 'antd'
import { useWizardStore, ColumnConfig } from '../../../store/wizardStore'

const { Option } = Select

interface ColumnInfo {
  field: string
  label: string
  type: string
  nullable: boolean
  keyType: 'PRI' | 'MUL' | ''
}

function Step3ColumnConfig() {
  const { datasourceId, selectedTable, searchColumns, tableColumns, formColumns, setSearchColumns, setTableColumns, setFormColumns } = useWizardStore()
  const [columns, setColumns] = useState<ColumnInfo[]>([])

  useEffect(() => {
    if (datasourceId && selectedTable) {
      // TODO: 从 API 获取列信息
      // 模拟数据
      setColumns([
        { field: 'id', label: 'ID', type: 'int', nullable: false, keyType: 'PRI' },
        { field: 'name', label: '名称', type: 'varchar', nullable: false, keyType: '' },
        { field: 'email', label: '邮箱', type: 'varchar', nullable: true, keyType: '' },
        { field: 'created_at', label: '创建时间', type: 'datetime', nullable: false, keyType: '' }
      ])
    }
  }, [datasourceId, selectedTable])

  const columnsTable = [
    { title: '字段', dataIndex: 'field', key: 'field' },
    { title: '标签', dataIndex: 'label', key: 'label' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '可空', dataIndex: 'nullable', key: 'nullable', render: (v: boolean) => v ? '是' : '否' },
    { title: '主键', dataIndex: 'keyType', key: 'keyType', render: (v: string) => v === 'PRI' ? <Tag color="red">PRI</Tag> : '' },
    {
      title: '用途',
      key: 'usage',
      render: (_: any, record: ColumnInfo) => (
        <Space>
          <Checkbox
            checked={searchColumns.some(c => c.dataIndex === record.field)}
            onChange={(e) => {
              if (e.target.checked) {
                setSearchColumns([...searchColumns, { dataIndex: record.field, title: record.label, dataType: 'input' }])
              } else {
                setSearchColumns(searchColumns.filter(c => c.dataIndex !== record.field))
              }
            }}
          >
            搜索
          </Checkbox>
          <Checkbox
            checked={tableColumns.some(c => c.dataIndex === record.field)}
            onChange={(e) => {
              if (e.target.checked) {
                setTableColumns([...tableColumns, { dataIndex: record.field, title: record.label, dataType: 'input' }])
              } else {
                setTableColumns(tableColumns.filter(c => c.dataIndex !== record.field))
              }
            }}
          >
            列表
          </Checkbox>
          <Checkbox
            checked={formColumns.some(c => c.dataIndex === record.field)}
            onChange={(e) => {
              if (e.target.checked) {
                setFormColumns([...formColumns, { dataIndex: record.field, title: record.label, dataType: 'input' }])
              } else {
                setFormColumns(formColumns.filter(c => c.dataIndex !== record.field))
              }
            }}
          >
            表单
          </Checkbox>
        </Space>
      )
    }
  ]

  return (
    <Card title="配置列用途">
      <Table
        dataSource={columns}
        columns={columnsTable}
        rowKey="field"
        size="small"
        pagination={false}
      />
    </Card>
  )
}

export default Step3ColumnConfig
