import { useMemo, useImperativeHandle } from 'react'
import { Button } from 'antd'
import { useAuthStore } from '@/store/useAuthStore'
import FormDialogButton from '@/components/common/formDialogButton'
import FormDrawerButton from '@/components/common/formDrawerButton'
import { useTranslation } from '@/hooks/useTranslation'
import type { Form as FormTypes } from '@/types'
import './index.scss'



export interface ButtonColumn {
  title: string
  onClick: (args: Record<string, unknown>) => void | Boolean | Promise<void | Boolean>
  permission?: string
  attrs?: Record<string, unknown>
  disabled?: boolean | ((args: Record<string, unknown>) => boolean)
  columns?: FormTypes.BaseFormItemConfig[] | ((context: { formData: Record<string, unknown> } & Record<string, unknown>) => FormTypes.BaseFormItemConfig[])
  initModel?: (
    args: Record<string, unknown>
  ) => Record<string, unknown> | Promise<Record<string, unknown>>
  useDrawer?: boolean
  direction?: 'top' | 'right' | 'bottom' | 'left'
}

export type ButtonLineColumns =
  | ButtonColumn[]
  | ((args: Record<string, unknown>) => ButtonColumn[])

export interface ButtonLineRef {
  /** 是否存在依赖选中行的按钮（需展示表格多选） */
  isSelectableNeeded: () => boolean
}

interface ButtonLineProps {
  ref?: React.Ref<ButtonLineRef>
  columns: ButtonLineColumns
  buttonArguments?: Record<string, unknown>
  buttonCallback?: (item: ButtonColumn) => void
}



/** 表单提交确认：执行 onClick → 关闭弹窗 → 触发回调 */
function createFormConfirmHandler(
  item: ButtonColumn,
  buttonCallback?: (item: ButtonColumn) => void
) {
  return async (e: { data: Record<string, unknown>; close: () => void }) => {
    const result = await Promise.resolve(item.onClick(e as unknown as Record<string, unknown>))
    if (result !== false) e.close()
    buttonCallback?.(item)
  }
}

/* ================== component ================== */

function ButtonLine(props: ButtonLineProps) {
  const { ref, columns, buttonArguments = {}, buttonCallback } = props
  const checkPathPermission = useAuthStore((s) => s.checkPathPermission)

  /** 解析 columns（支持函数）并做权限过滤 */
  const resolvedColumns = useMemo(() => {
    const list =
      typeof columns === 'function'
        ? columns(buttonArguments)
        : columns ?? []

    return list.filter(
      (item) => !item.permission || checkPathPermission(item.permission)
    )
  }, [columns, buttonArguments, checkPathPermission])

  useImperativeHandle(ref, () => ({
    isSelectableNeeded: () => resolvedColumns.some((item) => item.disabled != null && item.disabled !== false)
  }), [resolvedColumns])

  return (
    <div className="button-line-container">
      {resolvedColumns.map((item, index) => {
        /** disabled 支持 boolean / function */
        const disabled =
          typeof item.disabled === 'function'
            ? item.disabled(buttonArguments)
            : item.disabled ?? false

        /* ===== 表单按钮（Dialog / Drawer） ===== */
        if (item.columns) {
          const useDrawer = item.useDrawer ?? Boolean(item.direction)
          const FormButton = useDrawer
            ? FormDrawerButton
            : FormDialogButton

          return (
            <FormButton
              key={index}
              title={item.title}
              attrs={item.attrs ?? {}}
              columns={item.columns}
              disabled={disabled}
              buttonArguments={buttonArguments}
              confirmCallback={createFormConfirmHandler(
                item,
                buttonCallback
              )}
              defaultValues={
                item.initModel
                  ? () =>
                      Promise.resolve(item.initModel!(buttonArguments))
                  : {}
              }
              {...(useDrawer && {
                placement: item.direction ?? 'right'
              })}
            />
          )
        }

        /* ===== 普通按钮 ===== */
        return (
          <Button
            key={index}
            {...(item.attrs as object)}
            disabled={disabled}
            onClick={async () => {
              await Promise.resolve(item.onClick(buttonArguments))
              buttonCallback?.(item)
            }}
          >
            {useTranslation(item.title) || item.title}
          </Button>
        )
      })}
    </div>
  )
}

export default ButtonLine
