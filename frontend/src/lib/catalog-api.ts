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
  /** One of the 8 newest products of the store. */
  isNew: boolean
  /** Every color of the product, in its own order. */
  colors: ColorSwatch[]
}

export type ColorSwatch = { slug: string; name: string; imagePath: string | null; soldOut: boolean }

export type ProductColor = {
  slug: string
  name: string
  imagePath: string | null
  sizes: { size: string; available: boolean }[]
}

export type Product = {
  slug: string
  name: string
  description: string
  priceCents: number
  category: { slug: string; name: string }
  /** Unisex products appear in both sections of the store. */
  section: 'men' | 'women' | 'unisex'
  colors: ProductColor[]
}

export type ProductResult =
  | { status: 'OK'; product: Product }
  | { status: 'NOT_FOUND' }
  | { status: 'UNAVAILABLE'; cause: CatalogCause }

export type ProductQuery = {
  /** Part of a product name. */
  q?: string
  section?: 'men' | 'women'
  category?: string[]
  size?: string[]
  color?: string[]
  minPriceCents?: number
  maxPriceCents?: number
  sort?: 'price_asc' | 'price_desc'
  limit?: number
  /** Only these products, at most 24. */
  slug?: string[]
}

export type CatalogCause = 'timeout' | 'network' | 'invalid-response' | 'configuration' | `http-${number}`

/** The options a listing can be filtered by. */
export type FilterOptions = {
  categories: { slug: string; name: string }[]
  sizes: string[]
  colors: { slug: string; name: string }[]
}

export type ProductsResult =
  | { status: 'OK'; total: number; items: ProductSummary[]; filters: FilterOptions }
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
  const { q, section, category = [], size = [], color = [], slug = [] } = query
  const { minPriceCents, maxPriceCents, sort, limit } = query
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (section) params.set('section', section)
  for (const value of category) params.append('category', value)
  for (const value of size) params.append('size', value)
  for (const value of color) params.append('color', value)
  if (minPriceCents !== undefined) params.set('minPriceCents', String(minPriceCents))
  if (maxPriceCents !== undefined) params.set('maxPriceCents', String(maxPriceCents))
  if (sort) params.set('sort', sort)
  if (limit !== undefined) params.set('limit', String(limit))
  for (const value of slug) params.append('slug', value)

  const answer = await request(params.size > 0 ? `?${params}` : '', options)
  if ('cause' in answer) return unavailable(answer.cause)
  if (answer.httpStatus !== 200) return unavailable(`http-${answer.httpStatus}`)
  if (!isProductList(answer.body)) return unavailable('invalid-response')
  const { total, items, filters } = answer.body
  return { status: 'OK', total, items, filters }
}

/** Addresses the catalog can have; anything else is not even sent to the backend. */
const SLUG = /^[a-z0-9-]+$/

/** Asks the backend GET /api/products/{slug}, with the same rules as fetchProducts. */
export async function fetchProduct(slug: string, options: Options = {}): Promise<ProductResult> {
  if (!SLUG.test(slug)) return { status: 'NOT_FOUND' }

  const answer = await request(`/${slug}`, options)
  if ('cause' in answer) return unavailable(answer.cause)
  if (answer.httpStatus === 404) return { status: 'NOT_FOUND' }
  if (answer.httpStatus !== 200) return unavailable(`http-${answer.httpStatus}`)
  if (!isProductDetail(answer.body)) return unavailable('invalid-response')
  return { status: 'OK', product: answer.body }
}

function unavailable(cause: CatalogCause): { status: 'UNAVAILABLE'; cause: CatalogCause } {
  console.warn(`Lectura del catálogo fallida: pieza=backend, causa=${cause}, hora=${new Date().toISOString()}`)
  return { status: 'UNAVAILABLE', cause }
}

/** The HTTP status and body of a read, or why there is none. The body is only read when it is 200. */
async function request(
  path: string,
  { baseUrl, fetchImpl = fetch, timeoutMs = CATALOG_TIMEOUT_MS }: Options,
): Promise<{ httpStatus: number; body?: unknown } | { cause: CatalogCause }> {
  let url: string
  try {
    url = `${baseUrl ?? getBackendUrl()}/api/products${path}`
  } catch {
    return { cause: 'configuration' }
  }

  try {
    const response = await fetchImpl(url, { cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) })
    if (response.status !== 200) {
      return { httpStatus: response.status }
    }
    return { httpStatus: 200, body: await response.json() }
  } catch (error) {
    // Checked by name, not by class: DOMException can come from different realms (Node, jsdom).
    if (isRecord(error) && error.name === 'TimeoutError') {
      return { cause: 'timeout' }
    }
    return { cause: error instanceof SyntaxError ? 'invalid-response' : 'network' }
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
    typeof value.soldOut === 'boolean' &&
    typeof value.isNew === 'boolean' &&
    Array.isArray(value.colors) &&
    value.colors.every(isSwatch)
  )
}

function isSwatch(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    isTextOrNull(value.imagePath) &&
    typeof value.soldOut === 'boolean'
  )
}

function isOption(value: unknown): boolean {
  return isRecord(value) && typeof value.slug === 'string' && typeof value.name === 'string'
}

function isFilterOptions(value: unknown): boolean {
  return (
    isRecord(value) &&
    Array.isArray(value.categories) &&
    value.categories.every(isOption) &&
    Array.isArray(value.sizes) &&
    value.sizes.every((size) => typeof size === 'string') &&
    Array.isArray(value.colors) &&
    value.colors.every(isOption)
  )
}

function isProductList(body: unknown): body is { total: number; items: ProductSummary[]; filters: FilterOptions } {
  return (
    isRecord(body) &&
    typeof body.total === 'number' &&
    Array.isArray(body.items) &&
    body.items.every(isProduct) &&
    isFilterOptions(body.filters)
  )
}

function isColor(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    isTextOrNull(value.imagePath) &&
    Array.isArray(value.sizes) &&
    value.sizes.every((s) => isRecord(s) && typeof s.size === 'string' && typeof s.available === 'boolean')
  )
}

function isProductDetail(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.slug === 'string' &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.priceCents === 'number' &&
    isRecord(value.category) &&
    typeof value.category.slug === 'string' &&
    typeof value.category.name === 'string' &&
    ['men', 'women', 'unisex'].includes(value.section as string) &&
    Array.isArray(value.colors) &&
    value.colors.every(isColor)
  )
}
