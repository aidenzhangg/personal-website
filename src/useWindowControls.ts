import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react'

type Position = { x: number; y: number; width: number }
type FocusSpot = { index: number; label: string }
const focusLabel = (element: HTMLElement) => `${element.tagName}:${element.getAttribute('aria-label') || element.textContent}`
const focusable = (frame: HTMLElement | null) => frame ? [...frame.querySelectorAll<HTMLElement>('a[href],button,input,textarea,select,summary,[tabindex]')] : []
export function useWindowControls() {
  const frame = useRef<HTMLElement>(null)
  const taskButton = useRef<HTMLButtonElement>(null)
  const lastFocused = useRef<HTMLElement | null>(null)
  const focusSpot = useRef<FocusSpot | null>(null)
  const returnFocus = useRef(false)
  const [position, setPosition] = useState<Position | null>(null)
  const [maximized, setMaximized] = useState(true)
  const [visible, setVisible] = useState(true)
  const [minimized, setMinimized] = useState(false)
  const [minimizing, setMinimizing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; left: number; top: number; width: number; pointer: number } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  function constrain(x: number, y: number, width: number): Position {
    const nextWidth = Math.min(width, window.innerWidth - 20)
    return { x: Math.max(0, Math.min(x, window.innerWidth - nextWidth)), y: Math.max(0, Math.min(y, window.innerHeight - 250)), width: nextWidth }
  }
  useEffect(() => {
    const resize = () => { if (window.innerWidth < 768) setPosition(null); else setPosition(p => p ? constrain(p.x, p.y, p.width) : null) }
    window.addEventListener('resize', resize)
    return () => { window.removeEventListener('resize', resize); window.clearTimeout(timer.current) }
  }, [])
  // Minimizing unmounts the window, so hand keyboard focus to its taskbar button and bring it back on reopen.
  useEffect(() => {
    if (minimized) { taskButton.current?.focus({ preventScroll: true }); return }
    if (!returnFocus.current) return
    returnFocus.current = false
    const spot = focusSpot.current
    const match = spot ? focusable(frame.current)[spot.index] : undefined
    const opensKeyboard = match?.matches('input,textarea') && window.matchMedia('(pointer: coarse)').matches
    if (spot && match && focusLabel(match) === spot.label && !opensKeyboard) match.focus()
    else frame.current?.querySelector<HTMLElement>('.win-titlebar')?.focus({ preventScroll: true })
  }, [minimized])
  function trackFocus(event: FocusEvent<HTMLElement>) { lastFocused.current = event.target }
  function reopen() { returnFocus.current = true; restore() }
  function restore() { window.clearTimeout(timer.current); setMinimizing(false); setMinimized(false); setVisible(true) }
  function minimize() {
    if (minimizing || !visible) return
    window.clearTimeout(timer.current)
    const element = lastFocused.current
    const index = element ? focusable(frame.current).indexOf(element) : -1
    focusSpot.current = element && index >= 0 ? { index, label: focusLabel(element) } : null
    setDragging(false); drag.current = null
    setMinimized(true); setMinimizing(true)
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200
    timer.current = window.setTimeout(() => { setVisible(false); setMinimized(true); setMinimizing(false) }, duration)
  }
  function close() { window.clearTimeout(timer.current); setVisible(false); setMinimized(false); setMinimizing(false); setDragging(false); drag.current = null }
  function pointerDown(event: PointerEvent<HTMLElement>) {
    if (maximized || window.innerWidth < 768 || event.button !== 0 || (event.target as HTMLElement).closest('button,a,input')) return
    const rect = frame.current?.getBoundingClientRect()
    if (!rect) return
    event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: rect.width, pointer: event.pointerId }
    setPosition(constrain(rect.left, rect.top, rect.width)); setDragging(true)
  }
  function pointerMove(event: PointerEvent<HTMLElement>) {
    const start = drag.current
    if (!start || event.pointerId !== start.pointer) return
    setPosition(constrain(start.left + event.clientX - start.x, start.top + event.clientY - start.y, start.width))
  }
  function pointerUp(event: PointerEvent<HTMLElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    drag.current = null; setDragging(false)
  }
  function keyDown(event: KeyboardEvent<HTMLElement>) {
    if (!event.altKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key) || maximized || window.innerWidth < 768) return
    const rect = frame.current?.getBoundingClientRect()
    if (!rect) return
    event.preventDefault()
    setPosition(constrain(rect.left + (event.key === 'ArrowLeft' ? -20 : event.key === 'ArrowRight' ? 20 : 0), rect.top + (event.key === 'ArrowUp' ? -20 : event.key === 'ArrowDown' ? 20 : 0), rect.width))
  }
  const style: CSSProperties | undefined = position && !maximized ? { position: 'fixed', left: position.x, top: position.y, width: position.width, maxHeight: `calc(100dvh - ${position.y + 60}px)`, margin: 0, zIndex: 3 } : undefined
  return { frame, taskButton, trackFocus, reopen, maximized, toggleMaximized: () => setMaximized(value => !value), visible, minimized, minimizing, dragging, floating: !!position && !maximized, style, restore, minimize, close, pointerDown, pointerMove, pointerUp, keyDown }
}
