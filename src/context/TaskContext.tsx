import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { addDays, format } from 'date-fns'
import type { Task, TaskFilters } from '../types'

interface TaskState {
  tasks: Task[]
  filters: TaskFilters
}

type TaskAction =
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'SET_FILTERS'; payload: TaskFilters }

interface TaskContextValue extends TaskState {
  addTask: (task: Task) => void
  updateTask: (task: Task) => void
  deleteTask: (id: string) => void
  setFilters: (filters: TaskFilters) => void
}

const today = new Date()

const initialTasks: Task[] = [
  {
    id: 'task-1',
    name: 'Wireframes',
    category: 'TODO',
    startDate: format(today, 'yyyy-MM-dd'),
    endDate: format(addDays(today, 2), 'yyyy-MM-dd'),
  },
  {
    id: 'task-2',
    name: 'API Integration',
    category: 'IN_PROGRESS',
    startDate: format(addDays(today, -3), 'yyyy-MM-dd'),
    endDate: format(addDays(today, 4), 'yyyy-MM-dd'),
  },
  {
    id: 'task-3',
    name: 'QA Review',
    category: 'REVIEW',
    startDate: format(addDays(today, 5), 'yyyy-MM-dd'),
    endDate: format(addDays(today, 8), 'yyyy-MM-dd'),
  },
  {
    id: 'task-4',
    name: 'Launch Checklist',
    category: 'COMPLETED',
    startDate: format(addDays(today, -10), 'yyyy-MM-dd'),
    endDate: format(addDays(today, -6), 'yyyy-MM-dd'),
  },
]

const initialState: TaskState = {
  tasks: initialTasks,
  filters: {
    categories: [],
    weeksRange: null,
    search: '',
  },
}

const STORAGE_KEY = 'planner-state'

function readPersistedState(): TaskState {
  if (typeof window === 'undefined') return initialState
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw)
    if (!parsed.tasks || !Array.isArray(parsed.tasks)) return initialState
    return {
      tasks: parsed.tasks,
      filters: {
        categories: parsed.filters?.categories ?? [],
        weeksRange: parsed.filters?.weeksRange ?? null,
        search: parsed.filters?.search ?? '',
      },
    }
  } catch {
    return initialState
  }
}

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] }
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) => (task.id === action.payload.id ? action.payload : task)),
      }
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((task) => task.id !== action.payload) }
    case 'SET_FILTERS':
      return { ...state, filters: action.payload }
    default:
      return state
  }
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState, readPersistedState)

  const addTask = useCallback((task: Task) => dispatch({ type: 'ADD_TASK', payload: task }), [])
  const updateTask = useCallback((task: Task) => dispatch({ type: 'UPDATE_TASK', payload: task }), [])
  const deleteTask = useCallback((id: string) => dispatch({ type: 'DELETE_TASK', payload: id }), [])
  const setFilters = useCallback((filters: TaskFilters) => dispatch({ type: 'SET_FILTERS', payload: filters }), [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo(
    () => ({
      tasks: state.tasks,
      filters: state.filters,
      addTask,
      updateTask,
      deleteTask,
      setFilters,
    }),
    [state.tasks, state.filters, addTask, updateTask, deleteTask, setFilters],
  )

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

export function useTaskContext() {
  const context = useContext(TaskContext)
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider')
  }
  return context
}
