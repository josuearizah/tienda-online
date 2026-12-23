import { render, screen } from '@testing-library/react'
import { connection } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts } from '@/lib/catalog-api'
import { NewestProducts } from './newest-products'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

beforeEach(() => {
  vi.mocked(connection).mockReset()
  vi.mocked(fetchProducts).mockReset()
})

describe('NewestProducts', () => {
  test('asks for the 4 newest products of the whole store, at request time', async () => {
    const item = {
      slug: 'gorra-cumbre',
      name: 'Gorra Cumbre',
      priceCents: 4_990_000,
      imagePath: null,
      colorSlug: null,
      soldOut: false,
      isNew: false,
      colors: [],
    }
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'OK', total: 24, items: [item], filters: { categories: [], sizes: [], colors: [] } })

    render(await NewestProducts())

    expect(fetchProducts).toHaveBeenCalledWith({ limit: 4 })
    expect(vi.mocked(connection).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(fetchProducts).mock.invocationCallOrder[0],
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/producto/gorra-cumbre')
  })

  test('shows the temporary problem when the catalog fails', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'timeout' })

    render(await NewestProducts())

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
  })
})
