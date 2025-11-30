import { useDroppable } from '@dnd-kit/core'
import { format } from 'date-fns'
import type { TaskSegment } from '../../types'
import { TaskBar } from '../task/TaskBar'

interface DayCellProps {
  date: Date
  iso: string
  isCurrentMonth: boolean
  isSelected: boolean
  isToday: boolean
  onMouseDown: (date: Date) => void
  onMouseEnter: (date: Date) => void
  tasks: TaskSegment[]
  onTaskEdit: (task: TaskSegment['task']) => void
  onTaskDelete: (taskId: string) => void
  onOutsideMonthSelect: (date: Date) => void
}

export function DayCell({
  date,
  iso,
  isCurrentMonth,
  isSelected,
  isToday,
  onMouseDown,
  onMouseEnter,
  tasks,
  onTaskEdit,
  onTaskDelete,
  onOutsideMonthSelect,
}: DayCellProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `day-${iso}`,
    data: { date: iso },
  })

  const dayNumber = format(date, 'd')
  const baseColor = isSelected
    ? 'border-blue-400 bg-gradient-to-br from-blue-50 to-blue-100'
    : isCurrentMonth
      ? 'border-transparent bg-white'
      : 'border-slate-200 bg-slate-100'
  const hoverColor = isOver ? 'ring-2 ring-blue-400 shadow-lg' : ''
  const muted = isCurrentMonth ? '' : 'text-slate-400 opacity-70'
  const weekend = date.getDay() === 0 || date.getDay() === 6

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[120px] flex-col rounded-xl border p-3 text-sm shadow-sm transition hover:-translate-y-[1px] hover:shadow-md ${baseColor} ${hoverColor} ${muted} ${
        weekend ? 'bg-slate-50' : ''
      }`}
      onMouseDown={(event) => {
        event.preventDefault()
        if (!isCurrentMonth) {
          onOutsideMonthSelect(date)
          return
        }
        onMouseDown(date)
      }}
      onMouseEnter={() => {
        if (!isCurrentMonth) return
        onMouseEnter(date)
      }}
    >
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className={`${weekend ? 'text-rose-400' : 'text-slate-500'}`}>{format(date, 'EEE')}</span>
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${
            isToday ? 'bg-blue-600 text-white' : 'text-slate-600'
          }`}
        >
          {dayNumber}
        </span>
      </div>
      <div className="mt-2 flex flex-col gap-1">
        {tasks.map((segment, index) => (
          <TaskBar
            key={`${segment.task.id}-${iso}-${index}`}
            segment={segment}
            instanceId={iso}
            onEdit={onTaskEdit}
            onDelete={onTaskDelete}
          />
        ))}
      </div>
    </div>
  )
}
