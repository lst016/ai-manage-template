import { useRef, useEffect, useMemo, useImperativeHandle, useState, useCallback } from 'react'
import { Modal, Button } from 'antd'
import CustomForm from '@/components/common/form'
import type { CustomFormRef } from '@/components/common/form'
import type { Form as FormTypes } from '@/types'
import { useTranslation } from '@/hooks/useTranslation'

export type FormDialogColumns =
  | FormTypes.BaseFormItemConfig[]
  | ((context: { formData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])

export interface FormDialogRef extends CustomFormRef {}

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  columns: FormDialogColumns
  title?: string
  defaultValues?: Record<string, unknown>
  confirmCallback?: (args: { data: Record<string, unknown>; close: () => void }) => void | Promise<void>
  buttonCallback?: () => void
  attrs?: Record<string, unknown>
}

function FormDialog(props: FormDialogProps & { ref?: React.Ref<FormDialogRef> }) {
  const { ref, open, onOpenChange, columns, title = '', defaultValues = {}, confirmCallback, buttonCallback, attrs = {} } = props
  const formRef = useRef<CustomFormRef>(null)
  useImperativeHandle(ref, () => formRef.current!, [])

  const isDynamic = typeof columns === 'function'
  const [formSnapshot, setFormSnapshot] = useState<Record<string, unknown>>({})

  const handleValuesChange = useCallback((_: unknown, allValues: Record<string, unknown>) => {
    if (isDynamic) setFormSnapshot({ ...allValues })
  }, [isDynamic])

  const resolvedColumns = useMemo(() => {
    if (typeof columns === 'function') {
      return columns({ formData: formSnapshot })
    }
    return columns
  }, [columns, open, formSnapshot])

  useEffect(() => {
    if (open) {
      formRef.current?.resetForm()
      setFormSnapshot(isDynamic ? { ...defaultValues } : {})
    }
  }, [open])

  const handleConfirm = async () => {
    if (!formRef.current) return
    const ok = await formRef.current.validateForm()
    if (!ok) return
    const close = () => onOpenChange(false)
    if (confirmCallback) {
      const result = confirmCallback({
        data: formRef.current.formData,
        close
      })
      if (result instanceof Promise) await result
    }
    buttonCallback?.()
  }


  return (
    <Modal
      title={useTranslation(title) || title}
      open={open}
      onCancel={() => onOpenChange(false)}
      width="60%"
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={() => onOpenChange(false)}>{useTranslation('common.cancel')}</Button>
          <Button type="primary" onClick={handleConfirm}>
            {useTranslation('common.confirm')}
          </Button>
        </div>
      }
      destroyOnHidden
      {...(attrs as object)}
    >
      {open && (
        <CustomForm
          ref={formRef}
          columns={resolvedColumns}
          defaultValues={defaultValues}
          labelAlign="right"
          onValuesChange={isDynamic ? handleValuesChange : undefined}
        />
      )}
    </Modal>
  )
}

export default FormDialog
