import { useState, useRef, useCallback, useEffect } from 'react'

interface Size {
  width: number
  height: number
}

export function useElementSize<T extends HTMLElement = HTMLElement>() {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })
  const ref = useRef<T>(null)
  const raf = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const THRESHOLD = 2
    const update = () => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => {
        setSize((prev) => {
          const w = Math.round(el.clientWidth)
          const h = Math.round(el.clientHeight)
          if (Math.abs(prev.width - w) <= THRESHOLD && Math.abs(prev.height - h) <= THRESHOLD) return prev
          return { width: w, height: h }
        })
      })
    }
    update()
    const ob = new ResizeObserver(update)
    ob.observe(el)
    return () => {
      cancelAnimationFrame(raf.current)
      ob.disconnect()
    }
  }, [])

  const getInnerSize = useCallback((element: HTMLElement) => {
    const style = window.getComputedStyle(element)
    return {
      width: element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
      height: element.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    }
  }, [])

  // Remove duplicate width and height spreading
  return { ref, ...size, getInnerSize }
}
