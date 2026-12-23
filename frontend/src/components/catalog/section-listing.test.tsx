import { render, screen } from '@testing-library/react'
import { connection } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts, type ProductsResult } from '@/lib/catalog-api'
import { SectionProducts } from './section-listing'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

const options = {
  categories: [{ slug: 'accesorios', name: 'Accesorios' }],
  sizes: ['M'],
  colors: [{ slug: 'negro', name: 'Negro' }],
}

function products(shown: number, total: number): ProductsResult {
  const items = Array.from({ length: shown }, (_, index) => ({
    slug: `producto-${index}`,
    name: `Producto ${index}`,
    priceCents: 4_990_000,
    imagePath: null,
    colorSlug: null,
    soldOut: false,
    isNew: false,
    colors: [],
  }))
  return { status: 'OK', total, items, filters: options }
}

async function renderSection(address: string | Record<string, string> = {}) {
  const searchParams = Promise.resolve(typeof address === 'string' ? { pagina: address } : address)
  render(await SectionProducts({ section: 'men', basePath: '/hombre', searchParams }))
}

const moreLink = () => screen.queryByRole('link', { name: 'Ver más' })

beforeEach(() => {
  vi.mocked(connection).mockReset()
  vi.mocked(fetchProducts).mockReset()
})

describe('SectionProducts', () => {
  test('asks for 12 products of its section, at request time', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(12, 16))

    await renderSection()

    expect(fetchProducts).toHaveBeenCalledWith({ section: 'men', limit: 12, category: [], size: [], color: [] })
    // The stock must be current, so nothing is read while the store is built (research.md, D9).
    expect(vi.mocked(connection).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(fetchProducts).mock.invocationCallOrder[0],
    )
  })

  test('offers «Ver más» to the next page while products remain', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(12, 16))

    await renderSection()

    expect(moreLink()).toHaveAttribute('href', '/hombre?pagina=2')
  })

  test('shows 12 more per page and drops the button after the last one', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(16, 16))

    await renderSection('2')

    expect(fetchProducts).toHaveBeenCalledWith(expect.objectContaining({ limit: 24 }))
    expect(moreLink()).not.toBeInTheDocument()
  })

  test('has no button after page 20, the last one allowed', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(240, 300))

    await renderSection('20')

    expect(moreLink()).not.toBeInTheDocument()
  })

  test('shows the temporary problem, without the button, when the catalog fails', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'network' })

    await renderSection()

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
    expect(moreLink()).not.toBeInTheDocument()
  })

  test('asks for what the address filters, in cents, and shows the filter controls', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(1, 1))

    await renderSection({ color: 'negro', precio_max: '90000', orden: 'precio-asc' })

    expect(fetchProducts).toHaveBeenCalledWith({
      section: 'men',
      limit: 12,
      category: [],
      size: [],
      color: ['negro'],
      maxPriceCents: 9_000_000,
      sort: 'price_asc',
    })
    expect(screen.getByRole('complementary', { name: 'Filtros' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Producto 0/ })).toHaveAttribute('href', '/producto/producto-0')
  })

  test('keeps the filters in «Ver más»', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(12, 16))

    await renderSection({ talla: 'M' })

    expect(moreLink()).toHaveAttribute('href', '/hombre?talla=M&pagina=2')
  })

  test('warns about an impossible price range and lists without it', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(products(1, 1))

    await renderSection({ talla: 'M', precio_min: '90000', precio_max: '1000' })

    expect(screen.getByRole('alert')).toHaveTextContent('Revisa el rango de precios.')
    expect(fetchProducts).toHaveBeenCalledWith({ section: 'men', limit: 12, category: [], size: ['M'], color: [] })
  })
})
