import { useState, useEffect } from 'react'
import { Alert } from 'antd'

/**
 * 离线状态指示器
 * 当浏览器处于离线状态时显示警告
 */
export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!isOffline) return null

  return (
    <Alert
      message="当前处于离线模式，部分功能可能不可用"
      type="warning"
      showIcon
      style={{ margin: 8 }}
    />
  )
}

export default OfflineIndicator
