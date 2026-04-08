import { useEffect } from 'react'
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals'

export function useWebVitals(onReport?: (metric: any) => void) {
  useEffect(() => {
    const report = (metric: any) => {
      console.log('[Web Vitals]', metric)
      onReport?.(metric)
    }

    onCLS(report)
    onFCP(report)
    onINP(report)
    onLCP(report)
    onTTFB(report)
  }, [onReport])
}
