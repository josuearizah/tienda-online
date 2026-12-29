import { connection } from 'next/server'
import { fetchProducts } from '@/lib/catalog-api'
import { parseFilters, parseQuery, type SearchParams, toProductFilters } from '@/lib/catalog-params'

/**
 * How many products the marks of the filter panel would find, before applying them
 * (contracts/catalog-api.md). The browser asks the store, never the backend.
 */

const NO_STORE = { 'Cache-Control': 'no-store' }

const UNAVAILABLE = { code: 'CATALOG_UNAVAILABLE', message: 'Hay un problema temporal.' }

export async function GET(request: Request): Promise<Response> {
  // The stock must be current: read at request time, never while the store is built.
  await connection()

  const search = new URL(request.url).searchParams
  const params: SearchParams = Object.fromEntries([...new Set(search.keys())].map((key) => [key, search.getAll(key)]))
  const filters = parseFilters(params)
  const query = parseQuery(params.q)
  const section = search.get('section')
  // Like the listing, an impossible price range is left out.
  const { minPrice, maxPrice } = filters
  const impossible = minPrice !== null && maxPrice !== null && minPrice > maxPrice

  const result = await fetchProducts({
    ...((section === 'men' || section === 'women') && { section }),
    ...(query && { q: query }),
    ...toProductFilters(impossible ? { ...filters, minPrice: null, maxPrice: null } : filters),
    limit: 1,
  })

  if (result.status === 'UNAVAILABLE') {
    return Response.json(UNAVAILABLE, { status: 503, headers: NO_STORE })
  }
  return Response.json({ total: result.total }, { headers: NO_STORE })
}
