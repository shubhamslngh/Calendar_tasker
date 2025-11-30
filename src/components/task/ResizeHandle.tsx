import { useDraggable } from '@dnd-kit/core'
import type { CSSProperties } from 'react'

interface ResizeHandleProps {
  taskId: string
  side: 'left' | 'right'
  instanceId: string
}

export function ResizeHandle({ taskId, side, instanceId }: ResizeHandleProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `resize-${taskId}-${side}-${instanceId}`,
    data: { type: 'RESIZE', taskId, side },
  })

  const style: CSSProperties = {}
  if (transform) {
    style.transform = `translate3d(${transform.x}px, ${transform.y}px, 0)`
  }

  return (
    <span
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onMouseDown={(event) => event.stopPropagation()}
      style={style}
      className={`flex h-full w-1.5 cursor-ew-resize items-center justify-center rounded ${
        isDragging ? 'bg-slate-900' : 'bg-white/80'
      }`}
    />
  )
}
