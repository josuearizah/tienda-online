import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { CATALOG_TIMEOUT_MS, fetchProduct, fetchProducts } from './catalog-api'

const baseUrl = 'https://backend.example.test'

const item = {
  slug: 'gorra-cumbre',
  name: 'Gorra Cumbre',
  priceCents: 4_990_000,
  imagePath: '/products/gorra-cumbre-negro.webp',
  colorSlug: 'negro',
  soldOut: false,
  isNew: true,
  colors: [{ slug: 'negro', name: 'Negro', imagePath: '/products/gorra-cumbre-negro.webp', soldOut: false }],
}

function respondWith(status: number, body: unknown): typeof fetch {
  return async () => new Response(JSON.stringify(body), { status })
}

const filters = { categories: [{ slug: 'accesorios', name: 'Accesorios' }], sizes: ['M'], colors: [] }

function emptyList(onRequest: (url: string, init?: RequestInit) => void): typeof fetch {
  return async (input, init) => {
    onRequest(String(input), init)
    return new Response(JSON.stringify({ total: 0, items: [], filters }))
  }
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe('fetchProducts', () => {
  test('waits at most 10 seconds for the backend by default', () => {
    expect(CATALOG_TIMEOUT_MS).toBe(10_000)
  })

  test('asks for the section and limit, without cache', async () => {
    let requested: { url: string; cache?: RequestCache } = { url: '' }
    const fetchImpl = emptyList((url, init) => {
      requested = { url, cache: init?.cache }
    })

    await fetchProducts({ section: 'women', limit: 24 }, { baseUrl, fetchImpl })

    expect(requested).toEqual({ url: `${baseUrl}/api/products?section=women&limit=24`, cache: 'no-store' })
  })

  test('repeats each chosen filter and adds price and order', async () => {
    let requested = ''
    const fetchImpl = emptyList((url) => {
      requested = url
    })

    await fetchProducts(
      {
        section: 'men',
        category: ['accesorios'],
        size: ['M', 'Única'],
        color: ['negro', 'azul'],
        minPriceCents: 0,
        maxPriceCents: 15_000_000,
        sort: 'price_desc',
        limit: 12,
      },
      { baseUrl, fetchImpl },
    )

    expect(requested).toBe(
      `${baseUrl}/api/products?section=men&category=accesorios&size=M&size=%C3%9Anica&color=negro&color=azul` +
        '&minPriceCents=0&maxPriceCents=15000000&sort=price_desc&limit=12',
    )
  })

  test('sends what is searched as text, whatever it holds', async () => {
    let requested = ''
    const fetchImpl = emptyList((url) => {
      requested = url
    })

    await fetchProducts({ q: 'a&limit=240 #' }, { baseUrl, fetchImpl })

    expect(requested).toBe(`${baseUrl}/api/products?q=a%26limit%3D240+%23`)
  })

  test('asks for the whole store when there are no parameters', async () => {
    let requested = ''
    const fetchImpl = emptyList((url) => {
      requested = url
    })

    await fetchProducts({}, { baseUrl, fetchImpl })

    expect(requested).toBe(`${baseUrl}/api/products`)
  })

  test('asks for each product by its slug', async () => {
    let requested = ''
    const fetchImpl = emptyList((url) => {
      requested = url
    })

    await fetchProducts({ slug: ['gorra-cumbre', 'pantalon-cargo'] }, { baseUrl, fetchImpl })

    expect(requested).toBe(`${baseUrl}/api/products?slug=gorra-cumbre&slug=pantalon-cargo`)
  })

  test.each([
    ['the new mark', { ...item, isNew: undefined }],
    ['the colors', { ...item, colors: undefined }],
    ['a whole color', { ...item, colors: [{ slug: 'negro', name: 'Negro', imagePath: null }] }],
  ])('is unavailable when an item comes without %s', async (_case, broken) => {
    const fetchImpl = respondWith(200, { total: 1, items: [broken], filters })

    const result = await fetchProducts({}, { baseUrl, fetchImpl })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'invalid-response' })
  })

  test('returns the products and the total, without logging anything', async () => {
    const fetchImpl = respondWith(200, { total: 16, items: [item], filters })

    const result = await fetchProducts({}, { baseUrl, fetchImpl })

    expect(result).toEqual({ status: 'OK', total: 16, items: [item], filters })
    expect(console.warn).not.toHaveBeenCalled()
  })

  test('accepts a product without photo', async () => {
    const withoutPhoto = { ...item, imagePath: null, colorSlug: null, soldOut: true }
    const fetchImpl = respondWith(200, { total: 1, items: [withoutPhoto], filters })

    const result = await fetchProducts({}, { baseUrl, fetchImpl })

    expect(result).toMatchObject({ status: 'OK', items: [withoutPhoto] })
  })

  test.each([
    ['an HTTP error', respondWith(503, { code: 'X' }), 'http-503'],
    ['a body without items', respondWith(200, { total: 1 }), 'invalid-response'],
    ['a body without filter options', respondWith(200, { total: 0, items: [] }), 'invalid-response'],
    ['a broken item', respondWith(200, { total: 1, items: [{ slug: 'x' }] }), 'invalid-response'],
    ['text that is not JSON', (async () => new Response('<html>')) as typeof fetch, 'invalid-response'],
    ['no connection', (async () => Promise.reject(new TypeError('fetch failed'))) as typeof fetch, 'network'],
  ])('is unavailable on %s', async (_case, fetchImpl, cause) => {
    const result = await fetchProducts({}, { baseUrl, fetchImpl })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause })
    expect(console.warn).toHaveBeenCalledOnce()
  })

  test('is unavailable when the backend takes longer than the time limit', async () => {
    const neverAnswers: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
      })

    const result = await fetchProducts({}, { baseUrl, fetchImpl: neverAnswers, timeoutMs: 20 })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'timeout' })
  })

  test('is unavailable, without throwing, when the backend address is missing in production', async () => {
    // Outside production the address falls back to the local backend (env.ts).
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('BACKEND_URL', '')

    const result = await fetchProducts()

    expect(result).toEqual({ status: 'UNAVAILABLE', cause: 'configuration' })
  })

  test('logs the cause and the time, but not the address nor what was asked', async () => {
    vi.useFakeTimers({ now: new Date('2026-01-02T03:04:05Z') })

    await fetchProducts({ section: 'men' }, { baseUrl, fetchImpl: respondWith(500, {}) })

    expect(console.warn).toHaveBeenCalledExactlyOnceWith(
      'Lectura del catálogo fallida: pieza=backend, causa=http-500, hora=2026-01-02T03:04:05.000Z',
    )
  })
})

