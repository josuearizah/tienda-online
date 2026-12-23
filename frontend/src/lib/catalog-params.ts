/** Products added by each «Ver más» (spec 002, RF-006). */
export const PAGE_SIZE = 12

/** Last page a listing address accepts (contracts/store-urls.md). */
export const MAX_PAGE = 20

export type SearchParams = { [key: string]: string | string[] | undefined }

/** Reads `?pagina=`: out of range is clamped to 1 to 20 and anything else means page 1. */
export function parsePage(value: string | string[] | undefined): number {
  const text = Array.isArray(value) ? value[0] : value
  if (!text || !/^\d+$/.test(text)) {
    return 1
  }
  return Math.min(Math.max(Number(text), 1), MAX_PAGE)
}

export type SortOrder = 'novedades' | 'precio-asc' | 'precio-desc'

/** What a listing address asks for. Prices are whole pesos, as the visitor types them. */
export type Filters = {
  categories: string[]
  sizes: string[]
  colors: string[]
  minPrice: number | null
  maxPrice: number | null
  sort: SortOrder
  page: number
}

const BACKEND_ORDERS = { novedades: undefined, 'precio-asc': 'price_asc', 'precio-desc': 'price_desc' } as const

/** Slugs of categories and colors. */
const SLUG = /^[a-z0-9-]{1,40}$/

/** Sizes such as M, XL, 30 or Única. */
const SIZE = /^[A-Za-z0-9Ú]{1,8}$/

/** Up to 12 digits, so the amount in cents is still an exact number. */
const PESOS = /^\d{1,12}$/

/**
 * Reads the filters and order of an address (contracts/store-urls.md). Anything unknown or badly
 * written is ignored; a minimum above the maximum is kept, so the page can warn about it.
 */
export function parseFilters(params: SearchParams): Filters {
  const order = first(params.orden)
  return {
    categories: many(params.categoria, SLUG),
    sizes: many(params.talla, SIZE),
    colors: many(params.color, SLUG),
    minPrice: price(params.precio_min),
    maxPrice: price(params.precio_max),
    sort: order === 'precio-asc' || order === 'precio-desc' ? order : 'novedades',
    page: parsePage(params.pagina),
  }
}

/** Longest text the search takes, the same as the backend (contracts/catalog-api.md). */
export const MAX_QUERY_LENGTH = 100

/** Reads `?q=`: trimmed and no longer than the search takes, without splitting characters. */
export function parseQuery(value: string | string[] | undefined): string {
  return [...(first(value) ?? '').trim()].slice(0, MAX_QUERY_LENGTH).join('')
}

/**
 * The query string of those filters, after the searched text if any, with its «?», or nothing when
 * all are the defaults.
 */
export function toSearch({ categories, sizes, colors, minPrice, maxPrice, sort, page }: Filters, query = ''): string {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  for (const value of categories) params.append('categoria', value)
  for (const value of sizes) params.append('talla', value)
  for (const value of colors) params.append('color', value)
  if (minPrice !== null) params.set('precio_min', String(minPrice))
  if (maxPrice !== null) params.set('precio_max', String(maxPrice))
  if (sort !== 'novedades') params.set('orden', sort)
  if (page > 1) params.set('pagina', String(page))
  return params.size > 0 ? `?${params}` : ''
}

/** A change of filters or order starts again on the first page. */
export function changeFilters(filters: Filters, changes: Partial<Omit<Filters, 'page'>>): Filters {
  return { ...filters, ...changes, page: 1 }
}

/** The same filters as GET /api/products takes them: amounts in cents (contracts/catalog-api.md). */
export function toProductFilters({ categories, sizes, colors, minPrice, maxPrice, sort }: Filters) {
  const order = BACKEND_ORDERS[sort]
  return {
    category: categories,
    size: sizes,
    color: colors,
    ...(minPrice !== null && { minPriceCents: minPrice * 100 }),
    ...(maxPrice !== null && { maxPriceCents: maxPrice * 100 }),
    ...(order && { sort: order }),
  }
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/** The well written values of a repeatable parameter, each once. */
function many(value: string | string[] | undefined, shape: RegExp): string[] {
  const values = Array.isArray(value) ? value : [value ?? '']
  return [...new Set(values.filter((item) => shape.test(item)))]
}

function price(value: string | string[] | undefined): number | null {
  const text = first(value)
  return text !== undefined && PESOS.test(text) ? Number(text) : null
}
