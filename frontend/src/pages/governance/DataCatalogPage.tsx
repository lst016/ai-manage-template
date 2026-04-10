import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  List,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tabs,
  Typography,
  Tooltip,
} from 'antd'
import {
  DatabaseOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
  SafetyCertificateOutlined,
  TagOutlined,
  NodeIndexOutlined,
  BarChartOutlined,
} from '@ant-design/icons'
import {
  DataCatalogTable,
  DataCatalogField,
  BusinessTerm,
  DataLineageV2,
  getAllTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
  getFields,
  addField,
  updateField,
  getAllTerms,
  searchTerms,
  createTerm,
  getLineage,
} from '../../api/dataCatalog'

const { Title, Text } = Typography
const { TextArea } = Input
const { Option } = Select

// ==================== Table List ====================
function TableList({
  onSelect,
}: {
  onSelect: (table: DataCatalogTable) => void
}) {
  const [tables, setTables] = useState<DataCatalogTable[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [form] = Form.useForm()

  const loadTables = async () => {
    setLoading(true)
    try {
      const res = await getAllTables()
      setTables(res.data || [])
    } catch {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTables()
  }, [])

  const filtered = tables.filter(
    (t) =>
      !searchKeyword ||
      t.tableName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      t.tableAlias?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      t.catalogKey.toLowerCase().includes(searchKeyword.toLowerCase())
  )

  const handleCreate = async (values: Record<string, string>) => {
    try {
      const res = await createTable({
        ...values,
        catalogKey: values.databaseName + '.' + values.tableName,
      })
      if (res.data?.id) {
        message.success('创建成功')
        setCreateModalOpen(false)
        form.resetFields()
        loadTables()
      }
    } catch {
      message.error('创建失败')
    }
  }

  return (
    <div>
      <Row justify="space-between" style={{ marginBottom: 16 }}>
        <Space>
          <Input
            placeholder="搜索表名/别名/Key"
            prefix={<SearchOutlined />}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ width: 250 }}
          />
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
          注册表
        </Button>
      </Row>

      <Table
        loading={loading}
        dataSource={filtered}
        rowKey="id"
        onRow={(record) => ({
          onClick: () => onSelect(record),
          style: { cursor: 'pointer' },
        })}
        pagination={{ pageSize: 10 }}
        columns={[
          {
            title: '表名',
            dataIndex: 'tableName',
            render: (name: string, record: DataCatalogTable) => (
              <Space>
                <DatabaseOutlined style={{ color: '#1890ff' }} />
                <Text strong>{name}</Text>
                {record.tableAlias && <Text type="secondary">({record.tableAlias})</Text>}
              </Space>
            ),
          },
          {
            title: '目录Key',
            dataIndex: 'catalogKey',
            render: (key: string) => <Text code>{key}</Text>,
          },
          {
            title: '数据库',
            dataIndex: 'databaseName',
          },
          {
            title: '类型',
            dataIndex: 'tableType',
            render: (t: string) => <Tag>{t || 'TABLE'}</Tag>,
          },
          {
            title: '分类',
            dataIndex: 'classification',
            render: (c: string) => {
              const colors: Record<string, string> = {
                PUBLIC: 'green',
                INTERNAL: 'blue',
                CONFIDENTIAL: 'orange',
                RESTRICTED: 'red',
              }
              return <Tag color={colors[c] || 'default'}>{c || 'INTERNAL'}</Tag>
            },
          },
          {
            title: '质量',
            dataIndex: 'qualityScore',
            render: (s?: number) => {
              if (!s) return <Text type="secondary">-</Text>
              const color = s >= 90 ? 'green' : s >= 70 ? 'orange' : 'red'
              return <Badge status={color as 'success' | 'warning' | 'error'} text={`${s}%`} />
            },
          },
          {
            title: '负责人',
            dataIndex: 'ownerName',
          },
        ]}
      />

      <Modal title="注册数据表" open={createModalOpen} onCancel={() => setCreateModalOpen(false)} footer={null}>
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="databaseName" label="数据库名称" rules={[{ required: true }]}>
            <Input placeholder="如: prod_analytics" />
          </Form.Item>
          <Form.Item name="tableName" label="表名称" rules={[{ required: true }]}>
            <Input placeholder="如: user_events" />
          </Form.Item>
          <Form.Item name="tableAlias" label="表别名">
            <Input placeholder="如: 用户事件表" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={2} placeholder="表描述..." />
          </Form.Item>
          <Form.Item name="classification" label="数据分类" initialValue="INTERNAL">
            <Select>
              <Option value="PUBLIC">PUBLIC - 公开</Option>
              <Option value="INTERNAL">INTERNAL - 内部</Option>
              <Option value="CONFIDENTIAL">CONFIDENTIAL - 机密</Option>
              <Option value="RESTRICTED">RESTRICTED - 高度敏感</Option>
            </Select>
          </Form.Item>
          <Form.Item name="ownerName" label="负责人">
            <Input placeholder="负责人姓名" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            注册
          </Button>
        </Form>
      </Modal>
    </div>
  )
}

