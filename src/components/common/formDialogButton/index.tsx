import { useState, useRef, useMemo, useImperativeHandle } from 'react'
import { Button } from 'antd'
import FormDialog from '@/components/common/formDialog'
import type { FormDialogRef } from '@/components/common/formDialog'
import type { Form as FormTypes } from '@/types'
import { useTranslation } from '@/hooks/useTranslation'

export type FormDialogButtonColumns =
  | FormTypes.BaseFormItemConfig[]
  | ((context: { formData: Record<string, unknown> } & Record<string, unknown>) => FormTypes.BaseFormItemConfig[])

export interface FormDialogButtonRef extends FormDialogRef {}

interface FormDialogButtonProps {
  columns: FormDialogButtonColumns
  title?: string
  attrs?: Record<string, unknown>
  buttonArguments?: Record<string, unknown>
  disabled?: boolean | ((args: Record<string, unknown>) => boolean)
  dialogClass?: string
  confirmCallback?: (args: { data: Record<string, unknown>; close: () => void }) => void | Promise<void>
  defaultValues?: Record<string, unknown> | (() => Record<string, unknown> | Promise<Record<string, unknown>>)
  buttonCallback?: () => void
}

function FormDialogButton(props: FormDialogButtonProps & { ref?: React.Ref<FormDialogButtonRef> }) {
  const { ref, columns, title = '', attrs = {}, buttonArguments = {}, disabled = false, dialogClass = '', confirmCallback, defaultValues = {}, buttonCallback } = props
  const formRef = useRef<FormDialogRef>(null)
  useImperativeHandle(ref, () => formRef.current!, [])
  const [open, setOpen] = useState(false)
  const [loadedDefaults, setLoadedDefaults] = useState<Record<string, unknown>>({})
  const isDisabled = typeof disabled === 'function' ? disabled(buttonArguments) : disabled
  const resolvedColumns = useMemo(() => {
    if (typeof columns === 'function') return columns
    return columns ?? []
  }, [columns])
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
      <FormDialog
        ref={formRef}
        open={open}
        onOpenChange={setOpen}
        title={title}
        columns={resolvedColumns}
        defaultValues={loadedDefaults}
        confirmCallback={confirmCallback}
        buttonCallback={buttonCallback}
        attrs={{ className: dialogClass }}
      />
    </>
  )
}

export default FormDialogButton
