import { useRef, useEffect, useMemo, useImperativeHandle } from 'react'
import { Drawer, Button } from 'antd'
import CustomForm from '@/components/common/form'
import type { CustomFormRef } from '@/components/common/form'
import type { Form as FormTypes } from '@/types'
import { useTranslation } from '@/hooks/useTranslation'

export type FormDrawerColumns =
  | FormTypes.BaseFormItemConfig[]
  | ((context: { formData: Record<string, unknown> }) => FormTypes.BaseFormItemConfig[])

export interface FormDrawerRef extends CustomFormRef { }

interface FormDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  columns: FormDrawerColumns
  title?: string
  defaultValues?: Record<string, unknown>
  confirmCallback?: (args: { data: Record<string, unknown>; close: () => void }) => void | Promise<void>
  buttonCallback?: () => void
  width?: number | string
  placement?: 'top' | 'right' | 'bottom' | 'left'
  attrs?: Record<string, unknown>
}

function FormDrawer(props: FormDrawerProps & { ref?: React.Ref<FormDrawerRef> }) {
  const { ref, open, onOpenChange, columns, title = '', defaultValues = {}, confirmCallback, buttonCallback, width = 480, placement = 'right', attrs = {} } = props
  
  const formRef = useRef<CustomFormRef>(null)

  useImperativeHandle(ref, () => ({
    ...formRef.current!
  }), [open])
  

  const resolvedColumns = useMemo(() => {
    if (typeof columns === 'function') {
      return columns({ formData: formRef.current?.formData ?? {} })
    }
    return columns
  }, [columns, open])

  useEffect(() => {
    if (open) {
      formRef.current?.resetForm()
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
    <Drawer
      title={useTranslation(title) || title}
      open={open}
      onClose={() => onOpenChange(false)}
      width={width}
      placement={placement}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={() => onOpenChange(false)}>{useTranslation('common.cancel')}</Button>
          <Button type="primary" onClick={handleConfirm}>
            {useTranslation('common.confirm')}
          </Button>
        </div>
      }
      {...(attrs as object)}
    >
      {open && (
        <CustomForm
          ref={formRef}
          columns={resolvedColumns}
          defaultValues={defaultValues}
          labelAlign="right"
        />
      )}
    </Drawer>
  )
}

export default FormDrawer
