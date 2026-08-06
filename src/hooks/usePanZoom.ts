import { useCallback, useEffect, useRef, useState } from 'react'

interface PanZoomState {
  x: number
  y: number
  scale: number
}

const MIN_SCALE = 0.35
const MAX_SCALE = 2.5

export function usePanZoom() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState<PanZoomState>({ x: 0, y: 0, scale: 0.85 })
  const dragging = useRef(false)
  const lastPoint = useRef({ x: 0, y: 0 })

  const resetView = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 0.85 })
  }, [])

  const zoomBy = useCallback((delta: number, originX?: number, originY?: number) => {
    setTransform((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * delta))
      if (originX === undefined || originY === undefined) {
        return { ...prev, scale: nextScale }
      }
      // Zoom toward cursor
      const ratio = nextScale / prev.scale
      return {
        scale: nextScale,
        x: originX - (originX - prev.x) * ratio,
        y: originY - (originY - prev.y) * ratio,
      }
    })
  }, [])

  const zoomIn = useCallback(() => zoomBy(1.12), [zoomBy])
  const zoomOut = useCallback(() => zoomBy(1 / 1.12), [zoomBy])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const ox = e.clientX - rect.left
      const oy = e.clientY - rect.top
      // Soften trackpad/mouse wheel so small scrolls don't jump
      const intensity = Math.min(1, Math.abs(e.deltaY) / 100)
      const step = 1 + 0.035 * intensity
      const factor = e.deltaY < 0 ? step : 1 / step
      zoomBy(factor, ox, oy)
    }

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-no-pan]')) return
      e.preventDefault()
      window.getSelection()?.removeAllRanges()
      dragging.current = true
      lastPoint.current = { x: e.clientX, y: e.clientY }
      el.setPointerCapture(e.pointerId)
      el.classList.add('is-panning')
    }

    const onSelectStart = (e: Event) => {
      e.preventDefault()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging.current) return
      const dx = e.clientX - lastPoint.current.x
      const dy = e.clientY - lastPoint.current.y
      lastPoint.current = { x: e.clientX, y: e.clientY }
      setTransform((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }))
    }

    const onPointerUp = (e: PointerEvent) => {
      dragging.current = false
      el.releasePointerCapture(e.pointerId)
      el.classList.remove('is-panning')
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerUp)
    el.addEventListener('selectstart', onSelectStart)

    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerUp)
      el.removeEventListener('selectstart', onSelectStart)
    }
  }, [zoomBy])

  return {
    containerRef,
    transform,
    zoomIn,
    zoomOut,
    resetView,
  }
}
