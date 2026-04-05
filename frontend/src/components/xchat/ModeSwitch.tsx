import { Button, Tooltip } from 'antd'
import { MessageOutlined, SettingOutlined } from '@ant-design/icons'

export type XChatMode = 'chat' | 'config'

export interface ModeSwitchProps {
  mode: XChatMode
  onToggle: () => void
}

export default function ModeSwitch({ mode, onToggle }: ModeSwitchProps) {
  const isChat = mode === 'chat'

  return (
    <Tooltip title={isChat ? '切换到配置模式' : '切换到对话模式'}>
      <Button
        type={isChat ? 'default' : 'primary'}
        icon={isChat ? <SettingOutlined /> : <MessageOutlined />}
        onClick={onToggle}
        size="small"
      >
        {isChat ? '配置模式' : '对话模式'}
      </Button>
    </Tooltip>
  )
}
