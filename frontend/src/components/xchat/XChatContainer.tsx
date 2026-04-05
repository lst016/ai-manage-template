import { FloatButton, Drawer, Button } from 'antd'
import { RobotOutlined, MessageOutlined, SettingOutlined } from '@ant-design/icons'
import XChatPanel, { PageConfig } from './XChatPanel'
import ConfigPanel from './ConfigPanel'
import ModeSwitch, { XChatMode } from './ModeSwitch'
import { useXChat, Message } from './hooks/useXChat'

interface XChatContainerProps {
  pageConfig?: PageConfig
  onConfigChange?: (config: Partial<PageConfig>) => void
}

export default function XChatContainer({
  pageConfig,
  onConfigChange,
}: XChatContainerProps) {
  const {
    mode,
    toggleMode,
    drawerVisible,
    openDrawer,
    closeDrawer,
    messages,
    addMessage,
  } = useXChat()

  const handleAddMessage = (message: Message) => {
    addMessage(message)
  }

  return (
    <>
      {/* 浮动按钮 */}
      <FloatButton
        icon={mode === 'config' ? <SettingOutlined /> : <RobotOutlined />}
        type={mode === 'config' ? 'primary' : 'default'}
        onClick={openDrawer}
        badge={{
          0: undefined,
        }}
        tooltip={mode === 'chat' ? '打开 AI 助手' : '打开配置面板'}
      />

      {/* 抽屉面板 */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{mode === 'chat' ? '💬 AI 助手' : '⚙️ 页面配置'}</span>
          </div>
        }
        placement="right"
        width={420}
        open={drawerVisible}
        onClose={closeDrawer}
        extra={
          <ModeSwitch mode={mode} onToggle={toggleMode} />
        }
        styles={{
          body: { padding: 0 },
        }}
      >
        {mode === 'chat' ? (
          <XChatPanel
            pageConfig={pageConfig}
            onConfigChange={onConfigChange}
            messages={messages}
            onAddMessage={handleAddMessage}
          />
        ) : (
          <ConfigPanel
            pageConfig={pageConfig}
            onChange={onConfigChange}
          />
        )}
      </Drawer>
    </>
  )
}
