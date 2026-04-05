import React from 'react'
import { Select, Card, Form, Typography } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'

const { Option } = Select
const { Title } = Typography

// 模拟数据源列表
const dataSources = [
  { id: 'ds-1', name: 'MySQL 生产库', type: 'mysql' },
  { id: 'ds-2', name: 'PostgreSQL 测试库', type: 'postgresql' },
  { id: 'ds-3', name: 'SQLite 本地库', type: 'sqlite' }
]

function Step1DataSource() {
  const { datasourceId, setDatasourceId } = useWizardStore()

  return (
    <Card title="选择数据源">
      <Form layout="vertical">
        <Form.Item label="数据源" required>
          <Select
            placeholder="请选择数据源"
            value={datasourceId}
            onChange={setDatasourceId}
            style={{ width: 300 }}
          >
            {dataSources.map(ds => (
              <Option key={ds.id} value={ds.id}>
                {ds.name}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Card>
  )
}

export default Step1DataSource
