import { useTaskContext } from '../../context/TaskContext'
import type { TaskCategory } from '../../types'

const categoryOptions: TaskCategory[] = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']
const weekOptions = [1, 2, 3] as const

const categoryStyles: Record<
  TaskCategory,
  { dot: string; active: string; inactive: string; label: string }
> = {
  TODO: {
    dot: 'bg-sky-400',
    active: 'bg-sky-600 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'To Do',
  },
  IN_PROGRESS: {
    dot: 'bg-orange-400',
    active: 'bg-orange-500 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'In Progress',
  },
  REVIEW: {
    dot: 'bg-amber-400',
    active: 'bg-amber-500 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'Review',
  },
  COMPLETED: {
    dot: 'bg-emerald-400',
    active: 'bg-emerald-500 text-white shadow',
    inactive: 'border border-slate-200 text-slate-600 hover:border-slate-400',
    label: 'Completed',
  },
}

export function FilterPanel() {
  const { filters, setFilters } = useTaskContext()

  const toggleCategory = (category: TaskCategory) => {
    const categories = filters.categories.includes(category)
      ? filters.categories.filter((item) => item !== category)
      : [...filters.categories, category]
    setFilters({ ...filters, categories })
  }

  const toggleWeeks = (value: (typeof weekOptions)[number]) => {
    setFilters({ ...filters, weeksRange: filters.weeksRange === value ? null : value })
  }

  const resetFilters = () => {
    setFilters({ categories: [], weeksRange: null, search: '' })
  }

  const hasFilters = filters.categories.length > 0 || filters.weeksRange !== null || filters.search.trim() !== ''

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-4 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">Filters</h2>
        <p className="text-sm text-slate-500">Refine what shows up on the calendar.</p>
      </div>
      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Search</h3>
        <input
          type="text"
          placeholder="Find tasks..."
          value={filters.search}
          onChange={(event) => setFilters({ ...filters, search: event.target.value })}
          className="mt-3 w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Categories</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {categoryOptions.map((category) => {
            const active = filters.categories.includes(category)
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleCategory(category)}
                className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide transition ${
                  active ? categoryStyles[category].active : categoryStyles[category].inactive
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${categoryStyles[category].dot}`} />
                {categoryStyles[category].label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Time range</h3>
        <div className="mt-3 flex flex-col gap-2">
          {weekOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => toggleWeeks(option)}
              className={`rounded border px-3 py-2 text-left text-sm font-medium transition ${
                filters.weeksRange === option
                  ? 'border-blue-500 bg-blue-50 text-blue-600'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Within {option} week{option > 1 ? 's' : ''}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!hasFilters}
        onClick={resetFilters}
        className="mt-auto rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Reset filters
      </button>
    </div>
  )
}