const product = {
  slug: 'gorra-cumbre',
  name: 'Gorra Cumbre',
  description: 'Gorra de seis paneles.',
  priceCents: 4_990_000,
  category: { slug: 'accesorios', name: 'Accesorios' },
  section: 'unisex',
  colors: [{ slug: 'negro', name: 'Negro', imagePath: '/products/g.webp', sizes: [{ size: 'Única', available: true }] }],
}

describe('fetchProduct', () => {
  test('asks for one product by its address, without cache', async () => {
    let requested: { url: string; cache?: RequestCache } = { url: '' }
    const fetchImpl: typeof fetch = async (input, init) => {
      requested = { url: String(input), cache: init?.cache }
      return new Response(JSON.stringify(product))
    }

    const result = await fetchProduct('gorra-cumbre', { baseUrl, fetchImpl })

    expect(requested).toEqual({ url: `${baseUrl}/api/products/gorra-cumbre`, cache: 'no-store' })
    expect(result).toEqual({ status: 'OK', product })
  })

  test('says it does not exist on a 404, without logging a failure', async () => {
    const result = await fetchProduct('no-existe', { baseUrl, fetchImpl: respondWith(404, {}) })

    expect(result).toEqual({ status: 'NOT_FOUND' })
    expect(console.warn).not.toHaveBeenCalled()
  })

  test.each(['..', 'a/b', 'a?b=1', "' OR '1'='1", 'MAYUSCULAS', ''])(
    'does not even ask the backend for the address %j',
    async (slug) => {
      const fetchImpl = vi.fn()

      const result = await fetchProduct(slug, { baseUrl, fetchImpl })

      expect(result).toEqual({ status: 'NOT_FOUND' })
      expect(fetchImpl).not.toHaveBeenCalled()
    },
  )

  test.each([
    ['an HTTP error', respondWith(500, {}), 'http-500'],
    ['a body without colors', respondWith(200, { ...product, colors: undefined }), 'invalid-response'],
    ['an unknown section', respondWith(200, { ...product, section: 'kids' }), 'invalid-response'],
    ['a category without address', respondWith(200, { ...product, category: { name: 'Accesorios' } }), 'invalid-response'],
    ['a broken size', respondWith(200, { ...product, colors: [{ slug: 'x', name: 'X', imagePath: null, sizes: [{}] }] }), 'invalid-response'],
    ['no connection', (async () => Promise.reject(new TypeError('fetch failed'))) as typeof fetch, 'network'],
  ])('is unavailable and logs it on %s', async (_case, fetchImpl, cause) => {
    const result = await fetchProduct('gorra-cumbre', { baseUrl, fetchImpl })

    expect(result).toEqual({ status: 'UNAVAILABLE', cause })
    expect(console.warn).toHaveBeenCalledOnce()
  })
})
