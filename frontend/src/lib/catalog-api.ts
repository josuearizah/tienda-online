import { getBackendUrl } from './env'

/** Maximum wait for the catalog; after it the page shows a temporary problem (research.md, D9). */
export const CATALOG_TIMEOUT_MS = 10_000

export type ProductSummary = {
  slug: string
  name: string
  priceCents: number
  imagePath: string | null
  colorSlug: string | null
  soldOut: boolean
}

export type ProductQuery = { section?: 'men' | 'women'; limit?: number }

export type CatalogCause = 'timeout' | 'network' | 'invalid-response' | 'configuration' | `http-${number}`

export type ProductsResult =
  | { status: 'OK'; total: number; items: ProductSummary[] }
  | { status: 'UNAVAILABLE'; cause: CatalogCause }

type Options = { baseUrl?: string; fetchImpl?: typeof fetch; timeoutMs?: number }

/**
 * Asks the backend GET /api/products (contracts/catalog-api.md), only from the server. Never
 * throws: any failure becomes UNAVAILABLE and is logged with a non-sensitive cause.
 *
 * Call `await connection()` before this, so the catch below never swallows the errors Next.js
 * throws to stop a prerender.
 */
export async function fetchProducts(query: ProductQuery = {}, options: Options = {}): Promise<ProductsResult> {
  const result = await requestProducts(query, options)
  if (result.status === 'UNAVAILABLE') {
    console.warn(
      `Lectura del catálogo fallida: pieza=backend, causa=${result.cause}, hora=${new Date().toISOString()}`,
    )
  }
  return result
}

async function requestProducts(
  { section, limit }: ProductQuery,
  { baseUrl, fetchImpl = fetch, timeoutMs = CATALOG_TIMEOUT_MS }: Options,
): Promise<ProductsResult> {
  let url: string
  try {
    url = `${baseUrl ?? getBackendUrl()}/api/products`
  } catch {
    return { status: 'UNAVAILABLE', cause: 'configuration' }
  }

  const params = new URLSearchParams()
  if (section) params.set('section', section)
  if (limit !== undefined) params.set('limit', String(limit))
  if (params.size > 0) url += `?${params}`

  try {
    const response = await fetchImpl(url, { cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) })
    if (!response.ok) {
      return { status: 'UNAVAILABLE', cause: `http-${response.status}` }
    }

    const body: unknown = await response.json()
    if (!isProductList(body)) {
      return { status: 'UNAVAILABLE', cause: 'invalid-response' }
    }
    return { status: 'OK', total: body.total, items: body.items }
  } catch (error) {
    // Checked by name, not by class: DOMException can come from different realms (Node, jsdom).
    if (isRecord(error) && error.name === 'TimeoutError') {
      return { status: 'UNAVAILABLE', cause: 'timeout' }
    }
    return { status: 'UNAVAILABLE', cause: error instanceof SyntaxError ? 'invalid-response' : 'network' }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isTextOrNull(value: unknown): boolean {
  return value === null || typeof value === 'string'
}

function isProduct(value: unknown): value is ProductSummary {
  return (
    isRecord(value) &&
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    typeof value.priceCents === 'number' &&
    isTextOrNull(value.imagePath) &&
    isTextOrNull(value.colorSlug) &&
    typeof value.soldOut === 'boolean'
  )
}

function isProductList(body: unknown): body is { total: number; items: ProductSummary[] } {
  return isRecord(body) && typeof body.total === 'number' && Array.isArray(body.items) && body.items.every(isProduct)
}
