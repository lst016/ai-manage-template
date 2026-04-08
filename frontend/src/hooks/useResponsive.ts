import { useBreakpoint } from 'antd'

/**
 * 响应式断点 Hook
 * 基于 antd 的 useBreakpoint
 * 
 * 断点定义（antd 默认）：
 * - xs: < 576px
 * - sm: ≥ 576px
 * - md: ≥ 768px
 * - lg: ≥ 992px
 * - xl: ≥ 1200px
 * - xxl: ≥ 1600px
 */
export function useResponsive() {
  const screens = useBreakpoint()

  return {
    // 极小屏幕（手机）
    xs: screens.xs ?? false,
    // 小屏幕（手机横屏/大手机）
    sm: screens.sm ?? false,
    // 中等屏幕（平板）
    md: screens.md ?? false,
    // 大屏幕（笔记本）
    lg: screens.lg ?? false,
    // 超大屏幕（桌面）
    xl: screens.xl ?? false,
    // 超超大屏幕（大桌面）
    xxl: screens.xxl ?? false,
    
    // 组合断点
    mobile: (screens.xs ?? false) || (screens.sm ?? false),
    tablet: (screens.md ?? false) || (screens.lg ?? false),
    laptop: screens.lg ?? false,
    desktop: screens.xl ?? false,
    wide: screens.xxl ?? false,
    
    // 是否处于移动端模式
    isMobile: (screens.xs ?? false) || (screens.sm ?? false),
    isTablet: (screens.md ?? false) || (screens.lg ?? false),
    isDesktop: !( (screens.xs ?? false) || (screens.sm ?? false) ),
  }
}
