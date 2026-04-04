import { useState, useEffect } from 'react'
import { Card, Select, Table, Button, Space, Tag, message } from 'antd'
import { getAllTables, getTableRelations, queryWithJoin } from '@/api/aiChat'

const { Option } = Select

// 表关系
interface TableRelation {
  targetTable: string
  foreignKey: string
  targetKey: string
  relationType: string
  description: string
}

// JOIN 配置
interface JoinConfig {
  type: 'LEFT' | 'RIGHT' | 'INNER'
  table: string
  on: string
  leftField: string
  rightField: string
}

export default function MultiTablePage() {
  const [tables, setTables] = useState<string[]>([])
  const [mainTable, setMainTable] = useState('')
  const [relations, setRelations] = useState<TableRelation[]>([])
  const [selectedRelations, setSelectedRelations] = useState<TableRelation[]>([])
  const [joinConfigs, setJoinConfigs] = useState<JoinConfig[]>([])
  const [dataSource, setDataSource] = useState<any[]>([])
  const [columns, setColumns] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // 加载表列表
  useEffect(() => {
    getAllTables().then((res: any) => setTables(res.data || [])).catch(() => setTables([]))
  }, [])

  // 加载关联表
  useEffect(() => {
    if (mainTable) {
      getTableRelations(mainTable).then((res: any) => {
        setRelations(res.data?.relations || [])
      }).catch(() => setRelations([]))
    } else {
      setRelations([])
    }
  }, [mainTable])

  // 添加关联表到 JOIN
  const addRelation = (rel: TableRelation) => {
    if (selectedRelations.find(r => r.targetTable === rel.targetTable)) {
      message.warning('已添加该表')
      return
    }
    setSelectedRelations([...selectedRelations, rel])
    setJoinConfigs([...joinConfigs, {
      type: 'LEFT',
      table: rel.targetTable,
      on: '',
      leftField: rel.foreignKey,
      rightField: rel.targetKey
    }])
  }

  // 移除关联表
  const removeRelation = (table: string) => {
    setSelectedRelations(selectedRelations.filter(r => r.targetTable !== table))
    setJoinConfigs(joinConfigs.filter(c => c.table !== table))
  }

  // 更新 JOIN 配置
  const updateJoinConfig = (table: string, updates: Partial<JoinConfig>) => {
    setJoinConfigs(joinConfigs.map(c =>
      c.table === table ? { ...c, ...updates } : c
    ))
  }

  // 执行查询
  const handleQuery = async () => {
    if (!mainTable) {
      message.warning('请选择主表')
      return
    }
    setLoading(true)
    try {
      const res: any = await queryWithJoin({
        mainTable,
        joins: joinConfigs.map(c => ({
          type: c.type,
          table: c.table,
          on: `${mainTable}.${c.leftField} = ${c.table}.${c.rightField}`
        })),
        conditions: [],
        orders: []
      })
      const data = res.data?.data || []
      setDataSource(data)
      // 自动生成列
      if (data.length > 0) {
        const cols = Object.keys(data[0]).map(key => ({
          title: key,
          dataIndex: key,
          key,
          width: 150,
          ellipsis: true
        }))
        setColumns(cols)
      } else {
        setColumns([])
      }
    } catch (err) {
      message.error('查询失败')
      setDataSource([])
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setMainTable('')
    setSelectedRelations([])
    setJoinConfigs([])
    setDataSource([])
    setColumns([])
  }

  return (
    <Card title="多表联查">
      <Space direction="vertical" style={{ width: '100%' }}>
        {/* 主表选择 */}
        <Space>
          <span>主表：</span>
          <Select
            value={mainTable}
            onChange={(val) => { setMainTable(val); setSelectedRelations([]); setJoinConfigs([]); setDataSource([]); setColumns([]) }}
            style={{ width: 200 }}
            placeholder="请选择主表"
          >
            {tables.map(t => <Option key={t} value={t}>{t}</Option>)}
          </Select>
        </Space>

        {/* 关联表标签 */}
        {selectedRelations.length > 0 && (
          <div>
            <span>已选关联表：</span>
            <Space wrap>
              {selectedRelations.map(r => (
                <Tag key={r.targetTable} closable onClose={() => removeRelation(r.targetTable)}>
                  {r.targetTable} ({r.foreignKey})
                </Tag>
              ))}
            </Space>
          </div>
        )}

        {/* 可选关联表 */}
        {relations.length > 0 && (
          <div>
            <span>可选关联表：</span>
            <Space wrap>
              {relations.map(r => (
                <Tag
                  key={r.targetTable}
                  color="blue"
                  style={{ cursor: 'pointer' }}
                  onClick={() => addRelation(r)}
                >
                  + {r.targetTable}
                </Tag>
              ))}
            </Space>
          </div>
        )}

        {/* JOIN 配置 */}
        {joinConfigs.map(config => (
          <div key={config.table}>
            <Select
              value={config.type}
              onChange={v => updateJoinConfig(config.table, { type: v })}
              style={{ width: 80 }}
            >
              <Option value="LEFT">LEFT</Option>
              <Option value="RIGHT">RIGHT</Option>
              <Option value="INNER">INNER</Option>
            </Select>
            {' JOIN '}
            <strong>{config.table}</strong>
            {' ON '}
            <Select
              value={config.leftField}
              onChange={v => updateJoinConfig(config.table, { leftField: v })}
              style={{ width: 120 }}
            >
              {relations.find(r => r.targetTable === config.table)?.foreignKey &&
                <Option value={relations.find(r => r.targetTable === config.table)!.foreignKey}>
                  {mainTable}.{relations.find(r => r.targetTable === config.table)!.foreignKey}
                </Option>
              }
            </Select>
            {' = '}
            <Select
              value={config.rightField}
              onChange={v => updateJoinConfig(config.table, { rightField: v })}
              style={{ width: 120 }}
            >
              <Option value={config.rightField}>{config.table}.{config.rightField}</Option>
            </Select>
          </div>
        ))}

        {/* 操作按钮 */}
        <Space>
          <Button type="primary" onClick={handleQuery} loading={loading}>查询</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>

        {/* 结果表格 */}
        {dataSource.length > 0 && (
          <Table
            dataSource={dataSource}
            columns={columns}
            rowKey={(_record, i) => (i ?? 0).toString()}
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 25 }}
          />
        )}
      </Space>
    </Card>
  )
}
