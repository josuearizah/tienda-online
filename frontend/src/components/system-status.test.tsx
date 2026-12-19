import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { SystemStatus } from './system-status'

const UP = () => new Response(JSON.stringify({ status: 'UP' }), { status: 200 })
const DOWN = () =>
  new Response(JSON.stringify({ code: 'SYSTEM_UNAVAILABLE', message: 'x' }), { status: 503 })

function mockFetch(...responses: Array<() => Response | Promise<Response>>) {
  const fn = vi.fn<typeof fetch>()
  responses.forEach((response) => fn.mockImplementationOnce(async () => response()))
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('SystemStatus', () => {
  test('shows «Comprobando…» while it waits for the answer', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))

    render(<SystemStatus />)

    expect(screen.getByRole('status')).toHaveTextContent('Comprobando…')
  })

  test('shows «Todo funciona» when the system answers UP', async () => {
    mockFetch(UP)

    render(<SystemStatus />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo funciona'))
  })

  test('shows the temporary-problem message, without technical details, when it fails', async () => {
    mockFetch(DOWN)

    render(<SystemStatus />)

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'Hay un problema temporal. Inténtalo de nuevo en unos minutos.',
      ),
    )
    expect(screen.getByRole('status')).not.toHaveTextContent(/servidor|base de datos|backend|503/i)
  })

  test('shows the temporary-problem message when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    render(<SystemStatus />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal'))
  })

  test('asks the store health endpoint without using the cache', async () => {
    const fetchMock = mockFetch(UP)

    render(<SystemStatus />)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo funciona'))

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/health')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: 'no-store' })
  })

  test('the «volver a comprobar» button asks again and is marked as disabled while checking', async () => {
    const user = userEvent.setup()
    let resolveSecond: (response: Response) => void = () => {}
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementationOnce(async () => DOWN())
      .mockImplementationOnce(() => new Promise<Response>((resolve) => (resolveSecond = resolve)))
    vi.stubGlobal('fetch', fetchMock)

    render(<SystemStatus />)
    const button = screen.getByRole('button', { name: 'Volver a comprobar' })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal'))
    expect(button).toHaveAttribute('aria-disabled', 'false')

    await user.click(button)

    expect(screen.getByRole('status')).toHaveTextContent('Comprobando…')
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(fetchMock).toHaveBeenCalledTimes(2)

    await act(async () => resolveSecond(UP()))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo funciona'))
    expect(button).toHaveAttribute('aria-disabled', 'false')
  })

  test('keeps keyboard focus on the button while checking and ignores extra presses', async () => {
    const user = userEvent.setup()
    let resolveSecond: (response: Response) => void = () => {}
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementationOnce(async () => UP())
      .mockImplementationOnce(() => new Promise<Response>((resolve) => (resolveSecond = resolve)))
      .mockImplementationOnce(async () => UP())
    vi.stubGlobal('fetch', fetchMock)

    render(<SystemStatus />)
    const button = screen.getByRole('button', { name: 'Volver a comprobar' })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo funciona'))

    await user.tab()
    expect(button).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('status')).toHaveTextContent('Comprobando…')
    // A natively disabled button loses focus in real browsers, so it must stay focusable.
    expect(button).not.toHaveAttribute('disabled')
    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(fetchMock).toHaveBeenCalledTimes(2)

    await act(async () => resolveSecond(UP()))
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo funciona'))
    expect(button).toHaveFocus()

    await user.keyboard(' ')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  test('does not check again by itself over time', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const fetchMock = mockFetch(UP, UP)

    render(<SystemStatus />)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Todo funciona'))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10 * 60 * 1000)
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
