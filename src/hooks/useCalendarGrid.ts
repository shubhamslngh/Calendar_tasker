import { addDays, endOfMonth, endOfWeek, isAfter, startOfMonth, startOfWeek } from 'date-fns'
import { useMemo } from 'react'

export function useCalendarGrid(currentMonth: Date) {
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

  const days = useMemo(() => {
    const grid: Date[] = []
    let cursor = calendarStart
    while (!isAfter(cursor, calendarEnd)) {
      grid.push(cursor)
      cursor = addDays(cursor, 1)
    }
    return grid
  }, [calendarStart, calendarEnd])

  const weekdayLabels = useMemo(() => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], [])

  return { days, weekdayLabels, monthStart }
}
