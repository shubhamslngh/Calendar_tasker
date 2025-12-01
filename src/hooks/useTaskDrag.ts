import { PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import { useCallback } from 'react'
import type { Task } from '../types'

export function useTaskDrag(tasks: Task[], updateTask: (task: Task) => void) {
  const sensors = useSensors(useSensor(PointerSensor))

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || typeof over.id !== 'string' || !over.id.startsWith('day-')) return
      const dropIso = over.id.replace('day-', '')
      const dropDate = parseISO(dropIso)
      const activeType = active.data.current?.type

      if (activeType === 'TASK') {
        const task = active.data.current?.task as Task | undefined
        const sourceIso = active.data.current?.sourceDate as string | undefined
        if (!task) return
        const sourceDate = sourceIso ? parseISO(sourceIso) : parseISO(task.startDate)
        const offset = differenceInCalendarDays(sourceDate, parseISO(task.startDate))
        const duration = differenceInCalendarDays(parseISO(task.endDate), parseISO(task.startDate))
        const newStart = addDays(dropDate, -offset)
        updateTask({
          ...task,
          startDate: format(newStart, 'yyyy-MM-dd'),
          endDate: format(addDays(newStart, duration), 'yyyy-MM-dd'),
        })
      } else if (activeType === 'RESIZE') {
        const { taskId, side } = active.data.current as { taskId: string; side: 'left' | 'right' }
        const task = tasks.find((item) => item.id === taskId)
        if (!task) return
        const start = parseISO(task.startDate)
        const end = parseISO(task.endDate)
        if (side === 'left') {
          if (dropDate > end) return
          updateTask({ ...task, startDate: format(dropDate, 'yyyy-MM-dd') })
        } else {
          if (dropDate < start) return
          updateTask({ ...task, endDate: format(dropDate, 'yyyy-MM-dd') })
        }
      }
    },
    [tasks, updateTask],
  )

  return { sensors, handleDragEnd }
}
