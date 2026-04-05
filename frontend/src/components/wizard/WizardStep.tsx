import React from 'react'
import { Card, Typography } from 'antd'

const { Title } = Typography

interface WizardStepProps {
  title: string
  description?: string
  children: React.ReactNode
}

function WizardStep({ title, description, children }: WizardStepProps) {
  return (
    <Card title={title} style={{ marginBottom: 16 }}>
      {description && (
        <Typography.Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
          {description}
        </Typography.Text>
      )}
      {children}
    </Card>
  )
}

export default WizardStep
