import { useDraggable } from '@dnd-kit/core'
import type { CSSProperties } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { TaskSegment } from '../../types'
import { ResizeHandle } from './ResizeHandle'
import { formatFullDate } from '../../utils/date'

const categoryColors: Record<TaskSegment['task']['category'], string> = {
  TODO: 'from-sky-50 to-sky-100 text-sky-700 border-sky-200',
  IN_PROGRESS: 'from-orange-50 to-orange-100 text-orange-700 border-orange-200',
  REVIEW: 'from-amber-50 to-amber-100 text-amber-700 border-amber-200',
  COMPLETED: 'from-emerald-50 to-emerald-100 text-emerald-700 border-emerald-200',
}

const positionStyles: Record<TaskSegment['position'], string> = {
  single: 'rounded-xl',
  start: 'rounded-l-xl rounded-r-none border-r-0 pr-2',
  middle: 'rounded-none border-l-0 border-r-0 px-1',
  end: 'rounded-r-xl rounded-l-none border-l-0 pl-2',
}

interface TaskBarProps {
  segment: TaskSegment
  instanceId: string
  onEdit: (task: TaskSegment['task']) => void
  onDelete: (taskId: string) => void
}

export function TaskBar({ segment, instanceId, onEdit, onDelete }: TaskBarProps) {
  const { task, position } = segment
  const [showTooltip, setShowTooltip] = useState(false)
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}-${instanceId}`,
    data: { type: 'TASK', task, sourceDate: instanceId },
  })

  const style: CSSProperties = {}
  if (transform) {
    style.transform = `translate3d(${transform.x}px, ${transform.y}px, 0)`
  }

  const openTooltip = () => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current)
      hoverTimeout.current = null
    }
    setShowTooltip(true)
  }

  const closeTooltip = () => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current)
    }
    hoverTimeout.current = setTimeout(() => {
      setShowTooltip(false)
    }, 120)
  }

  useEffect(
    () => () => {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current)
    },
    [],
  )

  const showLeftHandle = position === 'single' || position === 'start'
  const showRightHandle = position === 'single' || position === 'end'

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={() => {
        if (!isDragging) {
          onEdit(task)
        }
      }}
      onMouseEnter={openTooltip}
      onMouseLeave={closeTooltip}
      style={style}
      className={`relative flex items-center gap-2 rounded-xl border bg-gradient-to-r px-2 py-1 text-xs font-semibold shadow-sm transition-all ${categoryColors[task.category]} ${
        positionStyles[position]
      } ${isDragging ? 'scale-[1.02] opacity-70 shadow-lg' : 'hover:shadow-md'}`}
    >
      {showTooltip && (
        <div
          className="absolute -top-2 left-1/2 z-20 flex w-64 -translate-x-1/2 -translate-y-full flex-col gap-2 rounded-3xl border border-slate-200 bg-white/95 px-4 py-3 text-xs font-medium text-slate-700 shadow-2xl backdrop-blur"
          onMouseEnter={openTooltip}
          onMouseLeave={closeTooltip}
        >
          <div>
            <p className="text-base font-semibold text-slate-900">{task.name}</p>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400">{task.category.replace('_', ' ')}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {formatFullDate(task.startDate)} – {formatFullDate(task.endDate)}
          </div>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              if (window.confirm('Delete this task?')) {
                onDelete(task.id)
              }
            }}
            className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-red-600 transition hover:border-red-300 hover:bg-red-50"
          >
            Delete Task
          </button>
        </div>
      )}
      {showLeftHandle && <ResizeHandle taskId={task.id} side="left" instanceId={instanceId} />}
      <span className="truncate">{task.name}</span>
      {showRightHandle && <ResizeHandle taskId={task.id} side="right" instanceId={instanceId} />}
    </div>
  )
}
