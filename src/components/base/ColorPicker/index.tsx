import { ColorPicker } from 'antd'
import type { ColorPickerProps } from 'antd'

const presetColors = [
  '#ffccc7', '#f5222d',
  '#ffd8bf', '#fa541c',
  '#fff7e6', '#fa8c16',
  '#fffbe6', '#faad14',
  '#ffffb8', '#fadb14',
  '#f4ffb8', '#a0d911',
  '#d9f7be', '#52c41a',
  '#b5f5ec', '#13c2c2',
  '#bae0ff', '#1677ff',
  '#d6e4ff', '#2f54eb',
  '#efdbff', '#722ed1',
  '#ffd6e7', '#eb2f96'
]

interface BaseColorPickerProps {
  value?: string
  onChange?: (value: string | null) => void
  attrs?: Omit<ColorPickerProps, 'value' | 'onChange'>
}

function BaseColorPicker({ value = '', onChange, attrs = {} }: BaseColorPickerProps) {
  return (
    <ColorPicker
      {...attrs}
      value={value || undefined}
      onChange={(_, hex) => onChange?.(hex ?? null)}
      presets={[{ label: '', colors: presetColors }]}
      showText
    />
  )
}

BaseColorPicker.defaultValue = ''
BaseColorPicker.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 })
export default BaseColorPicker
