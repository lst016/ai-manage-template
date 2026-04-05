import React from 'react'
import { Steps, Card } from 'antd'
import WizardStep from './WizardStep'

interface WizardContainerProps {
  steps: Array<{
    title: string
    description?: string
  }>
  currentStep: number
  children: React.ReactNode
}

function WizardContainer({ steps, currentStep, children }: WizardContainerProps) {
  return (
    <Card>
      <Steps
        current={currentStep}
        items={steps.map(s => ({
          title: s.title,
          description: s.description
        }))}
        style={{ marginBottom: 24 }}
      />
      <div>{children}</div>
    </Card>
  )
}

export default WizardContainer
