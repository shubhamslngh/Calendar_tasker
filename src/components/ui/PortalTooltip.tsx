import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface PortalTooltipProps {
  rect: DOMRect
  children: ReactNode
  onMouseEnter: () => void
  onMouseLeave: () => void
}

export function PortalTooltip({ rect, children, onMouseEnter, onMouseLeave }: PortalTooltipProps) {
  const style: CSSProperties = {
    position: 'fixed',
    left: rect.left + rect.width / 2,
    top: rect.top - 12,
    transform: 'translate(-50%, -100%)',
    zIndex: 1000,
    pointerEvents: 'auto',
  }

  return createPortal(
    <div
      style={style}
      className="w-64 z-[9999] rounded-3xl border border-slate-200 bg-white/95 px-4 py-3 text-xs font-medium text-slate-700 shadow-2xl backdrop-blur"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      {children}
    </div>,
    document.body,
  )
}
