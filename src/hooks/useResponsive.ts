import { useState, useEffect } from 'react'

export interface Responsive {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  width: number
}

export function useResponsive(): Responsive {
  const [width, setWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  )

  useEffect(() => {
    let rafId: number

    const update = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        setWidth(window.innerWidth)
      })
    }

    update()
    window.addEventListener('resize', update, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', update)
    }
  }, [])

  return {
    width,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
  }
}
