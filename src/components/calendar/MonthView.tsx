import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTaskContext } from '../../context/TaskContext'
import type { Task, TaskCategory, TaskSegment } from '../../types'
import { DayCell } from './DayCell'
import { TaskModal } from '../task/TaskModal'

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `task-${Math.random().toString(36).slice(2, 10)}`

export function MonthView() {
  const { tasks, filters, addTask, updateTask, deleteTask } = useTaskContext()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState<Date | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null)
  const [creationRange, setCreationRange] = useState<{ startDate: string; endDate: string } | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const sensors = useSensors(useSensor(PointerSensor))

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

  const today = startOfDay(new Date())

  const filteredTasks = useMemo(() => {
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

  const tasksByDay = useMemo(() => {
    const map = new Map<string, TaskSegment[]>()
    filteredTasks.forEach((task) => {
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
        const entry = map.get(iso)
        if (entry) {
          entry.push({ task, position })
        } else {
          map.set(iso, [{ task, position }])
        }
        cursor = addDays(cursor, 1)
      }
    })
    return map
  }, [filteredTasks])

  const selectionRange = useMemo(() => {
    if (!selectionStart || !selectionEnd) return null
    const startTime = Math.min(selectionStart.getTime(), selectionEnd.getTime())
    const endTime = Math.max(selectionStart.getTime(), selectionEnd.getTime())
    return { start: new Date(startTime), end: new Date(endTime) }
  }, [selectionStart, selectionEnd])

  const resetSelection = useCallback(() => {
    setIsSelecting(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }, [])

  const finalizeSelection = useCallback(() => {
    if (selectionRange) {
      setCreationRange({
        startDate: format(selectionRange.start, 'yyyy-MM-dd'),
        endDate: format(selectionRange.end, 'yyyy-MM-dd'),
      })
    }
    resetSelection()
  }, [selectionRange, resetSelection])

  useEffect(() => {
    if (!isSelecting) return
    const handleMouseUp = () => finalizeSelection()
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [isSelecting, finalizeSelection])

  const handleDayMouseDown = (date: Date) => {
    setIsSelecting(true)
    setSelectionStart(date)
    setSelectionEnd(date)
  }

  const handleDayMouseEnter = (date: Date) => {
    if (!isSelecting) return
    setSelectionEnd(date)
  }

  const handleDragEnd = (event: DragEndEvent) => {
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
        if (isAfter(dropDate, end)) return
        updateTask({ ...task, startDate: format(dropDate, 'yyyy-MM-dd') })
      } else {
        if (isBefore(dropDate, start)) return
        updateTask({ ...task, endDate: format(dropDate, 'yyyy-MM-dd') })
      }
    }
  }

  const handleCreateTask = (data: Omit<Task, 'id'>) => {
    const task: Task = { ...data, id: createId() }
    addTask(task)
    setCreationRange(null)
  }

  const handleUpdateTask = (data: Omit<Task, 'id'> & { id?: string }) => {
    if (!data.id) return
    updateTask(data as Task)
    setEditingTask(null)
  }

  const weekdayLabels = useMemo(
    () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    [],
  )

  const categoryChips = useMemo(() => {
    const base: Record<TaskCategory, number> = {
      TODO: 0,
      IN_PROGRESS: 0,
      REVIEW: 0,
      COMPLETED: 0,
    }
    filteredTasks.forEach((task) => {
      base[task.category] += 1
    })
    return base
  }, [filteredTasks])

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="rounded-2xl border border-white/60 bg-gradient-to-r from-blue-600/90 via-indigo-500/90 to-purple-500/90 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-widest text-white/80">Sprint Calendar</p>
            <h2 className="text-3xl font-black tracking-tight">{format(currentMonth, 'MMMM yyyy')}</h2>
            <p className="text-sm text-white/80">Drag-select days to add work, then move or resize tasks freely.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-white/20"
              onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
            >
              ← Previous
            </button>
            <button
              type="button"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow"
              onClick={() => setCurrentMonth(new Date())}
            >
              Today
            </button>
            <button
              type="button"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-white/20"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            >
              Next →
            </button>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Object.entries(categoryChips).map(([category, count]) => (
            <div
              key={category}
              className="rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-sm font-semibold capitalize tracking-wide text-white"
            >
              <span className="text-xs uppercase text-white/60">{category.replace('_', ' ')}</span>
              <div className="text-2xl font-black">{count}</div>
            </div>
          ))}
        </div>
      </div>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 flex-col rounded-3xl border border-slate-100 bg-white shadow-xl">
          <div className="grid grid-cols-7 rounded-t-3xl border-b border-slate-100 bg-slate-50 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
            {weekdayLabels.map((label) => (
              <div key={label} className="px-2 py-3">
                {label}
              </div>
            ))}
          </div>
          <div className="flex-1 overflow-y-visible overflow-x-auto rounded-b-3xl">
            <div className="grid min-w-[720px] grid-cols-7 gap-px rounded-b-3xl bg-slate-100/60 p-1">
              {days.map((date) => {
                const iso = format(date, 'yyyy-MM-dd')
                const isSelected = selectionRange
                  ? isWithinInterval(date, { start: selectionRange.start, end: selectionRange.end })
                  : false
                const dayTasks = tasksByDay.get(iso) ?? []
                const todayFlag = isSameDay(date, today)

                return (
                  <DayCell
                    key={iso}
                    date={date}
                    iso={iso}
                    tasks={dayTasks}
                    isCurrentMonth={isSameMonth(date, monthStart)}
                    isSelected={isSelected}
                    isToday={todayFlag}
                    onMouseDown={handleDayMouseDown}
                    onMouseEnter={handleDayMouseEnter}
                  onTaskEdit={setEditingTask}
                  onTaskDelete={(id) => deleteTask(id)}
                  onOutsideMonthSelect={setCurrentMonth}
                />
              )
            })}
            </div>
          </div>
        </div>
      </DndContext>

      {creationRange && (
        <TaskModal
          open
          onClose={() => setCreationRange(null)}
          onSave={(data) => handleCreateTask(data)}
          defaultStartDate={creationRange.startDate}
          defaultEndDate={creationRange.endDate}
        />
      )}

      {editingTask && (
        <TaskModal
          open
          initialTask={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleUpdateTask}
          onDelete={(id) => {
            deleteTask(id)
            setEditingTask(null)
          }}
        />
      )}
    </div>
  )
}
