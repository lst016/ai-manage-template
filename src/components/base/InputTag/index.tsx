import { Select } from 'antd'
import { message } from 'antd'
import { useEffect, useState } from 'react'

interface BaseInputTagProps {
  value?: (string | number)[]
  onChange?: (value: (string | number)[]) => void
  attrs?: {
    inputType?: 'string' | 'number' | 'custom'
    validator?: (v: string) => boolean | string
    errorMessage?: string
    validateOnInput?: boolean
    [k: string]: unknown
  }
}

function validateByType(
  value: string,
  inputType: string,
  validator?: (v: string) => boolean | string,
  errorMessage?: string
): boolean | string {
  if (!value?.trim()) return true
  if (inputType === 'number') {
    return Number.isNaN(Number(value)) ? (errorMessage ?? '请输入有效数字') : true
  }
  if (inputType === 'custom' && validator) {
    const r = validator(value)
    return r === false ? (errorMessage ?? '输入值不符合要求') : r === true ? true : r
  }
  return true
}

const DEFAULT_COL = { xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 }

function BaseInputTag({
  value = [],
  onChange,
  attrs = {}
}: BaseInputTagProps) {
  const inputType = attrs.inputType ?? 'string'
  const validator = attrs.validator
  const errorMessage = attrs.errorMessage ?? '输入值不符合要求'
  const validateOnInput = attrs.validateOnInput !== false
  const [inner, setInner] = useState<string[]>(value.map(String))

  useEffect(() => {
    setInner(value.map(String))
  }, [value?.join(',')])

  const handleChange = (vals: (string | number)[]) => {
    const strList = vals.map(String)
    if (validateOnInput) {
      const valid: string[] = []
      for (const v of strList) {
        const r = validateByType(v, inputType, validator, errorMessage)
        if (r === true) valid.push(v)
        else message.warning(typeof r === 'string' ? r : errorMessage)
      }
      setInner(valid)
      const out = inputType === 'number' ? valid.map(Number).filter((n) => !Number.isNaN(n)) : valid
      onChange?.(out)
    } else {
      setInner(strList)
      const out = inputType === 'number' ? strList.map(Number).filter((n) => !Number.isNaN(n)) : strList
      onChange?.(out)
    }
  }

  return (
    <Select
      mode="tags"
      {...attrs}
      value={inner}
      onChange={handleChange}
      tokenSeparators={[',']}
      style={{ width: '100%' }}
    />
  )
}

BaseInputTag.defaultValue = [] as unknown as (string | number)[]
BaseInputTag.initColSpan = () => DEFAULT_COL
export default BaseInputTag
