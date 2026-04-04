import { type InputNumberProps, InputNumber } from "antd"
import { useTranslation as t } from '@/hooks/useTranslation'
import './index.scss'

interface BaseNumberRangeProps {
    value?: [number | null, number | null]
    onChange?: (value: [number | null, number | null]) => void
    attrs?: Omit<InputNumberProps, 'value' | 'onChange'>
}

export function BaseNumberRange({ value, onChange, attrs = {} }: BaseNumberRangeProps) {
    const inputClass = `base-number-range-input ${attrs.className ?? ''}`.trim()
    return (
        <div className="base-number-range">
            <InputNumber
                {...attrs}
                className={inputClass}
                value={value?.[0] ?? null}
                onChange={(v) => onChange?.([v == null ? null : (Number(v) || 0), value?.[1] ?? null])}
                controls={attrs.controls ?? false}
            />
            <span className="base-number-range-sep">~</span>
            <InputNumber
                {...attrs}
                className={inputClass}
                value={value?.[1] ?? null}
                onChange={(v) => onChange?.([value?.[0] ?? null, v == null ? null : (Number(v) || 0)])}
                controls={attrs.controls ?? false}
            />
        </div>
    )
}


BaseNumberRange.defaultValue = [null, null]
BaseNumberRange.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 })
BaseNumberRange.baseRules = [
    { validator: (_: unknown, value: [number, number]) => {
        if (value[0] > value[1]) {
            return Promise.reject(new Error(t('formRules.numberRange.startGreaterThanEnd')))
        }
        return Promise.resolve()
    } }
]

export default BaseNumberRange

