import { useEffect, useState } from 'react'
import { createTask, deleteTask, listTasks, updateTask, type Task, type TaskQuery } from './api'
import { TaskForm } from './TaskForm'
import { TaskItem } from './TaskItem'

const SORTS = {
  dueSoonest: { label: 'Échéance la plus proche', sort: 'dueDate', direction: 'asc' },
  dueLatest: { label: 'Échéance la plus lointaine', sort: 'dueDate', direction: 'desc' },
  priorityHigh: { label: 'Priorité la plus haute', sort: 'priority', direction: 'desc' },
  priorityLow: { label: 'Priorité la plus basse', sort: 'priority', direction: 'asc' },
  newest: { label: 'Ajout le plus récent', sort: 'createdAt', direction: 'desc' },
} satisfies Record<string, TaskQuery & { label: string }>

const FILTERS = {
  all: { label: 'Toutes', completed: undefined, empty: 'Aucune tâche pour le moment. Ajoutez la première ci-dessus.' },
  active: { label: 'À faire', completed: false, empty: 'Rien à faire : tout est terminé.' },
  done: { label: 'Terminées', completed: true, empty: 'Aucune tâche terminée.' },
}

type SortKey = keyof typeof SORTS
type FilterKey = keyof typeof FILTERS

export default function App() {
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('dueSoonest')
  const [filterKey, setFilterKey] = useState<FilterKey>('all')
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const reload = () => setVersion((v) => v + 1)

  useEffect(() => {
    let stale = false // ignore a slow response once a newer request has started
    const { sort, direction } = SORTS[sortKey]
    listTasks({ sort, direction, completed: FILTERS[filterKey].completed })
      .then((result) => {
        if (stale) return
        setTasks(result)
        setError(null)
      })
      .catch((cause: Error) => {
        if (!stale) setError(cause.message)
      })
    return () => {
      stale = true
    }
  }, [sortKey, filterKey, version])

  /** Runs a change that has no form of its own to display a failure. */
  async function run(change: Promise<void>) {
    try {
      await change
      reload()
    } catch (cause) {
      setError((cause as Error).message)
    }
  }

  return (
    <main>
      <h1>Mes tâches</h1>

      <TaskForm
        onSubmit={async (input) => {
          await createTask(input)
          reload()
        }}
      />

      <div className="toolbar">
        <div className="filters" role="group" aria-label="Filtrer les tâches">
          {(Object.keys(FILTERS) as FilterKey[]).map((key) => (
            <button key={key} type="button" aria-pressed={key === filterKey} onClick={() => setFilterKey(key)}>
              {FILTERS[key].label}
            </button>
          ))}
        </div>
        <label>
          Trier par{' '}
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)}>
            {(Object.keys(SORTS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORTS[key].label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}{' '}
          <button type="button" onClick={reload}>
            Actualiser
          </button>
        </p>
      )}

      {tasks === null && !error && <p className="empty">Chargement…</p>}
      {tasks?.length === 0 && !error && <p className="empty">{FILTERS[filterKey].empty}</p>}
      {tasks && tasks.length > 0 && (
        <ul className="tasks">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onUpdate={async (input) => {
                await updateTask(task.id, input)
                reload()
              }}
              onToggle={() => run(updateTask(task.id, { ...task, completed: !task.completed }))}
              onDelete={() => run(deleteTask(task.id))}
            />
          ))}
        </ul>
      )}
    </main>
  )
}
