import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react'
import { Button, message, Steps } from 'antd'
import type { Form as FormTypes } from '@/types'
import CustomForm from '@/components/common/form'
import type { CustomFormRef } from '@/components/common/form'
import { flattenColumns } from '@/components/common/form/formUtils'
import './index.scss'

export interface StepFormRef {
  formData: Record<string, unknown>
  validateForm: () => Promise<boolean>
  validateStep: (index: number) => Promise<boolean>
  next: () => Promise<boolean>
  prev: () => void
  resetForm: () => void
  current: number
  setCurrent: (step: number) => void
}

interface StepFormProps {
  steps: FormTypes.StepFormStepConfig[]
  defaultValues?: Record<string, unknown>
  onFinish?: (formData: Record<string, unknown>) => void | Promise<void>
  renderFooter?: (ctx: {
    current: number
    total: number
    prev: () => void
    next: () => Promise<void>
    submit: () => Promise<void>
  }) => React.ReactNode
  stepsAttrs?: Record<string, unknown>
}

function getStepFieldNames(columns: FormTypes.BaseFormItemConfig[]): string[] {
  return flattenColumns(columns).map((c) => c.field)
}

function getDefaultValuesForStep(
  step: FormTypes.StepFormStepConfig,
  defaultValues: Record<string, unknown>
): Record<string, unknown> {
  if (step.field) {
    const nested = defaultValues[step.field]
    return (typeof nested === 'object' && nested !== null ? nested : {}) as Record<string, unknown>
  }
  const fields = getStepFieldNames(step.columns)
  return fields.reduce<Record<string, unknown>>((acc, f) => {
    if (f in defaultValues) acc[f] = defaultValues[f]
    return acc
  }, {})
}

function mergeFormData(
  steps: FormTypes.StepFormStepConfig[],
  refsList: (CustomFormRef | null)[]
): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  steps.forEach((step, i) => {
    const formRef = refsList[i]
    if (!formRef) return
    const data = formRef.formData
    if (step.field) {
      result[step.field] = data
    } else {
      Object.assign(result, data)
    }
  })
  return result
}

const StepFormInner = forwardRef<StepFormRef, StepFormProps>(function StepFormInner(
  { steps, defaultValues = {}, onFinish, renderFooter, stepsAttrs },
  ref
) {
  const [current, setCurrent] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const formRefs = useRef<(CustomFormRef | null)[]>([])

  const total = steps.length

  const collectFormData = useCallback(() => {
    return mergeFormData(steps, formRefs.current)
  }, [steps])

  const validateStep = useCallback(
    async (index: number): Promise<boolean> => {
      const formRef = formRefs.current[index]
      if (!formRef) return true
      return formRef.validateForm()
    },
    []
  )

  const validateForm = useCallback(async (): Promise<boolean> => {
    for (let i = 0; i < steps.length; i++) {
      const ok = await validateStep(i)
      if (!ok) return false
    }
    return true
  }, [steps.length, validateStep])

  const handlePrev = useCallback(() => {
    setCurrent((c) => Math.max(0, c - 1))
  }, [])

  const handleNext = useCallback(async (): Promise<void> => {
    if (total <= 1) return
    const ok = await validateStep(current)
    if (ok) setCurrent((c) => Math.min(total - 1, c + 1))
  }, [current, total, validateStep])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    const ok = await validateForm()
    if (!ok) return
    const formData = collectFormData()
    setSubmitting(true)
    try {
      await onFinish?.(formData)
    } catch (e) {
      message.error((e as Error)?.message ?? '提交失败')
    } finally {
      setSubmitting(false)
    }
  }, [submitting, validateForm, collectFormData, onFinish])

  const resetForm = useCallback(() => {
    formRefs.current.forEach((r) => r?.resetForm())
    setCurrent(0)
  }, [])

  useImperativeHandle(
    ref,
    () => {
      const getFormData = () => collectFormData()
      return {
        get formData() {
          return getFormData()
        },
        validateForm,
        validateStep,
        next: async () => {
          if (total <= 1) return true
          const ok = await validateStep(current)
          if (ok) setCurrent((c) => Math.min(total - 1, c + 1))
          return ok
        },
        prev: handlePrev,
        resetForm,
        get current() {
          return current
        },
        setCurrent
      } as StepFormRef
    },
    [collectFormData, validateForm, validateStep, current, total, handlePrev, resetForm]
  )

  const defaultFooter = (
    <div className="step-form-footer">
      {current > 0 && <Button onClick={handlePrev}>上一步</Button>}
      {current < total - 1 && (
        <Button type="primary" onClick={handleNext}>
          下一步
        </Button>
      )}
      {current === total - 1 && (
        <Button type="primary" loading={submitting} onClick={handleSubmit}>
          提交
        </Button>
      )}
    </div>
  )

  const hasRerender = steps.some((s) => s.rerender)
  const mergedData = hasRerender ? collectFormData() : {}

  const footerNode = renderFooter
    ? renderFooter({
        current,
        total,
        prev: handlePrev,
        next: handleNext,
        submit: handleSubmit
      })
    : defaultFooter

  return (
    <div className="step-form">
      <Steps
        current={current}
        items={steps.map((s) => ({ title: s.title, description: s.description }))}
        {...stepsAttrs}
      />
      <div className="step-form-content">
        {steps.map((step, index) => {
          const stepKey = `${step.field ?? 'step'}-${index}`
          const stepValues = getDefaultValuesForStep(step, defaultValues)
          const formEl = (
            <CustomForm
              key={stepKey}
              ref={(r) => {
                (formRefs.current as (CustomFormRef | null)[])[index] = r
              }}
              columns={step.columns}
              defaultValues={stepValues}
              labelAlign="right"
              {...step.formProps}
            />
          )
          const content = step.rerender
            ? step.rerender({ children: formEl, formData: mergedData })
            : formEl
          return (
            <div
              key={stepKey}
              className={index === current ? 'step-form-step' : 'step-form-step step-form-step--hidden'}
            >
              {content}
            </div>
          )
        })}
      </div>
      {footerNode}
    </div>
  )
})

export default StepFormInner
