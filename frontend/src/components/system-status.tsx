'use client'

import { useEffect, useState } from 'react'

type State = 'checking' | 'up' | 'unavailable'

// A little longer than the 75 s the store handler may take, so the page never waits forever.
const REQUEST_TIMEOUT_MS = 80_000

const MESSAGES: Record<State, string> = {
  checking: 'Comprobando…',
  up: 'Todo funciona',
  unavailable: 'Hay un problema temporal. Inténtalo de nuevo en unos minutos.',
}

/** Asks the store health endpoint once. Any failure is reported as «unavailable», nothing more. */
async function requestHealth(): Promise<State> {
  try {
    const response = await fetch('/api/health', {
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (!response.ok) {
      return 'unavailable'
    }
    const body: unknown = await response.json()
    return typeof body === 'object' && body !== null && (body as { status?: unknown }).status === 'UP'
      ? 'up'
      : 'unavailable'
  } catch {
    return 'unavailable'
  }
}

/**
 * System status indicator (spec 001, RF-002/RF-003). It checks when the page loads and each time
 * the «volver a comprobar» button is pressed; it never checks on a timer.
 */
export function SystemStatus() {
  const [state, setState] = useState<State>('checking')

  useEffect(() => {
    let ignore = false
    requestHealth().then((result) => {
      if (!ignore) {
        setState(result)
      }
    })
    return () => {
      ignore = true
    }
  }, [])

  function checkAgain() {
    if (state === 'checking') {
      return
    }
    setState('checking')
    requestHealth().then(setState)
  }

  return (
    <section aria-labelledby="estado-titulo" className="flex flex-col items-start gap-3">
      <h2 id="estado-titulo" className="text-lg font-semibold">
        Estado del sistema
      </h2>
      <p role="status">{MESSAGES[state]}</p>
      <button
        type="button"
        onClick={checkAgain}
        // aria-disabled instead of disabled: browsers drop keyboard focus from disabled buttons.
        aria-disabled={state === 'checking'}
        className="rounded border border-current px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        Volver a comprobar
      </button>
    </section>
  )
}
