import React, { useState } from 'react'
import { Steps, Button, Card, Result, message, Spin } from 'antd'
import { useWizardStore } from '../../store/wizardStore'
import Step1DataSource from './steps/Step1DataSource'
import Step2TableSelect from './steps/Step2TableSelect'
import Step3ColumnConfig from './steps/Step3ColumnConfig'
import Step4FeatureConfig from './steps/Step4FeatureConfig'
import { createPage, PageConfigDTO } from '../../api/config'

function WizardPage() {
  const { 
    step, 
    setStep, 
    reset,
    datasourceId,
    datasourceName,
    selectedTable,
    searchColumns,
    tableColumns,
    formColumns,
    features,
    searchLayout,
    pageName
  } = useWizardStore()
  
  const [saving, setSaving] = useState(false)

  // 验证步骤是否可以进入下一步
  const canProceed = (): boolean => {
    switch (step) {
      case 1:
        return datasourceId !== null
      case 2:
        return selectedTable !== null
      case 3:
        return tableColumns.length > 0 // 至少有一列显示在表格中
      case 4:
        return !!pageName // 必须填写页面名称
      default:
        return false
    }
  }

  // 保存页面配置
  const savePageConfig = async () => {
    if (!datasourceId || !selectedTable) {
      message.error('请先完成前面的步骤')
      return
    }

    if (!pageName) {
      message.error('请输入页面名称')
      return
    }

    setSaving(true)
    try {
      // 生成 pageKey
      const pageKey = `page_${Date.now()}`
      
      // 构建配置
      const config: PageConfigDTO = {
        pageKey,
        pageName,
        datasourceId,
        config: {
          tableName: selectedTable,
          searchColumns,
          tableColumns,
          formColumns,
          features,
          searchLayout
        }
      }

      const res = await createPage(config)
      if (res.code === 0) {
        message.success('页面配置保存成功！')
        setStep('complete')
      } else {
        message.error(res.message || '保存失败')
      }
    } catch (error) {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleNext = () => {
    if (!canProceed()) {
      switch (step) {
        case 1:
          message.warning('请选择数据源')
          break
        case 2:
          message.warning('请选择要管理的表')
          break
        case 3:
          message.warning('请至少选择一个表格列')
          break
        case 4:
          message.warning('请输入页面名称')
          break
      }
      return
    }

    if (step === 4) {
      // 最后一步，保存配置
      savePageConfig()
    } else {
      const stepOrder: Array<1 | 2 | 3 | 4 | 'complete'> = [1, 2, 3, 4, 'complete']
      const currentIndex = stepOrder.indexOf(step)
      if (currentIndex < stepOrder.length - 1) {
        setStep(stepOrder[currentIndex + 1])
      }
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
          subTitle={`页面 "${pageName}" 已成功创建。`}
          extra={[
            <Button 
              type="primary" 
              key="console" 
              onClick={() => window.location.href = `/aiDynamic?pageKey=page_${Date.now() - 1000}`}
            >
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

  const steps = [
    { title: '选择数据源', content: <Step1DataSource /> },
    { title: '选择表', content: <Step2TableSelect /> },
    { title: '配置列', content: <Step3ColumnConfig /> },
    { title: '配置功能', content: <Step4FeatureConfig /> }
  ]

  return (
    <Card>
      <Spin spinning={saving} tip="正在保存配置...">
        <Steps
          current={getCurrentStepIndex()}
          items={steps.map(s => ({ title: s.title }))}
          style={{ marginBottom: 24 }}
        />
        <div style={{ marginBottom: 24 }}>
          {steps[getCurrentStepIndex()].content}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button 
            onClick={handlePrev} 
            disabled={step === 1}
          >
            上一步
          </Button>
          <Button 
            type="primary" 
            onClick={handleNext}
            loading={saving}
          >
            {step === 4 ? '完成' : '下一步'}
          </Button>
        </div>
      </Spin>
    </Card>
  )
}

export default WizardPage
