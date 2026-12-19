import { connection } from 'next/server'
import { fetchBackendHealth } from '@/lib/backend-health'

/**
 * Store health endpoint called by the browser (contracts/health-api.md). It asks the backend on
 * the server side, so the backend address is never exposed and a down backend is still logged.
 */

// Seconds the platform lets this handler run: covers the 70 s wait for a waking backend
// (research.md, D5; the Vercel Hobby limit is 300 s).
export const maxDuration = 75

const NO_STORE = { 'Cache-Control': 'no-store' }

const UNAVAILABLE = {
  code: 'SYSTEM_UNAVAILABLE',
  message: 'Hay un problema temporal. Inténtalo de nuevo en unos minutos.',
}

export async function GET(): Promise<Response> {
  // Always run at request time: the answer must never be prerendered at build time.
  await connection()

  let cause: string
  try {
    const health = await fetchBackendHealth()
    if (health.status === 'UP') {
      return Response.json({ status: 'UP' }, { headers: NO_STORE })
    }
    cause = health.cause
  } catch {
    // Only reachable when the backend address itself is missing or invalid.
    cause = 'configuracion'
  }

  console.warn(`Comprobación de salud fallida: pieza=backend, causa=${cause}, hora=${new Date().toISOString()}`)
  return Response.json(UNAVAILABLE, { status: 503, headers: NO_STORE })
}
