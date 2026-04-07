import { useState } from 'react'
import { Steps, Button, Card, Result, message, Spin } from 'antd'
import { useWizardStore } from '../../store/wizardStore'
import Step1DataSource from './steps/Step1DataSource'
import Step2TableSelect from './steps/Step2TableSelect'
import Step3ColumnConfig from './steps/Step3ColumnConfig'
import Step4FeatureConfig from './steps/Step4FeatureConfig'
import { createPage, PageConfigDTO } from '../../api/config'
import { useTranslation } from 'react-i18next'

function WizardPage() {
  const { 
    step, 
    setStep, 
    reset,
    datasourceId,
    selectedTables,
    searchColumns,
    tableColumns,
    formColumns,
    features,
    searchLayout,
    pageName
  } = useWizardStore()
  
  const [saving, setSaving] = useState(false)
  const { t } = useTranslation()

  // 验证步骤是否可以进入下一步
  const canProceed = (): boolean => {
    switch (step) {
      case 1:
        return datasourceId !== null
      case 2:
        return selectedTables.length > 0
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
    if (!datasourceId || selectedTables.length === 0) {
      message.error(t('page.wizard.pleaseCompletePrevious'))
      return
    }

    if (!pageName) {
      message.error(t('page.wizard.pleaseInputPageName'))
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
          tableName: selectedTables[0],
          searchColumns,
          tableColumns,
          formColumns,
          features,
          searchLayout
        }
      }

      const res = await createPage(config)
      if (res.code === 0) {
        message.success(t('page.wizard.configSaved'))
        setStep('complete')
      } else {
        message.error(res.message || t('page.wizard.saveFailed'))
      }
    } catch (error) {
      message.error(t('page.wizard.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  const handleNext = () => {
    if (!canProceed()) {
      switch (step) {
        case 1:
          message.warning(t('page.wizard.pleaseSelectDatasource'))
          break
        case 2:
          message.warning(t('page.wizard.pleaseSelectTable'))
          break
        case 3:
          message.warning(t('page.wizard.pleaseSelectColumn'))
          break
        case 4:
          message.warning(t('page.wizard.pleaseInputPageName'))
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
          title={t('page.wizard.configComplete')}
          subTitle={t('page.wizard.pageCreated', { name: pageName })}
          extra={[
            <Button 
              type="primary" 
              key="console" 
              onClick={() => window.location.href = `/aiDynamic?pageKey=page_${Date.now() - 1000}`}
            >
              {t('page.wizard.goToPage')}
            </Button>,
            <Button key="again" onClick={handleReset}>
              {t('page.wizard.createAgain')}
            </Button>
          ]}
        />
      </Card>
    )
  }

  const steps = [
    { title: t('page.wizard.step1'), content: <Step1DataSource /> },
    { title: t('page.wizard.step2'), content: <Step2TableSelect /> },
    { title: t('page.wizard.step3'), content: <Step3ColumnConfig /> },
    { title: t('page.wizard.step4'), content: <Step4FeatureConfig /> }
  ]

  return (
    <Card>
      <Spin spinning={saving} tip={t('page.wizard.savingConfig')}>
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
            {t('page.wizard.previous')}
          </Button>
          <Button 
            type="primary" 
            onClick={handleNext}
            loading={saving}
          >
            {step === 4 ? t('page.wizard.complete') : t('page.wizard.next')}
          </Button>
        </div>
      </Spin>
    </Card>
  )
}

export default WizardPage
