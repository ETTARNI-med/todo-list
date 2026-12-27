import { useState } from 'react'
import type { Task, TaskInput } from './api'
import { formatDate, isOverdue, PRIORITY_LABELS } from './labels'
import { TaskForm } from './TaskForm'

interface Props {
  task: Task
  onUpdate: (input: TaskInput) => Promise<void>
  onToggle: () => void
  onDelete: () => void
}

export function TaskItem({ task, onUpdate, onToggle, onDelete }: Props) {
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <li className="task">
        <TaskForm
          task={task}
          onSubmit={async (input) => {
            await onUpdate(input)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    )
  }

  const overdue = !task.completed && task.dueDate !== null && isOverdue(task.dueDate)

  return (
    <li className={task.completed ? 'task done' : 'task'}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={onToggle}
        aria-label={`Marquer « ${task.title} » comme ${task.completed ? 'à faire' : 'terminée'}`}
      />
      <div className="task-body">
        <h2>{task.title}</h2>
        {task.description && <p className="description">{task.description}</p>}
        <p className="meta">
          <span className={`priority ${task.priority.toLowerCase()}`}>Priorité {PRIORITY_LABELS[task.priority].toLowerCase()}</span>
          {task.dueDate && (
            <span className={overdue ? 'overdue' : undefined}>
              {overdue ? 'En retard : ' : 'Échéance : '}
              <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
            </span>
          )}
        </p>
      </div>
      <div className="actions">
        <button type="button" onClick={() => setEditing(true)} aria-label={`Modifier « ${task.title} »`}>
          Modifier
        </button>
        <button
          type="button"
          className="danger"
          onClick={() => window.confirm(`Supprimer « ${task.title} » ?`) && onDelete()}
          aria-label={`Supprimer « ${task.title} »`}
        >
          Supprimer
        </button>
      </div>
    </li>
  )
}
