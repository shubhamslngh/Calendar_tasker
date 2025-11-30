import { format, isDate, parseISO } from 'date-fns'

export function formatFullDate(input: string | Date | null | undefined) {
  if (!input) return ''
  const date = typeof input === 'string' ? parseISO(input) : input
  if (!isDate(date) || Number.isNaN(date.getTime())) return ''
  return format(date, 'EEEE MMMM d')
}
