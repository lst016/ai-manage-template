import { Drawer, Button, Space, Typography } from 'antd';
import { useState } from 'react';

const { Text } = Typography;

export interface ConfirmSlideoverProps {
  /** 标题 */
  title?: string;
  /** 内容文字（与 renderContent 二选一） */
  content?: string;
  /** 自定义内容渲染 */
  renderContent?: () => React.ReactNode;
  /** 子元素（作为内容） */
  children?: React.ReactNode;
  /** 确认回调 */
  onConfirm: () => void;
  /** 取消回调 */
  onCancel?: () => void;
  /** 确认按钮文字 */
  confirmText?: string;
  /** 取消按钮文字 */
  cancelText?: string;
  /** 确认按钮 loading 状态 */
  confirmLoading?: boolean;
  /** 危险模式（红色确认按钮） */
  danger?: boolean;
  /** 抽屉方向 */
  placement?: 'left' | 'right' | 'top' | 'bottom';
  /** 宽度（placement 为 left/right 时有效） */
  width?: number | string;
  /** 高度（placement 为 top/bottom 时有效） */
  height?: number | string;
  /** 受控 open */
  open?: boolean;
  /** open 变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 自定义 footer */
  footer?: React.ReactNode;
}

/**
 * 确认抽屉组件（底层基于 antd Drawer）
 *
 * Slideover 尚未内置于 antd@5.x，预计 antd 5.30+ 会原生支持。
 * 此组件使用 Drawer 实现，保持接口兼容，便于后续迁移到 Slideover。
 *
 * @example
 * // 受控模式
 * <ConfirmSlideover
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="确认删除"
 *   onConfirm={handleDelete}
 *   onCancel={() => setOpen(false)}
 * />
 *
 * // 通过 hook 使用
 * const { state, actions } = useConfirmSlideover();
 * // state.open, state.title, state.onConfirm, ...
 */
export function ConfirmSlideover({
  title = '确认操作',
  content,
  renderContent,
  children,
  onConfirm,
  onCancel,
  confirmText = '确认',
  cancelText = '取消',
  confirmLoading = false,
  danger = false,
  placement = 'right',
  width = 400,
  height = 400,
  open: controlledOpen,
  onOpenChange,
  footer,
}: ConfirmSlideoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  // 支持受控和非受控模式
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isControlled) {
      onOpenChange?.(nextOpen);
    } else {
      setInternalOpen(nextOpen);
    }
  };

  const handleConfirm = () => {
    onConfirm();
    handleOpenChange(false);
  };

  const handleCancel = () => {
    onCancel?.();
    handleOpenChange(false);
  };

  const defaultFooter = (
    <Space>
      <Button onClick={handleCancel}>{cancelText}</Button>
      <Button
        type="primary"
        danger={danger}
        loading={confirmLoading}
        onClick={handleConfirm}
      >
        {confirmText}
      </Button>
    </Space>
  );

  return (
    <Drawer
      title={title}
      placement={placement}
      width={placement === 'left' || placement === 'right' ? width : undefined}
      height={placement === 'top' || placement === 'bottom' ? height : undefined}
      open={open}
      onClose={handleCancel}
      footer={footer ?? defaultFooter}
      destroyOnClose
    >
      {renderContent ? renderContent() : content ? <Text>{content}</Text> : children ? children : null}
    </Drawer>
  );
}

// useConfirmSlideover hook - 提供受控的确认抽屉状态
export interface ConfirmSlideoverState extends Omit<ConfirmSlideoverProps, 'open' | 'onOpenChange'> {
  open: boolean;
}

export interface ConfirmSlideoverActions {
  open: (props?: Partial<Omit<ConfirmSlideoverProps, 'open' | 'onOpenChange'>>) => void;
  close: () => void;
}

export function useConfirmSlideover(): {
  state: ConfirmSlideoverState;
  actions: ConfirmSlideoverActions;
} {
  const [state, setState] = useState<ConfirmSlideoverState>({
    open: false,
    title: '确认操作',
    onConfirm: () => {},
  });

  const actions: ConfirmSlideoverActions = {
    open: (props = {}) => {
      setState((prev) => ({
        ...prev,
        ...props,
        open: true,
      }));
    },
    close: () => {
      setState((prev) => ({ ...prev, open: false }));
    },
  };

  return { state, actions };
}
