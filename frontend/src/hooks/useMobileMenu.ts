import { useState, useCallback } from 'react'
import { useResponsive } from './useResponsive'

/**
 * 移动端菜单状态管理 Hook
 * 与 useResponsive 配合使用
 */
export function useMobileMenu() {
  const { laptop, mobile } = useResponsive()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // 是否使用移动端模式
  const isMobileMode = mobile

  // 是否折叠侧边栏（桌面端）
  const isCollapsed = !laptop

  // 打开移动端菜单
  const openMobileMenu = useCallback(() => {
    setMobileMenuOpen(true)
  }, [])

  // 关闭移动端菜单
  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false)
  }, [])

  // 切换移动端菜单
  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen(prev => !prev)
  }, [])

  return {
    isMobileMode,
    isCollapsed,
    mobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
    toggleMobileMenu,
  }
}
