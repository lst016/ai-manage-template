import { useRef, useCallback, useEffect } from 'react'

export function useResizable(onResize: (deltaY: number) => void) {
  const startY = useRef(0)
  const moveEl = useRef<HTMLElement | null>(null)

  const updateHeight = useCallback(
    (e: MouseEvent) => {
      onResize(startY.current - e.clientY)
    },
    [onResize]
  )

  const stopResize = useCallback(() => {
    document.removeEventListener('mousemove', updateHeight)
    document.removeEventListener('mouseup', stopResize)
  }, [updateHeight])

  const startResize = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return
      const el = moveEl.current
      if (el) {
        const rect = el.getBoundingClientRect()
        startY.current = rect.top
        document.addEventListener('mousemove', updateHeight)
        document.addEventListener('mouseup', stopResize)
      }
    },
    [updateHeight, stopResize]
  )

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', updateHeight)
      document.removeEventListener('mouseup', stopResize)
    }
  }, [updateHeight, stopResize])

  return { moveEl, startResize }
}
