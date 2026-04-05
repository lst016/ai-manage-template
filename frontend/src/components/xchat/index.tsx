// XChat 全局组件导出
export { default as XChatContainer } from './XChatContainer'
export { default as XChatPanel } from './XChatPanel'
export { default as ConfigPanel } from './ConfigPanel'
export { default as EnhancedConfigPanel } from './EnhancedConfigPanel'
export { default as ModeSwitch } from './ModeSwitch'
export { useXChat } from './hooks/useXChat'

// 类型导出
export type { PageConfig } from './XChatPanel'
export type { XChatMode, Message, UseXChatReturn } from './hooks/useXChat'
export type { ColumnConfig, SearchColumn, FeatureConfig } from '../../types'
