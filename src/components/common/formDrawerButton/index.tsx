import { useState, useRef, useMemo, useImperativeHandle } from 'react'
import { Button } from 'antd'
import FormDrawer from '@/components/common/formDrawer'
import type { FormDrawerRef } from '@/components/common/formDrawer'
import type { Form as FormTypes } from '@/types'
import { useTranslation } from '@/hooks/useTranslation'

export type FormDrawerButtonColumns =
  | FormTypes.BaseFormItemConfig[]
  | ((context: { formData: Record<string, unknown> } & Record<string, unknown>) => FormTypes.BaseFormItemConfig[])

export interface FormDrawerButtonRef extends FormDrawerRef {}

type Placement = 'top' | 'right' | 'bottom' | 'left'

interface FormDrawerButtonProps {
  columns: FormDrawerButtonColumns
  title?: string
  attrs?: Record<string, unknown>
  buttonArguments?: Record<string, unknown>
  disabled?: boolean | ((args: Record<string, unknown>) => boolean)
  drawerClass?: string
  confirmCallback?: (args: { data: Record<string, unknown>; close: () => void }) => void | Promise<void>
  defaultValues?: Record<string, unknown> | (() => Record<string, unknown> | Promise<Record<string, unknown>>)
  buttonCallback?: () => void
  placement?: Placement
}

function FormDrawerButton(props: FormDrawerButtonProps & { ref?: React.Ref<FormDrawerButtonRef> }) {
  const { ref, columns, title = '', attrs = {}, buttonArguments = {}, disabled = false, drawerClass = '', confirmCallback, defaultValues = {}, buttonCallback, placement = 'right' } = props
  const formRef = useRef<FormDrawerRef>(null)
  useImperativeHandle(ref, () => formRef.current!, [])
  const [open, setOpen] = useState(false)
  const [loadedDefaults, setLoadedDefaults] = useState<Record<string, unknown>>({})
  const isDisabled = typeof disabled === 'function' ? disabled(buttonArguments) : disabled
  const resolvedColumns = useMemo(() => {
    if (typeof columns === 'function') {
      return columns({ formData: formRef.current?.formData ?? {}, ...buttonArguments }) ?? []
    }
    return columns ?? []
  }, [columns, buttonArguments, open])
  const handleClick = async () => {
    if (isDisabled) return
    const v =
      typeof defaultValues === 'function'
        ? await Promise.resolve(defaultValues())
        : defaultValues ?? {}
    setLoadedDefaults(v ?? {})
    setOpen(true)
  }
  return (
    <>
      <Button {...(attrs as object)} onClick={handleClick} disabled={isDisabled}>
        {useTranslation(title) || title}
      </Button>
      <FormDrawer
        ref={formRef}
        open={open}
        onOpenChange={setOpen}
        title={title}
        columns={resolvedColumns}
        defaultValues={loadedDefaults}
        confirmCallback={confirmCallback}
        buttonCallback={buttonCallback}
        placement={placement}
        attrs={{ className: drawerClass }}
      />
    </>
  )
}

export default FormDrawerButton
