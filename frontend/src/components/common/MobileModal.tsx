import React from 'react'
import { Modal, Drawer } from 'antd'
import type { ModalProps } from 'antd/es/modal'

interface MobileModalProps extends Omit<ModalProps, 'open'> {
  /** 移动端底部弹出模式 */
  drawerMode?: boolean
  /** 是否显示 */
  open?: boolean
  /** 抽屉宽度（drawer 模式） */
  drawerWidth?: number
}

/**
 * 移动端适配的 Modal 组件
 * - 支持 drawer 模式：从底部弹出
 * - 圆角处理
 */
function MobileModal({
  drawerMode = false,
  open = false,
  drawerWidth = 360,
  title,
  children,
  ...props
}: MobileModalProps) {
  // 移动端默认使用 drawer 模式
  const isDrawerMode = drawerMode

  if (isDrawerMode) {
    return (
      <Drawer
        title={title}
        placement="bottom"
        open={open}
        height="70%"
        width={drawerWidth}
        style={{
          borderRadius: '16px 16px 0 0',
        }}
        bodyStyle={{
          borderRadius: '16px 16px 0 0',
          padding: 16,
        }}
        {...props}
      >
        {children}
      </Drawer>
    )
  }

  return (
    <Modal
      open={open}
      title={title}
      footer={props.footer}
      {...props}
    >
      {children}
    </Modal>
  )
}

export default MobileModal
