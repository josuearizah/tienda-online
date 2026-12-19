import { afterEach, describe, expect, test, vi } from 'vitest'
import { fetchBackendHealth } from '@/lib/backend-health'
import { GET, maxDuration } from './route'

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  // Outside a real request there is no request scope; the handler only needs it to opt out of
  // build-time prerendering.
  connection: async () => {},
}))

vi.mock('@/lib/backend-health', () => ({
  fetchBackendHealth: vi.fn(),
}))

const mockedFetchBackendHealth = vi.mocked(fetchBackendHealth)

afterEach(() => {
  vi.restoreAllMocks()
  mockedFetchBackendHealth.mockReset()
})

describe('GET /api/health (store)', () => {
  test('allows up to 75 seconds so a waking backend can answer', () => {
    expect(maxDuration).toBe(75)
  })

  test('answers 200 with status UP when the backend is up', async () => {
    mockedFetchBackendHealth.mockResolvedValue({ status: 'UP' })

    const response = await GET()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ status: 'UP' })
    expect(response.headers.get('cache-control')).toContain('no-store')
  })

  test('answers 503 with a generic Spanish message that does not say which part failed', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockedFetchBackendHealth.mockResolvedValue({ status: 'UNAVAILABLE', cause: 'http-503' })

    const response = await GET()
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body).toEqual({
      code: 'SYSTEM_UNAVAILABLE',
      message: 'Hay un problema temporal. Inténtalo de nuevo en unos minutos.',
    })
    expect(JSON.stringify(body)).not.toMatch(/database|backend|servidor|base de datos/i)
  })

  test('logs a warning naming the backend and the cause', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockedFetchBackendHealth.mockResolvedValue({ status: 'UNAVAILABLE', cause: 'timeout' })

    await GET()

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toMatch(/pieza=backend, causa=timeout/)
  })

  test('answers 503 and logs the cause when the backend address is not configured', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockedFetchBackendHealth.mockRejectedValue(new Error('Falta la variable de entorno obligatoria BACKEND_URL'))

    const response = await GET()

    expect(response.status).toBe(503)
    expect(warn.mock.calls[0][0]).toMatch(/pieza=backend, causa=configuracion/)
  })
})