// ==================== Table Detail ====================
function TableDetail({
  table,
  onBack,
}: {
  table: DataCatalogTable
  onBack: () => void
}) {
  const [fields, setFields] = useState<DataCatalogField[]>([])
  const [lineage, setLineage] = useState<{ upstream: DataLineageV2[]; downstream: DataLineageV2[] }>({
    upstream: [],
    downstream: [],
  })
  const [activeTab, setActiveTab] = useState('fields')
  const [addFieldModalOpen, setAddFieldModalOpen] = useState(false)
  const [addFieldForm] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const loadFields = async () => {
    if (!table.id) return
    setLoading(true)
    try {
      const [fieldsRes, lineageRes] = await Promise.all([
        getFields(table.id),
        getLineage(table.id),
      ])
      setFields(fieldsRes.data || [])
      setLineage(lineageRes.data || { upstream: [], downstream: [] })
    } catch {
      message.error('加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFields()
  }, [table.id])

  const handleAddField = async (values: Record<string, string>) => {
    if (!table.id) return
    try {
      await addField(table.id, values)
      message.success('字段添加成功')
      setAddFieldModalOpen(false)
      addFieldForm.resetFields()
      loadFields()
    } catch {
      message.error('添加失败')
    }
  }

  const getSensitivityColor = (level?: string) => {
    const colors: Record<string, string> = {
      NORMAL: 'default',
      SENSITIVE: 'orange',
      HIGHLY_SENSITIVE: 'red',
    }
    return colors[level || 'NORMAL'] || 'default'
  }

  return (
    <div>
      <Button onClick={onBack} style={{ marginBottom: 16 }}>
        返回列表
      </Button>

      <Descriptions title={table.tableName} bordered size="small">
        <Descriptions.Item label="目录Key">
          <Text code>{table.catalogKey}</Text>
        </Descriptions.Item>
        <Descriptions.Item label="数据库">{table.databaseName}</Descriptions.Item>
        <Descriptions.Item label="Schema">{table.schemaName || '-'}</Descriptions.Item>
        <Descriptions.Item label="类型">{table.tableType || 'TABLE'}</Descriptions.Item>
        <Descriptions.Item label="分类">
          <Tag color={table.classification === 'CONFIDENTIAL' ? 'orange' : table.classification === 'RESTRICTED' ? 'red' : 'blue'}>
            {table.classification || 'INTERNAL'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="描述">{table.description || '-'}</Descriptions.Item>
        <Descriptions.Item label="负责人">{table.ownerName || '-'}</Descriptions.Item>
        <Descriptions.Item label="质量评分">
          {table.qualityScore ? `${table.qualityScore}%` : '-'}
        </Descriptions.Item>
        <Descriptions.Item label="敏感字段">
          <Tag icon={<SafetyCertificateOutlined />} color={fields.some((f) => f.isSensitive) ? 'orange' : 'default'}>
            {fields.filter((f) => f.isSensitive).length} 个
          </Tag>
        </Descriptions.Item>
      </Descriptions>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        style={{ marginTop: 16 }}
        items={[
          {
            key: 'fields',
            label: (
              <Badge count={fields.length} offset={[10, 0]}>
                字段
              </Badge>
            ),
            children: (
              <div>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setAddFieldModalOpen(true)}
                  style={{ marginBottom: 12 }}
                >
                  添加字段
                </Button>
                <Table
                  loading={loading}
                  dataSource={fields}
                  rowKey="id"
                  size="small"
                  pagination={false}
                  columns={[
                    {
                      title: '字段名',
                      dataIndex: 'fieldName',
                      render: (name: string, record: DataCatalogField) => (
                        <Space>
                          <Text strong>{name}</Text>
                          {record.isPrimaryKey && <Tag color="gold">PK</Tag>}
                          {record.isForeignKey && <Tag color="blue">FK</Tag>}
                          {record.isPartitionKey && <Tag color="purple">分区</Tag>}
                        </Space>
                      ),
                    },
                    {
                      title: '别名',
                      dataIndex: 'fieldAlias',
                    },
                    {
                      title: '数据类型',
                      dataIndex: 'dataType',
                      render: (t: string) => <Tag>{t}</Tag>,
                    },
                    {
                      title: '可空',
                      dataIndex: 'isNullable',
                      render: (v?: boolean) => (v ? '是' : '否'),
                    },
                    {
                      title: '敏感',
                      dataIndex: 'isSensitive',
                      render: (v?: boolean, record: DataCatalogField) =>
                        v ? (
                          <Tag color={getSensitivityColor(record.sensitivityLevel)} icon={<SafetyCertificateOutlined />}>
                            {record.sensitivityLevel || 'SENSITIVE'}
                          </Tag>
                        ) : (
                          '-'
                        ),
                    },
                    {
                      title: '业务术语',
                      dataIndex: 'businessTerms',
                      render: (terms?: string) => {
                        if (!terms) return '-'
                        try {
                          const arr = JSON.parse(terms)
                          return arr.map((t: string) => <Tag key={t}>{t}</Tag>)
                        } catch {
                          return terms
                        }
                      },
                    },
                    {
                      title: '空值率',
                      dataIndex: 'nullPercentage',
                      render: (v?: number) => (v != null ? `${v}%` : '-'),
                    },
                  ]}
                />
              </div>
            ),
          },
          {
            key: 'lineage',
            label: (
              <Badge count={lineage.upstream.length + lineage.downstream.length} offset={[10, 0]}>
                血缘
              </Badge>
            ),
            children: (
              <Row gutter={16}>
                <Col span={12}>
                  <Card
                    title={
                      <Space>
                        <NodeIndexOutlined style={{ color: '#1890ff' }} />
                        上游表 ({lineage.upstream.length})
                      </Space>
                    }
                    size="small"
                  >
                    {lineage.upstream.length === 0 ? (
                      <Empty description="无上游依赖" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ) : (
                      <List
                        size="small"
                        dataSource={lineage.upstream}
                        renderItem={(item) => (
                          <List.Item>
                            <DatabaseOutlined style={{ marginRight: 8 }} />
                            {item.sourceCatalogKey || `表${item.sourceTableId}`}
                            <Tag style={{ marginLeft: 8 }}>{item.transformType}</Tag>
                          </List.Item>
                        )}
                      />
                    )}
                  </Card>
                </Col>
                <Col span={12}>
                  <Card
                    title={
                      <Space>
                        <NodeIndexOutlined style={{ color: '#52c41a', transform: 'rotate(180deg)' }} />
                        下游表 ({lineage.downstream.length})
                      </Space>
                    }
                    size="small"
                  >
                    {lineage.downstream.length === 0 ? (
                      <Empty description="无下游依赖" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    ) : (
                      <List
                        size="small"
                        dataSource={lineage.downstream}
                        renderItem={(item) => (
                          <List.Item>
                            <DatabaseOutlined style={{ marginRight: 8 }} />
                            {item.targetCatalogKey || `表${item.targetTableId}`}
                            <Tag style={{ marginLeft: 8 }}>{item.transformType}</Tag>
                          </List.Item>
                        )}
                      />
                    )}
                  </Card>
                </Col>
              </Row>
            ),
          },
        ]}
      />

      <Modal
        title="添加字段"
        open={addFieldModalOpen}
        onCancel={() => setAddFieldModalOpen(false)}
        footer={null}
      >
        <Form form={addFieldForm} layout="vertical" onFinish={handleAddField}>
          <Form.Item name="fieldName" label="字段名称" rules={[{ required: true }]}>
            <Input placeholder="如: user_id" />
          </Form.Item>
          <Form.Item name="dataType" label="数据类型" rules={[{ required: true }]}>
            <Select>
              <Option value="VARCHAR">VARCHAR</Option>
              <Option value="INT">INT</Option>
              <Option value="BIGINT">BIGINT</Option>
              <Option value="DECIMAL">DECIMAL</Option>
              <Option value="BOOLEAN">BOOLEAN</Option>
              <Option value="TIMESTAMP">TIMESTAMP</Option>
              <Option value="DATE">DATE</Option>
              <Option value="JSON">JSON</Option>
            </Select>
          </Form.Item>
          <Form.Item name="fieldAlias" label="字段别名">
            <Input placeholder="如: 用户ID" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={2} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            添加
          </Button>
        </Form>
      </Modal>
    </div>
  )
}

// ==================== Main Page ====================
export default function DataCatalogPage() {
  const [currentTable, setCurrentTable] = useState<DataCatalogTable | null>(null)

  if (currentTable) {
    return (
      <div style={{ padding: 24 }}>
        <TableDetail table={currentTable} onBack={() => setCurrentTable(null)} />
      </div>
    )
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={4}>数据目录</Title>
      <TableList onSelect={setCurrentTable} />
    </div>
  )
}
