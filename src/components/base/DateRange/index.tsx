import { DatePicker } from 'antd'
import type { RangePickerProps } from 'antd/es/date-picker'
import dayjs, { Dayjs } from 'dayjs'
import { useEffect, useState } from 'react'

const { RangePicker } = DatePicker

export interface DateRangeValue {
  begin: string | null
  end: string | null
}

interface BaseDateRangeProps {
  value?: DateRangeValue
  onChange?: (v: DateRangeValue) => void
  attrs?: Omit<RangePickerProps, 'value' | 'onChange'>
  disabled?: boolean
}

const defaultShortcuts: { label: string; value: [Dayjs, Dayjs] }[] = [
  {
    label: '今天',
    value: [dayjs().startOf('day'), dayjs().endOf('day')]
  },
  {
    label: '近1小时',
    value: [dayjs().subtract(1, 'hour'), dayjs()]
  },
  {
    label: '近3小时',
    value: [dayjs().subtract(3, 'hour'), dayjs()]
  },
  {
    label: '近1天',
    value: [dayjs().subtract(1, 'day'), dayjs()]
  },
  {
    label: '近7天',
    value: [dayjs().subtract(7, 'day'), dayjs()]
  }
]

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 }

function BaseDateRange({
  value,
  onChange,
  attrs = {},
  disabled = false
}: BaseDateRangeProps) {
  const [inner, setInner] = useState<[Dayjs | null, Dayjs | null]>([
    value?.begin ? dayjs(value.begin) : null,
    value?.end ? dayjs(value.end) : null
  ])

  useEffect(() => {
    setInner([
      value?.begin ? dayjs(value.begin) : null,
      value?.end ? dayjs(value.end) : null
    ])
  }, [value?.begin, value?.end])

  const handleChange = (dates: null | (Dayjs | null)[]) => {
    if (!dates || (dates[0] == null && dates[1] == null)) {
      setInner([null, null])
      onChange?.({ begin: null, end: null })
      return
    }
    let [b, e] = dates
    if (e) {
      const d = dayjs(e)
      if (d.hour() === 0 && d.minute() === 0 && d.second() === 0) {
        e = d.endOf('day')
      }
    }
    setInner([b, e])
    onChange?.({
      begin: b ? b.toISOString() : null,
      end: e ? e.toISOString() : null
    })
  }

  const shortcuts = attrs.presets ?? defaultShortcuts

  return (
    <RangePicker
      {...attrs}
      value={inner}
      onChange={handleChange}
      disabled={disabled}
      presets={shortcuts}
      allowClear
    />
  )
}

BaseDateRange.defaultValue = { begin: null, end: null }
BaseDateRange.initColSpan = () => DEFAULT_COL
export default BaseDateRange
