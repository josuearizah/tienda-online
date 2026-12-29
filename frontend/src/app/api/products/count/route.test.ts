import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts } from '@/lib/catalog-api'
import { GET } from './route'

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  // Outside a real request there is no request scope.
  connection: async () => {},
}))

vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

const found = (total: number) =>
  vi.mocked(fetchProducts).mockResolvedValue({
    status: 'OK',
    total,
    items: [],
    filters: { categories: [], sizes: [], colors: [] },
  })

const ask = (query: string) => GET(new Request(`http://store.test/api/products/count${query}`))

beforeEach(() => {
  vi.mocked(fetchProducts).mockReset()
})

describe('GET /api/products/count', () => {
  test('counts what the marks of a listing would find, without caching', async () => {
    found(3)

    const response = await ask(
      '?section=women&q=cargo&categoria=pantalones-y-shorts&talla=8&color=negro&precio_min=1000&precio_max=150000',
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ total: 3 })
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(fetchProducts).toHaveBeenCalledWith({
      section: 'women',
      q: 'cargo',
      category: ['pantalones-y-shorts'],
      size: ['8'],
      color: ['negro'],
      minPriceCents: 100_000,
      maxPriceCents: 15_000_000,
      limit: 1,
    })
  })

  test('ignores an unknown section and, like the listing, an impossible price range', async () => {
    found(18)

    await ask('?section=ninos&precio_min=500&precio_max=100')

    expect(fetchProducts).toHaveBeenCalledWith({ category: [], size: [], color: [], limit: 1 })
  })

  test('answers 503 with a code and a Spanish message when the catalog does not answer', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'timeout' })

    const response = await ask('')

    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({ code: 'CATALOG_UNAVAILABLE', message: 'Hay un problema temporal.' })
    expect(response.headers.get('cache-control')).toBe('no-store')
  })
})
