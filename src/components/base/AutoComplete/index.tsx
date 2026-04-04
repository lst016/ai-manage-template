import { AutoComplete } from 'antd'
import type { AutoCompleteProps } from 'antd'

interface BaseAutoCompleteProps {
  value?: string
  onChange?: (value: string) => void
  attrs?: AutoCompleteProps & { options?: { label: string; value: string }[] }
}

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 }

function BaseAutoComplete({ value, onChange, attrs = {} }: BaseAutoCompleteProps) {
  const { options = [], ...rest } = attrs

  return (
    <AutoComplete
      {...rest}
      value={value}
      options={options}
      onChange={(v) => onChange?.(v)}
      allowClear
      filterOption={(input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
      }
      style={{ width: '100%' }}
    />
  )
}

BaseAutoComplete.defaultValue = ''
BaseAutoComplete.initColSpan = () => DEFAULT_COL
export default BaseAutoComplete
