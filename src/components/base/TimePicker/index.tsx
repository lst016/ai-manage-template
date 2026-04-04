import { TimePicker } from 'antd'
import type { TimePickerProps } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'

interface BaseTimePickerProps {
  value?: string | Date | null
  onChange?: (value: string) => void
  attrs?: Omit<TimePickerProps, 'value' | 'onChange'>
}

function parseValue(v: string | Date | null): Dayjs | null {
  if (!v) return null
  const d = dayjs(v)
  return d.isValid() ? d : null
}

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 }

function BaseTimePicker({ value, onChange, attrs = {} }: BaseTimePickerProps) {
  const [inner, setInner] = useState<Dayjs | null>(parseValue(value ?? null))

  useEffect(() => {
    setInner(parseValue(value ?? null))
  }, [value])

  const handleChange = (_: Dayjs | null, timeStr: string | string[]) => {
    const str = Array.isArray(timeStr) ? timeStr[0] : timeStr
    setInner(_)
    onChange?.(str ?? '')
  }

  return (
    <TimePicker
      {...attrs}
      value={inner}
      onChange={handleChange}
      format="HH:mm:ss"
    />
  )
}

BaseTimePicker.defaultValue = ''
BaseTimePicker.initColSpan = () => DEFAULT_COL
export default BaseTimePicker
