import { useEffect, useState } from 'react'
import { Card, Table, Button, Space, message, Tag, Popconfirm } from 'antd'
import { useWizardStore, TableRelation } from '../../../store/wizardStore'
import {
  getTables,
  getAllTableRelations,
  createRelation,
  deleteRelation,
  TableDTO,
  TableRelationDTO
} from '../../../api/config'
import RelationConfigModal from './RelationConfigModal'

interface TableInfo extends TableDTO {
  key: string
}

function Step2TableSelect() {
  const {
    datasourceId,
    selectedTables,
    tableRelations,
    toggleTable,
    addTableRelation,
    removeTableRelation
  } = useWizardStore()

  const [tables, setTables] = useState<TableInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [relationModalVisible, setRelationModalVisible] = useState(false)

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
      const [tablesRes, relationsRes] = await Promise.all([
        getTables(datasourceId),
        getAllTableRelations(datasourceId)
      ])

      if (tablesRes.code === 0 && tablesRes.data) {
        setTables(tablesRes.data.map(t => ({ ...t, key: t.tableName })))
      } else {
        message.error(tablesRes.message || '加载表列表失败')
      }

      if (relationsRes.code === 0 && relationsRes.data) {
        // Convert DTOs to store format
        const relations: TableRelation[] = relationsRes.data.map(r => ({
          id: r.id,
          datasourceId: r.datasourceId,
          tableName: r.tableName,
          relationType: r.relationType,
          foreignTable: r.foreignTable,
          foreignKey: r.foreignKey,
          primaryKey: r.primaryKey,
          relationName: r.relationName
        }))
        useWizardStore.getState().setTableRelations(relations)
      }
    } catch (error) {
      message.error('加载表列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleRelationCreate = async (relation: TableRelationDTO) => {
    try {
      const res = await createRelation(relation)
      if (res.code === 0) {
        message.success('创建关联成功')
        addTableRelation({
          ...relation,
          id: res.data
        })
        setRelationModalVisible(false)
      } else {
        message.error(res.message || '创建关联失败')
      }
    } catch (error) {
      message.error('创建关联失败')
    }
  }

  const handleRelationDelete = async (index: number, relation: TableRelation) => {
    if (relation.id) {
      try {
        const res = await deleteRelation(relation.id)
        if (res.code === 0) {
          removeTableRelation(index)
          message.success('删除关联成功')
        } else {
          message.error(res.message || '删除关联失败')
        }
      } catch (error) {
        message.error('删除关联失败')
      }
    } else {
      removeTableRelation(index)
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

  const relationTypeMap: Record<string, { color: string; text: string }> = {
    many2one: { color: 'blue', text: '多对一' },
    one2many: { color: 'green', text: '一对多' },
    many2many: { color: 'purple', text: '多对多' }
  }

  return (
    <div>
      <Card
        title="选择要管理的表（支持多选）"
        extra={
          <Space>
            <span>已选 {selectedTables.length} 张表</span>
            <Button
              type="primary"
              onClick={() => setRelationModalVisible(true)}
              disabled={selectedTables.length === 0}
            >
              配置关联
            </Button>
          </Space>
        }
      >
        <Table
          dataSource={tables}
          columns={columns}
          rowKey="tableName"
          size="small"
          loading={loading}
          pagination={{ pageSize: 20, size: 'small' }}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys: selectedTables,
            onChange: (keys) => {
              useWizardStore.getState().setSelectedTables(keys as string[])
            }
          }}
          onRow={(record) => ({
            onClick: () => toggleTable(record.tableName),
            style: { cursor: 'pointer' },
            className: selectedTables.includes(record.tableName) ? 'ant-table-row-selected' : ''
          })}
        />
      </Card>

      {/* 已配置的关联关系 */}
      {tableRelations.length > 0 && (
        <Card title="已配置的表关联" style={{ marginTop: 16 }}>
          {tableRelations.map((relation, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                padding: '8px 12px',
                background: '#f5f5f5',
                borderRadius: 4
              }}
            >
              <Tag color={relationTypeMap[relation.relationType]?.color || 'default'}>
                {relationTypeMap[relation.relationType]?.text || relation.relationType}
              </Tag>
              <span>{relation.tableName}</span>
              <span style={{ color: '#999' }}>→</span>
              <span>{relation.foreignTable}</span>
              {relation.relationName && (
                <Tag>{relation.relationName}</Tag>
              )}
              {relation.foreignKey && (
                <Tag color="cyan">FK: {relation.foreignKey}</Tag>
              )}
              <div style={{ flex: 1 }} />
              <Popconfirm
                title="确认删除此关联？"
                onConfirm={() => handleRelationDelete(index, relation)}
                okText="确认"
                cancelText="取消"
              >
                <Button type="link" danger size="small">
                  删除
                </Button>
              </Popconfirm>
            </div>
          ))}
        </Card>
      )}

      <RelationConfigModal
        visible={relationModalVisible}
        datasourceId={datasourceId!}
        tables={selectedTables}
        onOk={handleRelationCreate}
        onCancel={() => setRelationModalVisible(false)}
      />
    </div>
  )
}

export default Step2TableSelect
