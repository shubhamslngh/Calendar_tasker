export type TaskCategory = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED'

export interface Task {
  id: string
  name: string
  category: TaskCategory
  startDate: string // yyyy-MM-dd
  endDate: string
}

export type WeeksRange = 1 | 2 | 3 | null

export interface TaskFilters {
  categories: TaskCategory[]
  weeksRange: WeeksRange
  search: string
}

export type TaskSegmentPosition = 'single' | 'start' | 'middle' | 'end'

export interface TaskSegment {
  task: Task
  position: TaskSegmentPosition
}
