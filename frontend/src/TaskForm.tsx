import { useId, useState, type FormEvent } from 'react'
import { ApiError, type Priority, type Task, type TaskInput } from './api'
import { PRIORITY_LABELS } from './labels'

interface Props {
  /** Task to edit, or undefined to create one. */
  task?: Task
  /** Rejects with an ApiError when the task cannot be saved. */
  onSubmit: (input: TaskInput) => Promise<void>
  onCancel?: () => void
}

export function TaskForm({ task, onSubmit, onCancel }: Props) {
  const id = useId()
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'MEDIUM')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [error, setError] = useState<ApiError | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSubmit({
        title,
        description: description || null,
        priority,
        dueDate: dueDate || null,
        completed: task?.completed ?? false,
      })
      if (!task) {
        setTitle('')
        setDescription('')
        setPriority('MEDIUM')
        setDueDate('')
      }
    } catch (cause) {
      setError(cause instanceof ApiError ? cause : new ApiError('Une erreur inattendue est survenue.'))
    } finally {
      setSaving(false)
    }
  }

  const messages = error && (Object.values(error.fieldErrors).join('. ') || error.message)

  return (
    <form className="task-form" onSubmit={handleSubmit} aria-label={task ? 'Modifier la tâche' : 'Nouvelle tâche'}>
      <div className="field wide">
        <label htmlFor={`${id}-title`}>Titre</label>
        <input
          id={`${id}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={150}
          required
          autoFocus={!!task}
        />
      </div>
      <div className="field wide">
        <label htmlFor={`${id}-description`}>Description (facultatif)</label>
        <textarea
          id={`${id}-description`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
          rows={2}
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-priority`}>Priorité</label>
        <select id={`${id}-priority`} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-due`}>Échéance (facultatif)</label>
        <input id={`${id}-due`} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      {messages && (
        <p className="error wide" role="alert">
          {messages}
        </p>
      )}
      <div className="actions wide">
        <button type="submit" className="primary" disabled={saving}>
          {task ? 'Enregistrer' : 'Ajouter la tâche'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Annuler
          </button>
        )}
      </div>
    </form>
  )
}
