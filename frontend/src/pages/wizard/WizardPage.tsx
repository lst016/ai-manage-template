import React from 'react'
import { Steps, Button, Card, Result } from 'antd'
import { useWizardStore } from '../../store/wizardStore'
import Step1DataSource from './steps/Step1DataSource'
import Step2TableSelect from './steps/Step2TableSelect'
import Step3ColumnConfig from './steps/Step3ColumnConfig'
import Step4FeatureConfig from './steps/Step4FeatureConfig'

const { currentStep } = useWizardStore.getState()

function WizardPage() {
  const { step, setStep, reset } = useWizardStore()

  const steps = [
    { title: '选择数据源', content: <Step1DataSource /> },
    { title: '选择表', content: <Step2TableSelect /> },
    { title: '配置列', content: <Step3ColumnConfig /> },
    { title: '配置功能', content: <Step4FeatureConfig /> }
  ]

  const handleNext = () => {
    const stepOrder: Array<1 | 2 | 3 | 4 | 'complete'> = [1, 2, 3, 4, 'complete']
    const currentIndex = stepOrder.indexOf(step)
    if (currentIndex < stepOrder.length - 1) {
      setStep(stepOrder[currentIndex + 1])
    }
  }

  const handlePrev = () => {
    const stepOrder: Array<1 | 2 | 3 | 4 | 'complete'> = [1, 2, 3, 4, 'complete']
    const currentIndex = stepOrder.indexOf(step)
    if (currentIndex > 0) {
      setStep(stepOrder[currentIndex - 1])
    }
  }

  const handleReset = () => {
    reset()
  }

  const getCurrentStepIndex = () => {
    const stepOrder: Array<1 | 2 | 3 | 4 | 'complete'> = [1, 2, 3, 4, 'complete']
    return stepOrder.indexOf(step)
  }

  if (step === 'complete') {
    return (
      <Card>
        <Result
          status="success"
          title="配置完成！"
          subTitle="您的数据表管理功能已成功创建。"
          extra={[
            <Button type="primary" key="console" onClick={() => window.location.href = '/aiDynamic'}>
              进入管理页面
            </Button>,
            <Button key="again" onClick={handleReset}>
              重新创建
            </Button>
          ]}
        />
      </Card>
    )
  }

  return (
    <Card>
      <Steps
        current={getCurrentStepIndex()}
        items={steps.map(s => ({ title: s.title }))}
        style={{ marginBottom: 24 }}
      />
      <div style={{ marginBottom: 24 }}>
        {steps[getCurrentStepIndex()].content}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button onClick={handlePrev} disabled={step === 1}>
          上一步
        </Button>
        <Button type="primary" onClick={handleNext}>
          {step === 4 ? '完成' : '下一步'}
        </Button>
      </div>
    </Card>
  )
}

export default WizardPage
