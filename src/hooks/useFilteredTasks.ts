import { addDays, isAfter, isBefore, parseISO, startOfDay } from 'date-fns'
import { useMemo } from 'react'
import type { Task, TaskFilters } from '../types'

export function useFilteredTasks(tasks: Task[], filters: TaskFilters) {
  const today = startOfDay(new Date())

  return useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase()

    return tasks.filter((task) => {
      if (filters.categories.length && !filters.categories.includes(task.category)) return false

      if (filters.weeksRange) {
        const taskStart = parseISO(task.startDate)
        const rangeEnd = addDays(today, filters.weeksRange * 7)
        if (isBefore(taskStart, today) || isAfter(taskStart, rangeEnd)) return false
      }

      if (searchTerm && !task.name.toLowerCase().includes(searchTerm)) return false
      return true
    })
  }, [tasks, filters, today])
}
