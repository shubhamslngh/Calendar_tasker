import type { TaskCategory } from '../types'

export const CATEGORY_LIST: TaskCategory[] = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']

export const CATEGORY_THEME: Record<
  TaskCategory,
  {
    dot: string
    active: string
    inactive: string
    label: string
    gradient: string
    border: string
  }
> = {
  TODO: {
    dot: 'bg-sky-400',
    active: 'bg-sky-600 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'To Do',
    gradient: 'from-sky-50 to-sky-100',
    border: 'border-sky-200 text-sky-700',
  },
  IN_PROGRESS: {
    dot: 'bg-orange-400',
    active: 'bg-orange-500 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'In Progress',
    gradient: 'from-orange-50 to-orange-100',
    border: 'border-orange-200 text-orange-700',
  },
  REVIEW: {
    dot: 'bg-amber-400',
    active: 'bg-amber-500 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'Review',
    gradient: 'from-amber-50 to-amber-100',
    border: 'border-amber-200 text-amber-700',
  },
  COMPLETED: {
    dot: 'bg-emerald-400',
    active: 'bg-emerald-500 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'Completed',
    gradient: 'from-emerald-50 to-emerald-100',
    border: 'border-emerald-200 text-emerald-700',
  },
}
