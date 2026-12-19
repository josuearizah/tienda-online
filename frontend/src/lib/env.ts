const LOCAL_BACKEND_URL = 'http://localhost:8080'

type Env = Record<string, string | undefined>

/**
 * Returns the backend base URL (server-side only, never exposed to the browser).
 *
 * In development it falls back to the local backend so nothing has to be configured. In
 * production BACKEND_URL is required: without it this throws a message naming the variable
 * (never a value), so a deployment cannot silently point nowhere.
 */
export function getBackendUrl(env: Env = process.env): string {
  const value = env.BACKEND_URL?.trim()

  if (value) {
    return value.replace(/\/+$/, '')
  }

  if (env.NODE_ENV !== 'production') {
    return LOCAL_BACKEND_URL
  }

  throw new Error(
    'Falta la variable de entorno obligatoria BACKEND_URL (dirección del servidor). ' +
      'Defínela en el entorno antes de construir para producción.',
  )
}
