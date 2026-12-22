import { render, screen } from '@testing-library/react'
import { connection } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts, type ProductsResult } from '@/lib/catalog-api'
import { SectionProducts } from './section-listing'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

function products(shown: number, total: number): ProductsResult {
  const items = Array.from({ length: shown }, (_, index) => ({
    slug: `producto-${index}`,
    name: `Producto ${index}`,
    priceCents: 4_990_000,
    imagePath: null,
    colorSlug: null,
    soldOut: false,
  }))
  return { status: 'OK', total, items }
}

async function renderSection(pagina?: string) {
  const searchParams = Promise.resolve(pagina === undefined ? {} : { pagina })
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

    expect(fetchProducts).toHaveBeenCalledWith({ section: 'men', limit: 12 })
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

    expect(fetchProducts).toHaveBeenCalledWith({ section: 'men', limit: 24 })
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
})
