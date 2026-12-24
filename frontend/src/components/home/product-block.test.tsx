import { render, screen, within } from '@testing-library/react'
import { connection } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts, type ProductSummary } from '@/lib/catalog-api'
import { ProductBlock } from './product-block'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

const item: ProductSummary = {
  slug: 'gorra-cumbre',
  name: 'Gorra Cumbre',
  priceCents: 4_990_000,
  imagePath: null,
  colorSlug: null,
  soldOut: false,
  isNew: true,
  colors: [],
}

const filters = { categories: [], sizes: [], colors: [] }

const block = () => ProductBlock({ title: 'Recién llegado', query: { limit: 8 }, href: '/buscar' })

beforeEach(() => {
  vi.mocked(connection).mockReset()
  vi.mocked(fetchProducts).mockReset()
})

describe('ProductBlock', () => {
  test('asks for its products at request time and shows them under its title', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'OK', total: 24, items: [item], filters })

    render(await block())

    expect(fetchProducts).toHaveBeenCalledWith({ limit: 8 })
    expect(vi.mocked(connection).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(fetchProducts).mock.invocationCallOrder[0],
    )
    const region = within(screen.getByRole('region', { name: 'Recién llegado' }))
    expect(region.getByRole('link', { name: /Gorra Cumbre/ })).toHaveAttribute('href', '/producto/gorra-cumbre')
    const all = region.getByRole('link', { name: 'Ver todo' })
    expect(all).toHaveAttribute('href', '/buscar')
    expect(all.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  test('is not there when it has no products', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'OK', total: 0, items: [], filters })

    const { container } = render(await block())

    expect(container).toBeEmptyDOMElement()
  })

  test('says there is a temporary problem when the catalog does not answer', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'timeout' })

    render(await block())

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
  })
})
