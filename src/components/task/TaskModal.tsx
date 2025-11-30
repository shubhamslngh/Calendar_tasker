import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Task, TaskCategory } from '../../types'
import { formatFullDate } from '../../utils/date'

interface TaskModalProps {
  open: boolean
  onClose: () => void
  onSave: (task: Omit<Task, 'id'> & { id?: string }) => void
  onDelete?: (taskId: string) => void
  initialTask?: Task
  defaultStartDate?: string
  defaultEndDate?: string
}

const categories: TaskCategory[] = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED']

export function TaskModal({
  open,
  onClose,
  onSave,
  onDelete,
  initialTask,
  defaultStartDate,
  defaultEndDate,
}: TaskModalProps) {
  const [name, setName] = useState(initialTask?.name ?? '')
  const [category, setCategory] = useState<TaskCategory>(initialTask?.category ?? 'TODO')
  const [startDate, setStartDate] = useState(initialTask?.startDate ?? defaultStartDate ?? '')
  const [endDate, setEndDate] = useState(initialTask?.endDate ?? defaultEndDate ?? '')
  const [showStartPicker, setShowStartPicker] = useState(false)
  const [showEndPicker, setShowEndPicker] = useState(false)

  useEffect(() => {
    if (open) {
      setName(initialTask?.name ?? '')
      setCategory(initialTask?.category ?? 'TODO')
      setStartDate(initialTask?.startDate ?? defaultStartDate ?? '')
      setEndDate(initialTask?.endDate ?? defaultEndDate ?? '')
      setShowStartPicker(false)
      setShowEndPicker(false)
    }
  }, [open, initialTask, defaultStartDate, defaultEndDate])

  const isEditing = Boolean(initialTask)
  const canSave = useMemo(() => name.trim().length > 0 && startDate !== '' && endDate !== '', [name, startDate, endDate])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!canSave) return
    onSave({ id: initialTask?.id, name: name.trim(), category, startDate, endDate })
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-semibold">{isEditing ? 'Update Task' : 'Create Task'}</h2>
            <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Task Name</label>
                <input
                  className="rounded border px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="What needs to be done?"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-600">Category</label>
                <select
                  className="rounded border px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as TaskCategory)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-slate-600">Start date</label>
                  {showStartPicker ? (
                    <input
                      type="date"
                      autoFocus
                      className="rounded border px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      value={startDate}
                      onChange={(event) => {
                        const next = event.target.value
                        setStartDate(next)
                        if (endDate && next > endDate) {
                          setEndDate(next)
                        }
                        setShowStartPicker(false)
                      }}
                      onBlur={() => setShowStartPicker(false)}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowStartPicker(true)}
                      className="rounded border border-dashed px-3 py-2 text-left text-sm font-medium text-slate-700 hover:border-blue-400"
                    >
                      {startDate ? formatFullDate(startDate) : 'Select start date'}
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-slate-600">End date</label>
                  {showEndPicker ? (
                    <input
                      type="date"
                      autoFocus
                      className="rounded border px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      value={endDate}
                      min={startDate}
                      onChange={(event) => {
                        const next = event.target.value
                        if (next >= startDate) {
                          setEndDate(next)
                        }
                        setShowEndPicker(false)
                      }}
                      onBlur={() => setShowEndPicker(false)}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowEndPicker(true)}
                      className="rounded border border-dashed px-3 py-2 text-left text-sm font-medium text-slate-700 hover:border-blue-400"
                    >
                      {endDate ? formatFullDate(endDate) : 'Select end date'}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {isEditing && initialTask && onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Delete this task?')) {
                        onDelete(initialTask.id)
                      }
                    }}
                    className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50"
                  >
                    Delete Task
                  </button>
                )}
                <div className="ml-auto flex gap-2">
                  <button
                    type="button"
                    className="rounded border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!canSave}
                    className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
