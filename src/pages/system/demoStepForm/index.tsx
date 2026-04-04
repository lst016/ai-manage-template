import { useRef } from 'react'
import { Card } from 'antd'
import { StepForm } from '@/components/common'
import type { StepFormRef } from '@/components/common/stepForm'
import type { Form } from '@/types'
import { definePageMeta } from '@/hooks'

definePageMeta({ path: 'system/demoStepForm', title: '分步表单示例', isMenu: true })

const step1Columns: Form.BaseFormItemConfig[] = [
  { title: '活动名称', field: 'activityName', type: 'input', required: true },
  { title: '活动类型', field: 'activityType', type: 'select', required: true, attrs: { extra: { type: 'constant', key: 'activityType' } } },
  { title: '公示时间', field: 'publishTime', type: 'dateTime', required: true },
  { title: '活动时间', field: 'activityTime', type: 'dateRange', required: true },
  { title: '是否为热门活动', field: 'isHot', type: 'select', required: true },
  { title: '活动报名页', field: 'signUpPage', type: 'select', required: true },
  { title: '是否展示评奖结果', field: 'showResult', type: 'select', required: true },
]

const step2Columns: Form.BaseFormItemConfig[] = [
  { title: '奖励类型', field: 'rewardType', type: 'select', required: true },
  { title: '奖励数量', field: 'rewardCount', type: 'input', attrs: { type: 'number' }, required: true },
  { title: '奖励说明', field: 'rewardDesc', type: 'input', attrs: { type: 'textarea' } },
]

const step3Columns: Form.BaseFormItemConfig[] = [
  { title: '活动规则', field: 'rules', type: 'input', attrs: { type: 'textarea' } },
  { title: '活动详情', field: 'detail', type: 'input', attrs: { type: 'textarea' } },
]

const steps: Form.StepFormStepConfig[] = [
  {
    title: '活动基本信息',
    description: '活动名称、开始时间等',
    field: 'basic',
    columns: step1Columns,
  },
  {
    title: '活动奖励配置',
    description: '本次活动的奖励',
    field: 'reward',
    columns: step2Columns,
  },
  {
    title: '活动详细规则',
    description: '活动详情页信息',
    field: 'detail',
    columns: step3Columns,
    rerender: ({ children, formData }) => (
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ flex: 1 }}>{children}</div>
        <Card title="数据预览" style={{ flex: 1, maxHeight: 500, overflow: 'auto' }}>
          <pre style={{ fontSize: 12, whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(formData, null, 2)}
          </pre>
        </Card>
      </div>
    ),
  },
]

export default function DemoStepForm() {
  const stepFormRef = useRef<StepFormRef>(null)

  const handleFinish = async (data: Record<string, unknown>) => {
    console.log('提交数据:', data)
  }

  return (
    <div style={{ height: '100%', padding: '0 24px' }}>
      <StepForm
        ref={stepFormRef}
        steps={steps}
        defaultValues={{ basic: { activityName: 'Summer Carnival' } }}
        onFinish={handleFinish}
      />
    </div>
  )
}
