import { Input, InputNumber } from 'antd'
import type { InputProps, InputNumberProps } from 'antd'
import { useState, useRef, useEffect } from 'react'
import './index.scss'

function toNumberOrNull(v: string | number | null | undefined): number | null {
  if (v === undefined || v === null || v === '') return null
  const n = Number(v)
  return Number.isNaN(n) ? null : n
}

interface BaseInputProps {
  value?: string | number | null
  onChange?: (value: string | number | null) => void
  attrs?: InputProps & InputNumberProps & { beforeCheckInput?: (v: string | number | null) => boolean }
  dependencyCheck?: boolean | null
}

function BaseInput({ value, onChange, attrs = {}, dependencyCheck }: BaseInputProps) {
  const disabled = attrs.disabled ?? (dependencyCheck !== null && dependencyCheck !== true)
  const [displayValue, setDisplayValue] = useState<number | null>(() => toNumberOrNull(value))
  const lastSentRef = useRef<number | null>(toNumberOrNull(value))

  useEffect(() => {
    const next = toNumberOrNull(value)
    if (next === lastSentRef.current) return
    lastSentRef.current = next
    setDisplayValue(next)
  }, [value])

  const handleChange = (v: string | number | null) => {
    if (attrs.beforeCheckInput && !attrs.beforeCheckInput(v)) return
    onChange?.(v)
  }

  const commitNumber = (v: number | null) => {
    if (v === lastSentRef.current) return
    lastSentRef.current = v
    handleChange(v)
  }

  if (attrs.type === 'number') {
    const inputClass = `base-input base-input-number ${attrs.className ?? ''}`.trim()
    return (
      <InputNumber
        {...attrs}
        className={inputClass}
        value={displayValue}
        onChange={(n) => setDisplayValue(toNumberOrNull(n ?? null))}
        onBlur={() => commitNumber(displayValue)}
        disabled={disabled}
        controls={attrs.controls ?? false}
      />
    )
  }
  return (
    <Input
      {...attrs}
      value={value ?? ''}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={(e) => {
        attrs.onBlur?.(e)
        const next = (e.target.value ?? '').trim()
        const cur = typeof value === 'string' ? value : value == null ? '' : String(value)
        if (next !== cur) handleChange(next)
      }}
      disabled={disabled}
      allowClear
    />
  )
}

BaseInput.defaultValue = ''
BaseInput.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 })

export default BaseInput
