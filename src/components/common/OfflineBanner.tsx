import React from 'react'
import { Alert } from 'antd'
import { useOffline } from '@/hooks/useOffline'

interface OfflineBannerProps {
  style?: React.CSSProperties
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ style }) => {
  const { isOnline } = useOffline()

  if (isOnline) return null

  return (
    <Alert
      message="当前处于离线状态，部分功能可能不可用"
      type="warning"
      showIcon
      closable={false}
      style={{ margin: '8px 16px', ...style }}
    />
  )
}

export default OfflineBanner
