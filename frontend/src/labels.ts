import type { Priority } from './api'

export const PRIORITY_LABELS: Record<Priority, string> = {
  HIGH: 'Haute',
  MEDIUM: 'Moyenne',
  LOW: 'Basse',
}

const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

/** Today's date in the user's time zone, as yyyy-MM-dd. */
function today(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function isOverdue(dueDate: string): boolean {
  return dueDate < today()
}

export function formatDate(isoDate: string): string {
  // Without a time, Date would parse this as UTC and could show the previous day.
  return dateFormat.format(new Date(`${isoDate}T00:00:00`))
}
