import { addDays, format, isAfter, isSameDay, parseISO } from 'date-fns'
import { useMemo } from 'react'
import type { Task, TaskCategory, TaskSegment } from '../types'

export function useTaskSegments(tasks: Task[]) {
  return useMemo(() => {
    const segments = new Map<string, TaskSegment[]>()
    const totals: Record<TaskCategory, number> = {
      TODO: 0,
      IN_PROGRESS: 0,
      REVIEW: 0,
      COMPLETED: 0,
    }

    tasks.forEach((task) => {
      totals[task.category] += 1
      const start = parseISO(task.startDate)
      const end = parseISO(task.endDate)
      let cursor = start
      while (!isAfter(cursor, end)) {
        let position: TaskSegment['position']
        if (isSameDay(start, end)) {
          position = 'single'
        } else if (isSameDay(cursor, start)) {
          position = 'start'
        } else if (isSameDay(cursor, end)) {
          position = 'end'
        } else {
          position = 'middle'
        }
        const iso = format(cursor, 'yyyy-MM-dd')
        const daySegments = segments.get(iso)
        if (daySegments) {
          daySegments.push({ task, position })
        } else {
          segments.set(iso, [{ task, position }])
        }
        cursor = addDays(cursor, 1)
      }
    })

    return { segments, totals }
  }, [tasks])
}
