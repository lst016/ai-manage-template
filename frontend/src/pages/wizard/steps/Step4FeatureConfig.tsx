import React from 'react'
import { Card, Form, Switch, Space, Typography } from 'antd'
import { useWizardStore } from '../../../store/wizardStore'

const { Title } = Typography

function Step4FeatureConfig() {
  const { features, setFeatures } = useWizardStore()

  const handleFeatureChange = (key: 'create' | 'update' | 'delete', value: boolean) => {
    setFeatures({ ...features, [key]: value })
  }

  return (
    <Card title="配置功能">
      <Form layout="vertical">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Form.Item label="创建功能">
            <Switch
              checked={features.create}
              onChange={(checked) => handleFeatureChange('create', checked)}
            />
          </Form.Item>
          <Form.Item label="更新功能">
            <Switch
              checked={features.update}
              onChange={(checked) => handleFeatureChange('update', checked)}
            />
          </Form.Item>
          <Form.Item label="删除功能">
            <Switch
              checked={features.delete}
              onChange={(checked) => handleFeatureChange('delete', checked)}
            />
          </Form.Item>
        </Space>
      </Form>
    </Card>
  )
}

export default Step4FeatureConfig
