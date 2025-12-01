import { useCallback, useEffect, useMemo, useState } from 'react'

interface SelectionRange {
  start: Date
  end: Date
}

export function useDateSelection(onComplete: (range: SelectionRange) => void) {
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState<Date | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null)

  const selectionRange = useMemo(() => {
    if (!selectionStart || !selectionEnd) return null
    const startTime = Math.min(selectionStart.getTime(), selectionEnd.getTime())
    const endTime = Math.max(selectionStart.getTime(), selectionEnd.getTime())
    return { start: new Date(startTime), end: new Date(endTime) }
  }, [selectionStart, selectionEnd])

  const reset = useCallback(() => {
    setIsSelecting(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }, [])

  const finalize = useCallback(() => {
    if (selectionRange) {
      onComplete(selectionRange)
    }
    reset()
  }, [selectionRange, onComplete, reset])

  useEffect(() => {
    if (!isSelecting) return
    const handleMouseUp = () => finalize()
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [isSelecting, finalize])

  const handleMouseDown = useCallback((date: Date) => {
    setIsSelecting(true)
    setSelectionStart(date)
    setSelectionEnd(date)
  }, [])

  const handleMouseEnter = useCallback(
    (date: Date) => {
      if (!isSelecting) return
      setSelectionEnd(date)
    },
    [isSelecting],
  )

  return {
    selectionRange,
    isSelecting,
    handleMouseDown,
    handleMouseEnter,
  }
}
