export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'
export type SortBy = 'priority' | 'dueDate' | 'createdAt'
export type Direction = 'asc' | 'desc'

export interface TaskInput {
  title: string
  description: string | null
  priority: Priority
  /** ISO date (yyyy-MM-dd) */
  dueDate: string | null
  completed: boolean
}

export interface Task extends TaskInput {
  id: number
  createdAt: string
}

export interface TaskQuery {
  sort: SortBy
  direction: Direction
  completed?: boolean
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message)
  }
}

async function request(path: string, method = 'GET', body?: TaskInput): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`/api/tasks${path}`, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Le serveur est injoignable. Vérifiez qu’il est démarré, puis réessayez.')
  }
  if (!response.ok) {
    // Errors raised by the proxy have no JSON body.
    const problem = await response.json().catch(() => null)
    throw new ApiError(problem?.detail ?? `Erreur du serveur (${response.status})`, problem?.errors)
  }
  return response
}

export async function listTasks({ sort, direction, completed }: TaskQuery): Promise<Task[]> {
  const params = new URLSearchParams({ sort, direction })
  if (completed !== undefined) params.set('completed', String(completed))
  return (await request(`?${params}`)).json()
}

export async function createTask(input: TaskInput): Promise<void> {
  await request('', 'POST', input)
}

export async function updateTask(id: number, input: TaskInput): Promise<void> {
  await request(`/${id}`, 'PUT', input)
}

export async function deleteTask(id: number): Promise<void> {
  await request(`/${id}`, 'DELETE')
}
