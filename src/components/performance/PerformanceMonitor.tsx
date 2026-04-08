import React from 'react'
import { useWebVitals } from '@/hooks/useWebVitals'

interface Props {
  children: React.ReactNode
}

export function PerformanceMonitor({ children }: Props) {
  useWebVitals((metric) => {
    // 发送到监控服务
    if (metric.rating === 'poor') {
      console.warn('[Performance Poor]', metric.name, metric.value)
    }
  })

  return <>{children}</>
}
