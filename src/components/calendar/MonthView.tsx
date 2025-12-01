import { DndContext } from '@dnd-kit/core'
import { addMonths, format, isSameDay, isSameMonth, isWithinInterval, startOfDay } from 'date-fns'
import { useState } from 'react'
import { useTaskContext } from '../../context/TaskContext'
import { useCalendarGrid } from '../../hooks/useCalendarGrid'
import { useDateSelection } from '../../hooks/useDateSelection'
import { useFilteredTasks } from '../../hooks/useFilteredTasks'
import { useTaskDrag } from '../../hooks/useTaskDrag'
import { useTaskSegments } from '../../hooks/useTaskSegments'
import type { Task } from '../../types'
import { DayCell } from './DayCell'
import { TaskModal } from '../task/TaskModal'

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `task-${Math.random().toString(36).slice(2, 10)}`

export function MonthView() {
  const { tasks, filters, addTask, updateTask, deleteTask } = useTaskContext()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [creationRange, setCreationRange] = useState<{ startDate: string; endDate: string } | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const { days, weekdayLabels, monthStart } = useCalendarGrid(currentMonth)
  const filteredTasks = useFilteredTasks(tasks, filters)
  const { segments: tasksByDay, totals: categoryTotals } = useTaskSegments(filteredTasks)
  const { sensors, handleDragEnd } = useTaskDrag(tasks, updateTask)
  const today = startOfDay(new Date())

  const { selectionRange, handleMouseDown, handleMouseEnter } = useDateSelection((range) =>
    setCreationRange({
      startDate: format(range.start, 'yyyy-MM-dd'),
      endDate: format(range.end, 'yyyy-MM-dd'),
    }),
  )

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

  const handleDeleteTask = (id: string) => {
    console.log('Deleting task with id:', id  )
    deleteTask(id)
    setEditingTask((prev) => (prev && prev.id === id ? null : prev))
  }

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
          {Object.entries(categoryTotals).map(([category, count]) => (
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
                    onMouseDown={handleMouseDown}
                    onMouseEnter={handleMouseEnter}
                    onTaskEdit={setEditingTask}
                    onTaskDelete={handleDeleteTask}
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
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  )
}
