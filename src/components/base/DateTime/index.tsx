import { DatePicker } from 'antd'
import type { DatePickerProps } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'

interface BaseDateTimeProps {
  value?: string | Date | Dayjs | null
  onChange?: (value: string | null) => void
  attrs?: Omit<DatePickerProps, 'value' | 'onChange'>
}

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 }

function BaseDateTime({ value, onChange, attrs = {} }: BaseDateTimeProps) {
  const [inner, setInner] = useState<Dayjs | null>(
    value ? dayjs(value as string | Date) : null
  )

  useEffect(() => {
    setInner(value ? dayjs(value as string | Date) : null)
  }, [value])

  const handleChange = (d: Dayjs | null) => {
    setInner(d)
    onChange?.(d ? d.toISOString() : null)
  }

  return (
    <DatePicker
      showTime
      {...attrs}
      value={inner}
      onChange={handleChange}
      allowClear
    />
  )
}

BaseDateTime.defaultValue = null
BaseDateTime.initColSpan = () => DEFAULT_COL
export default BaseDateTime
