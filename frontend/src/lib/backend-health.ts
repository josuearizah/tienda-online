import { getBackendUrl } from './env'

/**
 * Maximum wait for the backend: long enough for a free-tier backend that is waking up (about one
 * minute), short enough to stay under the 75 s handler limit (research.md, D5).
 */
export const BACKEND_TIMEOUT_MS = 70_000

export type UnavailableCause = 'timeout' | 'network' | 'invalid-response' | `http-${number}`

export type BackendHealth = { status: 'UP' } | { status: 'UNAVAILABLE'; cause: UnavailableCause }

type Options = {
  baseUrl?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

/**
 * Asks the backend GET /api/health and classifies the answer. Never throws: any failure becomes
 * UNAVAILABLE with a short, non-sensitive cause that callers may log.
 */
export async function fetchBackendHealth({
  baseUrl = getBackendUrl(),
  fetchImpl = fetch,
  timeoutMs = BACKEND_TIMEOUT_MS,
}: Options = {}): Promise<BackendHealth> {
  try {
    const response = await fetchImpl(`${baseUrl}/api/health`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    })

    if (!response.ok) {
      return { status: 'UNAVAILABLE', cause: `http-${response.status}` }
    }

    const body: unknown = await response.json()
    if (isUp(body)) {
      return { status: 'UP' }
    }
    return { status: 'UNAVAILABLE', cause: 'invalid-response' }
  } catch (error) {
    // Checked by name, not by class: DOMException can come from different realms (Node, jsdom).
    if (errorName(error) === 'TimeoutError') {
      return { status: 'UNAVAILABLE', cause: 'timeout' }
    }
    if (error instanceof SyntaxError) {
      return { status: 'UNAVAILABLE', cause: 'invalid-response' }
    }
    return { status: 'UNAVAILABLE', cause: 'network' }
  }
}

function errorName(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null ? (error as { name?: string }).name : undefined
}

function isUp(body: unknown): boolean {
  return typeof body === 'object' && body !== null && (body as { status?: unknown }).status === 'UP'
}
