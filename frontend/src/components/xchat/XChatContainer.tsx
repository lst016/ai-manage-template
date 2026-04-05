import { FloatButton, Drawer, Button } from 'antd'
import { RobotOutlined, SettingOutlined, AppstoreOutlined, LayoutOutlined } from '@ant-design/icons'
import XChatPanel, { PageConfig } from './XChatPanel'
import ConfigPanel from './ConfigPanel'
import EnhancedConfigPanel from './EnhancedConfigPanel'
import ModeSwitch, { XChatMode } from './ModeSwitch'
import { useXChat, Message } from './hooks/useXChat'
import { useState } from 'react'

interface XChatContainerProps {
  pageConfig?: PageConfig
  onConfigChange?: (config: Partial<PageConfig>) => void
  onSaveConfig?: (config: PageConfig) => void
}

export default function XChatContainer({
  pageConfig,
  onConfigChange,
  onSaveConfig,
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
  
  // 配置模式: simple(简单) | enhanced(增强)
  const [configMode, setConfigMode] = useState<'simple' | 'enhanced'>('simple')

  const handleAddMessage = (message: Message) => {
    addMessage(message)
  }
  
  const handleSaveConfig = (config: PageConfig) => {
    onSaveConfig?.(config)
  }
  
  const handleAiSuggest = () => {
    // 切换到 chat 模式进行 AI 配置建议
    if (mode !== 'chat') {
      toggleMode()
    }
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
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* 配置模式切换 */}
            <div style={{ padding: '8px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 8 }}>
              <Button 
                icon={<LayoutOutlined />} 
                type={configMode === 'simple' ? 'primary' : 'default'}
                onClick={() => setConfigMode('simple')}
                size="small"
              >
                简单配置
              </Button>
              <Button 
                icon={<AppstoreOutlined />} 
                type={configMode === 'enhanced' ? 'primary' : 'default'}
                onClick={() => setConfigMode('enhanced')}
                size="small"
              >
                高级配置
              </Button>
            </div>
            
            {/* 配置面板 */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {configMode === 'simple' ? (
                <ConfigPanel 
                  pageConfig={pageConfig} 
                  onChange={onConfigChange} 
                />
              ) : (
                <EnhancedConfigPanel 
                  pageConfig={pageConfig} 
                  onChange={onConfigChange}
                  onSave={handleSaveConfig}
                  onAiSuggest={handleAiSuggest}
                />
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}
