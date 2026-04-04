import { Button } from 'antd'
import type { ButtonProps } from 'antd'

interface BaseButtonProps {
  attrs?: ButtonProps
}

function BaseButton({ attrs = {} }: BaseButtonProps) {
  return <Button {...attrs} />
}

BaseButton.defaultValue = undefined
BaseButton.initColSpan = () => ({ xs: 24, sm: 24, md: 12, lg: 8, xl: 8, xxl: 8 })
export default BaseButton
