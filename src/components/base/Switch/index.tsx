import { Switch } from 'antd'
import type { SwitchProps } from 'antd'

interface BaseSwitchProps {
  value?: boolean
  onChange?: (value: boolean) => void
  attrs?: SwitchProps
}

function BaseSwitch({ value = false, onChange, attrs = {} }: BaseSwitchProps) {
  return (
    <Switch
      {...attrs}
      checked={value}
      onChange={(checked) => onChange?.(checked)}
    />
  )
}

BaseSwitch.defaultValue = false
BaseSwitch.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 6 })
export default BaseSwitch
