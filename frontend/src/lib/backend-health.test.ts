import { describe, expect, test } from 'vitest'
import { BACKEND_TIMEOUT_MS, fetchBackendHealth } from './backend-health'

const baseUrl = 'https://backend.example.test'

function respondWith(status: number, body: unknown): typeof fetch {
  return async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('fetchBackendHealth', () => {
  test('waits at most 70 seconds for the backend by default', () => {
    expect(BACKEND_TIMEOUT_MS).toBe(70_000)
  })

  test('asks the backend health endpoint', async () => {
    let requestedUrl = ''
    const fetchImpl: typeof fetch = async (input) => {
      requestedUrl = String(input)
      return new Response(JSON.stringify({ status: 'UP' }), { status: 200 })
    }

    await fetchBackendHealth({ baseUrl, fetchImpl })

    expect(requestedUrl).toBe('https://backend.example.test/api/health')
  })

  test('is up when the backend answers 200 with status UP', async () => {
    const result = await fetchBackendHealth({ baseUrl, fetchImpl: respondWith(200, { status: 'UP' }) })

    expect(result).toEqual({ status: 'UP' })
  })

  test('is unavailable with the HTTP status when the backend answers an error', async () => {
    const result = await fetchBackendHealth({
      baseUrl,
      fetchImpl: respondWith(503, { code: 'DATABASE_UNAVAILABLE', message: 'Hay un problema temporal.' }),
    })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'http-503' })
  })

  test('is unavailable when the backend answers something unexpected', async () => {
    const result = await fetchBackendHealth({ baseUrl, fetchImpl: respondWith(200, { hello: 'world' }) })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'invalid-response' })
  })

  test('is unavailable when the backend cannot be reached', async () => {
    const fetchImpl: typeof fetch = async () => {
      throw new TypeError('fetch failed')
    }

    const result = await fetchBackendHealth({ baseUrl, fetchImpl })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'network' })
  })

  test('is unavailable when the backend takes longer than the time limit', async () => {
    const neverAnswers: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
      })

    const result = await fetchBackendHealth({ baseUrl, fetchImpl: neverAnswers, timeoutMs: 20 })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'timeout' })
  })
})
