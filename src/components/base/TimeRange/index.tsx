import { TimePicker } from 'antd'
import type { TimeRangePickerProps } from 'antd/es/time-picker'
import dayjs, { Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'

const { RangePicker } = TimePicker

export interface TimeRangeValue {
  begin: string
  end: string
}

interface BaseTimeRangeProps {
  value?: TimeRangeValue
  onChange?: (v: TimeRangeValue) => void
  attrs?: Omit<TimeRangePickerProps, 'value' | 'onChange'>
}

function toDayjs(s: string): Dayjs | null {
  if (!s) return null
  if (/^\d{2}:\d{2}:\d{2}$/.test(s)) return dayjs(s, 'HH:mm:ss')
  return dayjs(s).isValid() ? dayjs(s) : null
}

function toStr(d: Dayjs | null): string {
  return d ? d.format('HH:mm:ss') : ''
}

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 }

function BaseTimeRange({ value, onChange, attrs = {} }: BaseTimeRangeProps) {
  const defaultRange: TimeRangeValue = { begin: '', end: '' }
  const { begin = '', end = '' } = value ?? defaultRange
  const [inner, setInner] = useState<[Dayjs | null, Dayjs | null]>([toDayjs(begin), toDayjs(end)])

  useEffect(() => {
    setInner([toDayjs(begin), toDayjs(end)])
  }, [begin, end])

  const handleChange = (_: null | [Dayjs | null, Dayjs | null]) => {
    if (!_) {
      setInner([null, null])
      onChange?.({ begin: '', end: '' })
      return
    }
    setInner(_)
    onChange?.({ begin: toStr(_[0]), end: toStr(_[1]) })
  }

  return (
    <RangePicker
      {...attrs}
      value={inner}
      onChange={handleChange}
      format="HH:mm:ss"
    />
  )
}

BaseTimeRange.defaultValue = { begin: '', end: '' }
BaseTimeRange.initColSpan = () => DEFAULT_COL
export default BaseTimeRange
