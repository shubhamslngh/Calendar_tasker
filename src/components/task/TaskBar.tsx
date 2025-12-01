import { useDraggable } from '@dnd-kit/core'
import type { CSSProperties } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CATEGORY_THEME } from '../../constants/categories'
import type { TaskSegment } from '../../types'
import { formatFullDate } from '../../utils/date'
import { PortalTooltip } from '../ui/PortalTooltip'
import { ResizeHandle } from './ResizeHandle'

const positionStyles: Record<TaskSegment['position'], string> = {
  single: 'rounded-xl',
  start: 'rounded-l-xl rounded-r-none border-r-0 pr-2',
  middle: 'rounded-md border-l-0 border-r-0 px-1',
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
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null)
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const nodeRef = useRef<HTMLDivElement | null>(null)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}-${instanceId}`,
    data: { type: 'TASK', task, sourceDate: instanceId },
  })

  const style: CSSProperties = {}
  if (transform) {
    style.transform = `translate3d(${transform.x}px, ${transform.y}px, 0)`
  }

  const updateAnchorRect = useCallback(() => {
    if (nodeRef.current) {
      setAnchorRect(nodeRef.current.getBoundingClientRect())
    }
  }, [])

  const openTooltip = () => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current)
      hoverTimeout.current = null
    }
    updateAnchorRect()
    setShowTooltip(true)
  }

  const closeTooltip = () => {
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current)
    }
    hoverTimeout.current = setTimeout(() => setShowTooltip(false), 120)
  }

  useEffect(() => {
    if (!showTooltip) return
    updateAnchorRect()
    const handle = () => updateAnchorRect()
    window.addEventListener('resize', handle)
    window.addEventListener('scroll', handle, true)
    return () => {
      window.removeEventListener('resize', handle)
      window.removeEventListener('scroll', handle, true)
    }
  }, [showTooltip, updateAnchorRect])

  useEffect(() => {
    return () => {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current)
    }
  }, [])

  const showLeftHandle = position === 'single' || position === 'start'
  const showRightHandle = position === 'single' || position === 'end'
  const showText = position === 'start' || position === 'single'
  const theme = CATEGORY_THEME[task.category]

  return (
    <div
      ref={(node) => {
        setNodeRef(node)
        nodeRef.current = node
      }}
      {...listeners}
      {...attributes}
      onMouseDown={(event) => event.stopPropagation()}
      onClick={() => {
        if (!isDragging && !showTooltip) {
          onEdit(task)
        }
      }}
      onMouseEnter={openTooltip}
      onMouseLeave={closeTooltip}
      style={style}
      className={`relative flex justify-around gap-0 rounded-xl border bg-gradient-to-r  py-1 text-xs font-semibold shadow-sm transition-all ${theme.gradient} ${theme.border} ${
        positionStyles[position]
      } ${isDragging ? 'scale-[1.02] opacity-70 shadow-lg' : 'hover:shadow-md'}`}
    >
      {showTooltip && anchorRect && (
        <PortalTooltip rect={anchorRect} onMouseEnter={openTooltip} onMouseLeave={closeTooltip}>
          <div>
            <p className="text-base font-semibold text-slate-900">{task.name}</p>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400">{task.category.replace('_', ' ')}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            {formatFullDate(task.startDate)} – {formatFullDate(task.endDate)}
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 text-xs font-semibold">
            <button
              className="text-blue-600 transition hover:text-blue-700"
              onClick={(event) => {
                event.stopPropagation()
                setShowTooltip(false)
                onEdit(task)
              }}
            >
              Edit
            </button>
            <button
              className="text-red-600 transition hover:text-red-700"
              onClick={() => {
                if (window.confirm('Delete this task?')) {
                  onDelete(task.id)
                  setShowTooltip(false)
                }
              }}
            >
              Delete
            </button>
          </div>
        </PortalTooltip>
      )}
      {showLeftHandle && <ResizeHandle taskId={task.id} side="left" instanceId={instanceId} />}
<span className={ `truncate ${showText ? '' : 'opacity-0 pointer-events-none'}` }>
  { task.name }
  </span>
      {showRightHandle && <ResizeHandle taskId={task.id} side="right" instanceId={instanceId} />}
    </div>
  )
}
