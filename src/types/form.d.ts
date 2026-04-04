import { AceEditorAttrs } from '@/components/base/AceEditor'
import { BaseRichTextEditorAttrs } from '@/components/base/RichTextEditor'

export interface DictAttrs {
  type?: 'constant' | 'remote'
  key?: string
  remoteMethod?: (params: Record<string, unknown>) => Promise<Record<string, unknown>[]>
  parseList?: (list: unknown[]) => { value: string | number; label: string }[]
  multiple?: boolean
  symbol?: ',' | '|' | ' '
}

declare namespace Form {
  type FormItemType =
    | 'input'
    | 'select'
    | 'switch'
    | 'radio'
    | 'upload'
    | 'uploadBtn'
    | 'custom'
    | 'dateRange'
    | 'dateTime'
    | 'timeRange'
    | 'timePicker'
    | 'colorPicker'
    | 'inputTag'
    | 'autoComplete'
    | 'aceEditor'
    | 'numberRange'
    | 'richTextEditor'

  interface BaseFormItemConfig {
    title: string
    field: string
    type?: FormItemType | 'specialConfig'
    required?: boolean
    attrs?: InputAttrs | SelectAttrs | SpecialConfigAttrs | AceEditorAttrs | InputNumberProps | BaseRichTextEditorAttrs | Record<string, unknown>
    defaultValue?: unknown
    render?: import('react').ReactNode
    hide?: boolean
    rules?: import('antd/es/form').Rule[]
    labelWidth?: string | number
    tip?: string
    bottomTip?: string | { content: string; type?: 'html' | 'text' }
    dependencies?: string[]
    dynamic?: boolean | { max?: number; min?: number; addText?: string }
    [key: string]: unknown
    children?: BaseFormItemConfig[]
  }

  interface formatValueAttrs {
    dataType?: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'date' | 'time' | 'datetime' | 'timestamp'
    format?: string | Function
  }

  interface baseFormItemAttrs {
    placeholder?: string
    dataFormat?: formatValueAttrs
    [key: string]: any
  }

  interface InputAttrs extends baseFormItemAttrs {
    allowClear?: boolean
    type?: 'text' | 'password' | 'number' | 'email' | 'url' | 'tel' | 'search' | 'textarea'
    maxLength?: number
    minLength?: number
    pattern?: string
  }

  interface SelectAttrs extends baseFormItemAttrs {
    showSearch?: boolean | Object
    extra?: DictAttrs
  }

  interface SpecialConfigAttrs extends baseFormItemAttrs {
    type?: 'json' | 'lineText'
    splitSymbol?: ',' | '|' | ' ' | ';' | '\n'
    commentLinePrefix?: '##' | '//' | null
    layout?: 'horizontal' | 'vertical' | 'inline'
    kvSplitSymbol?: '=' | ':' | '->' | null
  }

  interface TableModelConfig extends BaseFormItemConfig {
    isKey?: boolean
    isAutoIncrement?: boolean
  }

  interface StepFormStepConfig {
    title: string
    description?: string
    field?: string
    columns: BaseFormItemConfig[]
    rerender?: (props: { children: import('react').ReactNode; formData: Record<string, unknown> }) => import('react').ReactNode
    formProps?: Record<string, unknown>
  }
}

export { Form }
