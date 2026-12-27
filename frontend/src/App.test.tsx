import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'
import type { Task } from './api'

const task: Task = {
  id: 1,
  title: 'Payer le loyer',
  description: null,
  priority: 'HIGH',
  dueDate: '2020-01-05',
  completed: false,
  createdAt: '2020-01-01T10:00:00Z',
}

const fetchMock = vi.fn<typeof fetch>()

/** Calls made with the given HTTP method, as [url, parsed body]. */
const calls = (method: string) =>
  fetchMock.mock.calls
    .filter(([, init]) => init?.method === method)
    .map(([url, init]) => [url, init?.body ? JSON.parse(init.body as string) : undefined])

beforeEach(() => {
  fetchMock.mockReset()
  fetchMock.mockImplementation(async (_url, init) => (init?.method === 'GET' ? Response.json([task]) : new Response()))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('shows tasks and flags overdue ones', async () => {
  render(<App />)
  expect(await screen.findByText('Payer le loyer')).toBeTruthy()
  expect(screen.getByText(/En retard/).textContent).toContain('5 janvier 2020')
})

test('creates a task and clears the form', async () => {
  render(<App />)
  const title = screen.getByLabelText<HTMLInputElement>('Titre')
  await userEvent.type(title, 'Acheter du pain')
  await userEvent.selectOptions(screen.getByLabelText('Priorité'), 'LOW')
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter la tâche' }))

  await waitFor(() => expect(title.value).toBe(''))
  expect(calls('POST')).toEqual([
    ['/api/tasks', { title: 'Acheter du pain', description: null, priority: 'LOW', dueDate: null, completed: false }],
  ])
})

test('keeps the form content and shows field errors when the API rejects it', async () => {
  render(<App />)
  await screen.findByText('Payer le loyer')
  fetchMock.mockResolvedValueOnce(
    Response.json({ detail: 'invalide', errors: { title: 'Le titre est obligatoire' } }, { status: 400 }),
  )
  const title = screen.getByLabelText<HTMLInputElement>('Titre')
  await userEvent.type(title, 'x')
  await userEvent.click(screen.getByRole('button', { name: 'Ajouter la tâche' }))

  expect((await screen.findByRole('alert')).textContent).toBe('Le titre est obligatoire')
  expect(title.value).toBe('x')
})

test('edits a task', async () => {
  render(<App />)
  await userEvent.click(await screen.findByRole('button', { name: 'Modifier « Payer le loyer »' }))
  const title = screen.getByDisplayValue('Payer le loyer')
  await userEvent.clear(title)
  await userEvent.type(title, 'Payer la facture')
  await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

  await waitFor(() => expect(calls('PUT')).toHaveLength(1))
  expect(calls('PUT')[0]).toEqual([
    '/api/tasks/1',
    { title: 'Payer la facture', description: null, priority: 'HIGH', dueDate: '2020-01-05', completed: false },
  ])
})

test('deletes a task only after confirmation', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  render(<App />)
  const button = await screen.findByRole('button', { name: 'Supprimer « Payer le loyer »' })
  await userEvent.click(button)
  expect(calls('DELETE')).toHaveLength(0)
  await userEvent.click(button)
  expect(calls('DELETE')).toEqual([['/api/tasks/1', undefined]])
  expect(confirm).toHaveBeenCalledTimes(2)
})

test('asks the API for the chosen sort and filter', async () => {
  render(<App />)
  await userEvent.selectOptions(screen.getByLabelText(/Trier par/), 'Priorité la plus haute')
  await userEvent.click(screen.getByRole('button', { name: 'À faire' }))
  await waitFor(() =>
    expect(calls('GET').at(-1)?.[0]).toBe('/api/tasks?sort=priority&direction=desc&completed=false'),
  )
})
